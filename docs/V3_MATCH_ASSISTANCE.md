# V3: Partiehelfer und Schadensregulierung

V3.0.0-preview.16 ergänzt die Spieloberfläche. V2.19.3, Kartenregeln, Zufallsfolge und gespeicherte Spielbefehle bleiben unverändert.

## Bedienung

- Die feste Aktionsleiste lässt sich mit „Partiehelfer einklappen“ verkleinern und wieder ausklappen. Deine Wahl wird separat auf diesem Gerät gespeichert. Alt+A öffnet die Leiste und fokussiert die Aktionswahl. Offene Pflichtentscheidungen bleiben in ihren Fenstern erhalten.
- Phasenberater, Kampfberater und Berater bei Regelentscheidungen lassen sich über ihre Überschrift zuklappen. Das bleibt während weiterer Spielaktionen erhalten.
- Der optionale Jedi-Ausbildungsbutton erscheint nur bei einem eigenen Deck mit Jedi-Tests oder tatsächlich laufender eigener Ausbildung. Eine notwendige Trainingsentscheidung bleibt erreichbar, auch wenn sie durch eine Kartenwirkung entsteht. Das bloße Laden eines Dagobah- oder späteren Formats zeigt keine leere Ausbildung mehr an.
- Die Kampfporträts verwenden dieselbe vollständige Suche über bereits geladene Kataloge wie das Karten-Popup. Damit erscheinen auch Endor- und Death-Star-II-Karten. Bei einem nicht erreichbaren externen Scan bleibt ein klarer, anklickbarer Bildersatz erhalten.

## Verluste bewusst bezahlen

Im Damage-Segment erhältst du konkrete legale Optionen mit regulärer Restschuld nach jeder einzelnen Zahlung. Ein Forfeit zählt gleichzeitig gegen Battle Damage und Attrition; ein normaler Hand-/Life-Force-Verlust deckt nur einen Punkt Battle Damage. Pflichtverluste und Force-only-Schulden werden eigens erklärt.

Die hervorgehobene Empfehlung priorisiert angebotene Pflicht-Forfeits, anschließend nötige Attrition und effiziente Forfeits günstiger Einheiten. Grundlage sind öffentliche Kampfwerte und deine eigenen Karten; verdeckte Stapel werden weder eingesehen noch verglichen. Weitere Sonderaktionen orientieren sich an der vorhandenen Beraterbewertung. Jede Zahlung erfolgt erst nach deinem Klick und wird danach mit der aktuellen Schuld neu bewertet. Die reguläre Vorschau ersetzt keine Karteneffekte oder Antworten. Beim Verlust von Trägern können weitere Entscheidungen über Besatzung und Ausrüstung entstehen.

Reserve Deck, Used Pile und Force Pile werden getrennt mit ihren Folgen erklärt. Einzelne Handkarten stehen als weitere Möglichkeit bereit. Ein normaler Handverlust verwendet keinen Forfeit-Wert und vermindert die Life Force nicht; ein ausdrücklich angebotenes Hand-Forfeit ist eine eigene Kartenfähigkeit.

Die Empfehlung ist eine Heuristik und keine Garantie für die strategisch beste Wahl. Eine Einheit zu erhalten, die noch Presence, Ability, Waffen oder eine wichtige Kartenfähigkeit liefert, kann einen einzelnen Force-Verlust rechtfertigen.

## Regelgrundlage

[Players Committee: Damage Segment](https://res.starwarsccg.org/wp/wp-content/uploads/2021/01/AR327.pdf#page=54): Forfeits werden gleichzeitig auf Attrition und Battle Damage angerechnet; einzelne Karten aus Hand oder Life Force decken jeweils einen Punkt Battle Damage. Treffer müssen über die legal angebotenen Pflichtentscheidungen abgewickelt werden.

## Prüfstand

Am 20.12.2026 auf [www.starwarsccg.de/v3.html](https://www.starwarsccg.de/v3.html) veröffentlicht: **V3.0.0-preview.16**, Release **a0254a8c9eb7d7d9**, geprüfter Stand `7232933`. [Entwurfs-PR #120](https://github.com/jolnir-de/star-wars-ccg-trainer/pull/120) basiert auf dem Death-Star-II-Entwicklungsbranch.

Zwölf Katalogprüfungen, **1.461 Node-Tests und 23 Browserprüfungen** sind in der Push- und PR-CI bestanden. Die neue Browserprüfung deckt Einklappen, Ansicht nach Reload, deckabhängige Jedi-Ausbildung, Endor-Porträts, Bildausfall, konkrete Verluste, manuelle Bestätigung, Fortsetzen und 320-Pixel-Breite ab. Zusätzlich sind die Endor- und DSII-Beispielscans öffentlich erreichbar. Der erwartete V3-Versionswert in der Paketprüfung wurde auf preview.16 aktualisiert; keine Regeln oder Ladegrenzen wurden dafür verändert.

Das getestete CI-Artefakt stimmt Datei für Datei mit dem lokalen Build überein. Nach einer privaten Sicherung mit Modus 600 wurden acht Dateien übertragen, Assets vor HTML und Manifest zuletzt. Alle 216 Release-Dateien sind serverseitig bestätigt, 215 zusätzlich über HTTPS. Die öffentliche Browserabnahme hat die neuen Funktionen einschließlich Zahlung und Fortsetzen geprüft. Die sechs bisherigen Hash-Assets bleiben bytegleich öffentlich erreichbar. Bestehende Partien können ihren bisherigen Stand weiter laden.

Alle 116 V2-Quell- und 84 veröffentlichten Spieldateien bleiben unverändert; V2-Dateien wurden nicht hochgeladen. Ladebudgets sind eingehalten. Genau 16 Premiere-Drucktexte sind öffentlich, die übrigen 308 wurden weder gelesen noch veröffentlicht. Keine bekannten offenen Fehler innerhalb dieses Prüfumfangs. [Maschinenlesbarer Prüfbericht](v3-match-assistance-public-release.json).
