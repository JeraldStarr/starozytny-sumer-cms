import { defaultHtmlPreset, setPluginConfig } from '@_sh/strapi-plugin-ckeditor';
import { articleEditorStyles } from './editor-styles';
import articleStyleDefinitions from './article-style-definitions.json';
import NormalParagraph from './normal-paragraph';
import LinkTitle from './link-title';

export default {
  register() {
    setPluginConfig({
      presets: [{
        ...defaultHtmlPreset,
        name: 'articleHtml',
        description: 'Treść artykułu',
        styles: articleEditorStyles,
        editorConfig: {
          ...defaultHtmlPreset.editorConfig,
          licenseKey: 'GPL',
          language: { ui: 'pl', content: 'pl' },
          placeholder: 'Wpisz treść artykułu…',
          plugins: [...defaultHtmlPreset.editorConfig.plugins, NormalParagraph, LinkTitle],
          style: { definitions: articleStyleDefinitions },
          toolbar: ['heading', 'normalParagraph', 'style', '|', 'bold', 'italic', 'underline', 'link', '|', 'bulletedList', 'numberedList', 'blockQuote', '|', 'strapiMediaLib', 'insertTable', 'horizontalLine', 'specialCharacters', '|', 'undo', 'redo'],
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
          licenseKey: 'GPL',
          language: { ui: 'pl', content: 'pl' },
          toolbar: ['bold', 'italic', 'link', '|', 'bulletedList', 'numberedList', '|', 'undo', 'redo'],
          plugins: [...defaultHtmlPreset.editorConfig.plugins, LinkTitle],
          placeholder: 'Dodaj pozycje listy źródeł…',
        },
      }],
    });
  },
};
