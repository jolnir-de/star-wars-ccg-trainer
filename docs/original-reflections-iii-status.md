# Reflections III — Originalkarten in V3

Alle 100 Originalkarten aus Set 13 werden einzeln an OriginalRules gemeldet.
Jede ID hat eine deutsche Erklärung; beide Objectives besitzen zusätzlich
getrennte deutsche Vorder- und Rückseitentexte. Regelversion: 40, Originalformat.

Die Kartendaten stammen aus dem öffentlichen JSON-Katalog, Revision
65cd150d20634447a5499d763ac324436158c7a8, Set 13, legacy:false.
Private Premiere-Prüftexte wurden weder gelesen noch übernommen. V2 wurde
für diese Implementierung nicht verändert.

## Originalregeln und physische Karten

[Deciphers Reflections-III-Regelblatt vom Oktober 2001](https://res.starwarsccg.org/rules/reflectionsiiirules.pdf)
ist die Quelle für Starting Effects, Schildaktionen, Lightsaber Combat und
Wartung. Der Starting Effect gehört zum Hauptdeck mit 60 Karten. Unter ihm
liegen bis zu zehn zusätzliche gleichseitige Karten; dreimal pro Spiel darf
von dort ein Defensive Shield gespielt werden. Schilde aus der Hand sind
ebenfalls spielbar und verbrauchen diese drei Aktionen nicht. Schildspiel ist
eine eigenständige Aktion, auch im gegnerischen Zug oder im Waffen-Segment,
und keine Antwort auf eine laufende Aktion. Heutige PC-Schildlimits werden
nicht auf diese Originalkarten übertragen.

Die zusätzlichen Karten bleiben echte Instanzen in originalExternalBySide und
originalShieldStackBySide. Carbon Chamber Testings einzelner Carbonite-Prize
bleibt außerhalb des Schildstapels für seinen eigenen Aufbau verfügbar.
Das Stack-Limit ist weiterhin zehn.

Combat Cards werden tatsächlich aus der Hand unter den Charakter gelegt,
einmal je Deploy Phase und höchstens zwei je Charakter. Verbrauchte Combat
Cards und verbleibende Combat Cards eines entfernten Charakters gehen nach
Used, auch wenn dieser als Passagier in einem verlorenen Schiff lag.
[Deciphers Glossary Supplement vom 29. Januar 2002](https://res.starwarsccg.org/rules/swccgglossarysupplement.pdf)
klärt ihre Verwendung für einzelne Combat- und Duell-Destinies sowie das
Einsichtsrecht des Besitzers. Lightsaber Combat bleibt ein eigener Vorgang;
gewöhnliche Duell-Modifikatoren werden dabei nicht verwendet.

Colo tauscht echte Karten samt bereits geltenden Modifikatoren; Opee hält echte
gezogene Karten fest, ohne ihre Destiny aufzuheben. Sando verbraucht eine echte
offene Stapelkarte als Ersatzwert nach Lost. Dabei wird keine Reserve-Karte
gezogen, kein gewöhnlicher Modifikator addiert und kein Just-drawn-Fenster für
diese Karte erzeugt. Eine leere Reserve verhindert einen solchen Ersatz.
Die Unterscheidung ist auch in den Destiny-Regeln und den Colo-Klarstellungen
des [Advanced Rulebook 2023](https://res.starwarsccg.org/rules/SWCCG_2023_AdvancedRulebook.pdf)
beschrieben. Es werden daraus keine späteren Kartentexte oder PC-Limits übernommen.

Wartung blockiert das Zugende bis zur Wahl: Force verwenden und behalten,
gegebenenfalls Force verlieren und mitsamt Karten nach Used legen, oder die
Hauptkarte aus dem Spiel legen und Karten auf ihr verlieren. Die tatsächlichen
Karten bewegen sich zwischen den jeweiligen Stapeln; es gibt keine virtuellen
Ersatzkarten.

## Geteilte Schnittstellen

Der Core ruft den Starting-Effect-Aufbau vor dem übrigen Aufbau auf. Weitere
optionale Hooks übernehmen Sense-/Alter-Schildquellen, Combat-Card-Aufräumen
bei rekursiven Entfernungen, Duell-Destiny-Ersatz, Podrace-Verluste und
Sando-Ersatz vor einzelnen Battle- oder Waffen-Destiny-Draws.

Mauls freiwilliger Drain-Bonus bleibt an die konkret gewählte Waffe gebunden.
Die Oberfläche wählt ganze Quellboni; sie bietet keinen Teilbetrag eines
gedruckten Bonus an. Zuerst wird eine Force als unreduzierbarer eigener Verlust
bezahlt, danach folgen gegnerische Reaktionen und der Drain. Kosten und Quelle
bleiben im Beleg erhalten, auch wenn die Waffe durch eine Reaktion entfernt
oder der Drain aufgehoben wird. Ältere Formate behalten ihre bisherige Auswahl.

Der zusätzliche Gravity-Shadow-Audit deckt auch Hyperspeed bei Hyper Escape
und bei einem React ab. Verhinderte Bewegung verlegt keine Karte; bezahlte
React-Kosten bleiben bezahlt. Ein zerstörtes Schiff beendet seinen
Retreat-Schritt, ohne das Antwortfenster zu blockieren.

## Prüfung

Der gemeinsame abschließende Engine-Lauf bestand 86 von 86 Tests.
Der Drain-Browser-Test bestand einschließlich Befehlswiederholung und
Aufräumkontrolle vor der abschließenden Integration des Original-Formatladers.
Der Browser-Test verwendet jetzt diesen nativen Lader, sobald er verfügbar ist;
der übergeordnete Integrationslauf prüft den vollständigen finalen Build erneut.

Die gezielten Tests unter tests/original-reflections-iii-*.test.mjs prüfen
Aufbau, alle 100 registrierten IDs und Erklärungen, reale Stapelbewegungen,
Waffen, Wartung, Lightsaber Combat, beide Duellpfade, gegnerische Antworten,
Reserve-Deploys, Bewegungsverbote, Gravity Shadow sowie Drain-Kosten und Belege.
Der zusätzliche Browser-Test verwendet den öffentlichen Build, die tatsächlichen
Bedienelemente, 320-Pixel-Breite, Kostenbezahlung, Ergebnisansicht und erneute
Ausführung der aufgezeichneten Befehle mit 120 eindeutigen Karteninstanzen.
Browser, lokaler Server und temporärer Build werden im Test abschließend
geschlossen beziehungsweise entfernt und diese Zustände überprüft.

Die abschließenden Gesamttests, Katalogprüfungen, Veröffentlichung und öffentliche
Funktionsprüfung werden im übergeordneten V3-Integrationslauf ausgeführt.
