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

Die Veröffentlichung ist erst nach vollständiger Gesamtprüfung freigegeben. Der laufende Arbeitsstand und die Abnahme werden hier vor Abschluss ergänzt.

- `node scripts/check-endor.mjs`: 180 öffentliche Karten, 180 Implementierungsfreigaben, deutsche Erklärungen, 16 Decks, jeweils 60 Karten, alle Endor-Karten über Decks erreichbar.
- Gezielte Engine-Tests prüfen Regeln, Kosten, Quellen, echte Aktionsfolgen, Reserve-Karten, Abbrüche und ältere Formate.
- Die Produktions-Browserprüfung startet Objective-Partien für beide Seiten und prüft Autosave/Reload, Popup-Seiten und verzögertes Nachladen.
- V2-Quell- und Veröffentlichungsdateien werden gegen die unveränderte Baseline geprüft.

Tests decken konkrete Abläufe und Kombinationen ab; sie sind kein vollständiger Beweis für jede mögliche Kartenkombination.
