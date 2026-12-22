# Deutsches Regelarchiv und gemeinsamer Spieleinstieg

Die Startseite verwendet eine gemeinsame Konsole mit symbolischer Galaxiekarte hinter den unveränderten originalen Kartenrückseiten. Die vorhandenen Cockpitfenster, 3D-Flüge und der zugängliche Hyperraumsprung bleiben erhalten. Nur Links zum aktuellen Spiel lösen den Sprung aus.

## Regelbücher

`scripts/rulebooks.mjs` enthält eigene, kurze deutsche Lesehilfen für die 21 Dokumente, die das [Regelarchiv des Players Committee](https://www.starwarsccg.org/rules/) unter Grundbüchern, Erweiterungsbeilagen und aktuellen Lernhilfen verlinkt. Historische Grundbücher, Erweiterungen und PC-Lernhilfen sind getrennt. Es handelt sich ausdrücklich nicht um vollständige Übersetzungen. Jede Übersicht bleibt unter 200 Wörtern und verlinkt unten die Original-PDF beim PC. Keine Original-PDF wird kopiert oder beim Spielstart geladen.

Der Builder erzeugt aus der festen Liste `regelbuecher/index.html` und 21 einzelne HTML-Leseseiten. Die Seiten funktionieren ohne JavaScript. Alle Originalverweise wurden beim Aufbau einzeln recherchiert und auf PDF-Inhalt geprüft. Für die spätere Pflege ist das PC-Verzeichnis maßgeblich; ein Archivdokument ist keine Freigabe zusätzlicher Trainerregeln.

## V2 öffentlich entfernen

Auf ausdrücklichen Nutzerwunsch ist V3 der einzige öffentliche Trainer. Öffentliche Links zeigen auf `v3.html`; `v2.html` enthält nur eine kleine Weiterleitungsseite für alte Lesezeichen und für GitHub Pages. Apache leitet denselben Pfad per HTTP 302 um. Der normale CLI-Builder veröffentlicht keine ursprünglichen V2-Engine- oder V2-Spieldaten. Das Manifest enthält ausschließlich den aktuellen V3-Einstieg. V3-Speicherschlüssel und Spielformat bleiben unverändert.

Die eingefrorenen V2-Quellen bleiben ausschließlich als Regressionstestmaterial im Repository. `buildWeb(output, {legacyV2:true})` aktiviert sie ausdrücklich in privaten Testartefakten. Dies ist keine CLI-Veröffentlichungsoption. Bestehende Regeln werden weiter gegen ihre unabhängige Basis geprüft. Bei Uploads bestehende V3-Hashdateien erhalten; die öffentliche V2-HTML-Datei durch den Weiterleitungsstub ersetzen.

## Prüfung

`tests/rulebooks.test.mjs` prüft die tatsächliche öffentliche Allowlist, alle internen Seitenverweise, Quellenpositionen, Sprachkennzeichnung und die ausbleibende Übernahme von PDFs/V2-Spielcode. Der Browsercheck `scripts/rulebooks-browser-check.mjs` prüft die Navigation ohne JavaScript, schmale Displays, Quellenlinks und das aktuelle Spiel aus dem Archiv. Die bestehenden Cockpit-, Speicher-, Kampf- und Editionsprüfungen bleiben aktiv.
