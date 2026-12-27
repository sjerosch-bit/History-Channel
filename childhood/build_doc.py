"""Builds childhood/unterlagen.md (the deliverable for the app) from script.md.

Each chapter's SPRECHER text is the spoken script with [prüfen] after every
sentence that states a checkable fact, so the document and the voiceover never drift apart.
Run: python3 childhood/build_doc.py
"""
import re
from pathlib import Path

HERE = Path(__file__).parent
paras = [p.strip() for p in (HERE / "script.md").read_text().split("\n\n") if p.strip()]

# Sentences containing one of these get a [prüfen] mark.
FACTS = [
    "Henschel factory", "joined the Jungvolk", "began early, on the seventh of November", "threw every Jewish child out",
    "People's Receiver", "a new law makes it a crime", "they are executed", "introduces ration cards", "get extra rations",
    "barley and chicory", "In six weeks, the German army", "Church bells ring", "Since March 1939", "From the autumn of 1940",
    "around two million children", "In June 1941", "Soldiers' mail is free", "tens of billions", "winter clothing",
    "over the age of six", "On the ninth of December", "around a thousand Jewish", "a thousand bombers", "rising and falling howl",
    "forced labourers from Poland", "kept out of the public air raid shelters", "has been destroyed", "ninety thousand",
    "Three days of national mourning", "eighteenth of February", "Since February 1943", "Hundreds of British bombers",
    "between six and ten thousand", "one hundred and fifty thousand", "twentieth of July, 1944", "shot or hanged",
    "sixteen to sixty", "Panzerfaust", "In March 1945", "One of them is twelve", "twelve to fourteen million",
    "At the beginning of April 1945", "On the eighth of May", "Red Cross will publish", "These atrocities, your fault",
    "less than a hundred and fifty kilometres", "called Death Mills", "In Nuremberg", "one of the coldest", "below a thousand calories",
    "Cardinal Josef Frings", "fringsen", "cigarettes are worth more", "from the summer of 1946", "hot soup every day",
    "more than a hundred questions", "eight and a half million", "an amnesty in 1946", "twentieth of June, 1948", "receives forty",
    "cut off West Berlin", "for almost a year", "In May 1949", "fourteenth of August, 1949", "first free national election",
    "In October 1949", "short drive from the new border",
]

def mark(text: str) -> str:
    sents = re.split(r"(?<=[.!?:])\s+(?=[A-Z])", text)
    out = []
    for s in sents:
        out.append(s + (" [prüfen]" if any(f in s for f in FACTS) else ""))
    return " ".join(out)

CH = [
    # (title, BILD (German), BILDPROMPT (English, no text/logos))
    ("Hook", "Schnelle Folge: brennende Stadtsilhouette, Flakgeschütz mit Jungen, Panzerfaust gegen Panzer; dann riesige rote „11“.",
     "Silhouette of a young boy standing in front of a burning 1940s German old town at night, glowing red sky, minimal white line-art style on black background, cinematic, no text"),
    ("Kassel, 1938: wer du bist", "Deutschlandkarte mit Pin auf Kassel; Lok wird zu Panzer (Henschel); Familie als Linien-Figuren; Junge mit Halstuch; Titelkarte „You're 11 when WW2 begins · 1939 → 1949“.",
     "Minimal white line illustration of a 1930s German family of five on black background, the youngest boy highlighted in red, glowing lines, no text"),
    ("November 1938: der leere Platz", "Synagoge mit Flammen; dann Klassenzimmer mit acht Pulten, ein Platz bleibt leer (rot gestrichelt).",
     "Empty wooden school desk in a 1930s classroom, the other desks filled with silhouettes of children, cold light, minimal line art on black, no text"),
    ("1. September 1939: das Radio", "Volksempfänger mit Schallwellen; Stempel „Foreign radio: a crime“; Vater unter Decke, rote gestrichelte Linie nach London.",
     "A man hiding under a blanket listening to a 1930s Bakelite radio at night, faint glow from the dial, minimal white line art on black background, no text"),
    ("Die Küche zuerst: Marken und Verdunkelung", "Fächer aus Lebensmittelkarten (Brot, Fleisch, Butter, Zucker, Milch, Seife); Häuserreihe, Fenster gehen aus; Ersatzkaffee.",
     "Wartime German ration cards fanned out on a kitchen table next to an empty coffee cup, minimal glowing line art, black background, no text"),
    ("Sommer 1940: Glocken und Fähnchen", "Karte: Frankreich färbt sich rot; Glocke schwingt; Schulkarte mit Fähnchen; Wochenschau-Filmrahmen, der schwarz wird.",
     "Classroom wall map with small red pins and a swinging church bell beside it, 1940, minimal white line art on black, no text"),
    ("Dienst: Schrott, Lumpen, Hagebutten", "Vier Säcke (Metal, Paper, Rags, Bones); Hagebuttenstrauch mit roten Früchten; Siegertreppchen mit Sack.",
     "Boys in 1940 uniforms carrying sacks of scrap metal door to door in a German street, minimal line art, white on black with red accents, no text"),
    ("Herbst 1940: weg aufs Land", "Zug fährt von Stadt zu Hügeln; Zähler „2,000,000+“; Briefumschlag „Everything is fine“; Jungen marschieren vor einer Hütte.",
     "Steam train leaving a city towards green hills, children's faces at the windows, minimal glowing line art on black, no text"),
    ("Juni 1941: Briefe von der Ostfront", "Europakarte, rote Linie Kassel → Osten, Briefe fliegen hin und her; Socken; Tür mit klingelnder Glocke.",
     "Stack of wartime field post letters tied with string on a kitchen table, a mother's hands reading one, minimal line art, no text"),
    ("Dezember 1941: Skier, Stern, Zug", "Schnee, Sammelsack, Skier; gelber Stern; Karte: rote Linie Kassel → Riga.",
     "Snowy railway station at dusk, a long column of people with suitcases walking towards a train, seen from far away, solemn, minimal white line art on black, no text"),
    ("1942: der Himmel, der Keller, die Fremden", "Bomberformation über Stadt; Sirene mit Heulton-Kurve und Dauerton; Keller-Querschnitt mit Familie; Zwangsarbeiter hinter Stacheldraht.",
     "Cross-section of a German house during an air raid, family huddled in the cellar with a packed suitcase, minimal line art on black, red accents, no text"),
    ("Februar 1943: Trauermusik und totaler Krieg", "Radio mit Notenwellen; Stempel „Stalingrad: army destroyed“; drei Kerzen; Mikrofon vor jubelnder Menge, die verstummt.",
     "Old radio on a sideboard with three candles burning beside it, dim room, minimal white line art on black background, no text"),
    ("1943: Schüler an den Geschützen", "Flakgeschütz, Suchscheinwerfer, zwei Jungen; zuletzt ein roter Junge am Rand.",
     "Teenage boys in oversized uniforms beside an anti-aircraft gun at night, searchlight beams crossing the sky, minimal line art on black, no text"),
    ("22. Oktober 1943: der Feuersturm", "Bomber, Stadtsilhouette, Flammen wachsen, Windpfeile nach innen, Himmel wird rot.",
     "Old town engulfed in a firestorm at night seen from a distance, red glowing sky, silhouettes of rooftops, minimal stylised line art, no text"),
    ("Der Morgen danach", "Ruinen-Silhouette; Zähler 6.000–10.000; „~150,000 homeless“; zerstörte Schule; Kreidebotschaft „We are alive“.",
     "Ruined house wall with chalk handwriting, smoke drifting, early morning grey light, minimal line art on black, no readable text"),
    ("1944: deine Batterie und der 20. Juli", "Flak mit rotem Jungen, silberne Punkte am Himmel; Radio und Aktentasche mit Explosion; Reihe Jungen, einer rot.",
     "High-altitude bombers as tiny silver dots in a pale sky above an anti-aircraft battery, minimal line art, no text"),
    ("Herbst 1944: Volkssturm", "Armbinde, Panzerfaust; Wochenschau-Rahmen mit Mann und Jungen; Rakete „Wonder weapons“.",
     "Old men and boys with armbands digging a trench at the edge of a town, 1944, minimal white line art on black, no text"),
    ("Aus dem Osten: die Flüchtlinge", "Karte mit roten Pfeilen aus dem Osten nach Kassel; Frau mit zwei Kindern im Schnee; Fenster bei Nacht; Haus mit Fremden.",
     "A woman with two children walking through deep snow pulling a small handcart, winter 1945, minimal line art on black, no text"),
    ("April und Mai 1945: Frieden ohne Bruder", "Panzer rollt ein, weiße Laken in den Fenstern; Uniform im Graben; Kaugummi und Schokolade; Kalender 8. Mai; leeres Bett mit Stempel „Missing“; Rasterwand mit Suchfotos.",
     "White bedsheets hanging from the windows of a damaged German house as a tank passes, spring 1945, minimal white line art on black, no text"),
    ("Sommer 1945: die Bilder aus den Lagern", "Plakatwand mit Fotorahmen; Karte Kassel–Buchenwald; Filmrahmen mit Lagertor; Gerichtssaal von Nürnberg; leerer Platz und Zug.",
     "Empty courtroom benches in a wood-panelled hall, quiet and solemn, minimal white line art on black background, no text"),
    ("Hungerwinter 1946/47", "Schnee und Thermometer; Kirchturm; Kohlenwaggon und Junge mit Sack; Zigarette = Geld; CARE-Paket; Suppenschüssel.",
     "A boy taking coal from a freight wagon on a frozen night, breath visible, minimal line art on black with red accents, no text"),
    ("Fragebogen und neue Schule", "Fragebogen mit Häkchen; Junge in Rot; Klassenzimmer mit zerbrochenen Fenstern, zwei ältere Mitschüler markiert.",
     "Post-war classroom with broken windows, teenagers and older young men squeezed into small desks, minimal line art on black, no text"),
    ("1948–1949: neues Geld, erste Wahl", "Reichsmark durchgestrichen → Deutsche Mark; leeres vs. volles Schaufenster; Luftbrücke; Grundgesetz; Wahlurne mit rotem Stift.",
     "A young man dropping a paper ballot into a wooden ballot box, 1949, warm hopeful light, minimal white line art on black with a red accent, no text"),
    ("Bilanz: 11 bis 21", "„11 → 21“; Verlustliste; Kerzen; Karte mit innerdeutscher Grenze nahe Kassel; drei Erinnerungen: leerer Platz, Flamme, Stift → Wahlurne; Endkarte.",
     "Three objects on black: an empty school desk, a small flame and a pencil, minimal glowing line art, reflective mood, no text"),
]
assert len(CH) == len(paras), (len(CH), len(paras))

TITLES = [
    "What Was It Like to Be a Kid in WW2 Germany?",
    "What WW2 Was Really Like for a German Kid, Age 11 to 21",
    "You're 11 When WW2 Begins (Your Life, Year by Year)",
    "You Are 11 in 1939: Your Life Through WW2 and After",
    "10 Years of War and Hunger: Your Childhood from 1939",
    "Your Life as a Child in WW2 Germany, Year by Year",
]
for t in TITLES:
    assert len(t) <= 60, (t, len(t))

HOOKS = [
    "By the time you are sixteen, you will have survived a firestorm, stood next to an anti-aircraft gun, and been taught how to fire a weapon at a tank. And none of it was your choice. Because when the Second World War begins, you are eleven years old.",
    "In 1939 your biggest worry is homework. Ten years later you have lost a brother, a school and a city, and you are about to vote for the first time. This is your life, from age eleven to twenty-one.",
    "One day in November 1938, a boy in your class stops coming to school. Nobody tells you why. It is the first thing about the war you will never forget, and the war has not even started yet.",
]

THUMBS = [
    "THUMBNAIL: Ein Junge als weiße Linien-Silhouette vor einer brennenden Altstadt; Junge rechts der Mitte, Text links oben, darunter roter Kasten; Schwarz, Weiß, glühendes Rot; Text: „AGE 11“ + „1939“",
    "THUMBNAIL: Links ein roter Junge mit Halstuch, rechts ein junger Mann, der einen Stimmzettel in eine Wahlurne wirft; zweigeteilt, Zahlen groß oben in der Mitte; Schwarz mit rotem Verlauf links, Weiß; Text: „11 → 21“ + „WW2“",
    "THUMBNAIL: Ein riesiges Flakgeschütz von schräg unten, daneben ein kleiner roter Junge, Suchscheinwerfer-Kegel im Hintergrund; Geschütz füllt rechte Hälfte, Text links; Schwarz, Weiß, Rot; Text: „SCHOOLBOY SOLDIER“",
]

DESC = """You're eleven when the Second World War begins. By sixteen, you've survived a firestorm and stood at an anti-aircraft gun.
This is one German childhood, year by year, from the first day of the war to the first free vote in 1949.

You live in Kassel. You join the Jungvolk at ten, collect scrap for the war, wait for letters from your brother on the Eastern Front, and watch a classmate disappear from school in 1938. In 1943 your city burns. In 1944 you're a Luftwaffe helper at sixteen. Then come defeat, refugees, the hunger winter, the truth about the camps, the currency reform and, at twenty-one, your first ballot.

The narrator "you" is a composite character. The events, dates and numbers are historical; where historians disagree (for example on the death toll in Kassel), the video gives the range.

Chapters
{chapters}

What would you have done in your place? Tell me in the comments.

Watch next: the Battle of Stalingrad, explained.

#WW2 #History #Germany"""

def chapters_list(starts):
    lines = []
    for (title_en, _), s in zip(EN_CH, starts):
        m, sec = divmod(int(s), 60)
        lines.append(f"{m}:{sec:02d} {title_en}")
    return "\n".join(lines)

EN_CH = [
    ("Age 11", None), ("Kassel, 1938", None), ("The empty desk", None), ("The radio", None), ("Ration cards and blackout", None),
    ("Summer 1940", None), ("Hitler Youth duty", None), ("Sent to the countryside", None), ("Letters from the East", None),
    ("December 1941", None), ("Bombs, cellars, forced labour", None), ("Stalingrad and total war", None), ("Schoolboys at the guns", None),
    ("The Kassel firestorm", None), ("The morning after", None), ("1944: your battery", None), ("The Volkssturm", None),
    ("Refugees from the east", None), ("Peace, without your brother", None), ("The camps and Nuremberg", None),
    ("The hunger winter", None), ("Questionnaires and school", None), ("New money, first vote", None), ("Age 21", None),
]

def main():
    import json
    tpath = HERE.parent / "src/childhood/timings.json"
    starts = [0.0] * len(paras)
    if tpath.exists():
        T = json.loads(tpath.read_text())
        starts = [0.0] + [s["start"] for s in T["scenes"][1:]]
    out = ["# Unterlagen: „You're 11 When WW2 Begins“", ""]
    out.append("THEMA: Deine Kindheit in Deutschland von 1939 bis 1949, in der Du-Form: mit 11 bei Kriegsbeginn in Kassel, mit 21 bei der ersten freien Bundestagswahl.")
    out.append("")
    out += [f"TITEL: {t}" for t in TITLES]
    out.append("")
    out += THUMBS
    out.append("")
    out += [f"HOOK: {h}" for h in HOOKS]
    out.append("")
    for i, (p, (title, bild, prompt)) in enumerate(zip(paras, CH)):
        out.append(f"KAPITEL: {i}. {title}" if i else f"KAPITEL: 0. {title}")
        out.append(f"SPRECHER: {mark(p)}")
        out.append(f"BILD: {bild}")
        out.append(f"BILDPROMPT: {prompt}")
        out.append("")
    out.append("BESCHREIBUNG: " + DESC.format(chapters=chapters_list(starts)))
    out.append("")
    out.append("TAGS: ww2, world war 2, ww2 documentary, germany ww2, childhood in ww2, hitler youth, kassel, history, life in nazi germany, post war germany")
    (HERE / "unterlagen.md").write_text("\n".join(out) + "\n")
    yt = [
        "# YouTube upload text: You're 11 When WW2 Begins", "",
        "## Title (best first)", *[f"- {t}" for t in TITLES], "",
        "## Description", "", DESC.format(chapters=chapters_list(starts)), "",
        "## Tags", "ww2, world war 2, ww2 documentary, germany ww2, childhood in ww2, hitler youth, kassel, history, life in nazi germany, post war germany", "",
        "## Files", "- Video: out/youre-11-when-ww2-begins-v4.mp4 (1920x1080)",
        "- Thumbnail: childhood/thumbnails/KDThumbCartoon.png (1280x720; alternatives KDThumbAge, KDThumbSpan, KDThumbFlak)",
        "- Subtitles: childhood/subtitles.en.srt (upload as English captions)",
    ]
    (HERE / "youtube.md").write_text("\n".join(yt) + "\n")
    print("wrote", HERE / "unterlagen.md", sum(p.count(" ") + 1 for p in paras), "words")

main()
