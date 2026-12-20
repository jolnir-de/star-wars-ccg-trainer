# Endor in V3: Integrationsentwurf

Stand: 20. Dezember 2026. **Vom Nutzer freigegeben: „Ja, in diesem Chat umsetzen und veröffentlichen“. Umsetzung und Abnahme stehen noch aus.**

## Auftrag und Ausgangsstand

Endor vollständig in den Einzelspieler-Trainer integrieren: alle regulären Karten, ihre Regeln, passende Themendecks und Veröffentlichung nach bestandener Abnahme. Ziel ist eine spielbare Erweiterung mit nachvollziehbaren Entscheidungen und zuverlässigen Spielständen.

Der bisherige V3-Stand enthält Premiere bis Special Edition, insgesamt 1.512 Karten. Endor ist nur als Sammlerliste und Banner vorhanden. Der Kartenabgleich bestätigt 180 reguläre Karten: 90 je Spielseite, zwei zweiseitige Objectives und ein Epic Event. Foils sind Varianten derselben Karten, keine zusätzlichen Regeln.

Arbeitsbereich: `C:/Users/U34/Documents/star-wars-ccg-trainer-endor`, Branch `codex/v3-endor-20261220`. Basis ist `088fa5470205fd7227a586af7a004b7e74a137d8` auf `codex/v3-learning-stability`, nicht main. Der getrennte V3-Arbeitsbereich und die ungesicherten älteren Übersetzungsdateien bleiben erhalten. Spätere Änderungen des Basisbranches werden vor Veröffentlichung geprüft und gezielt übernommen, ohne fremde Arbeit zu überschreiben oder automatisch zu mergen.

## Ansatz

Die bestehende V3-Architektur wird um ein optionales Editionspaket erweitert. Die frühere Special-Edition-Integration ist das Muster für Katalog, Regelfreigabe, Deckübersicht, deterministische Aktionen, Bot und Paketbau. Regelmodule bleiben nach Mechaniken aufgeteilt. Die vorhandenen Mechanismen für Kosten, Antwortfenster, Destiny, Verluste und Retrieval werden wiederverwendet.

Eine bloße Katalogfreigabe würde den Auftrag nach spielbaren Kartenregeln nicht erfüllen. Ein Ersatz der bestehenden Engine würde unnötig die verifizierten älteren Formate und Spielstände berühren. Deshalb wird der bestehende Erweiterungsweg verwendet.

## Verbindlicher Umfang

- Ein zusätzliches V3-Format `premiere-a-new-hope-hoth-dagobah-cloud-city-jabbas-palace-special-edition-endor`, Set `8`, Pool aus genau 1.692 regulären Karten der Sets 1–8.
- Alle 180 Endor-Karten werden mit stabiler ID, Katalognummer, Quellversion, Regeltext, Attributen und Scan-Link abgeglichen. Die zehn Waffen, 27 Effects, 58 Charaktere, 45 Interrupts, 22 Locations, zwölf Vehicles, drei Starships, zwei Objectives und das Epic Event erhalten eine kartenweise Regel- und Prüfzuordnung.
- Je acht zusätzliche Themendecks pro Seite, jeweils genau 60 physische Karten. Gemeinsam enthalten die Decks alle 90 Endor-Karten ihrer Seite. Jedes Deck erhält Cover, Startplan, Strategie, Ausweichplan und einen Bot-Plan. Alle notwendigen Objective-Startkarten, Besatzungen und Missionsmittel stehen im tatsächlichen Deck.
- Beide neuen Objectives unterstützen Aufbau, Vorder- und Rückseite, Wechselbedingungen, laufende Einschränkungen und Entfernen aus dem Spiel. Beide Seiten der Karten werden im bestehenden Inspektor erklärt und angezeigt.
- Deutsche Erklärungen für alle Endor-Karten werden nach dem bestehenden JOLNIR-Verfahren an die konkrete öffentliche Quelle gebunden und vor Übernahme gegengelesen. Historische Übersetzungsexporte und Nutzerholds früherer Editionen bleiben erhalten. Die Übergabe der Übersetzungsbetreuung an JOLNIR besteht bereits; eine neue kostenpflichtige Route ist nicht beauftragt.
- Alle Entscheidungen stehen dem Spieler und dem Bot über dieselben legalen Aktionen offen. Aktions-Popup, Kostenaufschlüsselung, Berater und Zugprotokoll zeigen die tatsächlich angewandten Regeln.

## Regeln und Wechselwirkungen

### Orte und Eigenschaften

Endor-Sites werden nach der offiziellen Anordnung zwischen Bunker/Landing Platform und Ewok Village/Chief Chirpa's Hut angeordnet. Back Door bleibt innerhalb der Exterior-Gruppe frei anordbar. Die tatsächlichen gedruckten Seiten und Konvertierungen bestimmen Texte, Kosten und Einschränkungen. Great Forest, Dense Forest, Hidden Forest Trail, Docking-Bay-Transit und lokale Deploy-/Bewegungsverbote werden getrennt geprüft.

Biker scouts zählen zusätzlich als troopers, scouts und stormtroopers. Ewoks, Rebel scouts, Yuzzum, Speeder Bikes und AT-STs verwenden überprüfte Eigenschaften statt zufälliger Lore-Treffer. Endor-Eigenschaften und Wiederverwendung älterer Artenlisten werden mit deren bisherigen Bedeutungen abgeglichen.

### Objectives und Bunker

`Rebel Strike Team / Garrison Destroyed` und `Endor Operations / Imperial Outpost` verwenden die vorhandene Objective-Infrastruktur. Pflichtaufbau findet aus den tatsächlichen 60 Karten statt, vor den acht Handkarten. Bedingungen werden an den richtigen Phasen-/Aktionsgrenzen ausgewertet; passive Effekte wechseln gemeinsam mit der Seite. Das neue Format muss deshalb auch die bisherigen Special-Edition- und älteren Erweiterungsregeln aktivieren. Historische Regelversionen und Formate bleiben unverändert.

`Deactivate The Shield Generator` wird als mehrstufige Epic-Event-Aktion umgesetzt: Legalität und freiwilliger Versuch, zwei separate Destiny-Ziehungen, Boni und gespeicherte Antworten, Erfolgsprüfung, mögliche freie Verlegung zum Back Door, Zerstörung von Bunker und gegebenenfalls Landing Platform, Verluste und Folgen für beide Objectives. Explosive Charges aus früheren Editionen werden mit ihren tatsächlichen Karten und Zielen eingebunden. Die Folgen für Besatzungen, angelegte Karten und verbundene Aktionen folgen der belegten Zerstörungsregel.

Endor Shield, dessen Aussetzung beziehungsweise Entfernung und Bunker-Zugänge werden mit den gedruckten Seiten und Referenzregeln geprüft. Spätere nicht im Pool vorhandene Karten werden nicht durch erfundene Ersatzkarten verfügbar gemacht.

### Kampf, Bewegung und übrige Karten

Speeder-Bike-Reacts, Insassen, Pilot-Power, Attrition-Schutz und mögliches Abspringen werden zusammen mit dem bestehenden Transport- und Verlustmodell umgesetzt. Mehrfachschüsse, temporäre Modifikatoren, abgewehrte Aktionen und Einschränkungen von Destiny-Ziehungen werden an einzelne Aktionen gebunden. Effects, Interrupts und Charakterfähigkeiten erhalten Kosten, Ziele, Zeitfenster und Häufigkeitsgrenzen aus ihren Quellen.

Die Regelmatrix erfasst nicht nur Kartenregistrierung, sondern alle operativen Textabschnitte einschließlich alternativer Anwendungen. Tests benennen ausführbare Fälle und relevante frühere Karten. Eine öffentliche Quelle oder Registrierung allein zählt nicht als implementierte Regel.

## Daten- und Modulgrenzen

- Neue Spieldaten unter `v3/data/endor.json` und `v3/data/endor-decks.json`; die vorhandene Sammlerliste bleibt von der Spielfreigabe getrennt.
- Eigene Module `v3/engine/endor-*.js` für Regeln/Registrierung, Session, Layout/Locations, Objectives, Epic Event, Einheiten/Transporte, Waffen, Effects, Interrupts und Bot-Anbindung. Die genaue weitere Aufteilung entscheidet die Implementierung anhand zusammengehöriger Mechaniken.
- `v3/engine/premiere-data.js` erhält die geprüfte Set-8-Freigabe und das neue Format. Neue Endor-Partien verwenden Regelstand 37; bestehende Partien behalten ihre gespeicherte Regelversion. Änderungen an gemeinsamem V3-Verhalten, die alte Replays berühren können, werden ebenfalls an die neue Regelversion gebunden.
- Bestehende Formatprüfungen in Hoth-, Dagobah-, Cloud-City-, Jabba's-Palace- und Special-Edition-Modulen werden um Endor erweitert. Neue Regeln dürfen nicht durch einen exakten Vergleich nur mit dem bisherigen SE-Format abgeschnitten werden.
- `v3.html` ergänzt Format, Auswahl, verzögertes Laden, Inspektor und Wiederaufnahme; die leichte Deckübersicht erhält nur Metadaten.
- `scripts/build-web.mjs` übernimmt nur freigegebene Spieldateien und bündelt alle Endor-Regelmodule in eine Hash-Datei. Vorbereitung, Übersetzungsoriginale, Tests und private Berichte bleiben außerhalb des Webpakets.
- Neue Prüfungen unter `tests/endor-*.test.mjs` sowie `scripts/endor-browser-check.mjs`, eingebunden in `npm run test:browser` und GitHub Actions. Ein wiederholbarer V3-Katalog-/Deckprüfer deckt sämtliche acht Formate ab.

## Deckthemen

Vorgesehen sind auf Light Side: Rebel Strike Team/Bunker-Angriff, Ewok-Stamm, Ewok-Fallen und Waffen, Scout-Aufklärung, Speeder-Bike-Kommandos, Chewies AT-ST, Tydirium/Infiltration und Chandrila-Unterstützung. Dark Side: Endor Operations/Außenposten, Biker-Scout-Patrouille, AT-ST-Garnison, Bunker-Verteidigung, Wald-Hinterhalt, Yuzzum/Waldtruppen, Carida-Nachschub und imperiale Landeplattform.

Namen und Verteilung sind Implementierungsentscheidungen. Die endgültigen Decklisten müssen Spielbarkeit, Kartenabdeckung und konkrete Versorgung ihrer Mechaniken belegen. Frühere Karten bis einschließlich Special Edition dürfen passende Unterstützung liefern; spätere Sets und Premiumkarten gehören nicht zum Pool. Die Standalone- und Draft-Regeln der Endor-Beilage werden dokumentiert, erzeugen aber kein zusätzliches 40-Karten-Draft- oder Endor-only-Spielformat.

## Laden, Geschwindigkeit und Spielstände

Startseite, V2, normale V3-Premiere-Partien und frühere Formate fordern keine Endor-Spieldaten oder Endor-Regelmodule an. Deck-Cover und die leichte Übersicht bleiben unabhängig vom Spielpaket. Erst Vorschau/Strategie oder Deckwahl laden das neue Format; bereits geladene Module werden nicht erneut angefordert.

Das bestehende Erststart-Budget von 600 KiB gzip bleibt unverändert. Die bisherigen V3-Daten behalten ihr Budget von 1.200 KiB einschließlich des separat auf 200 KiB begrenzten SE-Pakets; Endor erhält höchstens 180 KiB zusätzlich, Gesamtziel 1.380 KiB. Bilder werden separat gemessen. Budgetüberschreitungen werden technisch untersucht und nicht durch stilles Anheben der Grenzen verdeckt.

Replay und Autosave speichern nur rekonstruierbaren Zustand: Regelversion, Format, Objective-Seiten, gewählte Ziele, offene Entscheidungen und relevante Einmalnutzungen. Neuladen während Objective-Aufbau, Destiny, freier Verlegung und Verlustentscheidung muss dieselbe nächste Aktion ermöglichen. Ungültige Importe werden abgewiesen. Die V2-Dateien und Browser-Schlüssel sowie bestehende V3-Regelstände bleiben erhalten.

## Quellen und ungeklärte Fälle

Öffentlicher Kartendatenstand: `swccgpc/swccg-card-json`, Revision `65cd150d20634447a5499d763ac324436158c7a8`, verifiziert mit den bereits im Projekt fixierten SHA-256-Werten für `Light.json` und `Dark.json`. Abgleich mit `data/collector-endor.json` und [offizieller Endor-Kartenliste](https://res.starwarsccg.org/cardlists/EndorType.html).

Regeln: [Endor Rules Supplement](https://res.starwarsccg.org/rules/endorrules.pdf), [Advanced Rulebook 2023](https://res.starwarsccg.org/rules/SWCCG_2023_AdvancedRulebook.pdf) und belegte offizielle Kartenrulings. Wie bei Special Edition gilt der moderne öffentliche aktive Regeltext; Originalbeilage und historische Texte dienen dem gekennzeichneten Abgleich, nicht einer unbemerkten Regelvermischung. Ein Implementierungsvergleich ist nur zusätzliche Evidenz.

Quellwidersprüche werden samt Herkunft und betroffenen Textabschnitten dokumentiert. Eine fehlende Spielerklärung blockiert keine unabhängig belegte Engine-Regel; eine ungeklärte ausführbare Regel bleibt ein Freigabehindernis für den vollständigen Auftrag. Keine erfundenen Standardwirkungen. Genau 16 Premiere-Drucktexte bleiben öffentlich; die übrigen 308 privaten Texte und Prüfdateien werden weder gelesen noch übertragen.

## Abnahme auf dem Laptop

Alle Testläufe erfolgen im eigenen Endor-Arbeitsbereich auf dem Laptop. Browserprüfungen verwenden einen lokalen Server mit dem gebauten Paket und isoliertem Browserprofil. Langlebige eigene Hilfsprozesse werden mit PID/Sitzung und Startzeit festgehalten und nach dem Test beendet. Keine doppelten Gesamtläufe parallel zu anderen Chats.

1. Ausgangsstand prüfen, Abhängigkeiten aus dem bestehenden Lockfile installieren, Ausgangsfehler dokumentieren; danach gezielte Regressionen je Mechanik und negative Legalitätsfälle.
2. Beide bisherigen Katalogprüfungen, zusätzlich alle weiteren bisherigen Katalog-/Deckprüfungen, Sammlerprüfung, beide Deckübersichten, neue Endor-Quellprüfung und vollständige V3-Formatprüfung ausführen. Genau 180 neue Karten, 90 je Seite, 1.692 Karten im neuen Pool, 16 legale 60-Karten-Decks und vollständige Editionsabdeckung nachweisen.
3. Beide Objective-Aufbauten sowie sämtliche 16 neuen Decks testen. Kosten-/Antwortfenster, verweigerte beziehungsweise unmögliche Ziele, Eigenschafts- und Kombinationstests, Seitenwechsel, Epic-Event-Erfolg/Misserfolg und Zustandsbereinigung prüfen.
4. Deterministische Autosave-/Replayfälle mit Neuladen mitten in mehrstufigen Aktionen und abgewiesenen ungültigen Folgeaktionen prüfen; 120 eindeutige physische Karten pro Partie erhalten.
5. Acht vollständige Endor-Partien mit allen 16 Decks sowie die vorhandene Start-/Partieabnahme der bisherigen Decks am finalen Quellstand ausführen. Vorhandene bekannte Grenzen und Zeitlimits bleiben nachvollziehbar dokumentiert.
6. `node --test` und `npm run test:browser` vollständig ausführen. Der neue Endor-Ablauf prüft beide Spielseiten, acht Decks je Seite, Vorschau/Inspektor, Objective-Seiten, Spielstart, offene Entscheidungen, Neuladen, alte Spielstände und lazy loading. V2-Baseline und Paketgrößen müssen bestehen.
7. Mit dem statischen Builder ein neues leeres Releaseverzeichnis bauen. Ausschließlich genau dieses getestete Paket für CI und Upload verwenden; Commit, Protokolle, Prüfsummen, Fehler und deren Behebung dokumentieren. Eine abgebrochene oder nachträglich einzeln bestandene Prüfung wird nicht als ursprünglich vollständig bestandener Gesamtlauf ausgegeben.

## Git, Veröffentlichung und Abschluss

Fertige Implementierungsschritte werden auf dem eigenen Branch gezielt committet und gepusht. Ein Draft-PR richtet sich gegen den bisherigen Entwicklungsstand `codex/v3-learning-stability`; kein direkter main-Push, Force-Push oder automatischer Merge. Der PR beschreibt die tatsächlich gelieferte Integration und ihre Prüfungen. Vor dem Release wird kontrolliert, ob der parallele V3-Entwicklungsstand inzwischen weitergelaufen ist; veröffentlichte Funktionen dürfen nicht zurückgesetzt werden.

Nach bestandenen Prüfungen ist die Veröffentlichung auf **https://www.starwarsccg.de/** bereits beauftragt; es wird keine weitere Veröffentlichungsfrage gestellt. Verbindung und Ziel `/www/htdocs/w01d94d2/starwarsccg.de/` werden vor Upload lesend geprüft. Sicherung und Upload folgen `docs/ALL_INKL.md`: Hash-Dateien und Daten zuerst, dann Spiel-/Anleitungsseiten, zuletzt Einstieg und Manifest. Bestehende Hash-Dateien bleiben für offene Partien erhalten. Private Schlüssel werden nur über den lokalen SSH-Client verwendet und niemals gelesen, ausgegeben oder kopiert.

Die öffentliche Abnahme vergleicht Releasekennung und Manifest-Prüfsummen, startet Endor mit beiden Spielseiten, setzt beide Partien nach Reload fort und prüft V2 sowie frühere Formate. HTTPS, Weiterleitungen, Cache-/gzip-Verhalten und gesperrte private Pfade werden geprüft. Die zusätzliche GitHub-Pages-Vorschau ersetzt ALL-INKL nicht.

Ergebnisdokumentation unter `docs/ENDOR_V3.md` und maschinenlesbaren Quellen-, Kartenregel-, Partie- und Releaseberichten. Keine vollständige Prüfung aller theoretischen Kartenkombinationen behaupten. Eigene temporäre Tabs, Browserprofile, Testserver und Jobs werden vor Abschluss geschlossen; fremde Ressourcen bleiben erhalten.

## Noch zu entscheiden

Der Umfang oben ist der vorgeschlagene vollständige Integrationsweg. Es gibt vor der Implementierung keine offene Produktentscheidung außer der Freigabe dieses Entwurfs. Konkrete Modulaufteilung, Decklisten, einzelne Testpositionen und gesicherte Quellpräzisierungen werden anhand der bestehenden Architektur während der Umsetzung entschieden und dokumentiert. Noch keine Zusage, dass sämtliche Referenzquellen widerspruchsfrei sind oder dass das neue Ladebudget bereits gemessen wurde.
