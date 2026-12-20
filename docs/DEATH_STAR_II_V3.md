# Death Star II in V3

Arbeitsstand: lokale Integration auf `codex/v3-death-star-ii-expansion`, ausgehend von `codex/v3-endor-expansion`. Die öffentliche Freigabe erfolgt erst nach dem vollständigen Prüflauf. V2.19.3 und seine 116 Quell- sowie 84 veröffentlichten Spieldateien bleiben unverändert.

## Umfang

- 182 Karten, je 91 für Light und Dark; kumulativer Pool von Premiere bis Death Star II: 1.874 Karten.
- Je acht neue Themendecks mit 60 Karten, Schlüsselkarte, deutscher Strategie und Bot-Plan. Alle 182 Karten sind über die Decks erreichbar. Alternative Startorte verhindern festgefahrene gleichnamige Startwahlen.
- Zehn Admiral’s Orders mit eigenen und beidseitigen Klauseln; Ersetzen der bisherigen Order in deren Used Pile.
- Death-Star-II-Sektoren, Aufbau, Bewegung, Bewegungs-Destiny, Dunkle-Verfolgung und Pflichtrückzug; Epic-Event-Angriff, Flucht und doppelte Force-Verluste.
- Beide doppelseitigen Objectives mit Aufbau, Gefangennahme, Thronsaal-Duell, Luke-/Vader-Übertritt und verlorener Life Force. Jedi-Test 6 schließt an die vorhandene Ausbildung an.
- Charaktere, passende Piloten, Schiffe, Waffen, Effects und Interrupts nutzen die bestehenden Antworten, Kosten-/Kampf-/Drainquellen und Autosaves.

## Laden und private Daten

Die Startauswahl lädt nur die kleine Deckübersicht. Erst bei Formatwahl laden Katalog, Decks und ein dedupliziertes DSII-Regelbundle. Alte Formate behalten ihre Regelversion; Death Star II benötigt Regelversion 38. Eigene Decks, Import/Export und Fortsetzen unterstützen das neue Format.

Genau 16 Premiere-Drucktexte sind öffentlich. Die 308 privaten Texte bleiben außerhalb des Repositorys; sie werden weder gelesen noch in Kataloge, Erklärungen, Tests oder Releasepakete übernommen. Die neuen deutschen Erklärungen basieren auf dem öffentlichen PC-Datensatz.

## Prüfungen

`node scripts/check-death-star-ii.mjs` prüft die festgeschriebene öffentliche Quelle, 182 IDs, beide Seiten, deutsche Erklärungen, alle 16 Decks, 60-Karten-Größen und die vollständigen expliziten Regelfreigaben.

Die gezielten Tests prüfen unter anderem Piloten, Waffen, Orders, Sektorverbote, Gefangene, Duelle, physische Karten und Spezialverluste. Acht vollständige DSII-Partien mit wechselnden Spielerseiten prüfen vor jeder Aktion exakt 120 unterschiedliche physische Karten. Dazu kommen die vorhandenen Katalog-, Node- und Browserprüfungen einschließlich V2-Isolation und vollständiger Wiederaufnahme. Konkrete Ergebnisse und öffentliche Abnahme werden nach erfolgreichem Lauf ergänzt. Tests können nicht jede denkbare Kartenkombination beweisen.

## Quellen

- [PC-Kartendaten, festgeschriebener Stand](https://github.com/swccgpc/swccg-card-json/tree/65cd150d20634447a5499d763ac324436158c7a8)
- [Offizieller Death-Star-II-Regelnachtrag](https://res.starwarsccg.org/rules/deathstariirules.pdf)
- [Death-Star-II-Sektoren](https://www.starwarsccg.org/death-star-ii-sectors/)
- [Glossar-Nachtrag: Death Stars, Bewegung und Duelle](https://res.starwarsccg.org/rules/swccgglossarysupplement.pdf)
