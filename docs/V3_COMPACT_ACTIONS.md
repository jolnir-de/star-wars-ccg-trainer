# V3: Kompakte Übersicht und schnelleres Spielen

V3 3.0.0-preview.10 ergänzt eine feste Aktionsleiste am unteren Bildschirmrand. Sie bleibt beim Blick auf die Playmat und beim Auswählen aus der eigenen Hand erreichbar. Der Bereich darunter erhält Platz für die Leiste; auf kleinen Bildschirmen ist ihre Höhe begrenzt. Die drei bestehenden Tischansichten bleiben wählbar.

## Auswahl und Entscheidung

Eine Hand- oder Tischkarte auswählen, dann Aktion und Ziel prüfen. Ein einziges zulässiges Ziel wird vorausgewählt, mehrere Ziele benötigen eine ausdrückliche Auswahl. Blau markierte Standortknöpfe bereiten das Ziel auf der Playmat vor; Gold markiert das gewählte Ziel. Mehrere Piloten, Hosts, Rollen oder andere Ausführungen am selben Ort bleiben eine getrennte Variantenwahl. Keine Vorauswahl spielt eine Karte oder bezahlt Force.

Die Leiste zeigt Ziel, Preis und eine vorbereitbare Empfehlung aus dem bestehenden Phasenberater. „Tipp vorbereiten“ übernimmt eine legale Empfehlung in die Auswahl; der Bestätigungsknopf bleibt ein eigener Schritt. „Kosten erklären“ verwendet die vorhandenen Kosten- und Quellkartenansichten. Aktivierung und Nachziehen sind als Kartenübertragungen benannt; unbekannte zusätzliche Kosten werden nicht als kostenlos dargestellt.

Die Standardansicht zeigt kompakte Steuerelemente. „Beratung anzeigen“ öffnet die vollständigen bisherigen Gründe und Alternativen. „Alle Aktionen“ zeigt die ausführlichen vorhandenen Kartenaktionen. Mehrstufige Entscheidungen, Pflichtverluste, Reacts, Kampf und Ergebnisprüfung bleiben in ihren bisherigen Fenstern erreichbar. Ein Battle öffnet weiterhin zuerst die Kampfvorschau vor der Zahlung.

Jede Bestätigung prüft Spiel-ID, Revision und die frisch ermittelten legalen Angebote. Veraltete Knöpfe führen keine Ersatzaktion aus. Bei mehreren gleichen Kartentiteln entspricht die angezeigte Karten-/Variantenreihenfolge der jeweiligen Angebotsreihenfolge; sie ersetzt keine explizite Zielentscheidung.

## Häufige Aktionen und Sammelbewegung

Phaseabhängige Knöpfe bereiten Force-Aktivierung, Drains, Nachziehen oder Phasenabschluss vor. „Mehrere bewegen“ beziehungsweise Alt+M öffnet die kompakte Gruppenauswahl: Ausgangsort, Karten, gemeinsames Ziel und Gesamtpreis prüfen, dann bestätigen. Die bisherige Sammelbewegung im Ortsfenster verwendet denselben Ablauf.

Normale Gruppen bestehen weiterhin aus einzelnen legalen Bewegungen mit einzelnen Zahlungen und Spielstand-Kommandos. Nach jeder Bewegung werden legale Optionen neu ermittelt. Eine offene Reaktion, Mine, andere Regelentscheidung oder Zustandsänderung hält den Ablauf an. Nach der Entscheidung ist „Rest fortsetzen“ ein eigener Bedienvorgang. Eine begonnene Bewegung wird dabei nicht erneut bezahlt oder ausgelöst. Fehlt die vorherige Karte danach am Ziel, ändern sich Kosten oder fällt eine weitere Bewegung weg, wird der Rest angehalten. Bereits ausgeführte Schritte werden nicht zurückgesetzt.

Eine tatsächlich angebotene Squad-Gruppenregel bleibt eine einzige Engine-Aktion zu ihrem gemeinsamen Preis; sie wird ebenfalls über den normalen UI-/Autosave-Befehl protokolliert. Es werden keine neuen gleichzeitigen Bewegungsregeln erfunden.

Der verbleibende Bedienplan gehört nicht zum Spielzustand und wird nicht automatisch nach Neuladen ausgeführt. Tatsächlich ausgeführte Bewegungen und offene Regelentscheidungen bleiben durch die vorhandenen Autosaves und deterministischen Replays erhalten. Nach Reload können die übrigen Karten neu ausgewählt werden.

## Rückmeldung und Tastatur

Kurze Rückmeldungen nennen eine ausgeführte beziehungsweise begonnene Aktion oder einen abgelehnten veralteten Auftrag. Teilbewegungen nennen ihren Fortschritt. Die tatsächlichen Kosten- und Kampfprotokolle der Engine bleiben maßgeblich.

- Alt+A: Aktionsleiste fokussieren.
- Alt+T: Empfehlung vorbereiten.
- Alt+M: Sammelbewegung öffnen.
- Strg+Enter innerhalb der Leiste: sichtbare vorbereitete Aktion bestätigen.
- Escape außerhalb eines Popups beziehungsweise einer offenen Auswahlliste: Kartenauswahl aufheben.

In Texteingaben und anderen Popups greifen diese Kürzel nicht. Native Tab-, Auswahl- und Dialogtasten bleiben erhalten. Die Gruppenauswahl hält den Fokus beim Ankreuzen; ein Abbruch vor Bestätigung verändert die Partie nicht.

## Trennung und Abnahme

Es ändern sich ausschließlich V3-Darstellung und Bedienadapter. Die Regelmodule, Decks und Bot-Bewertungen bleiben unverändert. V2.19.3 und seine Daten-/Spielstand-Schlüssel bleiben erhalten. Es gibt keine zusätzlichen Katalog- oder Editionsdownloads durch die Leiste. Die 308 privaten Premiere-Drucktexte werden weder gelesen noch übernommen.

Gezielte Prüfungen decken eindeutige und mehrdeutige Auswahl, veraltete Bestätigung, Revisions-/Turngrenzen, geänderte Preise, beide Seiten, einzelne Zahlungen, eine echte Minen-/Destiny-Unterbrechung, Verluste und Fortsetzen ab. Die echte Squad-Gruppenregel und Replays sind enthalten. Browserprüfungen kontrollieren Desktop und 390/320 Pixel, drei Tischansichten, Kurzbefehle und getrennte V2-Speicher.

Gesamtprüfungen, PR und öffentliche Abnahme werden nach erfolgreichem Abschluss ergänzt.
