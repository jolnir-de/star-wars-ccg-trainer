# Deutsches Regelarchiv und gemeinsamer Spieleinstieg

Die Startseite verwendet eine gemeinsame Konsole mit symbolischer Galaxiekarte hinter den unveränderten originalen Kartenrückseiten. Die vorhandenen Cockpitfenster, 3D-Flüge und der zugängliche Hyperraumsprung bleiben erhalten. Nur Links zum aktuellen Spiel lösen den Sprung aus.

## Regelbücher

`scripts/rulebooks.mjs` enthält die bibliografischen Angaben zu den 21 Dokumenten aus dem [Regelarchiv des Players Committee](https://www.starwarsccg.org/rules/). `scripts/rulebook-lessons.mjs` ergänzt eigenständig verfasste deutsche Lernkapitel und frei gewählte Praxisbeispiele; `scripts/rulebook-pages.mjs` rendert die Leseseiten. Historische Grundbücher, Erweiterungen und PC-Lernhilfen bleiben getrennt. Es handelt sich ausdrücklich nicht um vollständige Übersetzungen fremder Originalbücher.

Die 21 Leseseiten enthalten zusammen 157 Kapitel und über 15.000 Wörter, einschließlich mehrfach verwendeter Grundlagenkapitel. Die Grundregeln umfassen über 2.000 Wörter, ein Begriffsverzeichnis erklärt 28 englische Begriffe auf Deutsch, und ein frei erfundener Beispielzug führt durch die einzelnen Entscheidungen. Alle Dokumente haben mindestens fünf Kapitel und 400 Wörter. Quellen zu den Originaldokumenten sowie passende Projektregelstände stehen unten auf der jeweiligen Seite. Zahlenbeispiele sind als Lernbeispiele gekennzeichnet. Die vollständigen Original-PDFs werden weder kopiert noch beim Spielstart geladen.

Der Builder erzeugt aus der festen Liste `regelbuecher/index.html` und 21 einzelne HTML-Leseseiten. Die Seiten funktionieren ohne JavaScript. Alle Originalverweise wurden beim Aufbau einzeln recherchiert und auf PDF-Inhalt geprüft. Für die spätere Pflege ist das PC-Verzeichnis maßgeblich; ein Archivdokument ist keine Freigabe zusätzlicher Trainerregeln.

Die Kapitelübersicht lässt sich ohne JavaScript ein- und ausklappen. Kapitelanker, Querverweise und ein Drucklayout unterstützen längere Lesesitzungen. Das ausschließlich bei Bedarf geöffnete Lese-Archiv hat ein getrenntes Budget von 128 KiB gzip. Das in [LOGO_SOURCE.md](LOGO_SOURCE.md) dokumentierte Original-Logo ist eine lokale SVG mit unverändert eingebettetem JPEG und einem eigenen Medienbudget von 24 KiB gzip; die öffentliche Spielseite lädt weder Logo noch Leseressourcen zusätzlich.

## V2 öffentlich entfernen

Auf ausdrücklichen Nutzerwunsch ist V3 der einzige öffentliche Trainer. Öffentliche Links zeigen auf `v3.html`; `v2.html` enthält nur eine kleine Weiterleitungsseite für alte Lesezeichen und für GitHub Pages. Apache leitet denselben Pfad per HTTP 302 um. Der normale CLI-Builder veröffentlicht keine ursprünglichen V2-Engine- oder V2-Spieldaten. Das Manifest enthält ausschließlich den aktuellen V3-Einstieg. V3-Speicherschlüssel und Spielformat bleiben unverändert.

Die eingefrorenen V2-Quellen bleiben ausschließlich als Regressionstestmaterial im Repository. `buildWeb(output, {legacyV2:true})` aktiviert sie ausdrücklich in privaten Testartefakten. Dies ist keine CLI-Veröffentlichungsoption. Bestehende Regeln werden weiter gegen ihre unabhängige Basis geprüft. Bei Uploads bestehende V3-Hashdateien erhalten; die öffentliche V2-HTML-Datei durch den Weiterleitungsstub ersetzen.

## Prüfung

`tests/rulebooks.test.mjs` prüft die tatsächliche öffentliche Allowlist, alle internen Seitenverweise, Quellenpositionen, Sprachkennzeichnung und die ausbleibende Übernahme von PDFs/V2-Spielcode. Der Browsercheck `scripts/rulebooks-browser-check.mjs` prüft die Navigation ohne JavaScript, schmale Displays, Quellenlinks und das aktuelle Spiel aus dem Archiv. Die bestehenden Cockpit-, Speicher-, Kampf- und Editionsprüfungen bleiben aktiv.
