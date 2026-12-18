const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readPublishedTooltips, tooltipUid, validateTooltipIds } = require('../src/utils/link-tooltips');

test('only published tooltip configuration is used, including the image', async () => {
  const items = [{ identifier: 'starozytnaAsyria', name: 'Starożytna Asyria' }];
  const strapi = {
    documents(uid) {
      assert.equal(uid, tooltipUid);
      return {
        async findFirst({ status, populate }) {
          assert.equal(status, 'published');
          assert.ok(populate.items.populate.image.fields.includes('url'));
          return { items };
        },
      };
    },
  };
  assert.deepEqual(await readPublishedTooltips(strapi), items);
  assert.deepEqual(await readPublishedTooltips({ documents: () => ({ findFirst: async () => null }) }), []);
});

test('rejects duplicate identifiers only in tooltip configuration', async () => {
  const params = { data: { items: [{ identifier: 'a' }, { identifier: 'a' }] } };
  const ctx = { uid: tooltipUid, action: 'update', params };
  const next = () => true;
  await assert.rejects(validateTooltipIds(ctx, next), /inny identyfikator/);
  assert.equal(await validateTooltipIds({ ...ctx, uid: 'api::article.article' }, next), true);
  params.data.items[1].identifier = 'b';
  assert.equal(await validateTooltipIds(ctx, next), true);
});
