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

- **1.244/1.244 Node-Tests** und **16/16 Browserprüfungen** am abschließenden Codecommit dad0698 auf GitHub bestanden. [Erfolgreicher Gesamtlauf](https://github.com/jolnir-de/star-wars-ccg-trainer/actions/runs/50596550041). Lokal zusätzlich zwölf gezielte Beraterfälle, die vier Isolationsprüfungen, die gesamte Browser-Suite (16/16) und eine erneute Browserprüfung der letzten Textkorrektur bestanden.
- Alle sechs Katalogprüfungen, Sammler- und Deckübersichten sowie Vorbereitungssicherung bestanden. Die Quellbindung der 12.288 Starthände, 48 bisherigen Deckpartien und acht Special-Edition-Partien wurde am endgültigen Regelstand erneuert; sämtliche Partien enden mit 120 eindeutigen Karten. Vier zusätzliche vollständige Partien mit Strategie 5 auf beiden Seiten ebenfalls bestanden: [Ergebnisse](v3-advisor-matches.json).
- Im ersten parallel belasteten Browserlauf erreichte der bestehende Handkartencheck sein Zeitlimit. Der vollständige Wiederholungslauf nach den Partieregressionen bestand ohne Fehler. Der parallel begonnene lokale Node-Gesamtlauf wurde zur Entlastung nach 109 bestandenen Fällen angehalten; die vollständige abschließende Suite wurde anschließend auf GitHub bestanden.
- Die visuelle Kontrolle fand eine widersprüchliche Pass-Begründung bei gleichzeitig positiver Angriffsempfehlung. Sie wurde in einem eigenen Fixcommit korrigiert und getestet. Bei Pflichtentscheidungen nennt der Hinweis jetzt ausdrücklich die erforderliche legale Pass-Option.
- Release **6cdc6a8827da8b55**, V3 **3.0.0-preview.9**, auf **https://www.starwarsccg.de/v3.html** veröffentlicht. Nur sieben geänderte Dateien übertragen; bestehende Hash-Dateien bleiben erhalten. Alle 198 Manifest-Dateien sind auf dem Server SHA-256-identisch, alle 197 öffentlich abrufbaren Dateien zusätzlich per HTTPS geprüft. Alle 13 HTML-Seiten, drei Weiterleitungen, gzip und unveränderliche Asset-Caches bestanden.
- Öffentliche Browserabnahme: alle sechs Phasen, beide Spielseiten, Kampfempfehlung vor der Zahlung, laufendes Kampf-Popup, unveränderte Revision/Zufallsfolge beim Lesen, Ansichten bis 320 Pixel und deterministisches Fortsetzen nach Reload bestanden. Keine zusätzlichen Erweiterungsdownloads durch die Beratung. Test-Browser und lokaler Testserver wurden über ihre Abschlussroutinen geschlossen.
- V2.19.3, seine 116 Quellprüfsummen, 84 veröffentlichten Spieldateien und sein Browser-Spielstand unverändert. Genau 16 Premiere-Drucktexte sind öffentlich; die 308 privaten Texte und privaten Prüfdateien wurden weder gelesen noch übernommen.

Implementierung: 328b916 und dad0698 auf codex/v3-phase-battle-advisor. [Draft-PR #112](https://github.com/jolnir-de/star-wars-ccg-trainer/pull/112) richtet sich gegen den bisherigen Entwicklungsstand codex/v3-special-edition. Kein Push auf main, kein Force-Push und kein automatischer Merge.

Vorheriges Release a922252fe0e2fe5c privat gesichert unter /.local/swccg-backups/starwarsccg-before-v3-advisor-20261220T072911.tar.gz, SHA-256 b52365d53f7e944b4288a6bb89be9accfe46e68ef9de5618f8dfe8689c6dde7c, Dateirechte 600. [Maschinenlesbare öffentliche Abnahme](v3-advisor-public-release.json). Keine offenen Abnahmefehler bekannt.
