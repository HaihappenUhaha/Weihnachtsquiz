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
    "Für welchen Feiertag wurde das weltberühmte Weihnachtslied „Jingle Bells“ ursprünglich geschrieben?",
    [
      "Silvester",
      "Thanksgiving",
      "Ostern",
      "Valentinstag"
    ],
    1,
    "Es entstand 1857 für Thanksgiving. Das Wort „Weihnachten“ kommt im gesamten englischen Liedtext nicht ein einziges Mal vor!"
  ],
  [
    "Mythen & Popkultur",
    "Welches Weihnachtslied war das allererste Musikstück, das jemals im Weltraum gespielt wurde?",
    [
      "Stille Nacht",
      "Jingle Bells",
      "Oh Tannenbaum",
      "Last Christmas"
    ],
    1,
    "1965 schmuggelten die Astronauten Wally Schirra und Tom Stafford eine winzige Mundharmonika und Glöckchen an Bord von Gemini 6, meldeten per Funk ein „UFO“ und spielten dann live Jingle Bells."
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
    "Santa Claus trug bereits im 19. Jahrhundert auf Postkarten und in Magazinen Rot-Weiß. Coca-Cola hat diesen Look ab 1931 nur so massiv beworben, dass alle anderen Farbvarianten (Grün, Braun) verschwanden."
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
    "In den USA gilt es als „alte deutsche Tradition“, eine gläserne Essiggurke (Christmas Pickle) im Baum zu verstecken. Woher stammt der Brauch wirklich?",
    [
      "Aus dem Schwarzwald um 1600",
      "Vermutlich aus einer US-Marketingabteilung im 19. Jahrhundert",
      "Aus dem Spreewald",
      "Vom bayerischen Königshof"
    ],
    1,
    "Über 90 % der Deutschen haben noch nie davon gehört – wahrscheinlich erfand die Kaufhauskette Woolworth die Geschichte, um importierten Glas-Christbaumschmuck aus Thüringen besser zu verkaufen."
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
    "In welchem europäischen Land war das Feiern von Weihnachten zwischen 1647 und 1660 streng verboten?",
    [
      "Frankreich",
      "England",
      "Schweden",
      "Spanien"
    ],
    1,
    "Unter Oliver Cromwell galten Weihnachtsfeiern als unmoralisch – Soldaten patrouillierten sogar durch die Straßen, um verbotene Weihnachtsbraten und Mince Pies zu beschlagnahmen."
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
    "Warum wurde „Stille Nacht, heilige Nacht“ bei der Uraufführung 1818 in Oberndorf nur auf einer Gitarre gespielt?",
    [
      "Der Organist hatte verschlafen",
      "Die Kirchenorgel war kaputt und unspielbar",
      "Der Pfarrer mochte keine Orgeln",
      "Die Orgel war noch gar nicht geliefert worden"
    ],
    1,
    "Hartnäckig hält sich die Legende, hungrige Mäuse hätten den Blasebalg zerfressen – historisch war die Orgel aber vor allem durch Hochwasser und Rost marode."
  ],
  [
    "Kuriose Geschichte",
    "Woraus wurden im 19. Jahrhundert in Deutschland die allerersten künstlichen Weihnachtsbäume hergestellt?",
    [
      "Aus bemaltem Blech",
      "Aus grün gefärbten Gänsefedern",
      "Aus gewachstem Papier",
      "Aus grüner Schafwolle"
    ],
    1,
    "Grün gefärbte Gänsefedern wurden auf Drahtäste geklebt – erfunden wurden diese Federbäume tatsächlich schon im 19. Jahrhundert als Reaktion auf die damalige Abholzung der Wälder."
  ],
  [
    "Kuriose Geschichte",
    "Woraus bestand echtes Lametta ursprünglich, als es 1878 in Nürnberg erfunden wurde?",
    [
      "Aus dünner Plastikfolie",
      "Aus einer Zinn-Blei-Legierung (Stanniol)",
      "Aus gesponnenem Zucker",
      "Aus gefärbtem Pferdehaar"
    ],
    1,
    "Weil es schwer und wertvoll war, wurde es nach dem Fest vorsichtig abgenommen, glattgebügelt und im nächsten Jahr wieder aufgehängt."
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
    "Welches Geschlecht haben die Rentiere vor dem Schlitten des Weihnachtsmanns biologisch gesehen fast sicher?",
    [
      "Alle männlich",
      "Weiblich (oder kastrierte Männchen)",
      "Halb männlich, halb weiblich",
      "Rentiere haben gar kein Geweih"
    ],
    1,
    "Männliche Rentiere werfen ihr Geweih bereits im Spätherbst ab – an Weihnachten tragen nur noch die Weibchen ein Geweih. „Rudolf“ müsste also eigentlich „Rudolfine“ heißen!"
  ],
  [
    "Wissenschaft & Natur",
    "In der schwedischen Stadt Gävle wird jedes Jahr ein 13 Meter hoher Stroh-Weihnachtsbock aufgestellt. Was passiert mit ihm in mehr als der Hälfte aller Jahre?",
    [
      "Er wird von Stürmen ins Meer geweht",
      "Er wird illegal angezündet und brennt ab",
      "Er wird heimlich über Nacht gestohlen",
      "Er wird von Elchen angeknabbert"
    ],
    1,
    "Seit 1966 überlebte er trotz Kameras, Wachen und Brandschutzmittel kaum die Hälfte der Jahre – einmal schoss ihn sogar ein als Weihnachtsmann verkleideter Bogenschütze mit einem Brandpfeil in Brand."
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
