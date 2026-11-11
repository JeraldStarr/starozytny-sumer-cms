// Migrate the legacy Ur footer only when its structure is fully understood.
const footerPattern = /<footer\b[^>]*\bclass=["'][^"']*\barticle-footer\b[^"']*["'][^>]*>[\s\S]*?<\/footer>/i;
function extractFooter(bodyHtml) {
  const footer = bodyHtml?.match(footerPattern)?.[0];
  if (!footer) return null;
  let remaining = footer;
  const data = {};
  const dates = footer.match(/<div\b[^>]*\bclass=["'][^"']*\barticle-dates\b[^"']*["'][^>]*>[\s\S]*?<\/div>/i)?.[0];
  if (dates) {
    const times = [...dates.matchAll(/<time\b[^>]*\bdatetime=["'](\d{4}-\d{2}-\d{2})["'][^>]*>[\s\S]*?<\/time>/gi)];
    if (times.length !== 2) return null;
    data.dates = { firstPublished: times[0][1], contentUpdated: times[1][1] };
    remaining = remaining.replace(dates, '');
  }
  for (const [className, field] of [['article-sources', 'sources'], ['article-illustrations', 'illustrationSources']]) {
    const pattern = new RegExp(`<section\\b[^>]*\\bclass=["'][^"']*\\b${className}\\b[^"']*["'][^>]*>([\\s\\S]*?)<\\/section>`, 'i');
    const match = footer.match(pattern);
    if (match) {
      data[field] = match[1].replace(/^\s*<h3\b[^>]*>[\s\S]*?<\/h3>/i, '').trim();
      remaining = remaining.replace(match[0], '');
    }
  }
  // Do not discard unrecognized content added by the author.
  if (remaining.replace(/<\/?footer\b[^>]*>/gi, '').trim() || !Object.keys(data).length) return null;
  return { ...data, bodyHtml: bodyHtml.replace(footer, '').trimEnd() };
}
async function migrateArticleFooters(strapi) {
  const service = strapi.documents('api::article.article');
  const drafts = await service.findMany({ status: 'draft', populate: ['dates'] });
  for (const draft of drafts) {
    if (draft.dates || draft.sources || draft.illustrationSources) continue;
    const data = extractFooter(draft.bodyHtml);
    if (data) await service.update({ documentId: draft.documentId, data });
  }
}
module.exports = { extractFooter, migrateArticleFooters };
