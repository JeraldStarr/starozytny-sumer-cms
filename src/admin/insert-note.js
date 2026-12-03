import {
  addListToDropdown, ButtonView, Collection, Command, createDropdown, GeneralHtmlSupport, Plugin, UIModel,
} from 'ckeditor5';

const notePositions = [
  { className: 'notes', label: 'Po lewej' },
  { className: 'notes_right', label: 'Po prawej' },
];
const isNoteClass = className => notePositions.some(position => position.className === className);

const noteTemplate = className => `
  <div class="${className}">
    <p class="naglowek_notes"><strong>Tytuł ramki</strong></p>
    <p class="naglowek_notes">Nazwa grupy<br><em>(datowanie)</em></p>
    <ol>
      <li>Pierwsza pozycja</li>
      <li>Druga pozycja</li>
    </ol>
  </div>
`;

function findNote(position) {
  for (let element = position?.parent; element; element = element.parent) {
    const classes = element.getAttribute('htmlDivAttributes')?.classes;
    if (classes?.some(isNoteClass)) {
      return element;
    }
  }
  return null;
}

class RemoveNoteCommand extends Command {
  refresh() {
    const selection = this.editor.model.document.selection;
    const note = findNote(selection.getFirstPosition());
    this.value = note === findNote(selection.getLastPosition()) ? note : null;
    this.isEnabled = this.value !== null;
  }

  execute() {
    const { model } = this.editor;
    const note = this.value;
    model.change(writer => {
      const position = writer.createPositionBefore(note);
      writer.remove(note);
      writer.setSelection(model.schema.getNearestSelectionRange(position) ?? position);
    });
  }
}

class InsertNoteCommand extends Command {
  refresh() {
    const { selection } = this.editor.model.document;
    const startNote = findNote(selection.getFirstPosition());
    const endNote = findNote(selection.getLastPosition());
    this.isEnabled = Boolean(selection.getFirstPosition()) && startNote === endNote;
    this.value = this.isEnabled ? startNote?.getAttribute('htmlDivAttributes').classes.find(isNoteClass) : undefined;
  }

  execute(className) {
    const editor = this.editor;
    const { model } = editor;
    const { selection } = model.document;
    const position = selection.getFirstPosition();
    const note = findNote(position);

    if (note) {
      const attributes = note.getAttribute('htmlDivAttributes');
      const classes = attributes.classes.filter(name => !isNoteClass(name));
      model.change(writer => {
        writer.setAttribute('htmlDivAttributes', { ...attributes, classes: [...classes, className] }, note);
      });
      return;
    }

    // Keep the frame at article level, even when the cursor is in a list or table.
    let block = position.parent;
    while (block.parent && block.parent !== position.root) {
      block = block.parent;
    }
    const fragment = editor.data.toModel(editor.data.processor.toView(noteTemplate(className)));

    model.change(writer => {
      const insertionPosition = position.parent === position.root
        ? position
        : writer.createPositionAfter(block);
      const inserted = model.insertContent(fragment, insertionPosition);
      const title = inserted.start.nodeAfter?.getChild?.(0);
      if (title?.is('element', 'paragraph')) {
        writer.setSelection(writer.createRangeIn(title));
      }
    });
  }
}

export default class InsertNote extends Plugin {
  static get requires() {
    return [GeneralHtmlSupport];
  }

  init() {
    const editor = this.editor;
    const insertNote = new InsertNoteCommand(editor);
    editor.commands.add('insertNote', insertNote);

    const removeNote = new RemoveNoteCommand(editor);
    editor.commands.add('removeNote', removeNote);
    editor.ui.componentFactory.add('removeNote', locale => {
      const button = new ButtonView(locale);
      button.set({ label: 'Usuń ramkę', withText: true, tooltip: true });
      button.bind('isEnabled').to(removeNote);
      this.listenTo(button, 'execute', () => {
        editor.execute('removeNote');
        editor.editing.view.focus();
      });
      return button;
    });

    editor.ui.componentFactory.add('insertNote', locale => {
      const dropdown = createDropdown(locale);
      dropdown.buttonView.set({ withText: true, tooltip: true });
      dropdown.buttonView.bind('label').to(insertNote, 'value', position =>
        position ? 'Położenie ramki' : 'Wstaw ramkę'
      );
      dropdown.bind('isEnabled').to(insertNote);

      const items = new Collection();
      for (const { className, label } of notePositions) {
        const item = new UIModel({ label, commandParam: className, withText: true, role: 'menuitemradio' });
        item.bind('isOn').to(insertNote, 'value', value => value === className);
        items.add({ type: 'button', model: item });
      }
      addListToDropdown(dropdown, items, { ariaLabel: 'Położenie ramki', role: 'menu' });

      this.listenTo(dropdown, 'execute', event => {
        editor.execute('insertNote', event.source.commandParam);
        editor.editing.view.focus();
      });
      return dropdown;
    });
  }
}
