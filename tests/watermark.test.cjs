const test = require('node:test');
const assert = require('node:assert/strict');
const {extractWatermark, extractFooterWatermark, migrateWatermarks} = require('../src/utils/migrate-watermarks');
const lead = '<h1>Ur</h1><p class="wstep">Wstęp <strong>ważny</strong></p>';

test('extracts only the small watermark immediately after the lead', () => {
 const html = lead + '<img class="malyDingir" src="/grafika/dingir.gif" alt="Szyk &amp; symbol"><p>Tekst</p><img class="dingir" src="/grafika/dingir.gif">';
 const result = extractWatermark(html);
 assert.equal(result.src,'/grafika/dingir.gif');assert.equal(result.alt,'Szyk & symbol');
 assert.equal(result.bodyHtml,lead+'<p>Tekst</p><img class="dingir" src="/grafika/dingir.gif">');
});
test('supports the figure wrapper created by CKEditor', () => {
 const result=extractWatermark(lead+'<figure class="image malyDingir"><img src="/grafika/dingir.gif" alt="Opis"></figure><p>Tekst</p>');
 assert.equal(result.alt,'Opis');assert.equal(result.bodyHtml,lead+'<p>Tekst</p>');
});
test('leaves ordinary images, later watermarks and missing leads alone', () => {
 assert.equal(extractWatermark(lead+'<img src="/photo.jpg"><p>Tekst</p>'),null);
 assert.equal(extractWatermark(lead+'<p>Tekst</p><img class="malyDingir" src="/grafika/dingir.gif">'),null);
 assert.equal(extractWatermark('<p>Tekst</p><img class="malyDingir" src="/grafika/dingir.gif">'),null);
});
test('does not overwrite a manually configured component', async () => {
 let writes=0;
 await migrateWatermarks({documents:()=>({findMany:async options=>{assert.equal(options.status,'draft');return [{watermark:{image:{id:1}},bodyHtml:lead}];},update:async()=>{writes++;}})});
 assert.equal(writes,0);
});

test('supports an image-only paragraph without removing following text', () => {
 const result=extractWatermark(lead+'<p><img class="malyDingir" src="/grafika/dingir.gif" alt="Opis"></p><p>Tekst</p>');
 assert.equal(result.alt,'Opis');assert.equal(result.bodyHtml,lead+'<p>Tekst</p>');
});

const backToTop='<div class="gora_strony"><a href="#">góra strony</a></div>';
test('extracts the ending watermark while retaining the top link and dates', () => {
 const end='<br><br><p class="daty_zrodla">Daty i źródła</p>';
 const result=extractFooterWatermark(lead+backToTop+'<img class="dingir" src="/grafika/dingir.gif" alt="Znak końcowy">'+end);
 assert.equal(result.alt,'Znak końcowy');assert.equal(result.bodyHtml,lead+backToTop+end);
});
test('does not mistake the small watermark or ordinary images for the ending one', () => {
 assert.equal(extractFooterWatermark(backToTop+'<img class="malyDingir" src="/grafika/dingir.gif">'),null);
 assert.equal(extractFooterWatermark('<img class="dingir" src="/grafika/dingir.gif">'),null);
});
test('supports an ending watermark wrapped by CKEditor', () => {
 const result=extractFooterWatermark(backToTop+'<figure class="image dingir"><img src="/grafika/dingir.gif" alt="Opis"></figure>');
 assert.equal(result.bodyHtml,backToTop);assert.equal(result.alt,'Opis');
});
