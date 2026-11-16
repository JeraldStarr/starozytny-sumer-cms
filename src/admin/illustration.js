import { Plugin, ButtonView, ImageUtils, GeneralHtmlSupport } from 'ckeditor5';

export const IMAGE_SIZES = [
  ['Obraz', 'Pełna szerokość'], ['duzyObraz', 'Duży'], ['sporyObraz', 'Spory'],
  ['sredniObraz', 'Średni'], ['malyObraz', 'Mały'], ['najmniejszyObraz', 'Najmniejszy'],
];
export const IMAGE_POSITIONS = [['', 'Bez opływania'], ['plywaLewo', 'Po lewej z opływaniem'], ['plywaPrawo', 'Po prawej z opływaniem']];
const sizeClasses = IMAGE_SIZES.map(([value]) => value);
const positionClasses = IMAGE_POSITIONS.map(([value]) => value).filter(Boolean);
const safeUrl = value => typeof value === 'string' && ((value.startsWith('/') && !value.startsWith('//')) || value.startsWith('https://') || value.startsWith('http://'));

// CKEditor needs class="image" to recognize editable figures. Keep that
// implementation detail inside the editor; published figures use legacy classes.
export function mapLegacyFigures(html, editing) {
  return html.replace(/<figure\b([^>]*?)\bclass=(["'])([^"']*)\2([^>]*)>/gi, (match, before, quote, value, after) => {
    let classes = value.split(/\s+/).filter(Boolean);
    if (!classes.some(name => sizeClasses.includes(name))) return match;
    classes = classes.filter(name => name !== 'image' && name !== 'image_resized' && !name.startsWith('image-style-'));
    if (editing) classes.unshift('image');
    return `<figure${before}class=${quote}${classes.join(' ')}${quote}${after}>`;
  });
}
export function readIllustration(image) {
  const figure = image?.getAttribute('htmlFigureAttributes') || {};
  const img = image?.getAttribute('htmlImgAttributes')?.attributes || {};
  const link = image?.getAttribute('htmlLinkAttributes')?.attributes || {};
  return {
    thumbnail: image ? { url: image.getAttribute('src'), name: 'Obecna miniatura' } : null,
    full: image?.getAttribute('linkHref') ? { url: image.getAttribute('linkHref'), name: 'Obecny obraz do powiększenia' } : null,
    size: (figure.classes || []).find(name => sizeClasses.includes(name)) || 'sredniObraz',
    position: (figure.classes || []).find(name => positionClasses.includes(name)) || '',
    alt: image?.getAttribute('alt') || '',
    imageTitle: img.title || '',
    linkTitle: link.title || '',
  };
}
export function applyIllustration(editor, values, selectedImage = null, selection = null) {
  if (!safeUrl(values.thumbnail?.url)) throw new Error('Wybierz miniaturę z biblioteki mediów.');
  if (values.full && !safeUrl(values.full.url)) throw new Error('Nieprawidłowy adres pełnego obrazu.');
  if (!sizeClasses.includes(values.size) || !IMAGE_POSITIONS.some(([value]) => value === values.position)) throw new Error('Wybierz rozmiar i położenie ilustracji.');
  let image = selectedImage;
  editor.model.change(writer => {
    if (image && (!image.parent || image.root.rootName === '$graveyard')) throw new Error('Ilustracja została usunięta. Otwórz jej ustawienia ponownie.');
    if (!image) {
      if (selection) writer.setSelection(selection);
      image = editor.plugins.get('ImageUtils').insertImage({ src: values.thumbnail.url, alt: values.alt || '' }, null, 'imageBlock', { setImageSizes: false });
      if (!image) throw new Error('Nie można wstawić ilustracji w tym miejscu.');
    }
    writer.setAttribute('src', values.thumbnail.url, image);
    writer.setAttribute('alt', values.alt || '', image);
    for (const attribute of ['srcset','sizes','width','height','resizedWidth','resizedHeight','imageStyle']) writer.removeAttribute(attribute, image);
    const figure = image.getAttribute('htmlFigureAttributes') || {};
    const classes = (figure.classes || []).filter(name => !sizeClasses.includes(name) && !positionClasses.includes(name) && name !== 'image_resized' && !name.startsWith('image-style-'));
    classes.push(values.size);
    if (values.position) classes.push(values.position);
    const styles = { ...figure.styles };
    for (const style of ['width','height','float','margin','margin-left','margin-right']) delete styles[style];
    writer.setAttribute('htmlFigureAttributes', { ...figure, classes, styles }, image);
    const img = image.getAttribute('htmlImgAttributes') || {};
    const imgAttributes = { ...img.attributes };
    if (values.imageTitle) imgAttributes.title = values.imageTitle;
    else if (values.full) imgAttributes.title = 'Proszę kliknąć, aby wyświetlić w powiększeniu';
    else delete imgAttributes.title;
    writer.setAttribute('htmlImgAttributes', { ...img, attributes: imgAttributes }, image);
    if (values.full) {
      writer.setAttribute('linkHref', values.full.url, image);
      const link = image.getAttribute('htmlLinkAttributes') || {};
      const attributes = { ...link.attributes, target: '_blank', rel: 'alternate noopener noreferrer' };
      if (values.linkTitle) attributes.title = values.linkTitle;
      else delete attributes.title;
      writer.setAttribute('htmlLinkAttributes', { ...link, attributes }, image);
    } else {
      writer.removeAttribute('linkHref', image);
      writer.removeAttribute('htmlLinkAttributes', image);
      for (const attribute of [...image.getAttributeKeys()]) if (attribute.startsWith('link') && attribute !== 'linkHref') writer.removeAttribute(attribute, image);
    }
    let caption = [...image.getChildren()].find(child => child.name === 'caption');
    if (!caption) { caption = writer.createElement('caption'); writer.append(caption, image); }
    writer.setSelection(caption, 'end');
  });
  return image;
}
export default class ArticleIllustration extends Plugin {
  static get pluginName() { return 'ArticleIllustration'; }
  static get requires() { return [ImageUtils, GeneralHtmlSupport]; }
  init() {
    const editor = this.editor;
    const processor = editor.data.processor;
    const toView = processor.toView.bind(processor);
    const toData = processor.toData.bind(processor);
    processor.toView = html => toView(mapLegacyFigures(html, true));
    processor.toData = view => mapLegacyFigures(toData(view), false);
    editor.ui.componentFactory.add('articleIllustration', locale => {
      const button = new ButtonView(locale);
      button.set({ label: 'Ilustracja', withText: true, tooltip: 'Wstaw lub edytuj ilustrację' });
      button.bind('isEnabled').to(editor.commands.get('insertImage'), 'isEnabled');
      this.listenTo(button, 'execute', () => {
        const selected = editor.plugins.get('ImageUtils').getClosestSelectedImageElement(editor.model.document.selection);
        const image = selected?.name === 'imageBlock' ? selected : null;
        const selection = editor.model.createSelection(editor.model.document.selection);
        const detail = {
          editor, values: readIllustration(image), handled: false,
          save: values => {
            const result = applyIllustration(editor, values, image, selection);
            setTimeout(() => { if (editor.state !== 'destroyed') editor.editing.view.focus(); }, 0);
            return result;
          },
        };
        window.dispatchEvent(new CustomEvent('sumer:illustration', { detail }));
        if (!detail.handled) editor.plugins.get('Notification').showWarning('Otwórz edycję artykułu i spróbuj ponownie.');
      });
      return button;
    });
  }
}
