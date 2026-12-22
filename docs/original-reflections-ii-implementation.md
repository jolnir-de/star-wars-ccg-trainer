# Reflections II — Originalformat 40

54 Standardkarten aus dem öffentlichen, auf `65cd150d20634447a5499d763ac324436158c7a8` fixierten Katalog. Jede Karte ist in einer expliziten Implementierungsmenge registriert und besitzt eine eigene deutsche Erklärung. Objective-Erklärungen beschreiben beide Seiten. Private Premiere-Prüftexte werden nicht verwendet.

Die sieben Module trennen Charaktere/Schiffe, Geräte, Effects, Kombi-Interrupts, Admiral’s Orders, Objectives und Jabba’s Prize. Die Regeldatei enthält gemeinsame Prädikate. Nur auf den Kombikarten tatsächlich gedruckte Funktionen werden aus vorhandenen Regeln übernommen; physische Karten behalten ID und Instanzkennung.

Watch Your Step erzeugt normale Aktionsangebote für die echte Lost-Pile-Karte. Beim Ausführen wird ausschließlich diese Karte in den vorhandenen Hand-Spielpfad übergeben. Kosten, Gegenmaßnahmen, Aktionsprotokoll und Zufallszustand bleiben im normalen Ablauf. Nach Abschluss kommt die Karte aus dem Spiel, auch bei Aufhebung; ein Grabber behält seinen Stapel. Bei verdecktem Lost Pile wird zuerst die Objective-Suche ohne Kartennamen angesagt. Erst danach erscheinen legale Interrupts. Eine erfolglose Suche verbraucht die Benutzung und bietet dem Gegner eine Überprüfung ohne Umsortieren an. Die Markierungen sind serialisierbare Instanzkennungen.

Jabba’s Prize liegt als echte externe Dark-Karte außerhalb der 60 Karten. Carbon Chamber Testing verwendet sie statt eines gegnerischen Rebels. Mit Profit werden dessen Han-Aufbau und die Startposition ersetzt; nach Befreiung folgen Profit-Flip und zehn Force Retrieval vor der Han-Auswahl. Alle Verlassen-Pfade entfernen Prize aus dem Spiel. Die generische rekursive Entfernung verarbeitet aufliegende Karten weiterhin separat.

Physische Begleiter und Ziele werden unabhängig von aufgehobenem Spieltext gezählt. Intrinsischer permanenter Pilot und Kapazität bleiben bei Textaufhebung erhalten. Aktive Schiffs-Battle-Fähigkeiten benötigen dagegen Betriebsfähigkeit. Per-Ort-Erzeugung wird an den gemeinsamen finalen Aggregator übergeben; dieses Modul führt keine zweite Deckelung aus.

Quellen für Randfälle:

- [Decipher Glossary Supplement, Januar 2002](https://res.starwarsccg.org/rules/swccgglossarysupplement.pdf#page=8): Watch-Your-Step-Ansage, zulässige Antworten, Verifikation, unveränderte Lost-Reihenfolge und Grabber-Ausnahme.
- [Advanced Rulebook 2022, Kapitel 1](https://res.starwarsccg.org/wp/wp-content/uploads/2022/SWCCG_2022_AdvancedRulebook.pdf#page=12): Spielen aus anderen Piles, vollständige Durchführung und vorgeschriebenes Ziel trotz Aufhebung.
- [Advanced Rulebook 2021, Jabba’s Prize](https://res.starwarsccg.org/wp/wp-content/uploads/2021/01/AR327.pdf#page=135): gefangene Karte verwendet ihren relevanten Spieltext, Start mit Testing und Profit-Interaktion.
- Öffentliche `rulings` der angepinnten Reflections-II-Daten: genaue Kombi-Zielmengen, Waffenziel erst nach Interrupt-Antworten, bereits gezogene Battle-Destinies und Profit-Retrieval vor Ersatz.

Fokussierte Prüfungen stehen in `tests/original-reflections-ii-*.test.mjs`. Sie testen unter anderem echte Option→Ansage→Abschluss-Pfade, normale `performAction`-Ausführung aus Lost, Reaktionen, Instanzkonservation, serialisierbare Wiederaufnahme-Daten, Objective-Aufbauten, physische textlose Begleiter und Prize-Befreiung. Der Coverage-Test gleicht die 54 IDs und Erklärungen exakt mit dem gemeinsamen Katalog ab.

Gesamtkatalogprüfungen, vollständiger Node-Testlauf, Browserprüfung und Veröffentlichung erfolgen durch den koordinierenden Hauptagenten nach Integration aller Editionen.
