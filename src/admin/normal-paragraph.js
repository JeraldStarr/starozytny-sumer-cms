import { Plugin, ButtonView } from 'ckeditor5';

export function applyNormalParagraph(editor) {
  editor.model.change(() => {
    editor.execute('paragraph');
    const blocks = [...editor.model.document.selection.getSelectedBlocks()];
    const classes = new Set(['wstep', 'daty_zrodla']);
    for (const definition of editor.config.get('style.definitions') || []) {
      if (definition.element === 'p') for (const name of definition.classes) classes.add(name);
    }
    const htmlSupport = editor.plugins.get('GeneralHtmlSupport');
    for (const block of blocks) {
      if (block.is('element', 'paragraph')) htmlSupport.removeModelHtmlClass('p', [...classes], block);
    }
  });
}

export default class NormalParagraph extends Plugin {
  static get pluginName() { return 'NormalParagraph'; }

  init() {
    const editor = this.editor;
    editor.ui.componentFactory.add('normalParagraph', locale => {
      const button = new ButtonView(locale);
      button.set({ label: 'Zwykły akapit', withText: true, tooltip: 'Zwykły akapit — bez wyróżnienia wstępu' });
      button.bind('isEnabled').to(editor.commands.get('paragraph'), 'isEnabled');
      this.listenTo(button, 'execute', () => {
        applyNormalParagraph(editor);
        editor.editing.view.focus();
      });
      return button;
    });
  }
}
