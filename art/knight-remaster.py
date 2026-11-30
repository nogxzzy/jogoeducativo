"""Refine the original four directional Björn cells without moving their silhouettes."""
from base64 import b64decode
from io import BytesIO
from pathlib import Path
import re

from PIL import Image, ImageDraw


ROOT = Path(__file__).resolve().parent
source = (ROOT.parent / "src" / "sprites.js").read_text()
encoded = re.search(r"'bjorn': 'data:image/png;base64,([^']+)'", source).group(1)
knight = Image.open(BytesIO(b64decode(encoded))).convert("RGBA")

# Coordinates are local to each of the four 64-pixel directional cells.
hair = [
    [(25, 16), (28, 14), (32, 14), (35, 16), (36, 19)],
    [(23, 16), (27, 14), (31, 14), (34, 16), (36, 18)],
    [(27, 18), (29, 15), (33, 14), (36, 15), (39, 17)],
    [(24, 17), (26, 14), (32, 14), (36, 16), (38, 19)],
]
ridges = [
    [[(23, 37), (26, 36), (29, 38)], [(36, 37), (38, 36), (41, 38)], [(30, 41), (33, 40), (35, 42)]],
    [[(29, 37), (31, 36), (35, 37)], [(28, 43), (31, 42), (33, 43)]],
    [[(27, 37), (30, 36), (34, 37)], [(33, 43), (35, 42), (38, 43)]],
    [[(23, 35), (25, 34), (28, 35)], [(37, 35), (39, 34), (41, 35)]],
]

for direction in range(4):
    offset = direction * 64
    cell = knight.crop((offset, 0, offset + 64, 64))
    pixels = cell.load()
    for y in range(33, 53):
        for x in range(15, 49):
            r, g, b, a = pixels[x, y]
            if a and g > r * 1.11 and g > b * 1.07:
                light = (g - 30) / 110
                pixels[x, y] = (max(22, min(112, int(37 + light * 48))),
                                max(35, min(159, int(59 + light * 66))),
                                max(31, min(142, int(55 + light * 66))), a)
    marks = Image.new("RGBA", cell.size)
    draw = ImageDraw.Draw(marks)
    draw.line(hair[direction], fill="#705340", width=1)
    draw.line(hair[direction][1:3], fill="#9d7957", width=1)
    for line in ridges[direction]:
        draw.line(line, fill="#ae8b60", width=1)
        draw.point(line[1], fill="#e2c18a")
    if direction == 0:
        draw.point((33, 44), fill="#a6bc9e")
        draw.point((33, 45), fill="#658b79")
    colors = marks.load()
    for y in range(64):
        for x in range(64):
            r, g, b, a = pixels[x, y]
            edge = colors[x, y]
            if a >= 200 and edge[3] and max(r, g, b) >= 41:
                pixels[x, y] = (*edge[:3], a)
    knight.paste(cell, (offset, 0))

knight.save(ROOT / "bjorn-remaster.png", optimize=True)
