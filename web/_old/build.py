"""Builds web/data/media.js from the book folders: audio per lesson, transcripts (B1, B2), worksheets, videos.
Run from anywhere:  python web/build.py
"""
import json, re
from pathlib import Path
import fitz  # PyMuPDF

ROOT = Path(__file__).resolve().parent.parent
OUT = Path(__file__).resolve().parent / "data" / "media.js"


def rel(p):  # path as seen from web/index.html
    return "../" + p.relative_to(ROOT).as_posix()


def natkey(s):
    return [int(t) if t.isdigit() else t for t in re.split(r"(\d+)", s)]


# A2 tracks are named CDx_n; first track of each lesson, read off the book's dialog pages
A2_STARTS = [(1, 1), (1, 12), (1, 20), (1, 33), (1, 43), (2, 1), (2, 8), (2, 18), (2, 38), (2, 44)]


def lesson_of(name):
    m = re.match(r"L(\d+)_", name)
    if m:
        return int(m.group(1))
    m = re.match(r"CD(\d)_(\d+)", name)
    if m:
        pos = (int(m.group(1)), int(m.group(2)))
        return sum(1 for s in A2_STARTS if s <= pos)
    return 0


def transcripts(pdf):
    text = "\n".join(p.get_text() for p in fitz.open(pdf))
    parts = re.split(r"^\s*(L\d+_\d+[A-Z]?)\s*$", text, flags=re.M)
    out = {}
    for key, body in zip(parts[1::2], parts[2::2]):
        lines = [l.strip() for l in body.splitlines() if l.strip()]
        merged = []  # re-join lines the PDF wrapped: a new line starts with "NAME:" or after sentence end
        for l in lines:
            if merged and not re.match(r"^[A-ZÁÄČĎÉÍĹĽŇÓÔŔŠŤÚÝŽ .]{2,}:", l) and not re.search(r"[.!?:…\"“]$", merged[-1]):
                merged[-1] += " " + l
            else:
                merged.append(l)
        out[key] = merged
    return out


media = {}
for lvl in ["A1", "A2", "B1", "B2"]:
    d = ROOT / lvl
    rec = next(d.glob("kk_*_all_recordings"))
    files = sorted(rec.glob("*.mp3"), key=lambda p: natkey(p.name))
    m = {"audio": {}, "texts": {}, "sheets": {}, "extra": []}
    for f in files:
        m["audio"].setdefault(lesson_of(f.name), []).append([f.stem, rel(f)])
    tp = d / f"KK_{lvl}_nahravky.pdf"
    if tp.exists():
        m["texts"] = transcripts(tp)
    ws = d / "a1_all_units"
    if ws.exists():
        for f in sorted(ws.glob("*.pdf"), key=lambda p: natkey(p.name)):
            n = re.match(r"PL_L(\d+)_", f.name)
            title = re.sub(r"^PL_L\d+_(\d+MP_)?", "", f.stem).replace("_", " ").strip()
            m["sheets"].setdefault(int(n.group(1)) if n else 0, []).append([title, rel(f)])
    media[lvl] = m

# B2 exam tests: video + their task sheet + test recordings
vdir = ROOT / "B2" / "KK B2 testy VIDEO"
tasks = re.split(r"^\s*Test (\d+)\s*$", "\n".join(p.get_text() for p in fitz.open(vdir / "KK-testy-B2-video.pdf")), flags=re.M)
task = {int(n): re.sub(r"\n\s*\n+", "\n", b).strip() for n, b in zip(tasks[1::2], tasks[2::2])}
videos = []
for f in sorted(vdir.glob("*.mp4"), key=lambda p: natkey(p.name)):
    n = int(re.search(r"(\d+)", f.stem).group(1))
    videos.append({"n": n, "src": rel(f), "task": task.get(n, "")})
videos.sort(key=lambda v: v["n"])
tests = sorted((ROOT / "B2" / "subor_testov_b2_all_recordings").glob("*.mp3"), key=lambda p: natkey(p.name))
media["videos"] = videos
media["tests"] = [[f.stem, rel(f)] for f in tests]

OUT.parent.mkdir(exist_ok=True)
OUT.write_text("window.MEDIA=" + json.dumps(media, ensure_ascii=False) + ";\n", encoding="utf-8")
assert media["B1"]["texts"] and media["B2"]["texts"] and media["A1"]["audio"][1], "parsing failed"
print("ok", {k: len(v["audio"]) for k, v in media.items() if isinstance(v, dict)}, len(videos), "videos")
