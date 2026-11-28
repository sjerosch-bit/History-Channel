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

## Voiceovers (ElevenLabs) — use for every video
- **Voice:** always "Artaius – Calm British Narrator", voice_id `b7MDAvO8w5EIC2H7xdXI`. Don't ask which voice to use.
- **Model:** `eleven_v4`, **1 take** (`generations_count: 1`). Price it first with `estimate_only` (about 1 credit per character); the account is on the free plan (10,000 credits/month).
- **Length limit:** at most 5,000 characters per request. Split longer scripts at a paragraph break, generate each part, then join them with ffmpeg using a ~0.7 s silence gap.
- **Download:** clips are served from `elevenlabsusercontent.com`, which is allowed in the History-Channel environment. Save the result as `voiceover.mp3` (192 kbps mono).

## Building a video (pipeline used for "World War One Explained")
1. Voiceover → `public/voiceover.mp3`; transcribe with whisperX (`scripts/transcribe.py`) → `public/voiceover.words.json`.
2. `python3 scripts/make_timings.py` aligns the words with `script.md` and writes `src/ww1/timings.json` (scene starts from each scene's opening phrase, plus named beats). Edit the SCENES/BEATS lists there for a new script.
3. Scenes live in `src/ww1/scenes.tsx` (one component per scene in `scenes.md`), icons in `src/ww1/icons.tsx`, maps in `src/ww1/map.tsx` (world-atlas + d3-geo). Composition `WW1Explained` in `src/ww1/WW1Video.tsx`.
4. Check visuals with `node scripts/render-stills.mjs <dir> 0.8` (one still per scene), then render with `npx remotion render WW1Explained out/ww1-explained.mp4`.
- Style: black background, white glowing line icons, red accent, Oswald font (bundled in `public/fonts`, because Chrome here can't fetch Google Fonts through the proxy).
- In this cloud container Remotion uses the preinstalled Chromium (set in `remotion.config.ts`).
