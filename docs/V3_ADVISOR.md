# V3: Phasen- und Kampfberater

V3 3.0.0-preview.9 ergänzt einen lesenden Berater bei der eigenen Hand, vor dem Bezahlen eines Battles und im Kampf-Popup. V2.19.3 behält Quellcode, Daten und Spielstände.

## Bedienung

Jede Phase zeigt eine Empfehlung mit Begründung, eine Alternative, eine erkennbare ungünstige Aktion sowie einen Hinweis zum Zurückhalten von Force oder Passen. Der Berater übernimmt keine Entscheidung. Die vorhandenen Karten-, Ziel- und Bestätigungsaktionen bleiben maßgeblich; insbesondere werden Pflichtverluste oder Antwortfenster nicht übersprungen. Während der Gegner Priorität hat, wartet die Anzeige auf die nächste eigene Entscheidung.

Kämpfe erhalten die Einschätzung „Angreifen“, „Erst verstärken“ oder „Verzichten“. „Erst verstärken“ bedeutet in der Kampfphase, diesen Angriff jetzt auszulassen und später beim Ausspielen oder Bewegen Verstärkung vorzubereiten. Es erlaubt keinen Phasenwechsel außerhalb der Regeln. Aufklappbare Standortdetails zeigen Power, Ability, mögliche Battle-Destiny-Ziehungen, bezahlbare Schussangebote nach Startkosten, Forfeit, Attrition-Immunität, Force-Kosten und die Voraussetzungen für Kontrolle nach dem Kampf. Die Kampfvorschau bleibt vor der Zahlung erreichbar.

## Gemeinsame Bewertung und Grenzen

Spielerhilfe und neuer strategischer Gegner (Strategieversion 5) verwenden dieselbe Funktion PremiereBot.score und dieselbe skalare Projektion aus eigenen Handkarten, öffentlichen Tischkarten und bereits legal angebotenen Entscheidungen. Der Berater nutzt den ausgewogenen Stil; gewählte defensive oder offensive Bot-Stile verwenden dieselbe Rechnung mit ihren dokumentierten Risikogewichten. Alte Spielstände mit Strategieversion 0–4 bleiben bei ihrer bisherigen Strategie. Der bisherige strategische Gegner (4) bleibt beim Fortsetzen erhalten; neue freie Partien wählen standardmäßig 5.

Der Kampfwert berücksichtigt die Power-Differenz, mögliche Destiny-Ziehungen, Waffen als Risikosignal, bekannten Forfeit, Immunität, Kosten, Risikoreserven und mögliche anschließende Kontrolle. Das Destiny-Modell verwendet ein einheitliches Mittel von 3 aus 0–6, ohne die tatsächliche unbekannte Deckreihenfolge oder Kartenzusammensetzung zu untersuchen. Es ist eine Heuristik und keine Siegchance. Schussangebote sind alternative Ziele, nicht gleichzeitig bezahlbare oder garantierte Treffer; der Berater simuliert keine vollständigen Schuss- und Interrupt-Folgen. Kartentexte, Antworten, Destiny-Modifikatoren und unbekannte Informationen können das Ergebnis ändern. Die ausführliche regelbasierte Kampfvorschau und die tatsächliche Engine entscheiden weiterhin über erlaubte Schüsse und Spielabläufe.

Verdeckte gegnerische Hände, Reserve-Identitäten und unbekannte Reihenfolgen sowie privat gespeicherte Karten gehen nicht in die Bewertung ein. Unbekannte Tischwerte werden nicht mit erfundenen Zahlen ersetzt. Eine nicht bewertbare Pflichtentscheidung bleibt manuell, statt automatisch einen beliebigen Vorschlag zu erfinden.

## Aktualisierung und Stabilität

Der Berater wird nach ausgeführten Aktionen aus aktuellen legalen Angeboten rekonstruiert. Ein kleiner Cache hält nur das Ergebnis der letzten Stellung: State-Identität, Spielrevision, Spielseite, Phase und offene Angebote/Priorität gehören zum Schlüssel. Der Cache gehört weder zum Spielzustand noch zum Autosave und wird nach Reload neu aufgebaut. Lesen verändert weder Revision noch Zufallsfolge, Karten oder gespeicherte Kommandos. Neue Kataloge oder spätere Editionen werden dafür nicht geladen.

Die Prüfungen umfassen alle sechs Phasen, beide Seiten, Angriff/Verstärkung/Verzicht, Kosten, Waffen, Immunität, Forfeit, Cache-Invalidierung, verdeckte Information, Antwortfenster, alte/neue Bot-Versionen und deterministisches Fortsetzen. Die Browserprüfung kontrolliert die Vorschau, den laufenden Kampf, Desktop sowie 390/320 Pixel und einen unveränderten V2-Speichereintrag.

Genau 16 Premiere-Drucktexte sind öffentlich; die übrigen 308 wurden weder gelesen noch übernommen.

## Abnahme

Die zwölf gezielten Beraterfälle behandeln Phasen, Kampf, Cache, Informationsgrenzen und Fortsetzen; die V2-Isolation wird zusätzlich geprüft. Alle sechs Katalogprüfungen, Sammler- und Deckübersichten sowie die Vorbereitungssicherung sind bestanden. Die Quellbindung der 12.288 Starthände, 48 bisherigen Deckpartien und acht Special-Edition-Partien wurde am endgültigen Regelstand erneuert; sämtliche Partien enden mit 120 eindeutigen Karten. Vier zusätzliche vollständige Partien mit Strategie 5 auf beiden Seiten sind ebenfalls bestanden: [Ergebnisse](v3-advisor-matches.json).

Der erste parallel belastete Browser-Gesamtlauf erreichte beim bestehenden Handkartencheck das Zeitlimit. Er wurde angehalten und wird nach den Partieregressionen ohne diese Last wiederholt. Der lokale Node-Gesamtlauf wurde für dieselbe Entlastung nach 109 bestandenen Fällen angehalten; die vollständige Suite wird zusätzlich auf GitHub am fertigen Commit ausgeführt. Abschließende Ergebnisse und öffentliche Abnahme folgen vor der Freigabe.
