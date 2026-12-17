import { Plugin, ButtonView, Widget, toWidget } from 'ckeditor5';

const validUrl = url => typeof url === 'string' && /^(?:\/(?![\/\\])|https?:\/\/)/i.test(url);
const children = node => [...node.getChildren()].filter(child => !child.is('$text') || child.data.trim());

function readGallery(div) {
  if (div.getAttribute('id') !== 'galeria' && !div.hasClass('article-gallery')) return;
  const items = [];
  for (const link of children(div)) {
    if (!link.is('element', 'a')) return;
    const [image, extra] = children(link);
    if (extra || !image?.is('element', 'img')) return;
    const src = image.getAttribute('src');
    const href = link.getAttribute('href');
    if (!validUrl(src) || !validUrl(href)) return;
    items.push({ src, href, alt: image.getAttribute('alt') || '', title: link.getAttribute('title') || '' });
  }
  return items.length ? items : null;
}

function renderGallery(element, writer, editing) {
  const block = writer.createContainerElement('div', { class: 'article-gallery' });
  for (const { src, href, alt, title } of JSON.parse(element.getAttribute('items'))) {
    const image = writer.createEmptyElement('img', { src, alt, loading: 'lazy' });
    const child = editing ? image : writer.createContainerElement('a', {
      href, target: '_blank', rel: 'bookmark noopener noreferrer', ...(title ? { title } : {}),
    }, [image]);
    writer.insert(writer.createPositionAt(block, 'end'), child);
  }
  return editing ? toWidget(block, writer, { label: 'Galeria zdjęć' }) : block;
}

export default class ArticleGallery extends Plugin {
  static get requires() { return [Widget]; }
  static get pluginName() { return 'ArticleGallery'; }

  init() {
    const { editor } = this;
    const { model, conversion } = editor;
    model.schema.register('articleGallery', { inheritAllFrom: '$blockObject', allowAttributes: ['items'] });
    // Convert the entire gallery before the image plugins split it into figures.
    conversion.for('upcast').add(dispatcher => {
      dispatcher.on('element:div', (event, data, api) => {
        const items = readGallery(data.viewItem);
        if (!items) return;
        const block = api.writer.createElement('articleGallery', { items: JSON.stringify(items) });
        if (!api.safeInsert(block, data.modelCursor)) return;
        api.updateConversionResult(block, data);
        event.stop();
      }, { priority: 'high' });
    });
    for (const pipeline of ['dataDowncast', 'editingDowncast']) {
      conversion.for(pipeline).elementToElement({
        model: { name: 'articleGallery', attributes: ['items'] },
        view: (element, { writer }) => renderGallery(element, writer, pipeline === 'editingDowncast'),
      });
    }

    editor.ui.componentFactory.add('articleGallery', locale => {
      const button = new ButtonView(locale);
      const selection = model.document.selection;
      const selected = () => selection.getSelectedElement()?.name === 'articleGallery';
      const refresh = () => button.set('label', selected() ? 'Edytuj galerię' : 'Galeria');
      button.set({ withText: true, tooltip: 'Wstaw lub edytuj galerię zdjęć' });
      refresh();
      this.listenTo(selection, 'change:range', refresh);
      button.bind('isEnabled').to(editor, 'isReadOnly', readOnly => !readOnly);
      this.listenTo(button, 'execute', () => {
        const block = selected() ? selection.getSelectedElement() : null;
        const position = model.createSelection(selection);
        const detail = {
          gallery: true, handled: false, values: block ? JSON.parse(block.getAttribute('items')) : [],
          save(items) {
            if (editor.isReadOnly || editor.state !== 'ready') throw new Error('Edycja jest niedostępna.');
            if (items.some(item => !validUrl(item.src) || !validUrl(item.href))) throw new Error('Nieprawidłowy adres zdjęcia.');
            if (!block && !items.length) throw new Error('Wybierz zdjęcia.');
            model.change(writer => {
              if (block && (!block.parent || block.root.rootName === '$graveyard')) throw new Error('Galeria została usunięta.');
              if (!items.length) return writer.remove(block);
              const value = JSON.stringify(items);
              if (block) {
                writer.setAttribute('items', value, block);
                writer.setSelection(block, 'on');
              } else {
                writer.setSelection(position);
                const gallery = writer.createElement('articleGallery', { items: value });
                model.insertObject(gallery, null, null, { setSelection: 'on', findOptimalPosition: 'auto' });
                if (!gallery.parent) throw new Error('Wybierz miejsce w treści artykułu.');
              }
            });
          },
        };
        window.dispatchEvent(new CustomEvent('sumer:illustration', { detail }));
        if (!detail.handled) editor.plugins.get('Notification').showWarning('Otwórz edycję artykułu i spróbuj ponownie.');
      });
      return button;
    });
  }
}
