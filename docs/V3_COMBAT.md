# V3: Power und Ability verstehen

`3.0.0-preview.3` ergänzt die Force-Drain-Erklärung um **„Power / Ability erklären“**. V2.19.3 bleibt unverändert. Die Navigation und der große Startbereich der Homepage bieten direkte Links zu beiden Spielversionen; auch V3 verlinkt die stabile V2.

## Bedienung

Unter den Werten jeder Standortseite öffnet der neue Knopf eine kompakte Detailansicht. Light Side, Dark Side und beide Seiten lassen sich vergleichen. Die Einheiten haben eigene aufklappbare Rechenschritte; jede verfügbare Quellkarte öffnet die Kartenansicht. Die Darstellung unterscheidet:

- Grundwerte, Power und Ability eingesetzter Piloten sowie weitere Besatzungsbeiträge;
- eigene Spieltexte, Waffen/Ausrüstung als Zahlenquelle, Standorttexte und globale Beiträge;
- positive und negative Beiträge, Nullgrenzen, Verdopplungen und ersetzte Werte;
- eigene Battle-Ability, bereits verwendete Ability und die regelgerecht bestimmte Anzahl möglicher Battle-Destiny-Ziehungen;
- eigenständige Kampfteilnehmer, nur mitgeführte Besatzung und nicht teilnahmeberechtigte Karten.

Ein getroffener Teilnehmer wird nicht allein durch den Treffer aus der Berechnung entfernt. Es gelten dieselben Teilnehmer- und Zustandsprüfungen wie im tatsächlich verwendeten Regelpfad.

Die Kampfvorschau besitzt dieselbe Erklärung und verwendet ihre tatsächliche Teilnehmerauswahl. Angriffs-/Verteidigungsboni erscheinen im passenden Kontext; reine Standortwerte versprechen keine künftigen Kampfboni. Auch der laufende Kampf bietet den Knopf an.

Bei der Power-Feststellung wird die öffentliche Erklärung vor Verlusten gesichert. Während der Schadensregulierung kann zwischen diesen festgestellten Kampfwerten und dem aktuellen Standort gewechselt werden. Die Power nach Kampfmodifikatoren wird getrennt von Battle Destiny gezeigt. Autosave und Import rekonstruieren den Stand einschließlich Quellen und offener Entscheidungen durch dieselben Befehle.

## Regeln und Technik

`v3/engine/combat-explanation.js` sammelt die tatsächlich ausgeführten arithmetischen Beiträge nur dann, wenn eine Erklärung angefordert oder eine Power-Feststellung gesichert wird. Die normalen Zahlenfunktionen bleiben maßgeblich. Es gibt keine zusätzliche Kartentext-Auswertung und keinen Vergleich durch probeweises Entfernen von Karten.

Rechenschritte besitzen einen klaren Kontext für Einheiten-Power, Fahrzeug-Power, Ability und Standortbeiträge. Reine Legalitätsprüfungen zählen nicht als zusätzliche Beiträge. Kiffex verdoppelt beispielsweise Vuls gedruckten Wert; eine dafür nötige Belegungsprüfung trägt die Ability der prüfenden Schiffe nicht zu Vul bei.

Bei neu hinzukommenden, noch nicht annotierten Rechenwegen bleibt ein nicht aufgeschlüsselter Rest ausdrücklich sichtbar; er wird keiner geratenen Quellkarte zugeordnet. Die aktuellen Vergleichsstellungen verlangen vollständige Gleichungen ohne solche Restbeiträge.

Gespeichert werden skalare Quellenverweise mit `uid`, keine zusätzlichen Karteninstanzen. Verdeckte gegnerische Handkarten und verdeckt gespeicherte Karten gehören nicht in die Erklärung. Der Regelstand bleibt 35, das V3-Speicherformat 3; vorhandene Spielstände werden weiterhin aus ihren Befehlen fortgesetzt.

## Prüfung

`tests/v3-combat-explanation.test.mjs` vergleicht V3 mit der eingefrorenen V2: alle 367 Einheiten über sieben Standortkontexte, über 500 Ausrüstungs-/Effektkombinationen, Quellen, Ability-Unbekanntwerte, Besatzungen, Ausschlüsse, Kiffex, Verdopplungen, Nullsetzungen und gespeicherte Kampfaktionen. Die Rechenschritte müssen die tatsächlichen Ergebnisse ergeben; das Ansehen darf Zustand und Zufallsfolge nicht verändern.

`scripts/v3-combat-browser-check.mjs` prüft das gebaute Paket: beide Startseitenlinks, keine Spieldownloads auf der Homepage, Quellkarten, beide Seiten, Kampfvorschau, Fortsetzen im Kampf und die Power-Feststellung bei 1440, 390 und 320 Pixeln. Der gemeinsame Release behält alle 84 geschützten V2-Spieldateien bytegleich und enthält weiterhin genau dieselben 16 öffentlichen Premiere-Transkriptionen. Die übrigen 308 Drucktexte bleiben privat und wurden nicht gelesen.

Deploy-/Bewegungskosten, Waffenabläufe und Attrition als vollständige Quellenmodelle bleiben eigene Folgeaufgaben in V3_TODO.md.
