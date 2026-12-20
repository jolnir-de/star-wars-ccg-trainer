# V3: Lernen und Stabilität

V3.0.0-preview.11 ergänzt Abschnitt 5 aus V3_TODO.md. V2.19.3 und seine Daten bleiben unverändert. Genau 16 Premiere-Drucktexte sind öffentlich; die übrigen 308 bleiben außerhalb des Repositorys privat.

## Zugrückblick und Entscheidungen

Der Button **Zugrückblick** öffnet eine freiwillige Auswertung neben den Partieoptionen. Sie zeigt einen gut bewerteten Schritt, eine mögliche verpasste Gelegenheit und eine Vorbereitung für den nächsten Zug. Die letzten drei Züge mit eigenen Entscheidungen bleiben erhalten, mit höchstens zwölf wichtigen Entscheidungen pro Zug. Eigene Antworten im gegnerischen Zug werden diesem Zug zugeordnet. Die normale Protokollansicht und laufende Regelentscheidungen bleiben bestehen.

Die Bewertung stammt aus dem vorhandenen Phasenberater und wird **vor** einer erfolgreichen Aktion festgehalten. Sie kennt die eigene zulässige Sicht, keine verdeckte gegnerische Hand und keine unbekannte Deckreihenfolge. Neu aufgedeckte Karten ändern eine frühere Empfehlung nicht nachträglich. Quellen sind anklickbar. Ein Vorschlag ist eine Heuristik und keine Garantie für den besten Spielzug. Eine alternative Aktion gilt hier erst bei einem um mindestens 1,5 Bewertungspunkte höheren positiven Vorschlag als mögliche verpasste Gelegenheit; offene Pflichtentscheidungen und unbewertete Erweiterungsaktionen werden nicht so eingestuft.

Aus der Entscheidungsansicht lässt sich die Position **vor** einem Schritt als Szenario exportieren. Dazu wird der bereits gespeicherte Befehlspfad bis zu dieser Stelle reproduziert; die laufende Partie und ihr Autosave werden erhalten. Über Szenario laden kann man den Export später erneut spielen und eine andere angebotene Aktion wählen. Dieser bewusste Import ersetzt nach der vorhandenen Rückfrage die aktive lokale Partie. Er ist kein automatisches Zurücknehmen neu bekannter Karteninformationen.

Die Auswertung ist abgeleiteter UI-Zustand außerhalb der Engine. Sie wird beim Fortsetzen aus den gleichen Befehlen mit den damaligen Positionen rekonstruiert. Speicherformat 3 und frühere Bot-Strategieversionen bleiben lesbar. Fehlgeschlagene Importe erhalten auch den bisherigen Rückblick.

## Vier geführte Strategieübungen

**Strategieübungen** bietet vier neue Lehrpfade auf den bereits vorhandenen deterministischen Premiere-Übungspositionen und echten 60-Karten-Trainingsdecks:

| Lehrpfad | Geübte Strategie und Mechanik |
| --- | --- |
| Luke & Rebellen | Force-Generierung, Luke einsetzen, kostenlosen Trooper-Deploy begründen |
| Rebellen-Blaster | Kampfvorschau, bezahlter Waffeneinsatz, Treffer/Destiny/Attrition/Battle Damage unterscheiden |
| Rebellen-Mobilität | Besatzung, kostenloser Landspeed mit Luke, Hyperspeed und Kontrolle nach Bewegung |
| Vader & Tarkin | Ortsbonus beim Drain, gemeinsamer Deploy, Destiny-Aufhebung im passenden Antwortfenster |

Jeder Lehrpfad ergänzt Aufbauplan, konkrete Aktionsziele, typische Risiken und eine aufklappbare Verständnisfrage mit Erklärung. Der Aktionsfortschritt wird aus echten Engine-Aktionen abgeleitet und bleibt nach Reload erhalten. Das zusätzliche Prüfen von Quellen und Kontrollanzeigen ist eine bewusste Lernaufgabe, keine automatisch bewertete Quizantwort. Es werden keine neuen Regelaktionen oder erfundenen Testkarten eingeführt. Die Kurse sind ein gezielter Einstieg, kein vollständiger Lehrplan für alle Editionen. Bot-Automatik und Karteninformationen folgen weiter den vorhandenen Einstellungen und Regeln.

Die optionale Kurskennung im Autosave wird strikt auf bekannten Kurs, passende Grundübung, Format und festen Seed geprüft. Alte Partien ohne Kurskennung funktionieren weiter. Der Start einer Übung fragt vor dem Ersetzen eines vorhandenen gespeicherten Spiels nach.

## Module und Laufzeitmessungen

Als erster Schritt der schrittweisen Aufteilung liegen rund 410 Zeilen der bisherigen Inline-Sitzungssteuerung in **v3/assets/session-storage.js**: Autosave, Validierung, Replay, Import/Export, Neustart und Auswertung. **study.js**, **courses.js** und **performance.js** enthalten die neuen voneinander getrennten Oberflächenfunktionen. Der große Regelcontroller selbst wird in diesem Schritt nicht neu geschrieben. Seine Regel- und Deck-Fingerprints bleiben identisch; bestehende vollständige Match-Audits bleiben dadurch prüfbar.

**Leistung & Diagnose** zeigt lokal gemessene Startbereitschaft, Darstellungsdauer, Regelaktion einschließlich Darstellung, Bot-Schritte, Bot-/Kandidatenbewertung und den nächsten Browser-Frame nach einer Aktion. Angezeigt werden Anzahl, Mittelwert, Maximum und p95 der letzten höchstens 60 Messungen. Noch nicht ausgeführte Vorgänge haben keine Werte. Bei Replays werden Rechenzeit-Messungen nicht den normalen Aktionswerten zugeschlagen. Der rAF-Termin belegt keinen vollständig gezeichneten Bildschirm; die gemeinsame choose-Messung umfasst auch Kandidatenbewertungen und keinen vollständigen Bot-Zug. Der vollständige Bot-Schritt wird separat gemessen.

Die Ressourcenliste nennt nur tatsächlich angeforderte Dateien derselben Origin mit Dauer und übertragenen Bytes. Externe Kartenbilder, Serverlatenz, Geräteleistung und Browsercache beeinflussen das Spielerlebnis zusätzlich. Die Messwerte verlassen den Tab nicht, werden weder automatisch gesendet noch im Spielstand gespeichert und können zurückgesetzt werden. Sie sind Diagnosewerte, kein allgemeines Ladezeitversprechen.

Die bisherigen Ladebudgets bleiben bestehen: V3-Start unter 600 KiB gzip, kein V2-Regel-/Datenabruf und keine späteren Editionen allein für den Start oder die Übungen. Erweiterungen laden weiterhin bei explizitem Bedarf.

## Prüfung und Veröffentlichung

Am 20.12.2026 wurde V3.0.0-preview.11 als Release **0fee6ea99973ecbf** auf [starwarsccg.de/v3.html](https://www.starwarsccg.de/v3.html) veröffentlicht. [Entwurfs-PR #114](https://github.com/jolnir-de/star-wars-ccg-trainer/pull/114) basiert auf codex/v3-compact-actions. Implementierung: 088fa54, kompakter mobiler Rückblick: 8f1871b. Kein main-Push, Force-Push oder automatischer Merge. Tests erfassen Rückblicke und Alternativen nach Replay, fehlerhafte Importe, unbekannte gegnerische Karten, alle vier Kurse samt Fortschritt, frühere Bot-Strategien, begrenzte Messwertspeicher sowie mit externem PRNG ausgewählte legale Befehle für beide Seiten. Dabei werden 120 eindeutige physische Instanzen und identische Zustände, Zufallszustände, Angebote und Spielersichten nach Wiederaufnahme geprüft. Browserprüfungen decken Desktop, 390/320 Pixel, Quellen-Popup, Szenarioexport ohne Eingriff in die laufende Partie, Diagnosedaten und getrennte V2-Speicherung ab.


Abnahme für Implementierungsstand **8f1871bef720dafa28f9e24ba750d0951e3b5cb4**:

- Alle elf Katalog-, Deck-, Vorbereitungs- und Auditprüfungen bestanden. **1.262 Node-Tests und 18 Browserprüfungen** bestanden sowohl im [Push-Workflow](https://github.com/jolnir-de/star-wars-ccg-trainer/actions/runs/50611082174) als auch im [PR-Workflow](https://github.com/jolnir-de/star-wars-ccg-trainer/actions/runs/50611086086). Der Builder erzeugt in CI dieselbe Releasekennung wie lokal.
- Lokale gezielte Regressionen und Isolationsprüfungen sowie die neue Desktop-/Mobilabnahme bestanden. Die doppelten lokalen Windows-Gesamtläufe wurden nach erfolgreicher vollständiger CI beendet; sie werden ausdrücklich nicht als vollständig bestandene lokale Gesamtläufe ausgewiesen.
- Der neue Browserablauf bestand zusätzlich direkt auf der öffentlichen Domain: alle vier Kurse, Fortschritt nach Reload, Rückblick mit Quellen-Popup, Export einer früheren Position ohne Eingriff in die aktuelle Partie, Pause der eingeschalteten Automatik bei geöffnetem Rückblick, Diagnosewerte, getrennte V2-Speicherung und Layout bei 1440/390/320 Pixeln. Keine Browserfehler. Keine V2-Spieldaten oder späteren Editionen allein für diese Funktionen angefordert.
- Alle **206 Manifest-Dateien** sind auf dem Server per SHA-256 bestätigt, 205 davon zusätzlich im öffentlichen HTTP-Abruf. Alle 13 HTML-Seiten, drei HTTPS-/www-Weiterleitungen sowie gzip und unveränderliche Hash-Caches sind geprüft. Die 116 V2-Quellprüfsummen und 84 veröffentlichten V2-Spieldateien bleiben unverändert. Genau 16 Premiere-Drucktexte sind öffentlich; private Prüfpfade und Git-Dateien sind gesperrt.
- Übertragen wurden nur sieben Dateien: fünf neue V3-Assets, v3.html und release.json. Alte Hash-Dateien bleiben für offene Partien erhalten. Die vorherige Website liegt privat unter /.local/swccg-backups/starwarsccg-before-v3-learning-20261220T100232.tar.gz, Dateirechte 600, SHA-256 9e7ffb5949d6873ad011858e523ddb8302d2c48b6371780ede3dffb4d8cc7abb. Die Sicherung wurde vor dem finalen Upload erneut geprüft.

Eine Stichprobe innerhalb der öffentlichen Chrome-Abnahme mit bereits gefülltem Cache ergab rund **1,14 s** bis zur Startbereitschaft, **35,5 ms** mittlere Darstellung, **34,4 ms** für die ausgewählte Regelaktion einschließlich Darstellung und **77,4 ms** bis zum nächsten rAF-Termin. Eine einzelne Bot-/Kandidatenbewertung benötigte **0,6 ms**. Externe Kartenbilder waren für diese Funktionsprüfung gesperrt. Diese Einzelposition ersetzt keinen Kaltstart-, Mobilgeräte- oder großen Bot-Zug-Benchmark; die Diagnose macht solche weiteren Messungen jetzt direkt im Spiel möglich.

Keine offenen Abnahmefehler bekannt. Eigene lokale Test-/Serverprozesse sind beendet; nach dem Abschluss wurde kein Playwright-Chrome-Prozess mehr gefunden. Keine Nutzer-Tabs oder Prozesse anderer Chats wurden beendet. Abschnitt 5 ist abgehakt; der ausdrücklich zuletzt vorgesehene Deckeditor bleibt offen.
