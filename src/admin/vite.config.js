export default (config) => {
  const bundled = ['@_sh/strapi-plugin-ckeditor', '@ckeditor/ckeditor5-react'];
  config.optimizeDeps = config.optimizeDeps || {};
  config.optimizeDeps.exclude = (config.optimizeDeps.exclude || []).filter(name => !bundled.includes(name));
  return config;
};
