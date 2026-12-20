// CKEditor uses the title as a global key across all character groups.
const numerals = [
  ['𒁹', 'DIŠ – klin pionowy (1)'], ['𒌋', 'U – hak (10)'], ['𒀸', 'AŠ – klin poziomy'],
  ['𒐕', 'GEŠ₂ (60)'], ['𒈨', 'ME (100)'], ['𒊹', 'ŠAR₂ (3600)'],
  ['𒈫', 'MIN (2)'],
  ...Array.from({ length: 7 }, (_, i) => [String.fromCodePoint(0x12408 + i), i + 3 + ' DIŠ']),
  ['𒎙', '2 U'], ['𒌍', '3 U'],
  ...Array.from({ length: 6 }, (_, i) => [String.fromCodePoint(0x1240f + i), i + 4 + ' U']),
  ...Array.from({ length: 8 }, (_, i) => [String.fromCodePoint(0x12400 + i), i + 2 + ' AŠ']),
];

const signs = [
  ['𒀀', 'A'], ['𒀭', 'AN / DINGIR'], ['𒁾', 'DUB'], ['𒂊', 'E'], ['𒂍', 'E₂'],
  ['𒂗', 'EN'], ['𒃲', 'GAL'], ['𒄀', 'GI'], ['𒅗', 'KA'], ['𒆠', 'KI'],
  ['𒆳', 'KUR'], ['𒇽', 'LU₂'], ['𒈗', 'LUGAL'], ['𒈬', 'MU'], ['𒉆', 'NAM'],
  ['𒎏', 'NIN'], ['𒊕', 'SAG'], ['𒌓', 'UD'], ['𒌨', 'UR'], ['𒌫', 'UR₂'],
];

const groups = {
  'Sumeryjskie znaki liczbowe': numerals,
  'Schematy znaków liczbowych': [['◯', 'Duże koło'], ['○', 'Małe koło']],
  'Sumeryjskie znaki klinowe': signs,
  'Znaki transliteracyjne': Array.from('šŠṣṢṭṬḫḪĝĜŋŊāĀēĒīĪūŪâÂêÊîÎûÛ×ʾ₀₁₂₃₄₅₆₇₈₉ₓᵈᵐ', char => [char, char]),
};

export const characterOrder = Object.keys(groups);

export function sumerianCharacters(editor) {
  const palette = editor.plugins.get('SpecialCharacters');
  for (const [group, entries] of Object.entries(groups)) {
    palette.addItems(group, entries.map(([character, label]) => ({
      character, title: label + ' · U+' + character.codePointAt(0).toString(16).toUpperCase().padStart(4, '0'),
    })));
  }
}
