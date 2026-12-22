# Watch Your Step: Aktionsberechnung

Der bisherige Lost-Pile-Pfad berechnete für jeden Interrupt den vollständigen Aktionsbaum erneut. Im gesicherten Integrationsspielstand aus Paarung 3 (Seed 4016, Zug 7, Deploy-Phase) bedeuteten zwölf Interrupts dreizehn vollständige Berechnungen einschließlich Deployment, Bewegung und aller globalen Fähigkeiten.

`original-reflections-ii-wys-actions.js` behandelt ausschließlich den expliziten internen Request für einen einzeln in die echte Hand verschobenen Lost-Interrupt. Die vorhandenen Interrupt-Generatoren bestimmen weiterhin Ziele, Kosten, Handbedingungen und Antwortmöglichkeiten. Die vollständige bestehende `legalActions`-Filterkette bleibt erhalten. Der normale Aktionsbaum wird einmal berechnet; während der Kandidatenprüfung bleiben alle anderen Lost-Karten im Lost Pile. Antwortfenster benutzen weiterhin den vorhandenen Antwort-Dispatcher. Ältere Formate verwenden den unveränderten Normalpfad.

Das Ausgeben einer Handkarte als gewöhnlichen Force-Verlust, ihr Recyceln oder der Austausch über ein Memorial ist kein Ausspielen eines Interrupts und erzeugt deshalb kein WYS-Angebot.

Im selben frisch geladenen Spielstand ergab ein abwechselnder lokaler Vergleich 24 identische Angebote, darunter 16 WYS-Angebote. Der alte Pfad benötigte 9010 und 9342 ms; der neue Pfad 4344 ms beim ersten Aufruf und anschließend 1858 und 1137 ms. Die lokale Rechnerlast schwankte. Die Tests setzen daher keine feste Zeitgrenze, sondern prüfen deterministisch einen statt dreizehn normalen Phasenbäumen.

Die Paritätstests vergleichen gegen den bisherigen vollständigen Dispatcher in allen sechs Phasen, mit beiden aktiven Seiten und mit null oder zwei echten Handkarten. Weitere Vergleiche prüfen Counter-, Drain-, Destiny-, Waffen-, Damage-, Power- und Initiation-Fenster, Zahlbarkeit, unveränderte physische Zonen, die echte Handanzahl für Yoda's Stew, die erneute Validierung über `kind` und `args` sowie den unveränderten Pfad für Format 39. Bestehende WYS-Tests prüfen zusätzlich tatsächliches Ausspielen, Counter, einmalige Entfernung aus dem Spiel und Save/Replay.

Der ursprüngliche Debuglauf vom 22. Dezember 2026 wurde ausschließlich nach `dist` geschrieben und ist kein Freigabebericht: vier Partien endeten regulär; zwei nutzten noch die inzwischen korrigierten Podrace-Startdaten und zwei erreichten lokal das Zeitlimit. Alle regulär beendeten Partien bewahrten 140 beziehungsweise 141 physische Karten. Ein offizieller, an den endgültigen Quellstand gebundener Bericht bleibt eine separate Freigabeprüfung.
