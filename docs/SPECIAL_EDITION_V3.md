# Special Edition in V3

Stand: 8. Dezember 2026. Geprüfter Releasekandidat **3.0.0-preview.8**, Regelstand **36**, Release **a922252fe0e2fe5c**. Die Veröffentlichung steht noch aus.

Entwicklungsbranch: codex/v3-special-edition; Basis: codex/prepare-special-edition-20261208 (a9ef09e). V2 bleibt auf 2.19.3. Kein main-Push, Force-Push oder automatischer Merge.

## Karten und Spielregeln

- 324 physische Karten (162 je Seite), darunter zehn zweiseitige Objectives. Der Pool umfasst 1.512 Karten von Premiere bis einschließlich Special Edition. Spätere Editionen, Premium- und virtuelle Karten gehören nicht dazu.
- Alle neuen Karten sind in V3 registriert. Die [kartenweise Prüfmatrix](special-edition-rule-audit.json) bindet jede Karte an den öffentlichen Quelltext, die beteiligten Module und die zugehörigen Kategorien von Regressionstests. Sie behauptet keine vollständige Einzelprüfung jeder theoretisch möglichen Kombination.
- Objectives ersetzen die normale Startlocation. Pflichtkarten werden aus dem tatsächlichen 60-Karten-Deck ausgelegt; erst nach beiden Aufbauten werden acht Handkarten gezogen. Geheime Basis und Sondenkarten bleiben für den Gegner verdeckt. Objective-Seiten, umgedrehter Zustand und zusätzliche Aktionen sind auf der Playmat beziehungsweise im Aktions-Popup sichtbar.
- Generische Sites werden legal an einen vorhandenen Planeten gebunden; Verbote, Anzahl und zusammenhängende Spaceports gelten auch bei Objective-Downloads. Operatives behalten Presence und Occupation, benötigen für Control auf ihrem zugehörigen Planeten aber weitere geeignete Karten.
- Charaktere, Besatzungen, Squadrons, Reacts, Kreaturen, alle zwölf Waffen, vier Devices, 54 Effects und 52 Interrupts verwenden Kosten, Auslösezeitpunkte und legale Ziele. Dazu gehören die Light-Side-Death-Star, Systemzerstörung, Gefangene, Lagerkarten, Reparaturen, Immediate Effects und Änderungen einzelner Destiny-Ziehungen.
- Force-Verlust als Interrupt-Kosten erfolgt vor dem Antwortfenster. Secret Plans unterbricht das tatsächliche Retrieval mit einer bezahlten oder abgelehnten Entscheidung; ursprüngliche Aktionen werden danach fortgesetzt. MWHL sperrt Beiträge von Karten bei Dagobah, einschließlich System, Gefangenenbefreiung sowie gezählter Starfighter und Charaktere (Nar Shaddaa Wind Chimes). Sein Test 5 behält die tatsächliche gewählte Reserve-Karte; Tests werden bei fehlendem Luke ausgesetzt. Aufhebungen eigener Drain-Modifikatoren erhalten gegnerische Kartenbeiträge.
- Verlassen des Tisches entfernt vorübergehende Zustände und Benutzungen. Ben Kenobi kann nur Charaktere aus dem gerade beendeten Kampf wiederbeleben. Lando- und Lobot-Konvertierungen kosten keine Force und lösen kein Deploy aus; Lobots Schutz gilt für beide. Ein im Kampf gestohlenes Sternenschiff wird von beiden Kampfparteien ausgeschlossen. Wiederbelebung ist weder Deploy noch Retrieval. Hit And Run verwendet legale Wegbewegung und verbraucht eine reguläre Bewegung.
- Bedingte Texte bleiben an ihre Voraussetzungen gebunden: Ein fehlendes Ziel, eine spätere nicht enthaltene Karte oder ein nicht eingetretener Auslöser wird nicht durch erfundene Ersatzkarten ersetzt.

## Acht neue Themendecks je Seite

Jedes Deck enthält 60 Karten, eine Strategieeinweisung, einen konkreten Bot-Plan und passende Unterstützung. Zusammen enthalten die 16 Decks alle 324 SE-Karten. Je fünf Decks pro Seite starten mit einem der zehn Objectives.

Light: Dantooine – Die Staffelbasis; Hidden Base; Bothawui-Befreiungsnetz; Lukes Weg zum Jedi; Rettung der Prinzessin; Rote und Goldene Staffel; Tatooine-Cantina; Bespins Bürger.

Dark: Carbon Chamber Testing; Vaders Jagd; Imperiale Besatzung auf Kashyyyk; ISB Operations; Ralltiir Operations; Death Squadron; Bespins Obsidian-Gasflotte; Jabbas Musiker.

Die Deckdatei enthält zusätzlich die benötigten Strategiekarten als prüfbare Liste. Beispielsweise besitzt das Kashyyyk-Deck dort erlaubte generische Sites; Bothawui hat die Mission, ihren Träger und die benötigten Death-Star-/Yavin-Standorte; Kreaturen- und Ausbildungsdecks enthalten ihre vorgeschriebenen Standorte.

## Laden, Popup und Spielstände

SE ist ausschließlich in V3 verfügbar. Der Einstieg und normale Premiere-Partien laden weder den SE-Katalog noch seine Regeln. Nur die kleine Coverübersicht enthält sofort alle Decks. Der neue Katalog, die Decks und das gebündelte Regelpaket benötigen zusammen 192.507 Bytes gzip bei Auswahl; externe Kartenbilder werden getrennt geladen. Das bisherige V3-Code-/Datenbudget von 1.000 KiB bleibt für die bisherigen Editionen bestehen; SE hat ein eigenes Budget von 200 KiB, der gesamte V3-Pool eines von 1.200 KiB. Der Erststart behält sein Limit von 600 KiB. Bei Auswahl werden Daten und ein gebündeltes SE-Regelpaket nachgeladen.

Alle 324 Karten haben eine unabhängig gegengelesene deutsche Erklärung. Die Kartenansicht zeigt beide Objective-Scans und beide deutschen Seitenerklärungen. Neun belegte Klarstellungen der öffentlichen Referenzdaten stehen getrennt vom unveränderten Rohtext mit [Herkunftsnachweis](special-edition-source-corrections.json). Das sind keine zusätzlich veröffentlichten Drucktranskriptionen.

V3-Autosaves verwenden weiter ihren eigenen Browser-Schlüssel und deterministische Aktions-Replays. Der SE-Browsertest lädt mitten in der initialen Gefangenen-Auswahl neu, vergleicht die rekonstruierte Entscheidung, schließt den Aufbau ab und prüft erneut das Fortsetzen. Der V2-Spielstand bleibt dabei erhalten.

## Prüfstand

- [x] 110 gezielte SE-Regressionstests bestanden; eine weitere Kostenprüfung ist im abschließenden Gesamtlauf enthalten.
- [x] Alle 16 tatsächlichen Deckaufbauten: acht Handkarten pro Seite, 120 unterschiedliche physische Karten, keine offene Aufbauentscheidung.
- [x] Sechs Katalog-/Deckprüfungen, Sammlerprüfung, beide Deckübersichten und die unveränderte Vorbereitungssicherung bestanden.
- [x] Alle 116 gesperrten V2-Quellprüfsummen unverändert.
- [x] 12.288 Starthände und 48 vollständige Partien der bisherigen 96 Decks am aktuellen Quellstand bestanden. Keine Regression bei den leeren Starthänden; alle Partien enden mit 120 Karten.
- [x] Acht vollständige SE-Partien mit allen 16 Decks am finalen Quellstand bestanden (363–945 Aktionen); alle enden regulär mit 120 Karten. [Ergebnisse und Quell-Prüfsumme](special-edition-matches.json).
- [x] Alle 15 Browserabläufe bestanden: 14 im Gesamtlauf; der dort wegen 180 Sekunden Testlast abgebrochene Startseitencheck bestand anschließend separat in 39,9 Sekunden. Die SE-Prüfung mit beiden Spielseiten bestand erneut in 29,6 Sekunden.
- [x] Node-Gesamtlauf: 1.231 Tests erfasst, 1.230 direkt bestanden. Die veraltete Versions-/Gesamtbudget-Erwartung wurde für die siebte Edition aktualisiert; danach 4/4 Isolationsprüfungen bestanden. Zusätzlich 7/7 Retrieval-Nachprüfungen einschließlich des neuen Wind-Chimes-Falls bestanden.
- [ ] Geprüftes Release, Commit, Push, Draft-PR und ALL-INKL-Veröffentlichung mit öffentlicher Funktionskontrolle.

## Quellen und private Drucktexte

Öffentlicher Kartendatenstand: swccgpc/swccg-card-json, Revision 65cd150d20634447a5499d763ac324436158c7a8. Implementierungsvergleich: eingefrorener Gemp-Stand fa00ed8fcb7a9d39d62b8962339770186730264b. Weitere Regeln: [Advanced Rulebook 2023](https://res.starwarsccg.org/rules/SWCCG_2023_AdvancedRulebook.pdf), insbesondere Bewegung, Kartenrulings und Objectives.

Die Vorbereitung unter preparations/special-edition bleibt ein unveränderter, nicht für V2 freigegebener Quelldatensatz. Die Spielfreigabe in V3 erfolgt getrennt über v3/data und Regelstand 36.

Genau 16 Premiere-Drucktexte sind öffentlich. Die übrigen 308 privaten Texte und privaten Prüfdateien wurden weder gelesen noch übernommen. Die SE-Übersetzungsentwürfe von JOLNIR waren ein gesonderter Auftrag mit ausschließlich öffentlichen SE-Quellen; sie wurden vor Übernahme gegengelesen.
