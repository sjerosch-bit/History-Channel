"""Make a voiceover from a script with Kokoro (free, open-source, runs locally).

Usage:
  .venv-tts/bin/python scripts/kokoro_voiceover.py ww2/script.md public/ww2/voiceover.mp3 \
      [--voice bm_fable] [--speed 0.77] [--pause 0.7]

Reads the script paragraph by paragraph, joins them with a short pause,
applies spoken spellings from an optional pronounce.json next to the script
(e.g. {"Stauffenberg": "Shtowfenberg"}; the script and captions keep the real spelling),
normalises loudness for YouTube (-16 LUFS) and writes a 192 kbps mono MP3.
Model files live in models/kokoro/ (see CLAUDE.md).
"""

import argparse
import json
import re
import subprocess
import tempfile
from pathlib import Path

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

ROOT = Path(__file__).resolve().parent.parent

ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split()


def two_digits(n: int) -> str:
    if n < 20:
        return ONES[n]
    return TENS[n // 10] + ("" if n % 10 == 0 else "-" + ONES[n % 10])


def say_years(text: str) -> str:
    """Spell years 1100–1999 the way people say them (1918 -> "nineteen eighteen").

    Some voices otherwise read 1918 as "nineteen hundred and eighteen".
    Years 2000+ are left alone ("twenty ten" vs "two thousand ten" is a style choice).
    """

    def spell(m: re.Match[str]) -> str:
        y = int(m.group(0))
        hi, lo = divmod(y, 100)
        if lo == 0:
            return f"{two_digits(hi)} hundred"
        if lo < 10:
            return f"{two_digits(hi)} oh {ONES[lo]}"
        return f"{two_digits(hi)} {two_digits(lo)}"

    return re.sub(r"\b1[1-9]\d\d\b", spell, text)


def main() -> None:
    p = argparse.ArgumentParser()
    p.add_argument("script")
    p.add_argument("out")
    p.add_argument("--voice", default="bm_fable")
    p.add_argument("--speed", type=float, default=0.77)
    p.add_argument("--pause", type=float, default=0.7, help="seconds of silence between paragraphs")
    p.add_argument("--lang", default="en-gb")
    p.add_argument(
        "--pronounce",
        default=None,
        help="JSON file of word -> spoken spelling (default: pronounce.json next to the script, if present)",
    )
    args = p.parse_args()

    kokoro = Kokoro(
        str(ROOT / "models/kokoro/kokoro-v1.0.onnx"),
        str(ROOT / "models/kokoro/voices-v1.0.bin"),
    )
    paragraphs = [x.strip() for x in Path(args.script).read_text().split("\n\n") if x.strip()]
    pron_path = Path(args.pronounce) if args.pronounce else Path(args.script).with_name("pronounce.json")
    pron: dict[str, str] = json.loads(pron_path.read_text()) if pron_path.exists() else {}
    if pron:
        print(f"Pronunciations from {pron_path}: {', '.join(pron)}")

    def respell(text: str) -> str:
        for word, spoken in pron.items():
            text = re.sub(rf"\b{re.escape(word)}\b", spoken, text)
        return text

    chunks: list[np.ndarray] = []
    sr = 24000
    for i, para in enumerate(paragraphs, 1):
        audio, sr = kokoro.create(respell(say_years(para)), voice=args.voice, speed=args.speed, lang=args.lang)
        chunks.append(audio)
        if i < len(paragraphs):
            chunks.append(np.zeros(int(sr * args.pause), dtype=audio.dtype))
        print(f"paragraph {i}/{len(paragraphs)}: {len(audio) / sr:.1f}s")

    full = np.concatenate(chunks)
    out = Path(args.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        wav = Path(tmp) / "raw.wav"
        sf.write(wav, full, sr)
        subprocess.run(
            [
                "ffmpeg", "-y", "-loglevel", "error", "-i", str(wav),
                "-af", "loudnorm=I=-16:TP=-1.5:LRA=11",
                "-ar", "44100", "-ac", "1", "-c:a", "libmp3lame", "-b:a", "192k", str(out),
            ],
            check=True,
        )
    print(f"Saved {out} ({len(full) / sr:.1f}s)")


if __name__ == "__main__":
    main()
