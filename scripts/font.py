"""Optional. Subset the upstream Noto Sans JP variable font after editing Japanese signs.

    python -m pip install fonttools brotli
    python scripts/font.py /path/to/NotoSansJP.ttf /path/to/NotoSansKR.ttf

See SOURCES.md for the upstream file, checksum and license. The resulting
woff2 ships in src, so neither Python nor a download is needed to play.
"""
from pathlib import Path
import sys
from fontTools import subset
from fontTools.ttLib import TTFont

def build(source, region):
    files = [Path('index.html'), *sorted(Path('src').glob('*.js'))]
    text = ''.join(f.read_text(encoding='utf-8') for f in files)
    # Keep full-width numbers, ASCII and the kana alphabets too, for
    # dynamic departure destinations, clocks, platform and carriage IDs.
    required = {ord(c) for c in text if ord(c) >= 32}
    requested = required | set(range(32,127)) | set(range(0x3041,0x3100)) | set(range(0xff01,0xff9f+1))
    options = subset.Options()
    options.name_IDs += [13,14]
    options.layout_features += ['palt','vpal','vert']
    font = TTFont(source, recalcTimestamp=False)
    hangul = {cp for cp in requested if 0xac00 <= cp <= 0xd7af}
    requested = requested - hangul if region == "JP" else hangul
    missing = (required & requested) - set(font.getBestCmap())
    if missing:
        raise ValueError('Uncovered sign characters ' + ascii(''.join(map(chr,sorted(missing)))))
    part = subset.Subsetter(options=options)
    part.populate(unicodes=sorted(requested))
    part.subset(font)
    font.flavor = 'woff2'
    out=Path(f'src/Koenji-{region}.woff2')
    font.save(out)
    print('Wrote',out,len(font.getBestCmap()),'code points,',out.stat().st_size,'bytes.')

if __name__=='__main__':
    build(sys.argv[1], "JP")
    build(sys.argv[2], "KR")
