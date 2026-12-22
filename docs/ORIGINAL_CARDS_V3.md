# Originale Decipher-Karten in V3

V3.0.0-preview.18 ergänzt 613 eindeutige spielbare Karten aus zwölf Veröffentlichungen. Zusammen mit den bisherigen Editionen und Enhanced umfasst das optionale Format **Alle Originalkarten bis Theed Palace** 2.517 Karten. Die lokalen V2.19.3-Quellen und alle bisherigen V3-Formate bleiben erhalten. Öffentlich bleibt V3 der aktuelle Trainer; die bestehende V2-Weiterleitung und Regelbuchbibliothek werden beibehalten.

| Veröffentlichung | Neue Karten |
| --- | ---: |
| Premiere 2-Player | 6 |
| Jedi Pack | 10 |
| Rebel Leader | 2 |
| The Empire Strikes Back 2-Player | 7 |
| Official Tournament Sealed Deck | 18 |
| Third Anthology | 6 |
| Jabba’s Palace Sealed Deck | 20 |
| Reflections II | 54 |
| Tatooine | 90 |
| Coruscant | 180 |
| Reflections III | 100 |
| Theed Palace | 120 |
| **Zusammen** | **613** |

Alternative Bilder, Foil-Wiederholungen, doppelt veröffentlichte Vorschaukarten und die Game-Aid-Karte sind keine zusätzlichen spielbaren Karten. Der Sammlerkatalog zählt physische Varianten anders; seine Aufnahme allein erteilt keine Regelfreigabe.

## Spielen und Decks

Die Deckauswahl zeigt acht neue Themen pro Seite mit Cover, Strategie und Bot-Plan. Light: Naboo-Befreiung, Gungan-Armee, Senat, Watch Your Step, Jedi-Combat, Anakins Podrennen, Rebel Leader und OTSD-Patrouille. Dark: Invasion, Senat, Watto, Black Sun, Sith-Combat, Sebulbas Podrennen, imperiale Premium-Streitkräfte und Carbon Chamber Testing. Die genauen Namen und Karten stehen in [original-decks.json](../v3/data/original-decks.json).

Alle 2.517 Karten sind im lokalen Deckeditor über Seite, Edition, Kartentyp und Suche erreichbar. Die sechzehn Vorlagen sind Beispiele; sie enthalten nicht jede der 613 neuen Karten. Defensive Shields können im regelgerechten Zusatzstapel oder im 60-Karten-Deck verwendet werden. Bis zu zehn Zusatzkarten benötigen den eigenen Starting Effect in den 60 Karten; Jabba’s Prize ist ausschließlich die zusätzliche Aufbaukarte für Carbon Chamber Testing und gehört nicht ins Reserve Deck. Import/Export und Autosave enthalten IDs und Anzahlen, keine privaten Drucktexte.

Der Starting Effect wird vor Objectives und Starting Interrupts vorbereitet. Der eigene Zusatzstapel ist im Spielerbereich anklickbar; die gegnerischen Karten bleiben verdeckt. Zusatzaktionen öffnen ein Popup. Podrennen und gestapelte Karten haben eigene Ansichten. Combat Cards dürfen vom Besitzer angesehen werden, bleiben für den Gegner bis zur Freigabe verdeckt. Verdeckte Kredite bleiben beiden Seiten verborgen; Watto-Angebote folgen dem eigenen Sichtbarkeitsfenster.

## Regeln und Quellen

Alle 613 IDs sind einzeln über OriginalRules registriert und mit ihrer GEMP-ID an Regelstand 40 gebunden. Ein bloßer Import setzt keine Karte auf vollständig. Die öffentlichen Kataloge sind aus der fixierten [SWCCG-PC-Quelldatenrevision](https://github.com/swccgpc/swccg-card-json/tree/65cd150d20634447a5499d763ac324436158c7a8) abgeleitet; der unabhängige Quelldaten-Digest wird in [check-original.mjs](../scripts/check-original.mjs) geprüft. Jede Karte hat eine deutsche Erklärung; zweiseitige Karten erklären beide Seiten getrennt. Der zusätzliche [Quellenabgleich](original-source-verification.json) vergleicht alle 613 IDs sowie Vorder-/Rückseiten, Personas und Rulings direkt mit den SHA-256-geprüften öffentlichen Originaldateien. 27 alternative Bilder und eine nicht spielbare Game-Aid-Karte sind dort ausdrücklich ausgeschlossen.

Wesentliche neue Abläufe sind Podracer und physische Race-Destiny-Stapel, Politics und Senatsmehrheiten, Political Effects, Representatives, Starting Effects und Defensive Shields, Lightsaber Combat, Unterhalt, Handelsföderations-Droiden mit Presence, halbe Ability bei Kreaturenfahrzeugen, Naboo-Unterwasserbewegung sowie Schiffslocations und das Zerstören des Blockade Flagship. Neue Kosten, Power, Immunität, Forfeit, Destiny und Force-Drain-Modifikatoren ergänzen die bestehenden Quellenaufschlüsselungen.

Verwendete Regelquellen: [Tatooine-Regelblatt](https://res.starwarsccg.org/rules/tatooinerules.pdf), [Reflections-III-Regelblatt](https://res.starwarsccg.org/rules/reflectionsiiirules.pdf), [Theed-Palace-Regelblatt](https://res.starwarsccg.org/rules/theedpalacerules.pdf), [Decipher Glossary Supplement](https://res.starwarsccg.org/rules/swccgglossarysupplement.pdf) und [Advanced Rulebook](https://res.starwarsccg.org/rules/SWCCG_2023_AdvancedRulebook.pdf). Die originale Flagship-Zerstörung nimmt Flagship und zugehörige Sites aus dem Spiel; übrige Karten dort gehen verloren. Das ist ausdrücklich die ursprüngliche Regelentscheidung dieses Formats.

Detailmatrizen: [Tatooine](original-tatooine-implementation.md), [Coruscant](original-coruscant-status.md), [Reflections II](original-reflections-ii-implementation.md), [Reflections III](original-reflections-iii-status.md), [weitere Premiumkarten](original-premium-implementation.md).

## Prüfungen und technische Grenzen

Die Prüfung umfasst fixierte öffentliche Daten, 613 ausdrückliche Implementierungen, 613 deutsche Erklärungen, 16 Decks mit jeweils 60 Karten, Zusatzkarten und Aufbauanforderungen, 3.678 Handkarten-/Phasen-Kombinationen mit lückenhaften Location-Slots, alle 64 Startpaarungen der neuen Decks mit wechselnden Spielerrollen und 140 beziehungsweise 141 physischen Karten, gezielte Regel- und Interaktionstests sowie echte Browserstarts und deterministische Wiederaufnahme beider Spielerrollen. Vollständige Testpartien prüfen vor jeder Aktion die physischen Karten einschließlich Zusatz-, Race-, Combat-, Political-, Gefangenen- und temporären Kartenstapeln. Diese Inventarliste wird niemals Teil der öffentlichen Spielersicht. Regressionen prüfen insbesondere, dass Ghana denselben aufgehobenen Drain nicht erneut anbietet, bei einem späteren unabhängigen Drain aber wieder funktioniert. Abgeschlossene Zusatzaktionen und ungültig gewordene Ziele dürfen keine weiteren Karten oder Kosten verbrauchen; rechtmäßige Folgeantworten wie Grabber bleiben erhalten.

Kataloge und Regeln laden erst nach Auswahl des vollen Originalformats. Das zusätzliche Paket umfasst im veröffentlichten Release 358.950 Bytes gzip (Budget 400 KiB); der Start umfasst 549.732 Bytes gzip (Budget 600 KiB). Es wird weiterhin keine Datenbank benötigt. Alte Hash-Dateien bleiben bei Veröffentlichungen für offene Partien erhalten.

Die zuvor bei Ghana festhängende Seed-4015-Partie endet nach der Korrektur lokal regulär: 405 Aktionen, sechs Kämpfe, 24 Drains, Sieger Light, alle 140 physischen Karten erhalten. Neue unabhängige Drains bleiben mit Ghana aufhebbar. Alle 88 vollständigen Testpartien sind mit aktuellem Quellstand bestanden: 48 aus den bisherigen Grundformaten sowie je acht für Special Edition, Endor, Death Star II, Enhanced und das volle Originalformat. Der 12.288-Stichproben-Abgleich für die 96 bisherigen Grundformat-Decks hat keine Regression. Die sieben echten Berichte wurden aus dem erfolgreichen [Prüflauf](https://github.com/jolnir-de/star-wars-ccg-trainer/actions/runs/51126611378) übernommen und lokal einschließlich Quellprüfsummen erneut bestätigt. Die abschließende [Gesamt-CI](https://github.com/jolnir-de/star-wars-ccg-trainer/actions/runs/51130070210) besteht mit 1.914 Node-Tests und 28 Browserprüfungen. Das daraus heruntergeladene Artefakt stimmt in allen 216 Dateien mit dem lokalen Build überein. V3.0.0-preview.18, Release `8dca8ffd78fab599`, ist auf [starwarsccg.de](https://www.starwarsccg.de/v3.html) veröffentlicht: 216 Dateien serverseitig, 215 öffentlich ausgelieferte Dateien sowie 23 erhaltene alte Hash-Dateien sind geprüft. Die öffentliche Browserabnahme bestätigt beide Spielerrollen, deterministisches Fortsetzen, den Zusatzstapel mit physischer Kartenidentität, den Deckeditor und das echte Bild von Jabba’s Prize. Startseite, Regelbuchbibliothek und V2-Weiterleitung bleiben erhalten. [Entwurfs-PR #126](https://github.com/jolnir-de/star-wars-ccg-trainer/pull/126) · [Maschinenlesbarer Prüfstand](original-public-release.json). Automatische Tests decken nicht jede mögliche Kombination von 2.517 Karten ab; Fehler werden als reproduzierbare Regression ergänzt.

Genau 16 Premiere-Drucktexte sind öffentlich. Die übrigen 308 bleiben unverändert privat außerhalb des Repositorys auf dem Laptop und wurden für diese Integration nicht gelesen, kopiert oder veröffentlicht.
