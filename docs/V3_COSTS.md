# V3: Ausspiel- und Bewegungskosten verstehen

V3 3.0.0-preview.4 ergänzt **Kosten erklären** an den vorhandenen Aktionen, im Karten-Popup und in der Aktionsvorschau. Die Auswahl einer Karte und eines Ziels bleibt unverändert möglich; die Erklärung ist freiwillig. V2.19.3 bleibt bytegleich.

## Bedienung

Die Ansicht zeigt Grundkosten, einzelne Rabatte und Aufschläge, ersetzte Kosten und Untergrenzen mit anklickbaren Quellkarten. Pilotenkosten und der Deploy-Anteil vor zusätzlichen Droiden-/Eintrittsgebühren haben eigene aufklappbare Gruppen. Die Gesamtkosten kommen aus demselben Preis wie das jeweilige legale Aktionsangebot.

Vor dem Bestätigen werden verfügbare Force und Bezahlbarkeit erneut geprüft. Ein separat fälliger gegnerischer Jawa-Anteil wird getrennt angezeigt; fehlt der Gegenseite diese Force, ist die Bestätigung gesperrt. Kosten gehen in den Used Pile und sind kein Force-Verlust in den Lost Pile.

Bei Sammelbewegungen lässt sich die gemeinsame Kostenansicht neben dem Ziel öffnen. Sie unterscheidet die Summe einzelner Bewegungen von der einmaligen Squad-/Transit-Zahlung. Das Zusammenstellen einer Gruppe führt noch keine Bewegung aus. Gruppenausführung bleibt im bestehenden Bewegungsdialog.

Das Ansehen verbraucht weder Force noch eine Aktion oder Zufallszahl. Während der Ansicht warten automatische Bot-/Schadensaktionen. Ändert sich der Spielstand, wird die alte Bestätigung gesperrt. Nach Neuladen werden die Preise aus derselben fortgesetzten Stellung erneut ermittelt; die flüchtige Ansicht selbst wird nicht als Spielaktion gespeichert.

## Rechenwege und Quellen

Die Sammlung in v3/engine/cost-explanation.js wird nur bei einer angeforderten Erklärung aktiviert. Sie ergänzt die bestehenden Zahlenfunktionen um Beiträge, Grenzen und Ersetzungen. Es gibt keine zweite Auswertung von Kartentexten in der Oberfläche.

Abgedeckt sind die Preise von Charakteren, Droiden, Fahrzeugen, Schiffen und zusätzlichem Pilot, Waffen und Geräten, Jawas sowie regulärer Bewegung, Reacts, Transit und Transport. Quellen aus Premiere bis Jabba’s Palace umfassen unter anderem Sentry, Garindan, Corellian, Droidenaufschläge, Nighttime, planetare/standortgebundene Rabatte, globale Effekte, Besatzung, eingestürzte Sites, Wolkensektoren, Zugangsgebühren und kostenfreie Bewegungen.

Sonderaktionen ohne weitere Modifikatoren zeigen den tatsächlichen angebotenen Regelpreis mit ihrer Aktionskarte. Falls ein zusätzlicher Rechenanteil künftig noch nicht annotiert ist, wird er ausdrücklich als weiterer Kostenanteil angezeigt und keiner geratenen Karte zugeordnet. Eine Erklärung macht ein ansonsten unzulässiges Ziel nicht legal. Die vorhandenen Preis- und Zielregeln bleiben maßgeblich.

Es werden ausschließlich skalare Quellenverweise verwendet. Nicht wirksame Nullbeiträge fremder Einheiten werden nicht aufgenommen; gegnerische Handkarten und private Drucktexte werden nicht gelesen. Gespeicherte Quellen befristeter Rabatte enthalten nur den öffentlichen Verweis der tatsächlich ausgespielten Karte. Regelstand 35 und V3-Speicherformat 3 bleiben bestehen.

## Prüfung

Die Kostenprüfungen vergleichen 2.569 Einheiten-/Standortfälle, elf repräsentative Einheiten über alle 134 Locations sowie gestapelte Karten-/Standortmodifikatoren mit der eingefrorenen V2. Zusätzliche Fälle prüfen Untergrenzen, kostenlose Ausspielungen, Piloten, Geräte/Waffen, Jawa-Zahlungen, Bewegung, ungültige/überholte Anfragen, Sichtbarkeit und deterministisches Fortsetzen/Import.

Der Browsercheck prüft beide Spielseiten, Quellkarten, reale Force-Zahlung, Bewegungskosten nach Reload sowie 1440, 390 und 320 Pixel Breite. Der Paketbau überprüft weiterhin alle 84 eingefrorenen V2-Spieldateien. Genau dieselben 16 Premiere-Drucktexte sind öffentlich; die übrigen 308 bleiben privat außerhalb des Repositorys.

Bei der Abnahme wurde außerdem die V3-Prüfung von Gruppen-Transit korrigiert: Bewegungsbeschränkungen werden für die tatsächlich ausgewählten Karten geprüft. Die vorherige Prüfung mit einer fehlenden Gruppenkarte konnte einen Fehler auslösen. V2 ist von dieser Korrektur ausgenommen.
