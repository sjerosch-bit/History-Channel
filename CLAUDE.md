# History Channel – YouTube video workspace

- **Remotion** (v4) project: compositions live in `src/`, assets (voiceovers, images) in `public/`.
  Official Remotion skills are in `.agents/skills` (linked as `.claude/skills`); use them before writing Remotion code.
  - Preview: `npm run dev` (Remotion Studio, port 3000). Render: `npx remotion render`.
- **whisperX** lives in its own Python 3.12 venv at `.venv-whisperx` (git-ignored).
  - Transcribe with word timings: `.venv-whisperx/bin/python scripts/transcribe.py public/<voiceover>.mp3 --language en`
    → writes `public/<voiceover>.words.json` (`words: [{word, start, end, score}]`, seconds).
  - Recreate the venv: `uv venv --python 3.12 .venv-whisperx && uv pip install --python .venv-whisperx/bin/python whisperx`,
    then unpack NLTK `punkt_tab` into `.venv-whisperx/nltk_data/tokenizers/`.
  - Models download from Hugging Face on first use (CPU, int8). Use `--model large-v3` for best accuracy on final voiceovers.
- **ffmpeg** is available system-wide.
