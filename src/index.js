const { tooltipUid, readPublishedTooltips, validateTooltipIds } = require('./utils/link-tooltips');
const { sidebarUid, readPublishedSidebar, migrateSidebarImages, seedSidebar } = require('./utils/sidebar');
const { mainMenuUid, readPublishedMenu, seedMainMenu } = require('./utils/main-menu');
const settingsUid = 'api::site-setting.site-setting';
const settingsAttributes = require('./api/site-setting/content-types/site-setting/schema.json').attributes;
const settingsFields = [
 'showAnalyticsConsent',
 'backToTopLabel',
 'headerTitle',
 'headerSubtitle',
 'headerPeriod',
 'sitemapLabel',
 'breadcrumbsLabel',
 'breadcrumbsAriaLabel',
 'contactLabel',
 'sourcesHeading',
 'illustrationsHeading',
 'illustrationImageTitle',
];

function readPublishedSettings(strapi) {
 return strapi.documents(settingsUid).findFirst({ status: 'published', fields: settingsFields });
}

module.exports = {
 register({ strapi }) {
  strapi.hook('strapi::content-types.beforeSync').register(() => migrateSidebarImages(strapi));
  const extension = strapi.plugin('graphql').service('extension');
  extension.shadowCRUD(mainMenuUid).disable();
  extension.shadowCRUD(tooltipUid).disable();
  extension.shadowCRUD(sidebarUid).disable();
  extension.use({
   typeDefs: `
    type PublicSiteLabels {
     ${settingsFields.map(field => `${field}: ${settingsAttributes[field].type === "boolean" ? "Boolean" : "String"}`).join(' ')}
    }
    type PublicMenuItem {
     name: String
     url: String
     children: [PublicMenuItem!]!
    }
    type SidebarImage {
     url: String
     alternativeText: String
    }
    type SidebarWatermark {
     image: SidebarImage
     imageAlt: String
    }
    type SidebarEntry {
     title: String!
     url: String!
     date: String
     excerpt: String
     image: SidebarImage
     imageAlt: String
    }
    type PublicSidebar {
     watermark: SidebarWatermark
     news: [SidebarEntry!]
     recentlyUpdated: [SidebarEntry!]
     mostVisited: [SidebarEntry!]
    }
    type PublicLinkTooltip {
     identifier: String!
     name: String!
     topText: String
     bottomText: String
     image: SidebarImage
     alt: String
    }
    extend type Query {
     linkTooltips: [PublicLinkTooltip!]!
     sidebar: PublicSidebar
     mainMenu: [PublicMenuItem!]
     siteLabels: PublicSiteLabels
     backToTopLabel: String
    }
   `,
   resolvers: {
    PublicMenuItem: {
     children: item => item.children ?? [],
    },
    Query: {
     linkTooltips: () => readPublishedTooltips(strapi),
     sidebar: () => readPublishedSidebar(strapi),
     mainMenu: () => readPublishedMenu(strapi),
     siteLabels: () => readPublishedSettings(strapi),
     async backToTopLabel() {
      const settings = await readPublishedSettings(strapi);
      return settings?.backToTopLabel ?? null;
     },
    },
   },
   resolversConfig: {
    'Query.sidebar': { auth: false },
    'Query.linkTooltips': { auth: false },
    'Query.mainMenu': { auth: false },
    'Query.siteLabels': { auth: false },
    'Query.backToTopLabel': { auth: false },
   },
  });
 },
 async bootstrap({ strapi }) {
  strapi.documents.use(validateTooltipIds);
  await seedMainMenu(strapi);
  await seedSidebar(strapi);
  const contentTypes = strapi.plugin('content-manager').service('content-types');
  for (const model of contentTypes.findDisplayedContentTypes()) {
   if (model.kind !== 'singleType') continue;
   const config = await contentTypes.findConfiguration(model);
   // The edit view uses the single type's display name when mainField is id.
   if (config.settings.mainField !== 'id') {
    config.settings.mainField = 'id';
    await contentTypes.updateConfiguration(model, config);
   }
  }
  const settings = strapi.documents(settingsUid);
  if (!await settings.findFirst()) {
   const data = Object.fromEntries(settingsFields.map(field => [field, settingsAttributes[field].default]));
   await settings.create({ data, status: 'published' });
  } else {
   // Initialize missing values in existing drafts and publications independently.
   const versions = strapi.db.query(settingsUid);
   for (const field of settingsFields) {
    await versions.updateMany({ where: { [field]: { $null: true } }, data: { [field]: settingsAttributes[field].default } });
   }
  }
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
