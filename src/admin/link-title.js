import { addTooltipFields, updateLinkOptions } from './link-tooltip';
import { Plugin, LinkUI, GeneralHtmlSupport, LabeledFieldView, FormRowView, createLabeledInputText, findAttributeRange } from 'ckeditor5';

export default class LinkTitle extends Plugin {
  static get pluginName() { return 'LinkTitle'; }
  static get requires() { return [LinkUI, GeneralHtmlSupport]; }

  afterInit() {
    const editor = this.editor;
    const linkUI = editor.plugins.get('LinkUI');
    // Link views are normally created lazily. Initialize them once so the
    // extra field participates in the same form, validation and lifecycle.
    if (!linkUI.formView) linkUI._createViews();
    const form = linkUI.formView;
    const title = new LabeledFieldView(editor.locale, createLabeledInputText);
    title.label = 'Tytuł odnośnika (title)';
    title.infoText = 'Opcjonalny opis wyświetlany po najechaniu na odnośnik.';
    title.bind('isEnabled').to(editor.commands.get('link'), 'isEnabled');
    form.children.add(new FormRowView(editor.locale, { children: [title], class: 'ck-link-form__row' }));
    const trackFocus = () => {
      form._focusables.add(title);
      form.focusTracker.add(title.element);
    };
    if (form.isRendered) trackFocus();
    else this.listenTo(form, 'render', trackFocus, { priority: 'low' });
    const fields = addTooltipFields(editor, form);
    this.titleInput = title;
    this.pendingTitle = null;
    this.pendingBatch = null;

    this.listenTo(editor.plugins.get('ContextualBalloon'), 'change:visibleView', (_event, _name, view) => {
      if (view !== form) return;
      const htmlSupport = editor.plugins.get('GeneralHtmlSupport');
      const attribute = htmlSupport.getGhsAttributeNameForElement('a');
      const selection = editor.model.document.selection;
      const selectedImage = selection.getSelectedElement();
      const attributes = selectedImage?.getAttribute('htmlLinkAttributes') || selection.getAttribute(attribute);
      fields.open(attributes?.attributes);
      title.fieldView.value = attributes?.attributes?.title || '';
    });
    this.listenTo(form, 'submit', () => {
      if (!form.isValid()) return;
      this.pendingOptions = fields.read();
      this.pendingTitle = title.fieldView.element.value.trim();
      this.pendingBatch = null;
    }, { priority: 'high' });
    this.listenTo(editor.model.document, 'change:data', (_event, batch) => {
      if (this.pendingTitle !== null) this.pendingBatch = batch;
    });
    this.listenTo(editor.commands.get('link'), 'execute', () => {
      if (this.pendingTitle === null) return;
      const options = this.pendingOptions;
      const value = this.pendingTitle;
      const batch = this.pendingBatch;
      this.pendingTitle = null;
      this.pendingBatch = null;
      editor.model.enqueueChange(batch || { isUndoable: true }, writer => {
        const selection = editor.model.document.selection;
        const selectedImage = selection.getSelectedElement();
        if (selectedImage && editor.model.schema.checkAttribute(selectedImage, 'htmlLinkAttributes')) {
          const existing = selectedImage.getAttribute('htmlLinkAttributes') || {};
          const attributes = { ...existing.attributes };
          if (value) attributes.title = value;
          else delete attributes.title;
          writer.setAttribute('htmlLinkAttributes', updateLinkOptions({ ...existing, attributes }, options), selectedImage);
          return;
        }
        const htmlSupport = editor.plugins.get('GeneralHtmlSupport');
        let ranges = [...selection.getRanges()];
        if (selection.isCollapsed) {
          const position = selection.getFirstPosition();
          const href = selection.getAttribute('linkHref') || position.textNode?.getAttribute('linkHref') || position.nodeBefore?.getAttribute('linkHref');
          if (!href) return;
          ranges = [findAttributeRange(position, 'linkHref', href, editor.model)];
        }
        for (const range of ranges) {
          const key = htmlSupport.getGhsAttributeNameForElement('a');
          for (const item of Array.from(range.getItems())) {
            if (!item.hasAttribute('linkHref')) continue;
            const next = updateLinkOptions(item.getAttribute(key), options);
            if (value) next.attributes.title = value;
            else delete next.attributes.title;
            writer.setAttribute(key, next, item);
          }
        }
      });
    }, { priority: 'low' });
    this.listenTo(form, 'cancel', () => { this.pendingTitle = null; });
  }
}
