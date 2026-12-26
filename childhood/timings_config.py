"""Scene cues and beats for "You're 11 When WW2 Begins" (scripts/make_timings.py)."""

SCENES = [
    "By the time you are sixteen",              # 1  hook
    "You were born in the spring",              # 2  intro: Kassel, family, Jungvolk
    "But something happened before the war",    # 3  November 1938
    "On the first of September",                # 4  radio
    "The war changes your kitchen",             # 5  ration cards, blackout
    "it seems like the war is already won",     # 6  France 1940
    "service in the Hitler Youth",              # 7  Hitler Youth duty, collecting
    "the government starts sending city",       # 8  evacuation of children
    "your brother is sent east",                # 9  field post
    "the cold reaches all the way home",        # 10 winter collection, deportation
    "the war comes back from the sky",          # 11 air raids, forced labour
    "the radio plays solemn music",             # 12 Stalingrad, total war
    "The same year, schoolboys start",          # 13 Luftwaffe helpers
    "it does not come for you at the gun",      # 14 Kassel firestorm
    "The next morning, nobody knows",           # 15 aftermath
    "it is your turn",                          # 16 your flak battery, 20 July
    "the regime calls up everyone",             # 17 Volkssturm, last newsreel
    "From the east, a different kind",          # 18 refugees
    "American tanks reach Kassel",              # 19 end of war, brother missing
    "That summer, you see pictures",            # 20 the camps, Nuremberg
    "Peace does not mean full stomachs",        # 21 hunger winter
    "The occupiers want to find out",           # 22 denazification, school
    "everything changes overnight",             # 23 currency reform to the vote
    "So that is your war",                      # 24 balance sheet
]

BEATS = {
    # 1
    "h_fire": "survived a firestorm",
    "h_gun": "stood next to an anti-aircraft gun",
    "h_tank": "fire a weapon at a tank",
    "h_eleven": "you are eleven years old",
    # 2
    "kassel": "in Kassel, a city",
    "henschel": "Your father works at",
    "family": "Your mother looks after you",
    "jungvolk": "At ten, like almost every boy",
    "adventure": "it felt like an adventure",
    "year_by_year": "This is your life, year by year",
    # 3
    "synagogue": "The synagogue was attacked",
    "law_schools": "A week later, a new law",
    "stopped": "A boy in your class simply",
    "wish": "Years later, you will wish",
    # 4
    "receiver": "Your family owns a People's",
    "crime": "a new law makes it a crime",
    "executed": "In the worst cases",
    "blanket": "he puts a blanket over",
    # 5
    "cards": "the government introduces ration cards",
    "blackout": "every window must be blacked out",
    "extra": "Workers in heavy industry",
    "coffee": "Real coffee disappears",
    # 6
    "six_weeks": "In six weeks, the German",
    "bells": "Church bells ring",
    "map": "Your teacher pins a map",
    "christmas": "over by Christmas",
    "newsreel": "Before every film",
    "dead": "Nobody shows you the dead",
    # 7
    "law_hj": "It is the law",
    "collect": "You collect scrap metal",
    "rosehips": "you pick rose hips",
    "compete": "Schools compete against each other",
    # 8
    "two_million": "around two million children or more",
    "letters_read": "Their letters home are read",
    "camp": "You go for a few months",
    # 9
    "post": "your family lives for the post",
    "billions": "tens of billions of letters",
    "socks": "asks for socks",
    "doorbell": "whenever the doorbell rings",
    # 10
    "collection": "the government calls for a great collection",
    "skis": "You hand in your skis",
    "star": "every Jew over the age of six",
    "train": "a train leaves Kassel for Riga",
    "look_away": "Most look away",
    # 11
    "cologne": "a thousand bombers against",
    "sirens": "You learn the different sounds",
    "cellar": "Your family goes down to the cellar",
    "forced": "thousands of forced labourers",
    "not_speak": "You are told not to speak",
    # 12
    "destroyed": "The army at Stalingrad has been destroyed",
    "prisoners": "What the radio does not say",
    "mourning": "Three days of national mourning",
    "total_war": "Do you want total war",
    "quiet": "have gone quiet",
    # 13
    "born_26": "boys born in",
    "shells": "They carry shells",
    "killed_guns": "Some of them will be killed",
    "turn": "You know your turn is coming",
    # 14
    "bombers": "Hundreds of British bombers attack Kassel",
    "storm": "the fires join together into a firestorm",
    "wind": "pulls in wind from all sides",
    "cellars": "In the cellars, people suffocate",
    "red_sky": "the sky is red",
    # 15
    "numbers": "between six and ten thousand",
    "homeless": "one hundred and fifty thousand people",
    "school_gone": "Your school no longer exists",
    "chalk": "people write messages in chalk",
    "fifteen": "You are fifteen",
    # 16
    "battery": "sent to a flak battery",
    "silver": "look like silver dots",
    "july20": "the radio interrupts its programme",
    "survived": "He has survived",
    "say_nothing": "You stand there and say nothing",
    # 17
    "volkssturm": "A new militia",
    "panzerfaust": "a few hours of training",
    "newsreel45": "the newsreels show Hitler for the last time",
    "twelve": "One of them is twelve",
    "wonder": "secret wonder weapons",
    # 18
    "flee": "millions of Germans flee",
    "millions_14": "around twelve to fourteen million",
    "silesia": "A woman from Silesia",
    "crying": "you hear her crying",
    "resent": "many locals resent",
    # 19
    "tanks": "American tanks reach Kassel",
    "sheets": "White sheets hang",
    "ditch": "you throw your uniform",
    "chocolate": "hand out chocolate",
    "may8": "On the eighth of May",
    "missing": "Now he is listed as missing",
    "red_cross": "the Red Cross will publish",
    # 20
    "posters": "the occupiers put up posters",
    "buchenwald": "Buchenwald, one of the camps",
    "death_mills": "called Death Mills",
    "nuremberg": "In Nuremberg, the leaders",
    "knew_nothing": "Some adults say they knew nothing",
    "looked_away": "and that you looked away too",
    # 21
    "winter": "one of the coldest in living memory",
    "furniture": "burn their furniture",
    "rubble": "clear the rubble by hand",
    "calories": "below a thousand calories",
    "frings": "Cardinal Josef Frings",
    "fringsen": "a new word for stealing coal",
    "cigarettes": "cigarettes are worth more",
    "care": "the first CARE packages",
    "soup": "a bowl of hot soup",
    # 21
    "questionnaire": "fill in a questionnaire",
    "amnesty": "an amnesty in",
    "school_back": "You go back to school",
    "classmates": "Some of your new classmates",
    "democracy": "now have to teach democracy",
    # 22
    "reform": "A currency reform replaces",
    "forty": "Every person receives forty",
    "windows": "shop windows that had been empty",
    "blockade": "the Soviets cut off West Berlin",
    "basic_law": "the Basic Law",
    "vote": "you are twenty-one",
    "ballot": "take a pencil",
    # 23
    "lost": "You have lost a brother",
    "millions_killed": "Millions of young people your age",
    "divided": "Your country is divided now",
    "memories": "you will think of the boy",
    "choose": "But this time, you get to choose",
    "ask": "What would you have done in your place",
    "next": "And if you want to see the war",
}

# End screen after the last word: short, so the video does not end on a long silence.
END_HOLD = 1.5
