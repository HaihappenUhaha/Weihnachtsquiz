const QUESTIONS = [
  [
    "Verrückte Bräuche",
    "Welches lebendige Tier schwimmt in vielen Familien in Tschechien, Polen und Teilen Süddeutschlands traditionell ein paar Tage vor Weihnachten in der Badewanne?",
    [
      "Ein Hummer",
      "Ein Weihnachtskarpfen",
      "Eine Ente",
      "Ein Aal"
    ],
    1,
    "Der Weihnachtskarpfen wird oft Tage vor Heiligabend lebend gekauft und in der Badewanne gehalten – manche Familien bringen es danach allerdings nicht übers Herz und lassen ihn wieder im Fluss frei!"
  ],
  [
    "Verrückte Bräuche",
    "In Katalonien pflegen Familien im Dezember einen bemalten Holzstamm mit Mütze, füttern ihn und schlagen an Heiligabend mit Stöcken auf ihn ein. Was „macht“ er daraufhin?",
    [
      "Er spielt Weihnachtslieder",
      "Er „kackt“ Geschenke und Süßigkeiten aus",
      "Er wird als Glücksbringer verbrannt",
      "Er zerbricht wie eine Piñata"
    ],
    1,
    "Der Brauch heißt tatsächlich „Caga Tió“ – wörtlich übersetzt „Kack-Stamm“. Unter seiner Decke zaubern die Eltern heimlich Süßigkeiten und kleine Geschenke hervor."
  ],
  [
    "Verrückte Bräuche",
    "Warum verstecken viele Familien in Norwegen an Heiligabend sämtliche Besen im Haus?",
    [
      "Weil Fegen an Weihnachten Unglück bringt",
      "Damit Hexen und böse Geister sie nachts nicht stehlen",
      "Als Symbol für eine Pause von der Hausarbeit",
      "Damit der Weihnachtsmann nicht darüber stolpert"
    ],
    1,
    "Nach altem norwegischem Volksglauben ziehen an Heiligabend Hexen und böse Geister umher und suchen nach Besen, um darauf davonzureiten."
  ],
  [
    "Verrückte Bräuche",
    "Welcher ungewöhnliche Schmuck hängt in der Ukraine traditionell als Glücksbringer am Weihnachtsbaum?",
    [
      "Kleine Zwiebeln",
      "Künstliche Spinnennetze",
      "Miniatur-Schuhe",
      "Bunte Knöpfe"
    ],
    1,
    "Laut einer alten Legende verwandelten sich an Weihnachten die Spinnennetze am Baum einer armen Familie über Nacht in echtes Gold und Silber."
  ],
  [
    "Verrückte Bräuche",
    "Was droht Menschen in Island laut altem Volksglauben, wenn sie bis Heiligabend kein einziges neues Kleidungsstück bekommen haben?",
    [
      "Sie müssen im Januar barfuß durch den Schnee laufen",
      "Sie werden von einer riesigen Weihnachtskatze gefressen",
      "Sie bekommen ein ganzes Jahr lang kein warmes Essen",
      "Ihre Socken verschwinden spurlos"
    ],
    1,
    "Die riesige Weihnachtskatze „Jólakötturinn“ frisst alle Faulenzer ohne neue Kleidung. Der Mythos sollte früher Arbeiter anspornen, die Herbstwolle rechtzeitig zu verarbeiten."
  ],
  [
    "Verrückte Bräuche",
    "Wie fahren viele Menschen in Caracas (Venezuela) traditionell zur weihnachtlichen Frühmesse?",
    [
      "Auf Eseln",
      "Auf Rollschuhen oder Inline-Skates",
      "Mit geschmückten Fahrrädern",
      "Rückwärts gehend"
    ],
    1,
    "In der Hauptstadt werden am frühen Morgen sogar ganze Straßen für den Autoverkehr gesperrt, damit die Menschen sicher auf Rollen zur Kirche fahren können."
  ],
  [
    "Verrückte Bräuche",
    "Was machen unverheiratete Frauen in Tschechien an Heiligabend mit einem ihrer Schuhe?",
    [
      "Sie stellen ihn vollgepackt mit Nüssen aufs Dach",
      "Sie werfen ihn über die Schulter Richtung Haustür",
      "Sie vergraben ihn kurz im Schnee",
      "Sie hängen ihn an den Weihnachtsbaum"
    ],
    1,
    "Zeigt die Schuhspitze danach zur Tür, läuten im nächsten Jahr die Hochzeitsglocken – zeigt die Ferse zur Tür, bleibt es beim Single-Leben."
  ],
  [
    "Mythen & Popkultur",
    "Wo hatte Rudolph, das Rentier mit der roten Nase, 1939 seinen ersten Auftritt?",
    [
      "In einem Kinofilm",
      "In einer Radiosendung",
      "In einem kostenlosen Kinderbuch einer Kaufhauskette",
      "In einem Zeitungscomic"
    ],
    2,
    "Der Werbetexter Robert L. May erfand Rudolph für die US-Kaufhauskette Montgomery Ward. Sie verschenkte das Geschichtenheft zu Weihnachten an Kinder."
  ],
  [
    "Mythen & Popkultur",
    "Welches Weihnachtslied spielten zwei US-Astronauten 1965 im All auf einer Mundharmonika und mit Glöckchen?",
    [
      "Stille Nacht",
      "Jingle Bells",
      "Oh Tannenbaum",
      "Last Christmas"
    ],
    1,
    "Wally Schirra und Tom Stafford meldeten der Bodenstation zum Spaß ein UFO und spielten dann „Jingle Bells“. Gesungen hatten im All schon 1962 zwei sowjetische Kosmonauten."
  ],
  [
    "Mythen & Popkultur",
    "Stimmt es, dass Coca-Cola den rot-weißen Weihnachtsmann erfunden hat?",
    [
      "Ja, 1931 für eine Werbekampagne",
      "Nein, er trug schon im 19. Jahrhundert Rot-Weiß",
      "Nein, er war ursprünglich komplett blau",
      "Ja, vorher war er immer ein Elf"
    ],
    1,
    "Schon im 19. Jahrhundert gab es Darstellungen des Weihnachtsmanns in Rot und Weiß. Die Werbekampagnen von Coca-Cola machten diese Farbgebung ab 1931 noch bekannter."
  ],
  [
    "Mythen & Popkultur",
    "Wie viele Jahre dauerte es, bis „Last Christmas“ von Wham! endlich Platz 1 der britischen Weihnachts-Charts erreichte?",
    [
      "5 Jahre",
      "17 Jahre",
      "39 Jahre",
      "Es war sofort 1984 auf Platz 1"
    ],
    2,
    "1984 verlor der Hit gegen Band Aid – erst im Dezember 2023 schaffte er es nach ganzen 39 Jahren erstmals an die Spitze der britischen Weihnachts-Charts."
  ],
  [
    "Mythen & Popkultur",
    "Welche Fast-Food-Kette machte frittiertes Hähnchen in Japan in den 1970er-Jahren als Weihnachtsessen populär?",
    [
      "Burger King",
      "Pizza Hut",
      "McDonald’s",
      "Kentucky Fried Chicken (KFC)"
    ],
    3,
    "In den 1970er-Jahren warb KFC in Japan mit „Kentucky for Christmas“. Seitdem gehört für viele Familien dort knuspriges Hähnchen zum Weihnachtsfest."
  ],
  [
    "Mythen & Popkultur",
    "Welche offizielle Postleitzahl hat der Weihnachtsmann bei der kanadischen Post?",
    [
      "X0M 4S0",
      "H0H 0H0",
      "N0R D01",
      "S4N T40"
    ],
    1,
    "H0H 0H0 (gesprochen „Ho-Ho-Ho“) ist eine echte kanadische Postleitzahl – Briefe dorthin werden jedes Jahr von tausenden freiwilligen Postangestellten beantwortet."
  ],
  [
    "Kuriose Geschichte",
    "In welchem dieser Länder schaffte das Parlament 1647 Weihnachten als offiziellen Feiertag ab, bis 1660 die Monarchie zurückkehrte?",
    [
      "Frankreich",
      "England",
      "Schweden",
      "Spanien"
    ],
    1,
    "Das englische Parlament schaffte 1647 auch Ostern und Pfingsten als Feiertage ab. Oliver Cromwell war bei der Entscheidung gar nicht im Parlament anwesend."
  ],
  [
    "Kuriose Geschichte",
    "Warum war Weihnachten auf Kuba fast 30 Jahre lang (1969 bis 1997) als offizieller Feiertag abgeschafft?",
    [
      "Wegen der Zuckerrohrernte",
      "Wegen zu wenig Tannenbäumen",
      "Wegen eines Handelsstreits mit Spanien",
      "Weil es im Dezember zu heiß war"
    ],
    0,
    "Fidel Castro wollte verhindern, dass die wichtige Zuckerrohrernte durch die Feiertage ins Stocken gerät. Erst kurz vor dem Papstbesuch 1998 wurde Weihnachten wieder eingeführt."
  ],
  [
    "Kuriose Geschichte",
    "Welches Land schenkt London seit 1947 jedes Jahr den Weihnachtsbaum für den Trafalgar Square?",
    [
      "Norwegen",
      "Schweden",
      "Kanada",
      "Finnland"
    ],
    0,
    "Die Fichte aus den Wäldern rund um Oslo ist ein Dankeschön für die britische Unterstützung Norwegens im Zweiten Weltkrieg."
  ],
  [
    "Kuriose Geschichte",
    "Woraus bestanden die „Nadeln“ einiger der ersten künstlichen Weihnachtsbäume, die im 19. Jahrhundert in Deutschland hergestellt wurden?",
    [
      "Aus bemaltem Blech",
      "Aus grün gefärbten Gänsefedern",
      "Aus gewachstem Papier",
      "Aus grüner Schafwolle"
    ],
    1,
    "Für diese sogenannten Federbäume färbte man Gänsefedern grün und befestigte sie an Zweigen aus Draht."
  ],
  [
    "Kuriose Geschichte",
    "Welches Edelmetall wurde für frühes Lametta in hauchdünne Streifen geschnitten?",
    [
      "Platin",
      "Palladium",
      "Silber",
      "Rhodium"
    ],
    2,
    "Die silbernen Streifen sollten wie Eiszapfen am Baum glänzen. Später verwendete man auch günstigere Materialien wie Stanniol."
  ],
  [
    "Kuriose Geschichte",
    "Was taten deutsche und britische Soldaten an Weihnachten 1914 mitten im Ersten Weltkrieg völlig spontan an der Westfront?",
    [
      "Sie bauten riesige Schneemänner als Attrappen",
      "Sie legten die Waffen nieder, sangen Lieder und spielten Fußball",
      "Sie schickten sich per Ballon Gedichte",
      "Sie tauschten ihre Uniformen"
    ],
    1,
    "Beim berühmten Weihnachtsfrieden 1914 kletterten Soldaten ohne Befehl aus den Schützengräben, tauschten Schokolade und Zigaretten und spielten im Niemandsland Fußball."
  ],
  [
    "Wissenschaft & Natur",
    "Was ist bei Rentieren im Vergleich zu den meisten anderen Hirscharten ungewöhnlich?",
    [
      "Ihr Geweih besteht aus Horn",
      "Auch die Weibchen können ein Geweih tragen",
      "Sie behalten dasselbe Geweih ihr ganzes Leben",
      "Nur die Weibchen tragen ein Geweih"
    ],
    1,
    "Viele ausgewachsene Männchen werfen ihr Geweih vor Weihnachten ab. Weibchen und junge Männchen können es bis ins Frühjahr behalten. Wer den Schlitten zieht, bleibt also offen."
  ],
  [
    "Wissenschaft & Natur",
    "Was geschah zwischen 1966 und 2025 in rund der Hälfte der Jahre mit dem berühmten Weihnachtsbock aus Stroh in Gävle in Schweden?",
    [
      "Er wurde von einem Sturm ins Meer geweht",
      "Er wurde über Nacht gestohlen",
      "Er wurde von Elchen aufgefressen",
      "Er wurde angezündet und brannte ab"
    ],
    3,
    "Die Chronik von Gävle verzeichnet in 30 der 60 Jahre Brände. 1992 brannte sogar der Ersatzbock noch vor Weihnachten ab."
  ],
  [
    "Wissenschaft & Natur",
    "Wo steht der höchste „Weihnachtsbaum“ der Welt – und was ist der Haken daran?",
    [
      "In New York – er besteht aus 50 kleinen Bäumen",
      "In Gubbio (Italien) – es ist eine 750 Meter hohe Lichtinstallation am Berghang",
      "In Tokio – er ist ein reines Hologramm",
      "In Kanada – er ist ein bemalter Wolkenkratzer"
    ],
    1,
    "Am Monte Ingino in Gubbio bilden über 700 Leuchten einen gigantischen 750 Meter hohen Weihnachtsbaum, der schon aus 50 Kilometern Entfernung sichtbar ist."
  ],
  [
    "Wissenschaft & Natur",
    "Welche knusprige Spezialität kommt in Teilen Südafrikas traditionell an Weihnachten auf den Teller?",
    [
      "Frittierte Bananenschalen",
      "Frittierte Raupen (Mopane-Würmer)",
      "Gebackene Kaktusblüten",
      "Geröstete Straußeneierschalen"
    ],
    1,
    "Mopane-Würmer sind genau im Dezember erntereif, extrem proteinreich und gelten knusprig frittiert als festliche Delikatesse mit leicht nussigem Geschmack."
  ],
  [
    "Wissenschaft & Natur",
    "Wie groß war die größte jemals offiziell dokumentierte Schneeflocke der Welt (1887 in Montana, USA)?",
    [
      "Etwa so groß wie ein Bierdeckel (10 cm)",
      "Etwa so groß wie eine Familienpizza (38 cm)",
      "Etwa so groß wie ein Fußball (22 cm)",
      "Etwa so groß wie ein Autoreifen (60 cm)"
    ],
    1,
    "Rund 38 Zentimeter im Durchmesser und 20 Zentimeter dick – ein absoluter Weltrekord, der bis heute im Guinness-Buch steht!"
  ],
  [
    "Wissenschaft & Natur",
    "Wie schnell müsste der Weihnachtsmann laut humorvollen Physiker-Berechnungen fliegen, um an Heiligabend alle Kinder der Welt rechtzeitig zu beliefern?",
    [
      "Rund 300 km/h (wie ein ICE)",
      "Über 1.000 Kilometer pro Sekunde (ca. 3.000-fache Schallgeschwindigkeit)",
      "Rund 10.000 km/h",
      "Lichtgeschwindigkeit"
    ],
    1,
    "Durch die enorme Luftreibung würden Schlitten und Rentiere in der Realität allerdings innerhalb von Millisekunden verglühen!"
  ]
];
