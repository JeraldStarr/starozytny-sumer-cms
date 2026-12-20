const { test } = require('node:test');
const assert = require('node:assert/strict');

test('special character groups insert individual Unicode symbols with unique titles', async () => {
  const { characterOrder, sumerianCharacters } = await import('../src/admin/sumerian-characters.js');
  const groups = new Map();
  const palette = { addItems: (name, items) => groups.set(name, items) };
  sumerianCharacters({ plugins: { get: name => name === 'SpecialCharacters' && palette } });
  assert.deepEqual([...groups.keys()], characterOrder);
  const items = [...groups.values()].flat();
  assert.equal(new Set(items.map(item => item.title)).size, items.length);
  for (const { character, title } of items) {
    assert.equal(Array.from(character).length, 1);
    assert.ok(title.endsWith('U+' + character.codePointAt(0).toString(16).toUpperCase().padStart(4, '0')));
  }
  for (const [group, sample] of [
    ['Sumeryjskie znaki liczbowe', '𒁹𒌋𒀸𒊹'],
    ['Schematy znaków liczbowych', '◯○'],
    ['Sumeryjskie znaki klinowe', '𒀭𒈗'],
    ['Znaki transliteracyjne', 'šḫ₂ᵈ'],
  ]) {
    for (const symbol of sample) assert.ok(groups.get(group).some(item => item.character === symbol));
  }
});
