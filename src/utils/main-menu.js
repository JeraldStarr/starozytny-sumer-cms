const mainMenuUid = 'api::main-menu.main-menu';
const menuSeed = require('../../seed/main-menu.json');

// Root items and three levels of descendants.
const children = { fields: ['name', 'url'] };
const populate = {
  items: {
    ...children,
    populate: { children: { ...children, populate: { children: { ...children, populate: { children } } } } },
  },
};

async function readPublishedMenu(strapi) {
  const menu = await strapi.documents(mainMenuUid).findFirst({ status: 'published', populate });
  return menu?.items ?? [];
}

async function seedMainMenu(strapi) {
  const menus = strapi.documents(mainMenuUid);
  if (!await menus.findFirst()) {
    await menus.create({ data: menuSeed, status: 'published' });
  }
}

module.exports = { mainMenuUid, readPublishedMenu, seedMainMenu };
