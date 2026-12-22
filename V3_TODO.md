# V3 – Spielverständnis, Decks und Spielfluss

V3 wird parallel zu V2 entwickelt. V2.19.3 bleibt unter `v2.html` der Standard; die Vorschau liegt unter `v3.html`. Beide besitzen eigene Regelmodule, Kataloge, Deckdefinitionen, Autosaves und Darstellungseinstellungen. Die Vorschau baut auf dem Funktionsstand von V2.19.3 auf. Erklärungen zu Force Drain, Power, Ability und Kosten, die neue Kampfansicht, 96 Deckpläne und der strategische Gegner sind umgesetzt; der folgende Plan zeigt den weiteren Stand.

## 0. Sichere Parallelversion

- [x] V3 vom aktuellen Entwicklungsstand isolieren, V2-Quelldateien erhalten und ihre Prüfsummen festhalten.
- [x] Eigene V3-Regelmodule, Karten-/Deckdaten, Speicher- und Exportversion einrichten.
- [x] Beide Varianten mit klarer Kennzeichnung von der Startseite erreichbar machen; V2 bleibt Standard.
- [x] Getrennte und gleichzeitige Partien, Fortsetzen, fehlerhaften Import und fehlende gegenseitige Downloads prüfen.
- [x] Vollständige Tests, PR und öffentliche Abnahme beider Varianten abschließen. Am 28.11.2026 mit 991 Node-Tests und neun Browserprüfungen veröffentlicht; [Abnahme](docs/V3_PARALLEL.md#abnahme-am-28112026).

## 1. Aktionen und Berechnungen nachvollziehen – zuerst Force Drain

- [x] Force Drain aus dem tatsächlich ausgeführten Regelpfad erklären: Grundwert, einzelne Boni/Abzüge, freiwillige Boni, Grenzen, Zurücksetzungen und Aufhebungen.
- [x] Jede Änderung mit anklickbarer Quellkarte und Wirkungsort belegen; globale und lokale Quellen unterscheiden.
- [x] Ausführungskosten und verursachten Force-Verlust getrennt anzeigen.
- [x] Während eines Antwortfensters Änderungen erklären und nach Abschluss das tatsächliche Ergebnis im Zugprotokoll erhalten.
- [x] Power und Ability aus den tatsächlichen Rechenschritten erklären: Einheiten, Besatzung, Standorte, globale Quellen, Überschreibungen, Kampfteilnahme und gespeicherte Power-Feststellung. V2/V3 oben auf der Startseite direkt verlinken. [Details](docs/V3_COMBAT.md).
- [x] Ausspiel- und Bewegungskosten aus den vorhandenen Rechenwegen erklären: Grundkosten, Rabatte, Aufschläge, Quellen, Grenzen, Pilot/Transport, Reacts und getrennte Jawa-Zahlung. [Details](docs/V3_COSTS.md).
- [x] Waffenabläufe und Attrition aus den tatsächlichen Rechenschritten erklären; übersichtliche Kampfsegmente, abschaltbare Animationen und gespeichertes Ergebnis mit gegnerischen Verlusten bis „Kampf abschließen“. [Details und Quellenumfang](docs/V3_BATTLE.md).
- [x] Einzelquellen für Erweiterungs-Immunität und Forfeit-Modifikatoren ergänzen: Grenzen, nicht kumulative Beiträge, Geräte, Piloten, Jedi-Tests, Aufhebungen, Ersatzwerte und tatsächliche Zahlungen mit anklickbaren Quellkarten.
- [x] Kombinationen, aufgehobene positive Boni, negative Modifikatoren, beide Spielseiten und Fortsetzen während einer Antwort prüfen.

## 2. Vorhandene Decks und Bot-Pläne verbessern

- [x] Vorhandene Themendecks mit vielen reproduzierbaren Starthänden und vollständigen Partien untersuchen: früher Aufbau, Force, Einsatzmöglichkeiten und lange unspielbare Karten.
- [x] Decks gezielt verbessern, ohne ihre Themen zu verlieren; Kartenauswahl und Änderungen begründen.
- [x] Je Deck einen konkreten Aufbau-, Haupt- und Ausweichplan hinterlegen, den auch der Bot ausführt.
- [x] Bot auf passende Besatzungen, Suchfähigkeiten, Missionsvorbereitung, sichere Drains, Rückzug und sinnvolle Verstärkung ausrichten.
- [x] Vorhandene Spielstile mit kurzen vorbereitenden Aktionsfolgen verbinden; keine verdeckte gegnerische Hand oder unbekannte Deckreihenfolge auswerten.
- [x] Lerngegner und stärkeren Gegner anhand nachvollziehbarer Testpositionen prüfen; Siegquote nicht als einziges Qualitätsmaß verwenden.

Abnahme: 96 Deckpläne, 12.288 reproduzierbare Starthände und 48 vollständig beendete Partien mit 120 eindeutigen Karten. Methoden, Änderungen und Grenzen: [V3_DECKS_BOT.md](docs/V3_DECKS_BOT.md).

## 3. Phasen- und Kampfberater

- [x] Pro Phase Vorschlag, Begründung, Alternative und eher ungünstige Aktion zeigen; auch bewusstes Zurückhalten von Force oder Passen erklären.
- [x] Empfehlungen nach relevanten Aktionen aktualisieren und pro Spielzustand zwischenspeichern.
- [x] Vor einem Battle „angreifen“, „erst verstärken“ oder „verzichten“ begründet empfehlen.
- [x] Waffen, Destiny-Möglichkeiten, Immunität, Forfeit, Force-Kosten und nachfolgende Kontrolle einbeziehen; Unsicherheit kennzeichnen.
- [x] Dieselbe Bewertung als Grundlage für Spielerhilfe und Bot nutzen, begrenzt auf die jeweilige zulässige Spielersicht.

Mit V3.0.0-preview.9 auf starwarsccg.de veröffentlicht: 1.244 Node-Tests, 16 Browserprüfungen und öffentliche Abnahme bestanden. [Umfang, Grenzen und Prüfbericht](docs/V3_ADVISOR.md).

## 4. Kompakte Übersicht und schnelleres Spielen

- [x] Feste kompakte Aktionsleiste bei der Hand mit Ziel, Kosten, Entscheidung und Empfehlung gestalten.
- [x] Eindeutige Ziele vorauswählen und mögliche Zielorte besser markieren; mehrdeutige oder endgültige Entscheidungen bewusst bestätigen lassen.
- [x] Häufige Aktionen und vorhandene Sammelbewegung schneller erreichbar machen.
- [x] Zusammengehörige Schritte bündeln, aber jede Zahlung, Reaktion und Zustandsänderung weiterhin einzeln regelgerecht abwickeln.
- [x] Kurze sichtbare Rückmeldung nach Aktionen und hilfreiche Tastaturbedienung ergänzen; Desktop und Mobilgerät prüfen.

Mit V3.0.0-preview.10 auf starwarsccg.de veröffentlicht: 1.252 Node-Tests, 17 Browserprüfungen und öffentliche Abnahme bestanden. [Umfang, Grenzen und Prüfbericht](docs/V3_COMPACT_ACTIONS.md).

## 5. Lernen und Stabilität

- [x] Kurze Zugauswertung mit gutem Schritt, verpasster Möglichkeit und Vorbereitung für den nächsten Zug anbieten.
- [x] Übungen zu Deckstrategien und schwierigen Mechaniken erstellen.
- [x] Wichtige Entscheidungen mit erklärten Alternativen wiedergeben.
- [x] Reproduzierbare Fehlerfälle und zufällige legale Aktionsfolgen prüfen; 120 eindeutige Karteninstanzen und deterministische Replays erhalten.
- [x] Die große V3-Session schrittweise in überschaubare Module aufteilen; V2 dabei unverändert erhalten.
- [x] Ladezeit, Reaktionszeit und Bot-Rechenzeit messen; V2/V3 sowie Erweiterungen nicht unnötig gegenseitig laden.

Mit V3.0.0-preview.11 auf starwarsccg.de veröffentlicht: 1.262 Node-Tests, 18 Browserprüfungen und öffentliche Abnahme bestanden. [Umfang, Lehrpfade und Prüfbericht](docs/V3_LEARNING_STABILITY.md).

## 6. Deckeditor – ausdrücklich zuletzt

- [x] Erst nach den Verbesserungen am Spiel, den vorhandenen Decks und der Lernführung: eigene 60-Karten-Decks mit Filtern, Regelprüfung, Speichern und Import/Export bearbeiten.

Mit V3.0.0-preview.12 auf starwarsccg.de veröffentlicht: 1.272 Node-Tests, 19 Browserprüfungen und öffentliche Abnahme bestanden. [Bedienung, Datensicherung und Prüfbericht](docs/V3_DECK_EDITOR.md).

Die Deckauswahl wurde anschließend in V3.0.0-preview.13 um größere Schlüsselkarten und den Direktstart am ausgewählten Deck verbessert. [Umfang und Abnahme](docs/V3_DECK_SELECTION.md).

Die 308 privaten Premiere-Drucktexte bleiben außerhalb des Repositorys auf dem Laptop. Genau 16 geprüfte Premiere-Drucktexte sind öffentlich; die V3-Katalogkopie enthält dieselben freigegebenen Texte und keine zusätzlichen Transkriptionen.

## Special Edition – zusätzlich beauftragte Erweiterung

- [x] Getrenntes V3-Format mit 324 Karten, zehn Objectives und dem Pool Premiere bis Special Edition (1.512 Karten) implementieren; V2 unverändert erhalten.
- [x] Je acht zusätzliche 60-Karten-Themendecks mit Cover, Strategie und Bot-Plan bereitstellen; alle SE-Karten über die Decks verfügbar machen.
- [x] SE-Kartenregeln, deutsche Erklärungen und beide Objective-Seiten in Aktionen, Karten-Popup und Autosave integrieren.
- [x] Abschließende Gesamtprüfungen und Veröffentlichung auf www.starwarsccg.de mit öffentlicher Abnahme bestätigen. [Prüfstand](docs/SPECIAL_EDITION_V3.md)

## Endor – nächste reguläre Erweiterung

- [x] Eigenes V3-Format Premiere bis Endor mit 180 neuen Karten und kumulativ 1.692 Karten anlegen; V2 unverändert erhalten.
- [x] Je acht zusätzliche 60-Karten-Themendecks mit Cover, Strategie und Bot-Plan entwerfen; alle Endor-Karten über Decks erreichbar machen.
- [x] Scouts, Ewoks, Fahrzeuge, Waffen, Effects, Interrupts, Objectives und Schildgenerator mit deutschen Erklärungen und Replay integrieren.
- [x] Gesamtprüfungen, vollständige Testpartien, PR und Veröffentlichung auf www.starwarsccg.de mit öffentlicher Abnahme abschließen. [Prüfstand](docs/ENDOR_V3.md)

## Death Star II – zusätzlich beauftragte Erweiterung

- [x] Getrennten V3-Katalog mit 182 Karten und kumulativ 1.874 Karten anlegen; V2 unverändert erhalten.
- [x] Je acht zusätzliche 60-Karten-Themendecks mit Cover, Strategie und Bot-Plan bereitstellen.
- [x] Neue Kartenregeln, Admiral’s Orders, Sektoren, Objectives und Jedi-Test 6 abschließend integriert prüfen.
- [x] Vollständige Tests und Testpartien, PR und Veröffentlichung auf www.starwarsccg.de mit öffentlicher Abnahme abschließen. [Prüfstand](docs/DEATH_STAR_II_V3.md)

## Partiehelfer und Kampfverluste

- [x] Partiehelfer ein- und ausklappbar machen, Darstellung separat speichern und Beraterbereiche zuklappbar halten.
- [x] Optionale Jedi-Ausbildung ohne eigene Jedi-Tests ausblenden; notwendige Trainingsentscheidungen erreichbar erhalten.
- [x] Kampfbilder für alle bereits geladenen Editionen einschließlich Endor und Death Star II anzeigen und Bildausfälle erklären.
- [x] Konkrete legale Verlustoptionen mit Empfehlung, regulärer Restschuld und Folgen für Einheiten, Hand und Life Force erklären.
- [x] Gesamtprüfungen und öffentliche Veröffentlichung abschließen. [Bedienung und Prüfstand](docs/V3_MATCH_ASSISTANCE.md).

## Enhanced Premiere, Cloud City und Jabba’s Palace

- [x] Getrennten optionalen Pool mit 30Premiumkarten und insgesamt 1.904 Karten anlegen, V2 unverändert erhalten.
- [x] Je acht Enhanced-Varianten bestehender Deckthemen mit 60 Karten, Cover, Strategie und Bot-Plan ergänzen; alle 30 Karten erreichbar machen.
- [x] Permanente Waffen/Piloten, Charakterfähigkeiten und vier Objectives in echte Aktionen, deutsche Hilfen und Autosave integrieren.
- [x] Abschließende Gesamtprüfungen, vollständige Partien, PR und Veröffentlichung mit öffentlicher Abnahme abschließen. [Prüfstand](docs/ENHANCED_V3.md)

Mit V3.0.0-preview.17, Release bfa91ff28e50125d, auf starwarsccg.de veröffentlicht: 1.525 Node-Tests, 25 Browserprüfungen und öffentliche Abnahme bestanden. [PR #123](https://github.com/jolnir-de/star-wars-ccg-trainer/pull/123) · [Prüfprotokoll](docs/enhanced-public-release.json).

## Verbleibende Originalkarten bis Theed Palace

- [x] 613 eindeutige spielbare Originalkarten aus zwölf Veröffentlichungen mit expliziten Regelfreigaben und deutschen Erklärungen integrieren.
- [x] Je acht zusätzliche Themendecks pro Seite sowie den gesamten Pool von 2.517 Karten im lokalen Deckeditor bereitstellen.
- [x] Starting Effects, Zusatzstapel, Podrennen, Senat, Representatives, Lightsaber Combat und neue Theed-Regeln mit Sichtbarkeit und Replay verbinden.
- [x] Abschließende Gesamtprüfungen, vollständige Testpartien, PR und Veröffentlichung mit öffentlicher Abnahme belegen. [Prüfstand](docs/ORIGINAL_CARDS_V3.md)

Mit V3.0.0-preview.18, Release `8dca8ffd78fab599`, auf starwarsccg.de veröffentlicht: 1.914 Node-Tests, 28 Browserprüfungen, 88 vollständige Testpartien, 64 neue Deck-Startpaarungen und öffentliche Abnahme bestanden. [PR #126](https://github.com/jolnir-de/star-wars-ccg-trainer/pull/126) · [Prüfprotokoll](docs/original-public-release.json).
