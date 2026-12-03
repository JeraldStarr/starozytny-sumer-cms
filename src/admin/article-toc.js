import {
  ButtonView, Dialog, LabeledFieldView, Plugin, View, Widget, createLabeledInputText, toWidget,
} from 'ckeditor5';

function editLabels(editor, block) {
  const { locale, model } = editor;
  const dialog = editor.plugins.get(Dialog);
  const html = new DOMParser().parseFromString(editor.getData(), 'text/html');
  const stored = JSON.parse(block.getAttribute('tocLabels') || '{}');
  const occurrences = new Map();
  const fields = [];

  for (const heading of html.querySelectorAll('h2')) {
    const label = heading.textContent.replace(/\s+/g, ' ').trim();
    if (!label) continue;
    const occurrence = (occurrences.get(label) || 0) + 1;
    occurrences.set(label, occurrence);
    const key = JSON.stringify([label, occurrence]);
    const input = new LabeledFieldView(locale, createLabeledInputText);
    input.label = `${fields.length + 1}. ${label}`;
    input.fieldView.value = stored?.[key] ?? '';
    input.fieldView.placeholder = label;
    fields.push({ key, input });
  }

  const position = new View(locale);
  position.setTemplate({
    tag: 'label',
    children: ['Położenie spisu treści', {
      tag: 'select',
      attributes: { class: 'ck ck-input' },
      children: [
        { tag: 'option', attributes: { value: 'right' }, children: ['Prawa'] },
        { tag: 'option', attributes: { value: 'left' }, children: ['Lewa'] },
      ],
    }],
  });
  const selectPosition = () => position.element.querySelector('select');
  position.focus = () => selectPosition().focus();
  position.on('render', () => {
    selectPosition().value = block.getAttribute('tocPosition') || 'right';
  });

  const description = new View(locale);
  description.setTemplate({
    tag: 'p',
    children: [fields.length
      ? 'Puste pole używa tekstu nagłówka.'
      : 'Dodaj nagłówki H2, aby ustawić etykiety spisu treści.'],
  });
  const content = [position, description, ...fields.map(({ input }) => input)];

  dialog.show({
    id: 'articleTocLabels',
    title: 'Edytuj spis treści',
    isModal: true,
    className: 'article-toc-dialog',
    content,
    actionButtons: [
      { label: 'Anuluj', withText: true, onExecute: () => dialog.hide() },
      {
        label: 'Zapisz', class: 'ck-button-action', withText: true,
        onExecute: () => {
          const labels = Object.fromEntries(
            fields.map(({ key, input }) => [key, input.fieldView.element.value.trim()])
              .filter(([, label]) => label)
          );
          if (!editor.isReadOnly && block.root.rootName !== '$graveyard') {
            model.change(writer => {
              if (selectPosition().value === 'left') writer.setAttribute('tocPosition', 'left', block);
              else writer.removeAttribute('tocPosition', block);
              if (Object.keys(labels).length) writer.setAttribute('tocLabels', JSON.stringify(labels), block);
              else writer.removeAttribute('tocLabels', block);
            });
          }
          dialog.hide();
        },
      },
    ],
    onHide: () => content.forEach(view => view.destroy()),
  });
}


export default class ArticleToc extends Plugin {
  static get requires() {
    return [Widget, Dialog];
  }

  init() {
    const { editor } = this;
    const { model, conversion } = editor;
    model.schema.register('articleToc', {
      inheritAllFrom: '$blockObject',
      allowIn: '$root',
      allowAttributes: ['tocLabels', 'tocPosition'],
    });

    conversion.for('upcast').elementToElement({
      view: { name: 'div', classes: 'article-toc' },
      model: (element, { writer, consumable }) => {
        let labels;
        try {
          const value = JSON.parse(element.getAttribute('data-toc-labels') || 'null');
          if (value && typeof value === 'object' && !Array.isArray(value)) {
            labels = JSON.stringify(Object.fromEntries(
              Object.entries(value).filter(([, label]) => typeof label === 'string')
            ));
          }
        } catch {
          // A malformed override falls back to the heading text.
        }
        if (element.hasAttribute('data-toc-labels')) {
          consumable.consume(element, { attributes: ['data-toc-labels'] });
        }
        const attributes = labels ? { tocLabels: labels } : {};
        if (element.hasAttribute('data-toc-position')) {
          consumable.consume(element, { attributes: ['data-toc-position'] });
          if (element.getAttribute('data-toc-position') === 'left') attributes.tocPosition = 'left';
        }
        return writer.createElement('articleToc', attributes);
      },
      converterPriority: 'high',
    });
    conversion.for('dataDowncast').elementToElement({
      model: 'articleToc',
      view: { name: 'div', classes: 'article-toc' },
    });
    conversion.for('dataDowncast').attributeToAttribute({
      model: { name: 'articleToc', key: 'tocLabels' },
      view: 'data-toc-labels',
    });
    conversion.for('dataDowncast').attributeToAttribute({
      model: { name: 'articleToc', key: 'tocPosition' },
      view: 'data-toc-position',
    });
    conversion.for('editingDowncast').elementToElement({
      model: 'articleToc',
      view: (element, { writer }) => {
        const block = writer.createContainerElement('div', { class: 'article-toc' });
        writer.insert(writer.createPositionAt(block, 0), writer.createText('Spis treści · Zaznacz blok, aby zmienić etykiety'));
        return toWidget(block, writer, { label: 'Spis treści' });
      },
    });

    editor.ui.componentFactory.add('articleToc', locale => {
      const button = new ButtonView(locale);
      const selection = model.document.selection;
      const selectedBlock = () => {
        const element = selection.getSelectedElement();
        return element?.is('element', 'articleToc') ? element : null;
      };
      const refresh = () => {
        button.set('label', selectedBlock() ? 'Edytuj spis treści' : 'Wstaw spis treści');
      };
      button.set({ withText: true, tooltip: true });
      refresh();
      this.listenTo(selection, 'change:range', refresh);
      button.bind('isEnabled').to(editor, 'isReadOnly', isReadOnly => !isReadOnly);
      this.listenTo(button, 'execute', () => {
        const block = selectedBlock();
        if (block) {
          editLabels(editor, block);
          return;
        }
        model.change(writer => {
          model.insertObject(writer.createElement('articleToc'), null, null, {
            findOptimalPosition: 'after',
            setSelection: 'on',
          });
        });
        editor.editing.view.focus();
      });
      return button;
    });
  }
}
