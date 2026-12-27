# Next video – design proposal

**Working title:** What Life Was Like in Berlin, 1945
**Length:** about 10 minutes, 6 chapters. **Style:** see `style-guide.md`.

## Look
- Own ball-head figures (`src/berlin/BallHead.tsx`): white round head, thick ink outline, a few face strokes,
  coloured torso, ink limbs. Channel signature: a small red scarf. Roles by one prop (flat cap, headscarf, helmet, peaked cap).
- Painted backgrounds made locally with LCM Dreamshaper v7 (MIT licence), `scripts/make_background.py`,
  prompts in `berlin/backgrounds.json`. About 1 minute per image on this machine.
- Place and date cards in red brush lettering (Permanent Marker, Apache 2.0).
- Close-ups with a blurred background, wide street shots, low angles; a new picture at least every 8 seconds.

## Chapter idea (to be researched and fact-checked)
1. Hook: the last weeks of the war in one street
2. Life in the cellars (air raids)
3. Food, water and queues
4. Boys and old men in the Volkssturm
5. The battle for the city
6. After the surrender

## Known limits of the free image model
- It sometimes adds modern tall buildings or people; each background is checked and regenerated if needed.
- Resolution 1024×576, scaled to 1920×1080 (slightly soft; backgrounds are often blurred anyway).
