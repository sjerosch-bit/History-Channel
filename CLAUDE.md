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

## Voiceovers — Artaius (ElevenLabs) by default
- **Voice:** always "Artaius – Calm British Narrator", voice_id `b7MDAvO8w5EIC2H7xdXI`. Don't ask which voice to use.
- **Model:** `eleven_v4`, **1 take** (`generations_count: 1`). Price it first with `estimate_only` (about 1 credit per character); the account is on the free plan (10,000 credits/month).
- **Length limit:** at most 5,000 characters per request. Split longer scripts at a paragraph break, generate each part, then join them with ffmpeg using a ~0.7 s silence gap.
- **Download:** clips are served from `elevenlabsusercontent.com`, which is allowed in the History-Channel environment. Save the result as `voiceover.mp3` (192 kbps mono).
- **When ElevenLabs credits run short:** use Kokoro (free, local, Apache-2.0), voice **Fable** (`bm_fable`) at speed 0.77 (≈ Artaius's pace; years are spelled out automatically so 1918 reads as "nineteen eighteen"):
  `.venv-tts/bin/python scripts/kokoro_voiceover.py <script.md> public/<video>/voiceover.mp3`
  Setup if missing: `uv venv --python 3.12 .venv-tts && uv pip install --python .venv-tts/bin/python kokoro-onnx soundfile`, then download `kokoro-v1.0.onnx` and `voices-v1.0.bin` from the kokoro-onnx GitHub release `model-files-v1.0` into `models/kokoro/` (git-ignored). Used for World War Two Explained.

## Building a video (pipeline used for "World War One/Two Explained")
1. Voiceover → `public/voiceover.mp3`; transcribe with whisperX (`scripts/transcribe.py`) → `public/voiceover.words.json`.
2. `python3 scripts/make_timings.py` aligns the words with the script and writes the timings JSON (scene starts from each scene's opening phrase, plus named beats). WW1 uses the defaults; a new video gets its own config, e.g. `--config ww2/timings_config.py --script ww2/script.md --words public/ww2/voiceover.words.json --out src/ww2/timings.json`.
3. Scenes live in `src/ww1/scenes.tsx` (one component per scene in `scenes.md`), icons in `src/ww1/icons.tsx`, maps in `src/ww1/map.tsx` (world-atlas + d3-geo). Composition `WW1Explained` in `src/ww1/WW1Video.tsx`.
4. Check visuals with `node scripts/render-stills.mjs <dir> 0.8 all <CompositionId> <timings.json>` (one still per scene), then render with `npx remotion render <CompositionId> out/<name>.mp4`.
- Per-video files: WW1 at the repo root (`script.md`, `scenes.md`, `youtube.md`) + `src/ww1/`; WW2 in `ww2/` + `src/ww2/` (reuses the WW1 kit, icons, map and theme; extra icons in `src/ww2/icons2.tsx`).
- Style: black background, white glowing line icons, red accent, Oswald font (bundled in `public/fonts`, because Chrome here can't fetch Google Fonts through the proxy).
- In this cloud container Remotion uses the preinstalled Chromium (set in `remotion.config.ts`).
- Subtitles: `python3 scripts/make_srt.py --script <script.md> --words <voiceover.words.json> --out <file.srt>` (script spelling, whisperX timing).
- "You're 11 When WW2 Begins" (German childhood 1939–1949, ~19 min): `childhood/` (script, timings config, `unterlagen.md` built by `childhood/build_doc.py`, thumbnails, SRT) + `src/childhood/`; composition `YoureElevenWW2`, thumbnails `KDThumb*`.

## MY BRAIN (separate web app in `my-brain/`)
- Personal study app (Next.js 16 + libSQL), independent of the video pipeline: own `package.json`, see `my-brain/README.md`.
- Tests: `npm test` (unit) and `npm run build && npm run test:e2e` (browser) inside `my-brain/`.
- Phase 3 ("Fragen", Claude with citations) lives in `my-brain/src/lib/ai/`, Phase 4 ("Lernen": summaries, flashcards, quizzes) in `my-brain/src/lib/learn/`. The E2E test runs Claude against a local mock API (`ANTHROPIC_BASE_URL`); never use a real key in tests. Google Gemini (free tier, `GEMINI_API_KEY`, `src/lib/ai/gemini.ts`) is an alternative provider (`src/lib/ai/provider.ts`; `AI_PROVIDER` decides when both keys exist); its unit tests use a local mock via `GEMINI_BASE_URL`.
