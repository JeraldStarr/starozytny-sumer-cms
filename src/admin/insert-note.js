import { ButtonView, Command, GeneralHtmlSupport, Plugin } from 'ckeditor5';

const noteTemplate = `
  <div class="notes">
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
    if (classes?.some(name => name === 'notes' || name === 'notes_right')) {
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

export default class InsertNote extends Plugin {
  static get requires() {
    return [GeneralHtmlSupport];
  }

  init() {
    const editor = this.editor;
    const { model } = editor;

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
      const button = new ButtonView(locale);
      button.set({
        label: 'Wstaw ramkę',
        withText: true,
        tooltip: 'Wstaw ramkę po bieżącym bloku',
      });
      button.bind('isEnabled').to(editor, 'isReadOnly', isReadOnly => !isReadOnly);

      this.listenTo(button, 'execute', () => {
        const position = model.document.selection.getFirstPosition();
        if (!position) return;

        // Keep the frame at article level, even when the cursor is in a list or table.
        let block = position.parent;
        while (block.parent && block.parent !== position.root) {
          block = block.parent;
        }
        const fragment = editor.data.toModel(editor.data.processor.toView(noteTemplate));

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

        editor.editing.view.focus();
      });

      return button;
    });
  }
}
