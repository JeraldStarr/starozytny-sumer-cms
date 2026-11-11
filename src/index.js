module.exports = {
 async bootstrap({ strapi }) {
  await require('./utils/migrate-article-footer').migrateArticleFooters(strapi);
  await require('./utils/configure-footer-labels').configureFooterLabels(strapi);
  // Local migration only: never overwrite an existing homepage or publish its drafts.
  if (process.env.NODE_ENV !== 'production' && process.env.SEED_HOME === 'true') {
    const home = require('../seed/home.json');
    const exists = await strapi.documents('api::article.article').findFirst({ filters: { path: home.path } });
    if (!exists) await strapi.documents('api::article.article').create({ data: home, status: 'published' });
  }
  if (process.env.NODE_ENV === 'production' || process.env.SEED_UR !== 'true') {
    await require('./utils/migrate-watermarks').migrateWatermarks(strapi);
    return;
  }
  const data = require('../seed/ur.json');
  const existing = await strapi.documents('api::article.article').findFirst({ filters: { path: data.path } });
  if (!existing) await strapi.documents('api::article.article').create({ data, status: 'published' });
  const role = await strapi.db.query('plugin::users-permissions.role').findOne({ where: { type: 'public' } });
  if (role) for (const action of ['api::article.article.find', 'api::article.article.findOne']) {
   const permission = await strapi.db.query('plugin::users-permissions.permission').findOne({ where: { action, role: role.id } });
   if (!permission) await strapi.db.query('plugin::users-permissions.permission').create({ data: { action, role: role.id } });
  }
  await require('./utils/migrate-watermarks').migrateWatermarks(strapi);
 }
};
