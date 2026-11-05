module.exports = {
 async bootstrap({ strapi }) {
  if (process.env.NODE_ENV === 'production' || process.env.SEED_UR !== 'true') return;
  const data = require('../seed/ur.json');
  const existing = await strapi.documents('api::article.article').findFirst({ filters: { path: data.path } });
  if (!existing) await strapi.documents('api::article.article').create({ data, status: 'published' });
  const role = await strapi.db.query('plugin::users-permissions.role').findOne({ where: { type: 'public' } });
  if (role) for (const action of ['api::article.article.find', 'api::article.article.findOne']) {
   const permission = await strapi.db.query('plugin::users-permissions.permission').findOne({ where: { action, role: role.id } });
   if (!permission) await strapi.db.query('plugin::users-permissions.permission').create({ data: { action, role: role.id } });
  }
 }
};
