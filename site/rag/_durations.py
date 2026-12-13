import os
import re
from pathlib import Path

from moviepy import VideoFileClip

base = Path(__file__).resolve().parents[2]
videos = sorted((base / "Guia Fácil").glob("*.mp4"))
total = 0.0
rows = []
for f in videos:
    try:
        with VideoFileClip(str(f)) as clip:
            d = clip.duration or 0
    except Exception as exc:  # noqa: BLE001
        d = 0
        print("erro", f.name, exc)
    total += d
    rows.append((d, f.name))

rows.sort(reverse=True)
print("videos:", len(rows), "duracao total:", round(total / 60, 1), "min")
print("cpu:", os.cpu_count())
print("maiores:")
for d, name in rows[:5]:
    print(f"  {d/60:5.1f} min  {name}")
print("menores:")
for d, name in rows[-5:]:
    print(f"  {d/60:5.1f} min  {name}")
