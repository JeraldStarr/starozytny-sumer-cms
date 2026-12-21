import {
  addListToDropdown, Collection, Command, createDropdown, GeneralHtmlSupport, Plugin, UIModel,
} from 'ckeditor5';

const attributesKey = 'htmlDetailsAttributes';
const initialState = 'data-default-open';

function sectionAt(position) {
  return position?.getAncestors().find(node =>
    node.is('element', 'htmlDetails') &&
    node.getAttribute(attributesKey)?.classes?.includes('article-details')
  );
}

class SectionCommand extends Command {
  refresh() {
    const { selection } = this.editor.model.document;
    const start = selection.getFirstPosition();
    const section = sectionAt(start);
    this.isEnabled = Boolean(start) && section === sectionAt(selection.getLastPosition());
    this.value = section ? section.getAttribute(attributesKey).attributes?.[initialState] === 'true' : null;
  }

  execute(action) {
    const { model } = this.editor;
    const position = model.document.selection.getFirstPosition();
    const section = sectionAt(position);
    model.change(writer => {
      if (!section) {
        const block = position.getAncestors()[1];
        const target = block ? writer.createPositionAfter(block) : position;
        const details = writer.createElement('htmlDetails', {
          [attributesKey]: { classes: ['article-details'], attributes: { open: '' } },
        });
        const title = writer.createElement('htmlSummary');
        writer.append(title, details);
        writer.appendElement('paragraph', details);
        writer.insert(details, target);
        writer.setSelection(title, 0);
      } else if (action === 'after') {
        const paragraph = writer.createElement('paragraph');
        writer.insert(paragraph, writer.createPositionAfter(section));
        writer.setSelection(paragraph, 0);
      } else if (action === 'remove') {
        const before = writer.createPositionBefore(section);
        writer.remove(section);
        writer.setSelection(model.schema.getNearestSelectionRange(before) ?? before);
      } else {
        const previous = section.getAttribute(attributesKey);
        const attributes = { ...previous.attributes, open: '' };
        if (action === 'expand') attributes[initialState] = 'true';
        else delete attributes[initialState];
        writer.setAttribute(attributesKey, { ...previous, attributes }, section);
      }
    });
  }
}

export default class ArticleDetails extends Plugin {
  static get requires() {
    return [GeneralHtmlSupport];
  }

  init() {
    const editor = this.editor;
    const command = new SectionCommand(editor);
    editor.commands.add('articleDetails', command);
    editor.ui.componentFactory.add('articleDetails', locale => {
      const dropdown = createDropdown(locale);
      dropdown.bind('isEnabled').to(command);
      dropdown.buttonView.set({ withText: true, tooltip: true });
      dropdown.buttonView.bind('label').to(command, 'value', value =>
        value === null ? 'Wstaw sekcję rozwijaną' : 'Sekcja rozwijana'
      );
      const items = new Collection();
      for (const [action, label] of [
        ['insert', 'Wstaw sekcję rozwijaną'],
        ['collapse', 'Domyślnie zwinięta'],
        ['expand', 'Domyślnie rozwinięta'],
        ['after', 'Wstaw akapit po sekcji'],
        ['remove', 'Usuń sekcję'],
      ]) {
        const item = new UIModel({ label, action, withText: true });
        item.bind('isVisible').to(command, 'value', value => (action === 'insert') === (value === null));
        if (action === 'collapse' || action === 'expand') {
          item.bind('isOn').to(command, 'value', value => value === (action === 'expand'));
        }
        items.add({ type: 'button', model: item });
      }
      addListToDropdown(dropdown, items);
      this.listenTo(dropdown, 'execute', event => {
        editor.execute('articleDetails', event.source.action);
        editor.editing.view.focus();
      });
      return dropdown;
    });

    // Keep the content accessible while editing the summary.
    this.listenTo(editor, 'ready', () => {
      const editable = editor.ui.getEditableElement();
      const keepOpen = event => {
        if (event.target.closest?.('details.article-details > summary')) event.preventDefault();
      };
      editable.addEventListener('click', keepOpen);
      this.listenTo(editor, 'destroy', () => editable.removeEventListener('click', keepOpen));
    });
    editor.keystrokes.set('Enter', (data, cancel) => {
      const position = editor.model.document.selection.getFirstPosition();
      const section = sectionAt(position);
      if (section && position.parent.is('element', 'htmlSummary')) {
        editor.model.change(writer => {
          if (section.childCount === 1) writer.appendElement('paragraph', section);
          writer.setSelection(section.getChild(1), 0);
        });
        cancel();
      }
    }, { priority: 'high' });
  }
}
