"""Download TWINZY flat face cushion (扇子形). KKengEE fixed; Li-Li–NAong shifted one JAN step."""
from __future__ import annotations

import shutil
import tempfile
import urllib.request
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "src" / "data" / "img"
UA = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"}

JAN_URLS = [
    "https://cdn.shopify.com/s/files/1/0537/6835/6036/files/4570192825737_01_1d85fc09-5b44-4dfb-88e1-30237c3f79f9.jpg?v=1754586069",
    "https://cdn.shopify.com/s/files/1/0537/6835/6036/files/4570192825744_01_d2e9871c-ef6c-40da-a35c-aefa2bbfd461.jpg?v=1754586072",
    "https://cdn.shopify.com/s/files/1/0537/6835/6036/files/4570192825751_01_a70af6f4-f0c4-4bf7-abfe-5551a77a3980.jpg?v=1754586074",
    "https://cdn.shopify.com/s/files/1/0537/6835/6036/files/4570192825768_01_1_92a03b6d-493f-48e9-a8e3-c46612e837eb.jpg?v=1754586077",
    "https://cdn.shopify.com/s/files/1/0537/6835/6036/files/4570192825775_01.jpg?v=1716522235",
]

# KKengEE: JAN[0] only. Others shifted (−1 vs wrong +1 lineup).
JAN_BY_CHAR = {
    "KKengEE": 0,
    "Li-Li": 0,
    "RyuJJi": 1,
    "RyeoWoo": 2,
    "NAong": 3,
}

_SLUG = {
    "KKengEE": "kkengee",
    "Li-Li": "lili",
    "RyuJJi": "ryujji",
    "RyeoWoo": "ryeowoo",
    "NAong": "naong",
}

_VARIANTS = ("original_plush_2024", "mini_plush_2024", "onair_2025", "tour_2025")


def download_png(url: str, dest: Path) -> None:
    req = urllib.request.Request(url, headers=UA)
    data = urllib.request.urlopen(req, timeout=60).read()
    with tempfile.NamedTemporaryFile(suffix=".jpg", delete=False) as tmp:
        tmp.write(data)
        tmp_path = Path(tmp.name)
    Image.open(tmp_path).save(dest, format="PNG", optimize=True)
    tmp_path.unlink(missing_ok=True)


def dest_for(slug: str, variant: str) -> Path:
    if variant == "original_plush_2024":
        return OUT / f"twinzy_{slug}_original_plush_2024.png"
    return OUT / f"twinzy_{slug}_{variant}.png"


def main() -> None:
    kk = _SLUG["KKengEE"]
    url0 = JAN_URLS[0]
    for v in _VARIANTS:
        download_png(url0, dest_for(kk, v))

    for name in ("Li-Li", "RyuJJi", "RyeoWoo", "NAong"):
        slug = _SLUG[name]
        url = JAN_URLS[JAN_BY_CHAR[name]]
        if name == "Li-Li":
            for v in _VARIANTS:
                shutil.copy2(dest_for(kk, v), dest_for(slug, v))
            continue
        for v in _VARIANTS:
            download_png(url, dest_for(slug, v))
        print(name, JAN_BY_CHAR[name])


if __name__ == "__main__":
    main()