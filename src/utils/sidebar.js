const { findOrUploadImage } = require('./migrate-watermarks');
const sidebarSeed = require('../../seed/sidebar.json');
const sidebarUid = 'api::sidebar.sidebar';
const sections = ['news', 'recentlyUpdated', 'mostVisited'];
const media = { populate: ['image'] };
const populate = Object.fromEntries(['watermark', ...sections].map(field => [field, media]));

function readPublishedSidebar(strapi) {
  return strapi.documents(sidebarUid).findFirst({ status: 'published', populate });
}

async function uploadImage(strapi, src, alt) {
  const image = await findOrUploadImage(strapi, { src, alt }, 'panel-menu');
  if (!image) throw new Error(`Brak pliku grafiki panelu pod menu: ${src}`);
  return image.id;
}

async function migrateSidebarImages(strapi) {
  // Read legacy paths before schema sync removes the column. Update components
  // in place so the current draft and published versions remain independent.
  for (const [component, table] of [
    ['sidebar.watermark', 'components_sidebar_watermarks'],
    ['sidebar.entry', 'components_sidebar_entries'],
  ]) {
    if (!await strapi.db.getSchemaConnection().hasColumn(table, 'image_path')) continue;
    const rows = await strapi.db.connection(table).select('id', 'image_path', 'image_alt')
      .whereNotNull('image_path').whereNot('image_path', '');
    const components = strapi.db.query(component);
    for (const row of rows) {
      const current = await components.findOne({ where: { id: row.id }, populate: ['image'] });
      if (current?.image) continue;
      const image = await uploadImage(strapi, row.image_path, row.image_alt);
      await components.update({ where: { id: row.id }, data: { image } });
    }
  }
}

async function seedSidebar(strapi) {
  const sidebar = strapi.documents(sidebarUid);
  if (await sidebar.findFirst()) return;

  const withMedia = async ({ asset, ...fields }) => ({
    ...fields,
    image: await uploadImage(strapi, asset, fields.imageAlt),
  });
  const data = { watermark: await withMedia(sidebarSeed.watermark) };
  for (const section of sections) {
    data[section] = [];
    for (const entry of sidebarSeed[section]) data[section].push(await withMedia(entry));
  }
  await sidebar.create({ data, status: 'published' });
}

module.exports = { sidebarUid, readPublishedSidebar, migrateSidebarImages, seedSidebar };
