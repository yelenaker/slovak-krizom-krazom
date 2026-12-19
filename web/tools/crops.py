"""Cuts the book's illustrations into web/books/<LEVEL>/img/ and writes books/<LEVEL>/pics.js.

Every illustration in the PDF is its own image object, so a picture is addressed
as 'page-index': the index-th image on that PDF page (page.get_image_info()).
Find indexes for a new lesson:   python web/tools/crops.py --list A1 32 45
(prints page-index + nearby words), add  name: 'page-index'  lines below, then run:
                                 python web/tools/crops.py
A name is either a Slovak word/phrase (the site shows the picture wherever that
word appears) or a picture id used in book.js (img: 'l2-carlo', frames 'l1-f7').
"""
import sys
import unicodedata
from pathlib import Path
import fitz

ROOT = Path(__file__).resolve().parents[2]

PICS = {
    'A1': {
        # lesson 1 — comics: l1-f<frame number in the book>
        'l1-characters': '5-1',
        'l1-f1': '5-2', 'l1-f2': '5-3', 'l1-f3': '5-4', 'l1-f4': '5-5', 'l1-f5': '5-6',
        'l1-f6': '6-2', 'l1-f7': '6-3', 'l1-f8': '6-8', 'l1-f9': '6-4', 'l1-f10': '6-6', 'l1-f11': '6-9',
        'l1-f12': '6-5', 'l1-f13': '6-7', 'l1-f14': '6-11',
        'l1-f15': '7-2', 'l1-fA': '7-5', 'l1-fB': '7-6', 'l1-fC': '7-7',
        'l1-f16': '7-4', 'l1-f17': '7-11', 'l1-f18': '7-14', 'l1-f19': '7-9', 'l1-f20': '7-10', 'l1-f21': '7-15',
        'l1-f22': '7-12', 'l1-f23': '7-13', 'l1-f24': '7-16', 'l1-f25': '8-3', 'l1-f26': '8-4',
        'l1-e01A': '8-6', 'l1-e01B': '8-7', 'l1-e01C': '8-10', 'l1-e01D': '8-8', 'l1-e01E': '8-9', 'l1-e01F': '8-11',
        # lesson 1 — picture words
        'električka': '9-1', 'káva': '9-2', 'dom': '9-5', 'učiteľ': '9-6',
        'byt': '10-1', 'rýchlik': '10-3', 'biť': '10-4', 'byť': '10-8', 'vír': '10-9', 'výr': '10-11', 'mäso': '10-13',
        'sud': '11-1', 'súd': '11-3', 'vila': '11-4', 'chyba': '11-2', 'chýba': '11-10', 'zle': '11-5', 'zlé': '11-6', 'dóm': '11-8',
        'Vianoce': '12-1', 'čierny': '12-2', 'novšiu informáciu': '12-3', 'stôl': '12-4', 'rad': '12-5', 'mesto': '12-6',
        'riad': '12-7', 'miesto': '12-8', 'podá': '12-9', 'pôda': '12-10',
        'autobus': '13-1', 'cukor': '13-4', 'čaj': '13-2', 'dvere': '13-5', 'ďakovať': '13-6', 'schôdza': '13-7',
        'džús': '13-8', 'film': '13-9', 'gitara': '13-10', 'hotel': '13-11', 'chlieb': '13-12', 'jablko': '13-13', 'stĺp': '13-14',
        'Strč prst skrz krk.': '13-15',
        'ľad': '14-1', 'mlieko': '14-2', 'cena': '14-3', 'koňak': '14-4', 'pohár': '14-5', 'rádio': '14-6', 'mŕtvy': '14-7',
        'tričko': '14-8', 'syr': '14-9', 'výťah': '14-10', 'šunka': '14-11', 'voda': '14-12', 'whisky': '14-13', 'taxík': '14-14',
        'zmrzlina': '14-15', 'žena': '14-16',
        'chodiť': '15-5', 'rak': '15-6', 'prať': '15-8', 'diéta': '15-11', 'zem': '15-12', 'tankovať': '15-17',
        # lesson 2
        'l2-registracia': '19-1', 'z Nemecka': '19-2', 'lekár': '19-3', 'zo Slovenska': '19-4', 'študovať': '19-5',
        'l2-johanna-zuzana': '20-4', 'l2-robert': '20-2', 'brat': '20-6', 'sestra': '20-7',
        'l2-robert-johanna': '21-2', 'pracovať': '21-3', 'Učiteľ učí.': '21-4', 'Študent sa učí.': '21-5',
        'l2-carlo': '22-1', 'Kto je to?': '22-3', 'kolega': '22-5', 'kamarát': '22-6',
        'muž': '23-1', 'slobodný': '23-5', 'ženatý': '23-6',
        'l2-krajiny': '25-2', 'l2-petra-gianni': '31-1', 'l2-jana-renata': '31-2',
    },
}


def slug(name):
    s = unicodedata.normalize('NFKD', name).encode('ascii', 'ignore').decode()
    return ''.join(c if c.isalnum() else '-' for c in s).strip('-')


def boxes(page):
    W = page.rect.width
    return {k: r for k, i in enumerate(page.get_image_info())
            if (r := fitz.Rect(i['bbox']) & page.rect).width < W * 0.9 and r.width * r.height >= 1500}


if __name__ == '__main__':
    if sys.argv[1:2] == ['--list']:
        lvl, a, b = sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
        doc = fitz.open(ROOT / lvl / f'{lvl}.pdf')
        for p in range(a, b + 1):
            pg = doc[p - 1]
            ws = pg.get_text('words')
            for k, r in boxes(pg).items():
                c = (r.tl + r.br) / 2
                near = sorted(ws, key=lambda w: abs((w[0] + w[2]) / 2 - c.x) * .6 + abs((w[1] + w[3]) / 2 - c.y))[:4]
                print(f'{p}-{k}', ' '.join(w[4] for w in near))
        sys.exit()
    for lvl, pics in PICS.items():
        doc = fitz.open(ROOT / lvl / f'{lvl}.pdf')
        out = ROOT / 'web' / 'books' / lvl / 'img'
        out.mkdir(parents=True, exist_ok=True)
        lines, files = [], set()
        for name, ref in pics.items():
            p, k = map(int, ref.split('-'))
            pg = doc[p - 1]
            f, n = slug(name) + '.jpg', 1
            while f in files:  # byt / byť, sud / súd … differ only by diacritics
                n += 1
                f = f'{slug(name)}-{n}.jpg'
            files.add(f)
            pg.get_pixmap(dpi=200, clip=boxes(pg)[k] + (-2, -2, 2, 2)).save(out / f, jpg_quality=80)
            lines.append(f'  "{name}": "{f}",')
        (ROOT / 'web' / 'books' / lvl / 'pics.js').write_text(
            '// generated by web/tools/crops.py: picture name → file in img/\n'
            f'PICS("{lvl}", {{\n' + '\n'.join(lines) + '\n});\n', encoding='utf-8')
        print(lvl, len(pics), 'pictures')
