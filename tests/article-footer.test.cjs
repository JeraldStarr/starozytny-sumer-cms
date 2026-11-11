const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { extractFooter, migrateArticleFooters } = require('../src/utils/migrate-article-footer');
const html = fs.readFileSync(path.join(__dirname, 'fixtures/legacy-ur.html'), 'utf8');

test('extracts dates and bibliography while retaining all illustration links', () => {
 const data = extractFooter(html);
 assert.deepEqual(data.dates, { firstPublished: '2010-09-30', contentUpdated: '2026-09-17' });
 assert.equal((data.sources.match(/<li>/g) || []).length, 2);
 assert.equal((data.illustrationSources.match(/<li>/g) || []).length, 9);
 assert(data.sources.includes('<cite>Ur: The City of the Moon God</cite>'));
 assert(data.illustrationSources.includes('https://pl.wikipedia.org/wiki/Enheduanna'));
 assert(!data.bodyHtml.includes('article-footer'));
 assert.equal(data.bodyHtml, html.slice(0, html.indexOf('<footer')).trimEnd());
});

test('leaves unfamiliar or already migrated structures alone', () => {
 assert.equal(extractFooter('<p>Text only</p>'), null);
 assert.equal(extractFooter(html.replace('</footer>', '<p>Extra author content</p></footer>')), null);
 assert.equal(extractFooter(html.replace('datetime="2010-09-30"', 'datetime="unknown"')), null);
});

test('only updates missing draft footer fields and never publishes', async () => {
 const writes = [];
 const service = {
  async findMany(options) { assert.equal(options.status, 'draft'); return [{documentId:'ur',bodyHtml:html}, {documentId:'custom',bodyHtml:html,sources:'Custom bibliography'}]; },
  async update(options) { writes.push(options); },
 };
 await migrateArticleFooters({documents: () => service});
 assert.equal(writes.length, 1);
 assert.equal(writes[0].documentId, 'ur');
 assert.equal(writes[0].status, undefined);
 assert.equal(extractFooter(writes[0].data.bodyHtml), null);
});
