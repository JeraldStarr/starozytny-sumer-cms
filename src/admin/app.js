import { defaultHtmlPreset, setPluginConfig } from '@_sh/strapi-plugin-ckeditor';
import { articleEditorStyles } from './editor-styles';
import articleStyleDefinitions from './article-style-definitions.json';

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
          style: { definitions: articleStyleDefinitions },
          toolbar: ['heading', 'style', '|', 'bold', 'italic', 'underline', 'link', '|', 'bulletedList', 'numberedList', 'blockQuote', '|', 'strapiMediaLib', 'insertTable', 'horizontalLine', 'specialCharacters', '|', 'undo', 'redo'],
          // Keep the legacy article structure; the frontend sanitizes output.
          htmlSupport: defaultHtmlPreset.editorConfig.htmlSupport,
        },
      }],
    });
  },
};
