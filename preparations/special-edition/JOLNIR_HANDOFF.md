# Auftrag für JOLNIR: Special Edition auf Deutsch erklären

Auftrag des Nutzers vom 08.12.2026: Die nächste Edition vorbereiten und Übersetzungsarbeiten an JOLNIR übergeben. Zielchat: **Prüfe SWCCG-Projekt** im Projekt JOLNIR, Thread `01a22286-7c63-79f0-a730-9284201d3de6`.

## Konkretes Ergebnis

324 deutsche Kartenerklärungen aus den öffentlichen, festgehaltenen Special-Edition-Referenzdaten erstellen und prüfen. Bei den zehn Objectives zusätzlich getrennte verständliche Hinweise zu Vorder- und Rückseite liefern. Es sind 324 physische Karten, nicht 334 unterschiedliche Karten.

Arbeitsverzeichnis ausschließlich für diesen Auftrag:

`C:/Users/U34/Documents/swccg-special-edition-local-20261208/jolnir/`

Das Verzeichnis enthält `handoff-manifest.json`, die Quellmanifest-Kopie, `translation-jobs.json`, `glossary.json`, `result-template.json` und 13 Batches zu höchstens 25 Karten. Vor Arbeitsbeginn die Datei- und Kartenhashes prüfen. Die bestehende Arbeit an den 998 Erklärungen und deren drei offenen Quellenfällen weder verändern noch erneut erzeugen.

Die geprüfte Entwicklungskopie ist `C:/Users/U34/Documents/star-wars-ccg-trainer-v3/`, Branch `codex/prepare-special-edition-20261208`. Dort keine Engine-, Deck-, Katalog- oder Website-Dateien bearbeiten. Ergebnisse bleiben im oben genannten getrennten Arbeitsverzeichnis. Bestehende Dateien und Ergebnisse erhalten.

## Inhaltliche Vorgaben

- Eigene deutsche Erläuterungen schreiben; Kartennamen, IDs und Quellhashes unverändert lassen.
- Kosten, Zahlen, Vergleiche, Ziele, Ausnahmen, optionales „may“, verpflichtendes „must“ und Zeitfenster exakt erhalten. Präsenz und Kontrolle, Power und Ability sowie Schaden und Attrition unterscheiden.
- Attribute, Icons, Lore und öffentliche Rulings sind in den Jobs enthalten. Lore nicht eigenmächtig in neue Spielfähigkeiten umdeuten.
- Bei `combined-objective-faces` enthält das Gametext-Feld beide Seiten gemeinsam. Die Zuordnung zu den benannten Seiten sorgfältig erläutern; kein Feld als isolierten Drucktext einer Seite ausgeben.
- Quellkonflikte oder fehlende Angaben in einer separaten `pending.json` mit ID und Grund dokumentieren. Keine Regeln erfinden, keine offenen Fälle als geprüft bezeichnen.
- Keine Drucktext-Transkriptionen erstellen und keine der 308 privaten Premiere-Prüfdateien öffnen, lesen, kopieren oder übertragen.
- Vorhandene Kostenregeln von JOLNIR einhalten; keine neuen kostenpflichtigen Dienste, API-Schlüssel oder kostenpflichtigen Ersatzwege einrichten. Keine Pushes, Veröffentlichungen oder Änderungen an der laufenden Website durchführen.

## Ergebnisformat und Abnahme

`result.json` hat `schema: 1`, `edition: "special-edition"`, `status: "unreviewed"` und `items`. Jede Zeile enthält `id`, den unveränderten `sourceHash` und eine nicht leere `explanationDe`. Für Objectives zusätzlich `faces: {front: "…", back: "…"}`. Teilstände je Batch speichern; keine fertigen Ergebnisse überschreiben. Zusätzlich einen kurzen Bericht mit Abdeckung, geprüftem Batch-Stand und offenen Fällen anlegen.

Formale Prüfung:

```powershell
node C:/Users/U34/Documents/star-wars-ccg-trainer-v3/scripts/prepare-special-edition.mjs --validate-jolnir C:/Users/U34/Documents/swccg-special-edition-local-20261208/jolnir/result.json
```

Ein bestandener Validator ist keine inhaltliche Freigabe. Nach Abschluss dokumentiert JOLNIR im eigenen Zielchat den Ergebnisort und die tatsächliche Abdeckung. Die unabhängige Abnahme und spätere Einbindung übernimmt der SWCCG-Entwicklungsauftrag; keine automatische Übernahme in V2 oder V3.
