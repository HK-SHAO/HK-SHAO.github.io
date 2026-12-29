# /// script
# requires-python = ">=3.13"
# dependencies = ["fonttools[woff]==4.69.1"]
# ///
"""从梦源字体裁出标题字形。先构建站点，再运行 uv run scripts/subset-fonts.py ~/Library/Fonts"""

import json
import re
from argparse import ArgumentParser
from html import unescape
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parent.parent
OUTPUT = ROOT / "src/assets/fonts"
FAMILIES = {
    "site": ("Dream Han Sans", "DreamHanSans-W27.ttc"),
    "voxpool": ("Dream Han Sans", "DreamHanSans-W27.ttc"),
    "articles": ("Dream Han Sans", "DreamHanSans-W27.ttc"),
    "serif": ("Dream Han Serif", "DreamHanSerif-W24.ttc"),
}
GROUPS = {
    "serif": re.compile(r"^(isle|musicbox)/"),
    "voxpool": re.compile(r"^voxpool/"),
    "articles": re.compile(r"^((blog|works)/[^/]+|resume)/"),
}
TITLE = re.compile(r'<(h[12]\b|\w+(?=[^>]*class="[^"]*\bdisplay\b))[^>]*>(.*?)</\1>', re.S)
ASCII = {chr(code) for code in range(0x20, 0x7F)}

parser = ArgumentParser(description=__doc__)
parser.add_argument("fonts", type=Path)
folder = parser.parse_args().fonts

charset = {name: set() for name in FAMILIES}
for page in (ROOT / "dist").rglob("*.html"):
    path = page.relative_to(ROOT / "dist").as_posix()
    name = next((name for name, pattern in GROUPS.items() if pattern.match(path)), "site")
    for _, title in TITLE.findall(page.read_text(encoding="utf-8")):
        charset[name] |= set(unescape(re.sub(r"<[^>]+>", "", title)))
charset["site"] |= ASCII
charset["serif"] |= ASCII
charset["voxpool"] -= charset["site"]
charset["articles"] -= charset["site"] | charset["voxpool"]

faces = []
for name, (family, source) in FAMILIES.items():
    font = TTFont(folder / source, fontNumber=0)
    options = subset.Options(flavor="woff2", layout_features=["kern", "palt", "locl"])
    options.drop_tables += ["BASE"]
    cutter = subset.Subsetter(options)
    cutter.populate(text="".join(charset[name]))
    cutter.subset(font)
    subset.save_font(font, OUTPUT / f"{name}.woff2", options)
    print(name, len(charset[name]), (OUTPUT / f"{name}.woff2").stat().st_size)
    codes = ", ".join(f"U+{code:04X}" for code in sorted(map(ord, charset[name])) if code > 0x7E)
    span = f"{'U+0020-007E, ' if ' ' in charset[name] else ''}{codes}"
    faces.append(
        f"""@font-face {{
  font-family: "{family}";
  src: url("../assets/fonts/{name}.woff2") format("woff2");
  font-weight: 900;
  font-display: swap;
  unicode-range: {span};
}}
"""
    )

(ROOT / "src/styles/fonts.css").write_text("".join(faces), encoding="utf-8")
characters = {name: "".join(sorted(chars - ASCII)) for name, chars in charset.items()}
(OUTPUT / "charset.json").write_text(json.dumps(characters, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
