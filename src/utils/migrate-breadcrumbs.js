const decode = value => value.replace(/&#(x[0-9a-f]+|[0-9]+);|&(amp|quot|apos|lt|gt|nbsp);/gi, (match, numeric, named) => {
  if (numeric) return String.fromCodePoint(numeric[0].toLowerCase() === 'x' ? parseInt(numeric.slice(1), 16) : parseInt(numeric, 10));
  return { amp: '&', quot: '"', apos: "'", lt: '<', gt: '>', nbsp: ' ' }[named.toLowerCase()];
});
const text = html => decode(html.replace(/<[^>]*>/g, '')).replace(/\s+/g, ' ').trim();
function parseBreadcrumbs(html) {
  const content = html.replace(/<p\b[^>]*class=["']sitemap["'][^>]*>[\s\S]*?<\/p>/gi, '');
  const matches = [...content.matchAll(/<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)];
  const crumbs = matches.filter(m => /^\/(?!\/)/.test(m[1])).map(m => ({ label: text(m[2]), href: decode(m[1]) }));
  const last = matches.at(-1);
  if (last) {
    const label = text(content.slice(last.index + last[0].length)).replace(/^[>\s]+/, '');
    if (label) crumbs.push({ label });
  }
  return crumbs;
}
async function migrateBreadcrumbs(strapi) {
  // Only drafts are amended. Never publish a draft or overwrite an existing list.
  const documents = await strapi.documents('api::article.article').findMany({ status: 'draft', populate: ['breadcrumbs'] });
  for (const article of documents) {
    if (article.breadcrumbs?.length || !article.breadcrumbsHtml) continue;
    const breadcrumbs = parseBreadcrumbs(article.breadcrumbsHtml);
    if (breadcrumbs.length) await strapi.documents('api::article.article').update({ documentId: article.documentId, data: { breadcrumbs } });
  }
}
module.exports = { parseBreadcrumbs, migrateBreadcrumbs };
