import json
import re
from pathlib import Path

src = Path(__file__).resolve().parents[1] / "web" / "src" / "guides.ts"
text = src.read_text(encoding="utf-8")
items = re.findall(
    r'\{\s*"order": (\d+),\s*"title": "(.*?)",\s*"numero": (\d+),\s*"part": "(.*?)",\s*"file": "(.*?)"\s*\}',
    text,
)
print("total", len(items))
for order, title, numero, part, _file in items:
    suffix = f" [{part}]" if part else ""
    print(f"{int(order):02d} | #{int(numero):02d} | {title}{suffix}")
