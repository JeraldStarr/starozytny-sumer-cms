import './cuneiform.css';
import { characterOrder, sumerianCharacters } from './sumerian-characters';
import { defaultHtmlPreset, setPluginConfig } from '@_sh/strapi-plugin-ckeditor';
import { articleEditorStyles } from './editor-styles';
import articleStyleDefinitions from './article-style-definitions.json';
import { skipLegacyUnderlines } from './skip-legacy-underlines';
import { tableStyles } from './table-styles';
import NormalParagraph from './normal-paragraph';
import LinkTitle from './link-title';
import ArticleIllustration from './illustration';
import ArticleGallery from './gallery';
import InsertNote from './insert-note';
import ArticleDetails from './article-details';
import ArticleToc from './article-toc';
import withIllustrationDialog from './with-illustration-dialog';

export default {
  register(app) {
    // Mount with the editor itself: sidebar injection zones may be unmounted
    // when Strapi collapses its actions into a drawer on narrower screens.
    const field = app.customFields.get('plugin::ckeditor5.CKEditor');
    const loadInput = field.components.Input;
    field.components.Input = async () => {
      const module = await loadInput();
      return { default: withIllustrationDialog(module.default) };
    };
    setPluginConfig({
      presets: [{
        ...defaultHtmlPreset,
        name: 'articleHtml',
        description: 'Treść artykułu',
        styles: articleEditorStyles,
        editorConfig: {
          ...defaultHtmlPreset.editorConfig,
          link: { ...defaultHtmlPreset.editorConfig.link, addTargetToExternalLinks: false },
          licenseKey: 'GPL',
          language: { ui: 'pl', content: 'pl' },
          placeholder: 'Wpisz treść artykułu…',
          specialCharacters: { order: characterOrder },
          plugins: [...defaultHtmlPreset.editorConfig.plugins, sumerianCharacters, tableStyles, skipLegacyUnderlines, NormalParagraph, LinkTitle, ArticleIllustration, ArticleGallery, InsertNote, ArticleDetails, ArticleToc],
          heading: {
            ...defaultHtmlPreset.editorConfig.heading,
            options: defaultHtmlPreset.editorConfig.heading.options.map(option =>
              ['h2', 'h3'].includes(option.view)
                ? { ...option, title: `Nagłówek sekcji (${option.view.toUpperCase()})` }
                : option
            ),
          },
          style: { definitions: articleStyleDefinitions },
          toolbar: ['heading', 'articleIllustration', 'articleGallery', 'articleToc', 'articleDetails', 'insertNote', 'removeNote', 'normalParagraph', 'style', '|', 'fontSize', 'bold', 'italic', 'underline', 'subscript', 'superscript', 'link', '|', 'bulletedList', 'numberedList', 'blockQuote', '|', 'insertTable', 'horizontalLine', 'specialCharacters', '|', 'undo', 'redo'],
          image: {
            ...defaultHtmlPreset.editorConfig.image,
            insert: { type: 'block' },
            styles: { options: [] },
            toolbar: ['articleIllustration', 'toggleImageCaption'],
          },
          // Keep the legacy article structure; the frontend sanitizes output.
          htmlSupport: defaultHtmlPreset.editorConfig.htmlSupport,
        },
      }, {
        ...defaultHtmlPreset,
        name: 'articleReferences',
        description: 'Źródła i ilustracje',
        styles: '.ck { --ck-editor-min-height: 160px; }',
        editorConfig: {
          ...defaultHtmlPreset.editorConfig,
          link: { ...defaultHtmlPreset.editorConfig.link, addTargetToExternalLinks: false },
          licenseKey: 'GPL',
          language: { ui: 'pl', content: 'pl' },
          toolbar: ['bold', 'italic', 'link', '|', 'bulletedList', 'numberedList', '|', 'undo', 'redo'],
          specialCharacters: { order: characterOrder },
          plugins: [...defaultHtmlPreset.editorConfig.plugins, sumerianCharacters, LinkTitle],
          placeholder: 'Dodaj pozycje listy źródeł…',
        },
      }],
    });
  },
};
