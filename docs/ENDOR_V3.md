# Endor in V3

Das zusätzliche Format **Premiere bis Endor** enthält 1.692 physische Karten aus acht regulären Editionen. Endor ergänzt 180 Karten (90 je Seite), zwei doppelseitige Objectives und je acht Themendecks mit genau 60 Karten. Premium- und spätere Editionen gehören nicht zu diesem Format. Die stabile V2.19.3 bleibt unverändert.

## Karten, Regeln und Decks

- Scouts und Biker Scouts, Ewoks, neue Piloten, Waffen, Speeder Bikes, Glider und Tempest-Fahrzeuge sind in die gemeinsame Aktionsfolge eingebunden.
- Endor-Sites folgen den Gruppen Bunker – Landing Platform – Außen-Sites – Ewok Village – Chief Chirpa’s Hut. Back Door bleibt innerhalb der Außen-Sites frei anordenbar.
- Rebel Strike Team und Endor Operations verwenden echte Aufbaukarten aus den 60 Karten und wechseln nach ihren Bedingungen die Seite. Deactivate The Shield Generator verwendet echte Destiny-Draws, Explosive Charges, freiwillige Flucht zum Back Door, Zerstörung beider Anlagen und 8 Force Verlust.
- Reserve-Deployments, Starting Interrupts, Reaktionen und alternative Destiny-Verwendungen erhalten Auswahl- und Antwortfenster. Leias Trainingsalternative bleibt für den Rest der Partie am Objective gespeichert.
- Alle 180 Karten haben deutsche Erklärungen; beide Objective-Seiten sind im Karten-Popup beschrieben. Keine zusätzlichen Originaldruck-Transkriptionen werden veröffentlicht.

| Light Side | Dark Side |
| --- | --- |
| Rebellen-Stoßtrupp | Imperialer Außenposten |
| Solos Waldkommando | Igars Kampfgruppe |
| Chirpas Stamm | Arnets Waldpatrouille |
| Lograys Waldgeister | Barichs Speeder-Jagd |
| Janses Scharfschützen | Oberks Fangkommando |
| Leias verdeckte Landung | Bunker-Sicherheitsdienst |
| Mothmas Endor-Korridor | Sturmtruppen-Waldfront |
| Madines Spähernetz | Endor-Blockade |

Cover erscheinen mit der kleinen Deckübersicht. Erst bei Deckauswahl oder Öffnen der Strategie laden Endor-Katalog, vollständige Decklisten und Regeln. Der Produktionsbuilder bündelt die Endor-Regeln zu einer optionalen Datei. Der Deckeditor unterstützt das neue Format, ebenso Autosave und Szenario-Replay. Ältere Spielstände behalten ihre bisherigen Regeln.

## Quellen und Freigabe

Öffentliche Kartendaten: [swccgpc/swccg-card-json, festgeschriebene Revision](https://github.com/swccgpc/swccg-card-json/tree/65cd150d20634447a5499d763ac324436158c7a8), Set 8. Das Prüfskript bindet IDs, Gemp-IDs, Kartenseiten und öffentliche Quelldaten an eine Prüfsumme. Die [offizielle Endor-Regelbeilage](https://res.starwarsccg.org/rules/endorrules.pdf) belegt Site-Gruppen, Scout-Eigenschaften und Editionsregeln. Vorhandene aktuelle Errata bleiben aktiv.

Genau 16 Premiere-Drucktexte sind öffentlich; die übrigen **308 privaten Drucktexte bleiben außerhalb des Repositorys auf dem Laptop**. Die zusätzlichen deutschen Erklärungen beziehen sich auf die öffentlichen aktiven Spieltexte.

## Prüfstand

Die Veröffentlichung ist erst nach vollständiger Gesamtprüfung freigegeben. Implementierung: `4c296e7`, saubere Test-Checkouts: `2e0468a`, Sparse-Location-Korrektur: `ae881fc`. [Draft-PR #118](https://github.com/jolnir-de/star-wars-ccg-trainer/pull/118) richtet sich gegen den bisherigen Entwicklungsbranch `codex/v3-deck-selection-cards`.

Bestanden sind elf Katalogprüfungen, 92 lokale fokussierte Tests einschließlich Deckeditor und V2-Isolation, zwei zusätzliche Drain-Schutzprüfungen sowie die Sparse-Board-Prüfung aller 180 Karten in sechs Phasen. Die [48 bisherigen Deck-Partien](v3-deck-matches.json), [acht SE-Partien](special-edition-matches.json) und [acht Endor-Partien](endor-matches.json) enden regulär mit jeweils 120 eindeutigen Karten. Die Endor-Partien umfassen alle 16 Decks, wechselnde Spielerseiten und drei Bot-Stile (283–595 Aktionen). Die Berichte sind an die tatsächlich getesteten Quellen gebunden.

**Abnahme am 20. Dezember 2026:** [1.355/1.355 Node-Tests und 21/21 Browserprüfungen bestanden](https://github.com/jolnir-de/star-wars-ccg-trainer/actions/runs/50631500201). Die lokal parallel gestarteten Gesamtläufe wurden nach dem frischen vollständigen CI-Erfolg geordnet beendet; ihre Teilergebnisse werden nicht als lokaler Gesamt-Pass ausgegeben. Die abschließende öffentliche Browserprüfung bestand zusätzlich in 26,2 Sekunden.

- `node scripts/check-endor.mjs`: 180 öffentliche Karten, 180 Implementierungsfreigaben, deutsche Erklärungen, 16 Decks, jeweils 60 Karten, alle Endor-Karten über Decks erreichbar.
- Gezielte Engine-Tests prüfen Regeln, Kosten, Quellen, echte Aktionsfolgen, Reserve-Karten, Abbrüche und ältere Formate.
- Die Produktions-Browserprüfung startet Objective-Partien für beide Seiten und prüft Autosave/Reload, Popup-Seiten und verzögertes Nachladen.
- V2-Quell- und Veröffentlichungsdateien werden gegen die unveränderte Baseline geprüft.

Tests decken konkrete Abläufe und Kombinationen ab; sie sind kein vollständiger Beweis für jede mögliche Kartenkombination.

## Veröffentlichung

V3.0.0-preview.14, Release **113387f0c6ad3f8d**, ist auf [www.starwarsccg.de/v3.html](https://www.starwarsccg.de/v3.html) veröffentlicht. Das gebaute Paket hat dieselbe Releasekennung wie der erfolgreiche CI-Build. 16 geänderte Dateien einschließlich Manifest wurden übertragen, vorhandene Hash-Dateien bleiben für offene Partien erhalten. Alle 213 Manifest-Dateien sind auf dem Server identisch, 212 öffentlich abrufbare Dateien auch über HTTPS. Die .htaccess bleibt geschützt.

Die öffentliche Abnahme bestätigt 13 HTML-Seiten, drei HTTPS-/www-Weiterleitungen, gzip, unveränderliche Asset-Caches und gesperrte private/Git-Pfade. Ein isolierter Browser startete Objective-Partien für Light und Dark, prüfte je acht Decks sowie die Objective-Seiten und setzte beide Partien nach Reload fort. Der V2-Spielstand blieb im Testkontext unverändert. V2.19.3 und seine 84 veröffentlichten Spieldateien sind bytegleich erhalten.

Endor lädt zusätzlich rund 95 KiB gzip bei Bedarf (Katalog, Decks und ein Regel-Bundle); dies ist eine Dateigröße, keine gemessene Netzwerk-Ladezeit. Eine Datenbank wird weiterhin nicht benötigt.

Vorheriger Stand 5880da44cf7dd325 wurde außerhalb des Webverzeichnisses gesichert (Dateirechte 600). [Abnahmeprotokoll mit Backup, Prüfsummen und Testzuordnung](endor-public-release.json). Keine offenen Abnahmefehler bekannt; kein direkter main-Push, Force-Push oder automatischer Merge.
