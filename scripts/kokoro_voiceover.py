"""Make a voiceover from a script with Kokoro (free, open-source, runs locally).

Usage:
  .venv-tts/bin/python scripts/kokoro_voiceover.py ww2/script.md public/ww2/voiceover.mp3 \
      [--voice bm_george] [--speed 0.92] [--pause 0.7]

Reads the script paragraph by paragraph, joins them with a short pause,
normalises loudness for YouTube (-16 LUFS) and writes a 192 kbps mono MP3.
Model files live in models/kokoro/ (see CLAUDE.md).
"""

import argparse
import subprocess
import tempfile
from pathlib import Path

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

ROOT = Path(__file__).resolve().parent.parent


def main() -> None:
    p = argparse.ArgumentParser()
    p.add_argument("script")
    p.add_argument("out")
    p.add_argument("--voice", default="bm_george")
    p.add_argument("--speed", type=float, default=0.92)
    p.add_argument("--pause", type=float, default=0.7, help="seconds of silence between paragraphs")
    p.add_argument("--lang", default="en-gb")
    args = p.parse_args()

    kokoro = Kokoro(
        str(ROOT / "models/kokoro/kokoro-v1.0.onnx"),
        str(ROOT / "models/kokoro/voices-v1.0.bin"),
    )
    paragraphs = [x.strip() for x in Path(args.script).read_text().split("\n\n") if x.strip()]

    chunks: list[np.ndarray] = []
    sr = 24000
    for i, para in enumerate(paragraphs, 1):
        audio, sr = kokoro.create(para, voice=args.voice, speed=args.speed, lang=args.lang)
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
