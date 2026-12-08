# Special Edition vorbereiten

Stand: 08.12.2026. **Vorbereitung, keine Spielfreigabe.** Ausgangspunkt ist V3 `3.0.0-preview.7`, Commit `057a69c9bf2ca7d489614235fd6f933e5e3b7972`. V2, V3-Regelstand 35, die sechs spielbaren Formate, laufende Partien und alle 96 Decks bleiben erhalten.

Die nächste reguläre Erweiterung nach Jabba’s Palace ist Special Edition: November 1998, 324 physische Karten, 162 je Seite. Zehn Objectives haben je zwei Seiten; daher gibt es 334 Kartengesichter, aber weiterhin nur 324 Karten. [PC-Sammlerübersicht](https://www.starwarsccg.org/collecting/), [Original-Kartenliste](https://res.starwarsccg.org/cardlists/SpecialEdition.html).

## Daten und Quellbindung

`cards.json` enthält die vollständigen öffentlichen PC-Datensätze der Edition 7 einschließlich beider Objective-Seiten, Werte, Icons, Personas und Rulings. Quelle ist `swccgpc/swccg-card-json`, festgehaltene Revision `65cd150d20634447a5499d763ac324436158c7a8`. Die beiden Quelldateien werden vor Verwendung per SHA-256 geprüft; die Karten werden außerdem gegen die bestehende Sammlerliste abgeglichen. Die zugehörige [MIT-Lizenz](../../data/SWCCGPC-LICENSE.txt) gilt weiter.

`manifest.json` bindet alle vorbereiteten Dateien per Hash. `rule-review.json` führt jede Karte mit offenem Prüfstatus. Automatisch abgeleitete Tags dienen der Arbeitsverteilung; sie belegen keine implementierte oder regelkonforme Fähigkeit. `translation-jobs.json` enthält 324 Aufträge mit individuellen Quellhashes. Im PC-Datensatz enthalten bei den Objectives beide Gametext-Felder denselben kombinierten Text. `textScope: combined-objective-faces` kennzeichnet dies ausdrücklich: Es sind keine getrennten Transkriptionen der jeweiligen Druckseite.

Der englische Referenztext wird nicht als geprüfter Originaldruck bezeichnet. Die 308 privaten Premiere-Drucktexte werden weder gelesen noch exportiert. Vorhandene Übersetzungsarbeiten anderer Chats werden nicht übernommen oder verändert.

## Regelvorbereitung

Das [Glossary 2.0 von 1998](https://res.starwarsccg.org/rules/swccgglossary.pdf) beschreibt Objectives als Startalternative mit eigener Aufbaufolge und Wechselbedingungen. Generische Sites benötigen Planetenzuordnung; Spaceports haben besondere Nachbarschaft. Squadrons besitzen eigene Austausch-, Besatzungs- und Kapazitätsregeln. Das ist eine Ergänzung vorhandener Mechaniken, kein vollständiger Neustart der Engine.

Die [aktuellen Präzisierungen im Advanced Rulebook 2023](https://res.starwarsccg.org/rules/SWCCG_2023_AdvancedRulebook.pdf) sind getrennt zu prüfen, besonders Operatives und benannte permanente Piloten. Operatives haben zusätzliche Grenzen für Bewegung, mehrfache Anwesenheit, Kontrolle und Battle Destiny. Permanente Piloten sind keine Character-Karten. Historische und aktuelle Entscheidungen dürfen nicht unbemerkt vermischt werden.

Die Quellpolitik folgt zunächst der bestehenden PC-Referenz des Projekts. Abweichungen zwischen historischem Glossar, aktuellem Regelbuch und Karten-Rulings bleiben ausdrücklich prüfpflichtig. Ein neuer Regelstand wird erst mit implementierten, geprüften Regeln vergeben; alte Spielstände behalten ihren bisherigen Stand. [Umsetzungsplan](TODO.md).

## Nächster Format-Schritt

Der vorgemerkte Pool umfasst ausschließlich die sieben regulären Editionen Premiere bis Special Edition, insgesamt 1.512 physische Karten. Premiumprodukte, spätere Editionen und virtuelle Karten gehören nicht dazu. Die sechs bisherigen Auswahlmöglichkeiten bleiben erhalten. Später sollen acht zusätzliche Themendecks je Seite entstehen; Objective und Startkarten zählen dabei regulär zu den 60 Karten.

Vor Freigabe müssen Objectives, Setup, Kartenregeln, Bot, sichtbare Berechnungen, Antworten, Autosave/Replay und vollständige Partien zusammen geprüft sein. Erst danach wird die neue Auswahl in V3 sichtbar. Vorbereitung und Übersetzungsjobs liegen außerhalb der Website-Allowlist und verursachen keine zusätzlichen Downloads beim Spielstart.

## Befehle

```powershell
node scripts/prepare-special-edition.mjs --check
node scripts/prepare-special-edition.mjs --verify-source
node scripts/prepare-special-edition.mjs --export-jolnir C:/Users/U34/Documents/swccg-special-edition-local-20261208/jolnir
node scripts/prepare-special-edition.mjs --validate-jolnir C:/Users/U34/Documents/swccg-special-edition-local-20261208/jolnir/result.json
```

`--build` reproduziert die versionierten Vorbereitungsdateien aus geprüften öffentlichen Eingaben. Die üblichen sechs Katalogprüfungen, Node- und Browserprüfungen bleiben verpflichtend. Der Übersetzungsvalidator bestätigt nur Format, IDs und Quellbindung; die unabhängige inhaltliche Prüfung bleibt erforderlich. [Auftrag für JOLNIR](JOLNIR_HANDOFF.md).
