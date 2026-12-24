"""Write an SRT subtitle file from the script text and whisperX word timings.

The script's own words (correct spelling and punctuation) are aligned to the
transcribed words with difflib, so names like "Jungvolk" stay spelled right
even when whisperX hears them differently. Unmatched words get interpolated times.

  python3 scripts/make_srt.py --script childhood/script.md \
      --words public/childhood/voiceover.words.json --out childhood/subtitles.en.srt
"""

import argparse
import difflib
import json
import re
from pathlib import Path

MAX_LINE = 42  # characters per line
MAX_DUR = 6.0  # seconds per cue


def norm(w: str) -> str:
    return re.sub(r"[^a-z0-9']", "", w.lower())


def ts(sec: float) -> str:
    ms = int(round(sec * 1000))
    h, ms = divmod(ms, 3_600_000)
    m, ms = divmod(ms, 60_000)
    s, ms = divmod(ms, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def main() -> None:
    p = argparse.ArgumentParser()
    p.add_argument("--script", required=True)
    p.add_argument("--words", required=True)
    p.add_argument("--out", required=True)
    a = p.parse_args()

    words = Path(a.script).read_text().split()
    heard = [w for w in json.loads(Path(a.words).read_text())["words"] if "start" in w]
    sm = difflib.SequenceMatcher(None, [norm(w) for w in words], [norm(h["word"]) for h in heard], autojunk=False)
    start: list[float | None] = [None] * len(words)
    end: list[float | None] = [None] * len(words)
    for blk in sm.get_matching_blocks():
        for k in range(blk.size):
            start[blk.a + k] = heard[blk.b + k]["start"]
            end[blk.a + k] = heard[blk.b + k]["end"]
    # Interpolate gaps between known neighbours.
    known = [i for i, s in enumerate(start) if s is not None]
    for i in range(len(words)):
        if start[i] is None:
            prev = max((k for k in known if k < i), default=None)
            nxt = min((k for k in known if k > i), default=None)
            t0 = end[prev] if prev is not None else 0.0
            t1 = start[nxt] if nxt is not None else t0 + 0.4
            span = (nxt if nxt is not None else i + 1) - (prev if prev is not None else -1)
            frac = (i - (prev if prev is not None else -1)) / span
            start[i] = t0 + (t1 - t0) * (frac - 0.5 / span)
            end[i] = t0 + (t1 - t0) * frac

    cues: list[tuple[float, float, str]] = []
    cur: list[int] = []

    def flush() -> None:
        if cur:
            cues.append((start[cur[0]], end[cur[-1]], " ".join(words[i] for i in cur)))
            cur.clear()

    for i, w in enumerate(words):
        text = " ".join(words[j] for j in cur + [i])
        if cur and (len(text) > 2 * MAX_LINE or end[i] - start[cur[0]] > MAX_DUR):
            flush()
        cur.append(i)
        if re.search(r"[.!?]$", w) or (re.search(r"[,;:]$", w) and len(" ".join(words[j] for j in cur)) > MAX_LINE):
            flush()
    flush()

    def wrap(text: str) -> str:
        if len(text) <= MAX_LINE:
            return text
        best = min(
            (abs(len(text[:m.start()]) - len(text) / 2), m.start()) for m in re.finditer(" ", text)
        )[1]
        return text[:best] + "\n" + text[best + 1 :]

    out = []
    for n, (s, e, text) in enumerate(cues, 1):
        nxt = cues[n][0] if n < len(cues) else e + 1
        e = min(max(e, s + 0.8), nxt - 0.02)
        out.append(f"{n}\n{ts(s)} --> {ts(e)}\n{wrap(text)}\n")
    Path(a.out).write_text("\n".join(out))
    print(f"wrote {a.out}: {len(cues)} cues")


if __name__ == "__main__":
    main()
