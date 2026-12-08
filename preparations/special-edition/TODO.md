# Special Edition – Umsetzung nach der Vorbereitung

## 1. Daten und Arbeitsaufteilung

- [x] 324 öffentliche PC-Karten mit festgehaltener Revision und Quellhashes erfassen; Sammlerliste abgleichen.
- [x] Zehn Objectives einschließlich beider Seiten erhalten; kombinierte Gametexte kennzeichnen.
- [x] Kartenweise offene Regelprüfung und quellgebundene Übersetzungsjobs anlegen.
- [x] Getrenntes lokales Übersetzungspaket für JOLNIR mit 13 Batches erstellen.
- [x] Auftrag am 08.12.2026 an JOLNIRs bestehenden Chat „Prüfe SWCCG-Projekt“ übergeben.
- [ ] JOLNIRs 324 deutschen Erklärungen und die zusätzlichen Objective-Seitenhinweise abschließen lassen.
- [ ] Ergebnisse unabhängig prüfen; Zahlen, Freiwilligkeit, Zeitfenster und Quellhashes kontrollieren; nur freigegebene Texte einbinden.

## 2. Gemeinsame Engine-Grundlagen zuerst

- [ ] Zusätzlichen Sieben-Editionen-Pool in V3 mit eigenem versioniertem Regelstand vorbereiten; alte Saves unverändert fortsetzen.
- [ ] Deckprüfung um maximal ein Objective pro 60-Karten-Deck und dessen Startvorgaben ergänzen.
- [ ] Objective-Start gegen normalen Start und gegen Objective-Start implementieren, einschließlich optionaler Suchentscheidungen beider Seiten.
- [ ] Zustandswechsel, Rückwechsel, Aus-dem-Spiel-Nehmen und verborgene Objective-Information versioniert speichern; beide Seiten im Popup zeigen.
- [ ] Generische Locations, Spaceports und Umbenennungen mit vorhandener Site-Anordnung und Nachbarschaft verbinden.
- [ ] Squadron-Austausch, Piloten, Astromechs, Kapazität, Waffen und Verlustzuordnung implementieren; vorhandene ANH-Squadrons als Regression prüfen.
- [ ] Operatives sowie permanente benannte Piloten und deren Persona-Beziehungen gegen die festgelegten Quellen prüfen.
- [ ] Historische Regeländerungen ausdrücklich gegen die bereits vorhandenen Kampf-, Waffen-, Insert-, Jedi- und Kreaturenregeln abgleichen; keine globale Umschaltung alter Partien.

## 3. Alle Kartenregeln

- [ ] Zehn Objectives einzeln implementieren und jede Wechselrichtung gezielt prüfen: Hidden Base, Dantooine Base Operations, Local Uprising, Mind What You Have Learned, Rescue The Princess, Carbon Chamber Testing, Hunt Down And Destroy The Jedi, Imperial Occupation, ISB Operations, Ralltiir Operations.
- [ ] Alle übrigen 314 Karten aus `rule-review.json` ihren tatsächlichen Engine-Aktionen und Tests zuordnen.
- [ ] Frühere bedingte Ziele überprüfen, die mit Special Edition erstmals im erlaubten Pool liegen, etwa Sarlacc.
- [ ] Wechselwirkungen mit Premiere bis Jabba’s Palace prüfen: Drains, Ausspielkosten, Force-Generierung, Immunität, Forfeit, Gefangene, Reaktionen und Kreaturen.
- [ ] Kartenweise Status nur nach passender Funktionsprüfung freigeben; Tags oder vorhandene Kartendaten gelten nicht als Implementierung.

## 4. Decks, Bot und Oberfläche

- [ ] Je acht zusätzliche Themendecks mit 60 Karten aus dem erlaubten Pool entwerfen; Objective-Aufbaukarten vollständig einrechnen.
- [ ] Starthände, Force-Aufbau, praktische Besatzung und Ersatzpläne testen; jedes Deck mit Strategieeinweisung und anklickbarer Kartenliste anbieten.
- [ ] Objective-Aufbau und Wechsel als legale Engine-Angebote auch für den Bot verfügbar machen; nur zulässige Informationen verwenden.
- [ ] Objective-Fortschritt und nächste Bedingungen kompakt darstellen; besondere Entscheidungen im vorhandenen Aktions-Popup abwickeln.
- [ ] Neue Boni/Abzüge mit tatsächlichen Quellkarten in V3-Berechnungen aufnehmen.
- [ ] Neue Deckübersicht sofort anzeigen, die großen Karten-/Regeldaten jedoch erst bei Formatwahl laden; Premiere-Startbudget erhalten.

## 5. Freigabe

- [ ] Speichern, Neuladen und Import während Setup, Objective-Wechsel, Antworten und Battles auf beiden Seiten prüfen.
- [ ] Vollständige legale Partien durch alle neuen Decks prüfen; 120 eindeutige physische Karteninstanzen auch bei Objective-Wechseln erhalten.
- [ ] Alle bisherigen und neuen Katalog-, Node- und Browserprüfungen bestehen; V2-Hashschutz und vorhandene sechs V3-Formate erhalten.
- [ ] Erst nach vollständiger Abnahme neue Format-/Kartenfreigabe setzen; im eigenen Branch committen, PR erstellen und geprüft auf www.starwarsccg.de veröffentlichen.

Die Vorbereitung schaltet keine dieser noch offenen Regeln frei. Die 308 privaten Premiere-Drucktexte bleiben außerhalb sämtlicher Arbeiten.
