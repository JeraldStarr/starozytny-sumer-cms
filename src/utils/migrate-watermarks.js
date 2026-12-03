const fs = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');
const leadPattern = /<p\b[^>]*\bclass=["'][^"']*\bwstep\b[^"']*["'][^>]*>[\s\S]*?<\/p>/i;
const decode = s => s.replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
function extractImageFollowing(html, start, className) {
  const tail = html.slice(start);
  // CKEditor can wrap the original image in a figure and move its class there.
  const directMatch = tail.match(new RegExp(/^\s*(?:<img\b[^>]*\bclass=["'][^"']*\bWATERMARK_CLASS\b[^"']*["'][^>]*>|<(figure|span)\b[^>]*\bclass=["'][^"']*\bWATERMARK_CLASS\b[^"']*["'][^>]*>\s*(?:<a\b[^>]*>)?\s*<img\b[^>]*>\s*(?:<\/a>)?\s*<\/\1>)/i.source.replaceAll('WATERMARK_CLASS', className), 'i'));
  const wrappedImage = tail.match(new RegExp(/^\s*<(p|figure|span)\b[^>]*>\s*<img\b[^>]*\bclass=["'][^"']*\bWATERMARK_CLASS\b[^"']*["'][^>]*>\s*<\/\1>/i.source.replaceAll('WATERMARK_CLASS', className), 'i'));
  const match = directMatch || wrappedImage;
  if (!match) return null;
  const img = match[0].match(/<img\b[^>]*>/i)?.[0];
  const src = img?.match(/\bsrc=["']([^"']+)["']/i)?.[1];
  const alt = img?.match(/\balt=["']([^"']*)["']/i)?.[1] || '';
  if (!src) return null;
  return { src: decode(src), alt: decode(alt), bodyHtml: html.slice(0,start) + tail.slice(match[0].length) };
}
function extractWatermark(html) {
  const lead = html?.match(leadPattern);
  return lead ? extractImageFollowing(html, lead.index + lead[0].length, 'malyDingir') : null;
}
function extractFooterWatermark(html) {
  const links = [...(html || '').matchAll(/<(div|p)\b[^>]*\bclass=["'][^"']*\bgora_strony\b[^"']*["'][^>]*>[\s\S]*?<\/\1>/gi)];
  const link = links.at(-1);
  return link ? extractImageFollowing(html, link.index + link[0].length, 'dingir') : null;
}
async function findOrUploadImage(strapi, legacy, prefix = 'znak-wodny') {
  if (!/^\/?grafika\//.test(legacy.src)) return null;
  const publicDir = path.resolve(strapi.dirs.static.public);
  const filepath = path.resolve(publicDir, legacy.src.replace(/^\//,''));
  if (!filepath.startsWith(publicDir + path.sep)) return null;
  let bytes;
  try { bytes = await fs.readFile(filepath); } catch { return null; }
  const extension = path.extname(filepath).toLowerCase();
  const mimetype = {'.gif':'image/gif','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp'}[extension];
  if (!mimetype) return null;
  const name = prefix + '-' + crypto.createHash('sha256').update(bytes).digest('hex').slice(0,16) + extension;
  let image = await strapi.db.query('plugin::upload.file').findOne({where:{name}});
  if (!image) [image] = await strapi.plugin('upload').service('upload').upload({data:{fileInfo:{name,alternativeText:legacy.alt}},files:{filepath,originalFilename:name,mimetype,size:bytes.length}});
  return image;
}
async function migrateWatermarks(strapi) {
  const service = strapi.documents('api::article.article');
  const drafts = await service.findMany({status:'draft',populate:{watermark:{populate:['image']},footerWatermark:{populate:['image']}}});
  for (const draft of drafts) {
    let bodyHtml = draft.bodyHtml;
    const data = {};
    for (const [field, extract] of [['watermark',extractWatermark], ['footerWatermark',extractFooterWatermark]]) {
      if (draft[field]) continue;
      const legacy = extract(bodyHtml);
      if (!legacy) continue;
      const image = await findOrUploadImage(strapi, legacy);
      if (!image) continue;
      bodyHtml = legacy.bodyHtml;
      data[field] = {image:image.id,alt:legacy.alt};
    }
    if (Object.keys(data).length) await service.update({documentId:draft.documentId,data:{...data,bodyHtml}});
  }
}
module.exports = { findOrUploadImage, extractWatermark, extractFooterWatermark, migrateWatermarks };
