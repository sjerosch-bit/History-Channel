"""Turn whisperX word timings into scene and beat timings for the WW1 video.

Usage:
  python3 scripts/make_timings.py                       # World War One (defaults below)
  python3 scripts/make_timings.py --config ww2/timings_config.py \
      --script ww2/script.md --words public/ww2/voiceover.words.json --out src/ww2/timings.json

A config file defines SCENES (opening phrase of each scene, in order) and
BEATS (name -> phrase). Without --config, the WW1 lists below are used.

Reads script.md and public/voiceover.words.json, aligns the two word lists
(the narrator reads the script exactly; whisperX writes numbers as digits),
then finds each scene's opening phrase and each beat phrase in the script and
looks up when it is spoken. Writes src/ww1/timings.json.
"""

import argparse
import difflib
import json
import re
import runpy
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LEAD_IN = 0.25  # start each scene slightly before its first word
END_HOLD = 10.0  # seconds of end screen after the last word

# Scene number -> opening phrase (from script.md). Occurrence index after "#".
SCENES = [
    "From a wrong turn",
    "to enemy soldiers swapping",
    "to a man killed one minute",
    "this is World War One",
    "But first, Sarajevo",
    "That morning, someone threw",
    "Later, they decided",
    "Standing on that corner",
    "He fired twice",
    "Exactly one month later",
    "Germany's plan was",
    "And here is the quiet strangeness",
    "Most people believed",
    "Both armies started digging",
    "Life in those trenches",
    "Which makes what happened next",
    "Because the war that followed",
    "The war spread far beyond",
    "Then came 1916",
    "And on the 1st of July",
    "In September, the first tanks",
    "By 1917, every country",
    "The first came from Russia",
    "The second came from a telegram",
    "Germany had also gone back",
    "Germany now had one chance",
    "In August 1918, the Allies",
    "Two days later",
    "You would think that",
    "And it could have ended there",
    "It forced Germany to accept",
    "When the war ended, more than",
    "But the strangest detail",
    "His name was Adolf Hitler",
]

# Beat name -> phrase whose first word marks the moment.
BEATS = {
    "two_shots": "two shots",
    "carriage": "railway carriage",
    "bomb": "threw a bomb",
    "car_behind": "wounded people in the car behind",
    "wrong_turn": "took a wrong turn",
    "reverse": "stopped to reverse",
    "sandwich": "buying a sandwich",
    "no_evidence": "There is no evidence",
    "fired": "fired twice",
    "twice": "twice. Both",
    "both_dead": "Both the Archduke",
    "a_serbia": "Austria-Hungary declared war on Serbia",
    "r_serbia": "Russia backed Serbia",
    "g_austria": "Germany backed Austria-Hungary",
    "f_russia": "France was allied",
    "within_week": "So within a week",
    "belgium": "through Belgium",
    "promised": "Britain had promised",
    "britain_war": "So on the 4th",
    "related": "were all related",
    "victoria": "grandsons of Queen Victoria",
    "family": "Family did not",
    "it_was_not": "It was not. In September",
    "marne": "stopped at the River",
    "machine_gun": "Crossing it meant",
    "stopped": "the shooting simply stopped",
    "climbed": "Soldiers climbed out",
    "football": "they even played football",
    "no_general": "No general ordered it",
    "never_again": "And it never happened",
    "gas": "released chlorine gas",
    "cloud": "It drifted across",
    "sank": "sank the passenger liner",
    "dead_1200": "Almost twelve hundred",
    "americans": "including more than a hundred",
    "evening": "By that evening",
    "dead_20k": "Nearly twenty thousand",
    "barely_moved": "The front line barely",
    "tsar": "The Tsar was forced",
    "bolsheviks": "the Bolsheviks had taken",
    "russia_out": "in March 1918 Russia",
    "texas": "take back Texas",
    "codebreakers": "British codebreakers",
    "us_war": "On the 6th of April",
    "ran_out": "ran out of men",
    "black_day": "black day of the German",
    "hundred_days": "Over the next hundred days",
    "mutiny": "Sailors mutinied",
    "kaiser": "Kaiser Wilhelm gave",
    "signed": "the armistice was signed",
    "eleven": "It would take effect",
    "gunther": "an American soldier named",
    "wave": "The Germans tried",
    "kept_going": "He kept going",
    "shot_1059": "He was shot and killed",
    "remembered": "He is often remembered",
    "five_years": "five years to the day",
    "blame": "accept blame",
    "land": "give up land",
    "reparations": "pay enormous reparations",
    "foch": "The French commander",
    "almost_right": "He was almost exactly",
    "stat_65": "more than sixty-five million",
    "stat_9": "More than nine million",
    "stat_empires": "Four empires",
    "stat_2010": "And Germany made its final",
    "furious": "He was furious",
    "hitler": "Adolf Hitler",
    "ww2": "the story of World War Two",
}


def norm(w: str) -> str:
    return re.sub(r"[^a-z0-9']", "", w.lower())


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--config", default=None)
    ap.add_argument("--script", default="script.md")
    ap.add_argument("--words", default="public/voiceover.words.json")
    ap.add_argument("--out", default="src/ww1/timings.json")
    args = ap.parse_args()
    scenes_cfg, beats_cfg = SCENES, BEATS
    end_hold = END_HOLD
    if args.config:
        cfg = runpy.run_path(str(ROOT / args.config))
        scenes_cfg, beats_cfg = cfg["SCENES"], cfg["BEATS"]
        end_hold = cfg.get("END_HOLD", END_HOLD)

    script_words = [w for w in (norm(x) for x in (ROOT / args.script).read_text().split()) if w]
    data = json.loads((ROOT / args.words).read_text())
    heard = data["words"]
    heard_norm = [norm(w["word"]) for w in heard]

    # Map every script word index to a heard word index.
    sm = difflib.SequenceMatcher(None, script_words, heard_norm, autojunk=False)
    to_heard: dict[int, int] = {}
    for op, a, b, c, d in sm.get_opcodes():
        for k in range(a, b):
            if op == "equal":
                to_heard[k] = c + (k - a)
            elif d > c:  # replace: map proportionally into the heard span
                to_heard[k] = c + min(d - c - 1, (k - a) * (d - c) // max(1, b - a))
            else:  # deleted: use the next heard word
                to_heard[k] = min(c, len(heard) - 1)

    def find(phrase: str, after: int = 0) -> int:
        target = [norm(w) for w in phrase.split() if norm(w)]
        for i in range(after, len(script_words) - len(target) + 1):
            if script_words[i : i + len(target)] == target:
                return i
        raise ValueError(f"phrase not found: {phrase!r}")

    def time_of(script_idx: int) -> float:
        return round(float(heard[to_heard[script_idx]]["start"]), 3)

    scenes = []
    pos = 0
    for n, phrase in enumerate(scenes_cfg, start=1):
        idx = find(phrase, pos)
        pos = idx + 1
        start = 0.0 if n == 1 else max(0.0, time_of(idx) - LEAD_IN)
        scenes.append({"id": n, "start": round(start, 3), "cue": phrase})

    audio_end = float(heard[-1]["end"])
    total = round(audio_end + end_hold, 3)
    for i, s in enumerate(scenes):
        s["end"] = scenes[i + 1]["start"] if i + 1 < len(scenes) else total

    beats = {name: time_of(find(phrase)) for name, phrase in beats_cfg.items()}

    out = {"audioEnd": round(audio_end, 3), "total": total, "scenes": scenes, "beats": beats}
    path = ROOT / args.out
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(out, indent=2))
    print(f"Wrote {path.relative_to(ROOT)}: {len(scenes)} scenes, {len(beats)} beats, total {total}s")
    for s in scenes:
        print(f"  {s['id']:2}  {s['start']:7.2f} → {s['end']:7.2f}  ({s['end'] - s['start']:5.1f}s)  {s['cue']}")


if __name__ == "__main__":
    main()
