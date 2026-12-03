# V3: Deckpläne und strategischer Gegner

V3 `3.0.0-preview.7` ergänzt konkrete Aufbau-, Haupt- und Ausweichpläne für alle **96 auswählbaren Decks**: acht je Seite in jedem der sechs Formate. „Strategie & Karten“ zeigt diese Pläne vor der Wahl. V2.19.3 und seine Decks bleiben unverändert.

## Bedienung und Entscheidungen

Beim Start kannst du zwischen **Strategischer Gegner · Deckplan** und **Lerngegner · bisherige Strategie** wählen. Beide behalten die drei Spielstile defensiv, ausgeglichen und offensiv. Bereits gespeicherte Partien behalten ihre bisherige Bot-Version; Fortsetzen und Szenario-Import wechseln die Strategie nicht heimlich.

Der strategische Gegner verwendet den bevorzugten Startort und die Schlüsselkarten seines eigenen Decks. Er bewertet nur legale Angebote der Engine und die zulässige Spielersicht: eigene Hand und offen sichtbare Einheiten, Force, Power, Ability, Destiny-Möglichkeiten, Immunität und Forfeit. Gegnerische Handkarten, unbekannte Reserve-Reihenfolgen und verdeckt gespeicherte Karten gehen nicht in seine Bewertung ein.

Er stellt Schiffe und Fahrzeuge nur unbemannt auf, wenn ein legaler bezahlbarer Besatzungsschritt folgt. Bei gemeinsamer Schiff/Pilot-Aufstellung zählt der tatsächliche Gesamtpreis. Ein optionaler Ausstieg soll einen einsatzfähigen Träger nicht lahmlegen. Er verstärkt sinnvolle Positionen, erschließt sichere Drains und zieht sich aus klar unterlegenen Stellungen zurück. Grenzwertige Battles werden vorsichtiger bewertet; sichtbare Verlustrisiken und gegnerische Immunität zählen mit.

Suchaktionen und offen angebotene Schlüsselkarten erhalten Vorrang. Trainingsdecks bevorzugen passende legale Jedi-Test-Aktionen; vorhandene Gefangene werden bei erreichbarem Gefängnis in Lieferrichtung bewegt. Das ist eine begrenzte Vorbereitung aus legalen Schritten, keine vollständige Vorausberechnung aller Kartenkombinationen. Die ausformulierten Strategiehinweise erklären weitere Möglichkeiten des Decks; sie sind kein garantiert vollständig ausgeführtes Skript.

Beim Wiederaufbau füllt der Bot seine Hand abhängig von der Stellung auf, statt grundsätzlich nur eine Karte zu ziehen. Er spart Force für eine bekannte, tatsächlich legal einsetzbare Kombination einschließlich Pilot. Ist eine volle Hand ohne nutzbaren Zugang blockiert, darf er pro Zug eine weitere normale Karte suchen, ohne dabei seine gesamte Force leerzuziehen. Diese Entscheidung und die bisherigen Draw-Schritte bleiben im Spielstand reproduzierbar.

## Reproduzierbare Starthand-Prüfung

Die [Auswertung](v3-deck-audit.json) vergleicht den bisherigen Deckstand aus Commit `2094cdf430b34b59c8c35d983110e07f3ce73850` mit den neuen Startplänen. Je Deck werden 128 reproduzierbare Hände untersucht: 64 zur Auswahl, weitere 64 zur getrennten Prüfung, insgesamt **12.288 Hände**. Acht Handkarten und ein festes Budget von 6 Force werden gegen die echten Ausspielregeln am eigenen Startort geprüft, einschließlich gemeinsamer Schiff/Pilot-Angebote. Gegnerische Karten sind nicht im Szenario. Die zweite Stichprobe wurde bei der endgültigen Startortauswahl ebenfalls berücksichtigt und ist daher keine unabhängige statistische Validierung. Das ist ein Vergleich verfügbarer Ausspielkandidaten, keine komplette erste Runde und keine Siegquotenmessung.

| Stichprobe | Bisher ohne bezahlbaren Einheiten-Aufbau | Mit neuem Startplan |
| --- | ---: | ---: |
| Auswahl, 6.144 Hände | 604 | 127 |
| Getrennte Prüfung, 6.144 Hände | 569 | 97 |

44 Decks verbessern sich; bei keinem Deck wächst die Zahl blockierter Hände in einer der beiden Stichproben. Praktisch nutzbare Startorte werden daher bevorzugt, auch wenn ein anderer Ort optisch stärker zum Thema passt. Der Spieler kann weiterhin einen anderen legalen Start wählen. Bei gleichnamigen Startorten gilt die bestehende erneute Wahl.

Die einzige Änderung der Kartenanzahl betrifft Premiere Light **Massassi-Widerstand**: eine Kopie **Alter** wird durch einen zusätzlichen **Rebel Trooper** ersetzt. Das erhöht die Chance auf günstige Presence für den frühen Aufbau. Das Thema und die Verfügbarkeit sämtlicher Karten über die Deckauswahl bleiben erhalten. Alle Decks haben weiterhin genau 60 Karten; andere Kartenlisten bleiben bestehen.

Der Vergleich lässt sich mit `node scripts/v3-deck-audit.mjs --check` wiederholen. Die Ausgangswerte liegen in [v3-decks-baseline.json](v3-decks-baseline.json). Die zusätzlich gespeicherte Quell-Prüfsumme bindet die Ergebnisse an die geprüften Deck- und Bot-Dateien.

## Vollständige Partien und Grenzen

`node scripts/v3-deck-matches.mjs` prüft 48 vollständige Partien und deckt dabei jedes der 96 Decks einmal ab. Der strategische Gegner spielt gegen die bisherige Lernstrategie; Spielerseite und drei Stile wechseln. Vor jeder Entscheidung und am Ende werden 120 eindeutige Karteninstanzen verlangt. Antwortfenster, Untercover-/Seeker-Bewegungen, Schadensregulierung und die manuell abzuschließende Kampfübersicht bleiben echte Engine-Abläufe. Ergebnisse und Seeds stehen in [v3-deck-matches.json](v3-deck-matches.json); `--check` prüft deren Zuordnung zum aktuellen Quellstand.

Einzelne Paarungen belegen Stabilität in diesen Szenarien, keine allgemeine Überlegenheit und keine vollständige Balance aller Begegnungen. Gezielte Tests vergleichen zusätzlich Kampfverzicht, Rückzug, Besatzung, Suche, Sparen, Nachziehen, erlaubte Information und deterministisches Fortsetzen. Die Browserprüfung kontrolliert beide Bot-Versionen und Seiten, Deckpläne, schmale Ansichten und verzögertes Laden weiterer Editionen. Es entstehen keine neuen Edition-Downloads beim ersten Spielstart.

Der Phasen-/Kampfberater und der schnellere Spielablauf folgen in den nächsten Abschnitten von [V3_TODO.md](../V3_TODO.md). Der Deckeditor bleibt zuletzt. Genau 16 Premiere-Drucktexte sind öffentlich; die weiteren 308 bleiben privat außerhalb des Repositorys.

Die Abnahme am 03.12.2026 umfasst 24230 Entscheidungsschritte und 159 Battles in 48 regulär beendeten Partien (328–876 Schritte je Partie). Alle Prüfungen des Kartenbestands ergaben 120 eindeutige Instanzen.
