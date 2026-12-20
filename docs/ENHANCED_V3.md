# Enhanced-Premiumkarten in V3

V3.0.0-preview.17 ergänzt genau 30 originale Karten: Enhanced Premiere: 6 (4 Light / 2 Dark), Enhanced Cloud City: 12 (5 Light / 7 Dark), Enhanced Jabba’s Palace: 12 (4 Light / 8 Dark). Die vier Objective-Rückseiten sind keine zusätzlichen physischen Karten.

## Auswahl und Decks

Unter **Enhanced: Deckauswahl** stehen je acht Varianten bestehender Deckthemen. Der optionale Pool enthält Premiere bis Death Star II und diese drei Premium-Pakete: **1.904 Karten**, Regelstand 39. Die bisherigen Formate bleiben erhalten; reine Premiere-Decks werden nicht um später veröffentlichte Premiumkarten ergänzt. Deckcover sind sofort sichtbar. Erst die Wahl oder Strategieansicht lädt die vollständigen Enhanced-Daten und ein gebündeltes Regelpaket. Der lokale Deckeditor unterstützt den neuen Pool ebenfalls.

Light: Landos freie Minenkolonie; Falcon-Rettung: bewaffnet; Skywalkers Mut · Enhanced; Han muss frei sein; Artoos Geheimplan · Enhanced; Lando und die Schmuggler; Allianzflotte · Verstärkung; Palasthelden mit Lichtschwertern.

Dark: Ein Deal unter Vaders Kontrolle; Fetts Kopfgeldflotte; Der Hof des Gangsters; Dengars bewaffnete Kerkerjagd; Kopfgeld für die Bestien; Mara im Schatten des Imperators; Kopfgeldjäger im Flottenverband; Bewils bewaffnete Korridorfalle.

Alle Decks haben 60 Karten, Cover, Strategieeinweisung und einen Bot-Plan. Jede neue Karte kommt in mindestens einem Deck vor. Verschiedene Persona-Versionen sind Alternativen, keine gleichzeitig ausspielbaren Kopien. Die neuen Varianten entfernen unpassende zusätzliche benannte Waffen und ersetzen überzählige Füllkarten im Mara-Deck durch passende Verstärkungen.

## Regeln und Bedienung

- Permanente Waffen verwenden die normalen Ziel-, Antwort-, Destiny-, Treffer- und Forfeit-Pfade. Sie sind Bestandteil ihres Charakters und erzeugen keine weitere physische Karte. Dengar darf zweimal feuern;4-LOM unterdrückt Spieltext; IG-88 und Bossk nehmen gefangen. Eindeutigkeit, Disarmed und ausgeschalteter Spieltext werden berücksichtigt.
- Die sechs Schiffsvarianten haben ihre gedruckten permanenten Piloten, Kapazitäten und Battle-Klauseln. Han darf erst nach einem eigenen Sabacc-Sieg Landos Falcon steuern. Ein zusätzlicher Alien-Pilot setzt den permanenten Z-95-Piloten aus.
- Boushh beginnt undercover; See-Threepio unterstützt Persona-Ersatz und R2-D2. Master Luke kann gegnerische Aliens zurückschicken. Im Enhanced-Regelstand 39 zählen Mehrfachtypen vollständig; ältere V3-Partien behalten die ursprünglichen Preise und Regeln. Mara zählt bei vorhandenen Kartenregeln sowohl als Alien als auch als Imperial und sucht einmal im Spiel eine normal bezahlte Waffe. Klauseln mit noch nicht im Pool vorhandenen Karten erhalten kein erfundenes Ersatzziel.
- Quiet Mining Colony und This Deal Is Getting Worse starten echte Bespin-/Cloud-City-Karten aus dem 60-Karten-Deck. Suche, Kosten, Flip-Bedingungen, Drainschutz, Immunität, All Too Easy und Quellenanzeigen berücksichtigen beide Seiten. Reacts können geschützte Drains weiterhin aufheben.
- Profit beginnt mit unbeweglichem, eingefrorenem Han in der Audience Chamber. Der Gegner darf bis zu zwei Aliens aus Reserve dort auslegen. Normale Befreiungsaktionen drehen das Objective;5/10 Force werden genau einmal geborgen. Court verwendet echte Gefangene, Reserve-Deployment, Trap Door und Kreaturenfraß.
- Standorttexte bleiben aktiv. Beispielsweise kann die Light-Version von Tatooine:Jabba’s Palace beim Auslegen Dark Force für unbesetzte Palace-Sites kosten; der Verlust ist keine zusätzliche Court-Kostenregel.
- Zusätzliche Entscheidungen erscheinen im gemeinsamen Aktions-Popup. Deutsche Hilfen erklären alle 30 Karten und beide Seiten der vier Objectives. Autosave/Replay behält das Format und den Regelstand.

## Quellen und Grenzen

Öffentliche PC-Kartendaten, Revision `65cd150d20634447a5499d763ac324436158c7a8`. Die Prüfsumme über IDs, aktive Texte, Bilder, Personas und Rulings steht in scripts/check-enhanced.mjs. [Premium-Kartenliste](https://res.starwarsccg.org/cardlists/PremiumType.html), [Advanced Rulebook](https://res.starwarsccg.org/rules/SWCCG_2023_AdvancedRulebook.pdf), [Glossary Supplement](https://res.starwarsccg.org/rules/swccgglossarysupplement.pdf).

V2.19.3 bleibt durch 116 Quell- und 84 Release-Prüfsummen geschützt. Genau 16 Premiere-Drucktexte sind öffentlich; die 308 privaten Transkriptionen wurden nicht gelesen oder übernommen. Sammlungskataloge sind keine Spielregelfreigabe weiterer Premium-Editionen.

## Prüfstand

Die 13 Katalogprüfungen, 12.288 Starthände und 80 vollständigen Partien sind im [CI-Lauf zum Implementierungsstand 22dee74](https://github.com/jolnir-de/star-wars-ccg-trainer/actions/runs/50672543293) bestanden. Alle 16 Enhanced-Decks erreichen in acht Paarungen ein reguläres Spielende; nach jeder Aktion werden 120 eindeutige physische Karten geprüft. Die Berichte sind mit Prüfsummen an die tatsächlichen Quellen gebunden und werden nicht durch bloßes Aktualisieren ihrer Prüfsummen ersetzt.

Alle 31 gezielten Kosten-/Integrationstests und der vollständige lokale Browserlauf mit 24 Prüfungen sind bestanden. Die neue Mehrfachtyp-Regel ist ausdrücklich auf Enhanced 39 begrenzt, damit bestehende V3-Kosten unverändert bleiben. Die bereits veröffentlichte 3D-Startseite aus PR #121 wird im gemeinsamen Paket erhalten. Die abschließende CI- und öffentliche Abnahme laufen noch. Noch keine neue öffentliche Veröffentlichung bestätigt. PR, endgültige Testergebnisse und Releasekennung werden nach erfolgreichem Abschluss ergänzt.
