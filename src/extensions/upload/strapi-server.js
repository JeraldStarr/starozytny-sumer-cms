// Files are supplied as a prepared thumbnail and a full-size original.
// Do not generate unused responsive formats or extra library thumbnails.
module.exports = plugin => {
  const originalService = plugin.services['image-manipulation'];
  const overrides = { generateThumbnail: async () => null, generateResponsiveFormats: async () => [] };
  plugin.services['image-manipulation'] = typeof originalService === 'function'
    ? (...args) => ({ ...originalService(...args), ...overrides })
    : { ...originalService, ...overrides };
  const originalBootstrap = plugin.bootstrap;
  plugin.bootstrap = async context => {
    if (originalBootstrap) await originalBootstrap(context);
    const store = context.strapi.store({type:'plugin',name:'upload',key:'settings'});
    const settings = await store.get({});
    await store.set({value:{...settings,responsiveDimensions:false,sizeOptimization:false,autoOrientation:false}});
  };
  return plugin;
};
