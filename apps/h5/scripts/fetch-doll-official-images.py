"""
Download verified WDZY / TWINZY product photos into src/data/img/ and point the catalog at them.
Products without a verified photo get the face-cushion image and `imagePlaceholder: true`.
Run: python scripts/fetch-doll-official-images.py
"""
import io
import json
import urllib.request
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
IMG_DIR = ROOT / 'src' / 'data' / 'img'
CATALOG = ROOT / 'src' / 'data' / 'wdzy_twinzy_catalog.json'

WDZY_CHARS = ['HATT', 'LYA', 'TUK', 'CHUNG_EE', 'CABBIT']
TWINZY_CHARS = ['KKengEE', 'Li-Li', 'RyuJJi', 'RyeoWoo', 'NAong']
MAX_SIDE = 900
JYPJ = 'https://cdn.shopify.com/s/files/1/0537/6835/6036/files/{}.jpg'

SKJ = 'https://www.sk-japan.co.jp/wp-content/uploads/2021/11/{}.jpg'
KSTARMX = 'https://cdn.shopify.com/s/files/1/2490/6412/products/{}.jpg'
TOTEMO = 'https://cdn.shopify.com/s/files/1/1215/1636/files/{}.jpg'
SEGA_VOL1 = 'https://dtimes.jp/wp-content/uploads/2022/11/main-41.jpg'
SEGA_VOL2 = 'https://dtimes.jp/wp-content/uploads/2022/11/sub1-30.jpg'
SEGA_HEART = 'https://dtimes.jp/wp-content/uploads/2022/11/sub2-31.jpg'


def skj(*jans):
    return [(SKJ.format(f'454481505{j}'), None) for j in jans]


# product id -> (filename pattern, [(url, crop box) per character in CHARS order])
SOURCES = {
    # LINE FRIENDS KR plush doll (retail photos with official tags)
    'wdzy_plush_doll_2021': ('wdzy_{}_plush_2021.png', [
        (TOTEMO.format('81aa8d766dff4b25186c4f42f94cfa57'), None),
        (TOTEMO.format('8bbf761aefe52e7d963b2a8c66554872'), None),
        (TOTEMO.format('8eeed2306ac362bcbb1eb46fd69eb0d6'), None),
        (TOTEMO.format('92f292330b06caea7e25ab45b8ef24df'), None),
        (TOTEMO.format('85db4b6a243f1b3a1c228333a87db33a'), None),
    ]),
    # LINE FRIENDS KR plush keyring
    'wdzy_keyring_2021': ('wdzy_{}_keyring_2021.png', [
        (KSTARMX.format('A8A42048-38DB-4C6B-9758-CCC02340DA5C'), None),
        (KSTARMX.format('0A12F378-B2AA-4EED-B096-BCE2921BA01E'), None),
        (KSTARMX.format('891596E1-4789-47B1-B9E8-70293CF9BE00'), None),
        (KSTARMX.format('E050B7B0-49F9-470E-93BA-52E5FF224FCF'), None),
        (KSTARMX.format('8BED603B-11DD-43DE-ABC5-225B055BFA0D'), None),
    ]),
    # SK Japan (official JP licensee), images named by JAN
    'wdzy_jp_keyring_2021': ('wdzy_{}_jp_ballchain_2021.png', skj(6242, 6259, 6266, 6273, 6280)),
    'wdzy_jp_plush_2021': ('wdzy_{}_jp_plush_s_2021.png', skj(6297, 6303, 6310, 6327, 6334)),
    'wdzy_pillow_2021': ('wdzy_{}_jp_cushion_2021.png', skj(6341, 6358, 6365, 6372, 6389)),
    'wdzy_jp_pass_case_2021': ('wdzy_{}_jp_pass_case_2021.png', skj(6426, 6433, 6440, 6457, 6464)),
    'wdzy_jp_cosmetic_pouch_2021': ('wdzy_{}_jp_pouch_2021.png', skj(6471, 6488, 6495, 6501, 6518)),
    # SEGA prize press photos are group shots; crop one character each
    'wdzy_sega_1_2022': ('wdzy_{}_sega_sitting_2022.png', [
        (SEGA_VOL1, (0, 390, 300, 780)),
        (SEGA_VOL1, (320, 200, 640, 620)),
        (SEGA_VOL1, (660, 380, 980, 780)),
        (SEGA_VOL2, (40, 230, 580, 820)),
        (SEGA_VOL2, (560, 240, 1000, 820)),
    ]),
    # single design featuring all five characters
    'wdzy_sega_pillow_2022': ('wdzy_sega_heart_cushion_2022.png', [(SEGA_HEART, None)] * 5),
}

TWINZY_SOURCES = {
    # JYP JAPAN store: BABY TWINZY SITTING BAG CHARM (TUNNEL VISION tour MD, iz26-tnl-0047)
    'twinzy_baby_sitting_bag_charm_2026': ('twinzy_{}_baby_sitting_charm_2026.png', [
        (JYPJ.format('1-01_59abba15-32c1-413a-b28d-c77f09808ee3'), None),
        (JYPJ.format('2-01_c7f08716-27ed-4944-87a8-f7f159f8d29d'), None),
        (JYPJ.format('3-01_466e73fd-e372-4c70-b218-5fc45b37d454'), None),
        (JYPJ.format('4-01_7239ae63-8799-42d8-a981-51604e22147f'), None),
        (JYPJ.format('5-01_04cae5c3-f184-47a4-8be3-fd0f41f6d7a6'), None),
    ]),
}

# No verified photo yet: show the face cushion and flag for replacement.
WDZY_PLACEHOLDER_FILE = 'wdzy_{}_jp_cushion_2021.png'
WDZY_PLACEHOLDERS = [
    'wdzy_phone_case_2021',
    'wdzy_jp_phone_stand_2021',
    'wdzy_jp_coin_purse_2021',
    'wdzy_jp_drawstring_2021',
    'wdzy_jp_eco_bag_2021',
    'wdzy_sega_2_2022',
    'wdzy_sega_3_2022',
    'wdzy_sega_cosmetic_2022',
]
TWINZY_PLACEHOLDER_FILE = 'twinzy_{}_picket_case_2024.png'
TWINZY_PLACEHOLDERS = [
    'twinzy_lying_plush_2024',
    'twinzy_keyring_sitting_2025',
    'twinzy_hello_kitty_bag_charm_2025',
    'twinzy_micro_plush_2025',
    'twinzy_sitting_plush_2026',
    'twinzy_ball_keyring_2026',
    'twinzy_secret_face_keyring_2026',
    'twinzy_twin_plush_2026',
    'twinzy_hug_plush_2026',
    'twinzy_voice_plush_2026',
]

_cache = {}


def fetch(url: str) -> bytes:
    if url not in _cache:
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
        _cache[url] = urllib.request.urlopen(req, timeout=30).read()
    return _cache[url]


def save(url: str, box, dest: Path) -> None:
    im = Image.open(io.BytesIO(fetch(url))).convert('RGB')
    if box:
        im = im.crop(box)
    im.thumbnail((MAX_SIDE, MAX_SIDE))
    im.save(dest, 'PNG', optimize=True)


def char_of(member) -> str:
    return (member.get('character') or member.get('twinzyName') or '').upper()


def file_key(char: str) -> str:
    return char.lower().replace('-', '')


def set_member_image(product, char: str, filename: str) -> None:
    member = next(m for m in product['members'] if char_of(m) == char.upper())
    member['filename'] = filename
    member['image'] = f'img/{filename}'


def apply_sources(products, sources, chars) -> None:
    for product_id, (pattern, items) in sources.items():
        product = products[product_id]
        for char, (url, box) in zip(chars, items):
            filename = pattern.format(file_key(char)) if '{}' in pattern else pattern
            save(url, box, IMG_DIR / filename)
            set_member_image(product, char, filename)
            print(f'OK {product_id} {char} -> {filename}')
        product['image'] = f"img/{product['members'][0]['filename']}"
        product.pop('imagePlaceholder', None)


def main() -> None:
    catalog = json.loads(CATALOG.read_text(encoding='utf8'))
    wdzy = {p['id']: p for p in catalog['wdzy']}
    twinzy = {p['id']: p for p in catalog['twinzy']}

    apply_sources(wdzy, SOURCES, WDZY_CHARS)
    apply_sources(twinzy, TWINZY_SOURCES, TWINZY_CHARS)

    for product_id in WDZY_PLACEHOLDERS:
        product = wdzy[product_id]
        for char in WDZY_CHARS:
            set_member_image(product, char, WDZY_PLACEHOLDER_FILE.format(file_key(char)))
        product['image'] = f"img/{product['members'][0]['filename']}"
        product['imagePlaceholder'] = True
        print(f'PLACEHOLDER {product_id}')

    for product_id in TWINZY_PLACEHOLDERS:
        product = twinzy[product_id]
        for char in TWINZY_CHARS:
            set_member_image(product, char, TWINZY_PLACEHOLDER_FILE.format(file_key(char)))
        product['image'] = f"img/{product['members'][0]['filename']}"
        product['imagePlaceholder'] = True
        print(f'PLACEHOLDER {product_id}')

    CATALOG.write_text(json.dumps(catalog, ensure_ascii=False, indent=2) + '\n', encoding='utf8')


if __name__ == '__main__':
    main()
