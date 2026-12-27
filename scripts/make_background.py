"""Generate painted background images locally (free, CPU) with LCM Dreamshaper v7 (MIT licence).

Usage:
  .venv-img/bin/python scripts/make_background.py <prompts.json> <out_dir> [--steps 6] [--size 1024x576]

prompts.json: {"name": "prompt", ...}. Writes <out_dir>/<name>.png (skips files that exist).
A shared style suffix is added to every prompt so all backgrounds match.
"""
import argparse, json, time
from pathlib import Path

import torch
from diffusers import DiffusionPipeline

STYLE = (", detailed anime background art, hand-painted illustration, cel shading, "
         "muted natural colours, cinematic lighting, no people, no text")
NEGATIVE = "people, person, face, text, letters, watermark, logo, signature, blurry, deformed"

ap = argparse.ArgumentParser()
ap.add_argument("prompts"); ap.add_argument("out")
ap.add_argument("--steps", type=int, default=6)
ap.add_argument("--size", default="1024x576")
ap.add_argument("--seed", type=int, default=7)
a = ap.parse_args()
w, h = map(int, a.size.split("x"))
out = Path(a.out); out.mkdir(parents=True, exist_ok=True)
torch.set_num_threads(4)
pipe = DiffusionPipeline.from_pretrained("SimianLuo/LCM_Dreamshaper_v7", torch_dtype=torch.float32, safety_checker=None)
pipe.set_progress_bar_config(disable=True)
for name, prompt in json.loads(Path(a.prompts).read_text()).items():
    f = out / f"{name}.png"
    if f.exists():
        continue
    t = time.time()
    g = torch.Generator().manual_seed(a.seed)
    img = pipe(prompt + STYLE, num_inference_steps=a.steps, guidance_scale=8.0, width=w, height=h, generator=g).images[0]
    img.save(f)
    print(f"{name}: {time.time() - t:.0f}s", flush=True)
