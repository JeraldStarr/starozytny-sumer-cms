"""Generate the project's ŠAR₂ variant with fontTools and Brotli (run from CMS root)."""
from pathlib import Path
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen

# Original wedge drawing based on grafika/zdjecia/liczby/3600.gif.
pen = TTGlyphPen(None)
empty = pen.glyph()
for x, top, half, base in [(210, 730, 155, 330), (510, 730, 155, 330),
                           (810, 730, 155, 330), (510, 325, 300, -110)]:
    pen.moveTo((x - half, top))
    pen.lineTo((x + half, top))
    pen.qCurveTo((x + 36, top - 108), (x + 23, base))
    pen.lineTo((x - 23, base))
    pen.qCurveTo((x - 36, top - 108), (x - half, top))
    pen.closePath()

font = FontBuilder(1000, isTTF=True)
font.font.recalcTimestamp = False
font.font['head'].created = font.font['head'].modified = 3869942400
font.setupGlyphOrder(['.notdef', 'shar2'])
font.setupCharacterMap({0x122B9: 'shar2'})
font.setupGlyf({'.notdef': empty, 'shar2': pen.glyph()})
font.setupHorizontalMetrics({'.notdef': (500, 0), 'shar2': (1020, 55)})
font.setupHorizontalHeader(ascent=1596, descent=-690)
font.setupNameTable(dict(familyName='Sumer Shar2', styleName='Regular',
                         fullName='Sumer Shar2 Regular', psName='SumerShar2-Regular'))
font.setupOS2(sTypoAscender=1596, sTypoDescender=-690, usWinAscent=1596, usWinDescent=690)
font.setupPost()
font.font.flavor = 'woff2'
font.save(Path('src/admin/fonts/cuneiform/SumerShar2.woff2'))
