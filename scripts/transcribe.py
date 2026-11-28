"""Transcribe a voiceover with whisperX and save word-level timestamps.

Usage:
  .venv-whisperx/bin/python scripts/transcribe.py public/voiceover.mp3 [--model small] [--language en]

Writes <audio>.words.json next to the audio file:
  {"language": "en", "segments": [...], "words": [{"word": "Hello", "start": 0.12, "end": 0.48, "score": 0.97}, ...]}
"""

import argparse
import json
import os
import sys
from pathlib import Path

# Keep NLTK data inside the venv and turn off pyannote's usage telemetry.
os.environ.setdefault("NLTK_DATA", str(Path(sys.prefix) / "nltk_data"))
os.environ.setdefault("PYANNOTE_METRICS_ENABLED", "0")

import whisperx  # noqa: E402


def main() -> None:
    p = argparse.ArgumentParser()
    p.add_argument("audio")
    p.add_argument("--model", default="small", help="tiny, base, small, medium, large-v3")
    p.add_argument("--language", default=None, help="e.g. en (auto-detect if omitted)")
    p.add_argument("--device", default="cpu")
    p.add_argument("--out", default=None)
    args = p.parse_args()

    compute_type = "float16" if args.device == "cuda" else "int8"
    audio = whisperx.load_audio(args.audio)

    model = whisperx.load_model(args.model, args.device, compute_type=compute_type, language=args.language)
    result = model.transcribe(audio, batch_size=8)
    language = result["language"]

    align_model, metadata = whisperx.load_align_model(language_code=language, device=args.device)
    aligned = whisperx.align(result["segments"], align_model, metadata, audio, args.device, return_char_alignments=False)

    words = [
        {k: w[k] for k in ("word", "start", "end", "score") if k in w}
        for seg in aligned["segments"]
        for w in seg.get("words", [])
    ]
    segments = [{"text": s["text"].strip(), "start": s.get("start"), "end": s.get("end")} for s in aligned["segments"]]

    out = Path(args.out) if args.out else Path(args.audio).with_suffix(".words.json")
    out.write_text(json.dumps({"language": language, "segments": segments, "words": words}, indent=2))
    print(f"Saved {len(words)} words to {out}")


if __name__ == "__main__":
    main()
