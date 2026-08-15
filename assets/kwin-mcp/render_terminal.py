#!/usr/bin/env python3
"""Render the real kwin-mcp doctor JSON output as a terminal-style PNG.

The JSON is genuine output from `kwin-mcp --doctor` (kwin_bridge.doctor.run_doctor()).
This script only typesets it; it does not invent content.
"""
import json
import re
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).parent
REG = "/usr/share/fonts/TTF/JetBrainsMono-Regular.ttf"
BOLD = "/usr/share/fonts/TTF/JetBrainsMono-Bold.ttf"

BG = (13, 17, 23)          # #0d1117
TITLE_BG = (22, 27, 34)    # #161b22
TITLE_FG = (139, 148, 158) # #8b949e
GRAY = (139, 148, 158)     # punctuation
GREEN = (63, 185, 80)      # #3fb950 strings / prompt
BLUE = (121, 192, 255)     # #79c0ff keys
ORANGE = (255, 166, 87)    # #ffa657 numbers
PURPLE = (210, 168, 255)   # #d2a8ff booleans
WHITE = (201, 209, 217)    # #c9d1d9

FONT_SIZE = 13
LINE_H = 17
PAD_X = 22
TITLE_H = 36
DOT_R = 6
DOT_GAP = 10
DOT_X0 = 18


def load_doctor_json() -> str:
    with open(HERE / "doctor.json", encoding="utf-8") as fh:
        data = json.load(fh)
    # indent=1 keeps every real field while staying compact enough for one screen
    return json.dumps(data, indent=1)


def tokenize(line: str):
    """Yield (text, color) segments for one JSON line."""
    pattern = re.compile(
        r'("(?:\\.|[^"\\])*")(\s*:)?|(\btrue\b|\bfalse\b|\bnull\b)|(-?\d+(?:\.\d+)?)'
    )
    pos = 0
    for m in pattern.finditer(line):
        if m.start() > pos:
            yield line[pos : m.start()], GRAY
        if m.group(1) is not None:
            if m.group(2):  # key
                yield m.group(1), BLUE
                yield m.group(2), GRAY
            else:  # string value
                yield m.group(1), GREEN
        elif m.group(3) is not None:
            yield m.group(3), PURPLE
        elif m.group(4) is not None:
            yield m.group(4), ORANGE
        pos = m.end()
    if pos < len(line):
        yield line[pos:], GRAY


def render() -> Path:
    body_lines = ["$ kwin-mcp --doctor"] + load_doctor_json().split("\n") + ["$"]
    font = ImageFont.truetype(REG, FONT_SIZE)
    bold = ImageFont.truetype(BOLD, FONT_SIZE)

    max_w = max(
        font.getlength(ln) for ln in body_lines if not ln.startswith("$ ")
    )
    width = int(max_w) + PAD_X * 2
    height = TITLE_H + LINE_H * len(body_lines) + 10

    img = Image.new("RGB", (width, height), BG)
    draw = ImageDraw.Draw(img)

    # Title bar
    draw.rectangle([0, 0, width, TITLE_H], fill=TITLE_BG)
    draw.line([0, TITLE_H - 1, width, TITLE_H - 1], fill=(48, 54, 61))
    for i, col in enumerate(((255, 95, 86), (255, 189, 46), (39, 201, 63))):
        cx = DOT_X0 + i * (DOT_R * 2 + DOT_GAP)
        draw.ellipse([cx - DOT_R, TITLE_H // 2 - DOT_R, cx + DOT_R, TITLE_H // 2 + DOT_R], fill=col)
    title = "kwin-mcp doctor"
    tw = draw.textlength(title, font=font)
    draw.text(((width - tw) / 2, (TITLE_H - FONT_SIZE) / 2 - 1), title, font=font, fill=TITLE_FG)

    # Body
    y = TITLE_H + 6
    for ln in body_lines:
        if ln.startswith("$ "):
            draw.text((PAD_X, y), "$", font=bold, fill=GREEN)
            draw.text((PAD_X + font.getlength("$ "), y), ln[2:], font=bold, fill=WHITE)
        elif ln == "$":
            draw.text((PAD_X, y), "$", font=bold, fill=GREEN)
        else:
            x = PAD_X
            for seg, color in tokenize(ln):
                draw.text((x, y), seg, font=font, fill=color)
                x += font.getlength(seg)
        y += LINE_H

    out = HERE / "doctor-terminal.png"
    img.save(out)
    return out


if __name__ == "__main__":
    out = render()
    print(f"rendered {out} ({out.stat().st_size} bytes)")
    sys.exit(0)
