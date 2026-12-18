const { errors } = require('@strapi/utils');
const tooltipUid = 'api::link-tooltip.link-tooltip';

async function readPublishedTooltips(strapi) {
  const page = await strapi.documents(tooltipUid).findFirst({
    status: 'published',
    populate: { items: { populate: { image: { fields: ['url', 'alternativeText'] } } } },
  });
  return page?.items ?? [];
}

async function validateTooltipIds(context, next) {
  if (context.uid === tooltipUid && ['create', 'update'].includes(context.action)) {
    const ids = new Set();
    for (const item of context.params.data?.items || []) {
      if (!item.identifier) continue;
      if (ids.has(item.identifier)) {
        throw new errors.ValidationError('Każdy dymek musi mieć inny identyfikator.');
      }
      ids.add(item.identifier);
    }
  }
  return next();
}

module.exports = { tooltipUid, readPublishedTooltips, validateTooltipIds };
