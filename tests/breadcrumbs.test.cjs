const test = require('node:test');
const assert = require('node:assert/strict');
const { parseBreadcrumbs, migrateBreadcrumbs } = require('../src/utils/migrate-breadcrumbs');

test('imports the Ur trail without the sitemap link', () => {
 const seed = require('../seed/ur.json');
 assert.deepEqual(parseBreadcrumbs(seed.breadcrumbsHtml), seed.breadcrumbs);
});

test('decodes labels and excludes unsafe URLs', () => {
 assert.deepEqual(parseBreadcrumbs('<a href="/">A &amp; B</a> &gt;&gt; <a href="javascript:alert(1)">Bad</a> &gt;&gt; Ur'), [{label:'A & B',href:'/'},{label:'Ur'}]);
});

test('migrates only missing draft lists, without publishing or changing body', async () => {
 const updates = [];
 const api = {
  async findMany(options) {
   assert.equal(options.status, 'draft');
   return [{documentId:'missing',breadcrumbsHtml:'<a href="/">Home</a> &gt;&gt; Ur'}, {documentId:'done',breadcrumbs:[{label:'Custom'}],breadcrumbsHtml:'<a href="/">Home</a>'}];
  },
  async update(options) { updates.push(options); },
 };
 await migrateBreadcrumbs({ documents: () => api });
 assert.equal(updates.length, 1);
 assert.deepEqual(updates[0], {documentId:'missing',data:{breadcrumbs:[{label:'Home',href:'/'},{label:'Ur'}]}});
});
