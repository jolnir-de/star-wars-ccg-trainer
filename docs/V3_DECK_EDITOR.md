# V3: eigene Decks

V3.0.0-preview.12 ergänzt den Deckeditor aus Abschnitt 6 der V3_TODO.md. V2.19.3, seine Spielstände und die 308 privaten Premiere-Drucktexte bleiben unverändert. Die öffentliche Kartenbasis enthält weiterhin genau 16 geprüfte Premiere-Drucktexte.

## Bedienung

**Deckeditor** ist auf der V3-Seite vor und während einer Partie erreichbar. Du kannst einen leeren Entwurf beginnen, ein vorhandenes eigenes Deck öffnen oder eine Vorlage kopieren. Die vorgegebenen Themendecks werden dabei nicht verändert.

Wähle Light oder Dark Side und eines der sieben Formate: Premiere, Premiere + A New Hope und die jeweils kumulativen Erweiterungen bis Special Edition. Ein Formatwechsel behält die Karten zunächst bei und kennzeichnet unzulässige Karten; ein bestätigter Seitenwechsel beginnt einen leeren Entwurf. Die Suche findet Namen, Fähigkeiten und Merkmale. Edition und Kartentyp sind kombinierbare Filter. Der Kartenpool zeigt höchstens 30 Treffer auf einmal; die Deckliste bleibt daneben beziehungsweise mobil darüber. Ein Klick auf einen Kartennamen öffnet den vorhandenen Karteninspektor.

Plus, Minus und das Anzahlfeld ändern die Stückzahl. Markiere enthaltene Locations als angebotene Startorte. Mehrere verschiedene Startorte ermöglichen eine neue Wahl bei einer Startortkollision. Bei einem enthaltenen Objective bestimmt dessen Regel den Startaufbau; seine erforderlichen Aufbaukarten müssen Teil der 60 Karten sein.

**Deck speichern** behält auch unfertige Listen als Entwurf. **Als Kopie speichern** erzeugt einen getrennten Bibliothekseintrag. Nur nach bestandener Regelprüfung lässt sich **Deck für neue Partie wählen** verwenden. In der Startauswahl stehen eigene Decks zusätzlich unter **Eigene Decks**, mit Format, Kartenzahl und Status. Das Starten erfolgt weiter über die normalen Startorte beziehungsweise Startkarten; eine bestehende gespeicherte Partie wird erst durch den bestätigten normalen Neustart ersetzt.

## Regelprüfung und Spielstände

Die Prüfung verwendet dieselbe kanonische Datenvalidierung wie die vorhandenen Trainerdecks: genau 60 Karten, richtige Seite, freigegebener Kartenpool und Regelstand, enthaltene gültige Startorte sowie Objective-Anzahl und notwendige Aufbaukarten. Sie erfindet keine Vier-Kopien-Grenze: Auch einzigartige Karten dürfen mehrfach im Deck enthalten sein; ihre Begrenzung auf dem Tisch bleibt Aufgabe der Engine. Hinweise wie fehlende Charaktere sind von blockierenden Deckfehlern getrennt. Eine bestandene Prüfung ersetzt keine strategische Bewertung des Decks.

Eigene Decks werden für neue Partien in die vorhandene Deckauswahl eingebunden. Beide Spielseiten und auch die manuelle gegnerische Deckzuweisung werden unterstützt. Die automatische zufällige Bot-Deckwahl verwendet weiterhin die vorgegebenen Themendecks. Eigene Decks enthalten keinen automatisch erfundenen Bot-Strategieplan; der Bot verwendet dort seine allgemeine Bewertung.

Die gestartete Partie erhält einen vollständigen eigenen Deckdefinitions-Schnappschuss. Spätere Änderungen oder das Löschen des Bibliothekseintrags verändern weder die laufende Partie noch ihren Autosave. Fortsetzen, Neustart und Szenarioexport verwenden weiter diese gespeicherte Definition. Das gilt auch für Startortkollisionen und Objective-Aufbauentscheidungen.

## Lokale Daten und Austausch

Die Bibliothek liegt ausschließlich unter **swccg.v3.customDecks**, der automatisch gesicherte aktuelle Editorentwurf unter **swccg.v3.deckEditor.draft**. Es gibt keinen Upload, kein Konto und keinen neuen Serverdienst. Browserprofile und Domains haben getrennte Speicher. Für ein Backup oder einen Umzug **Deck exportieren** verwenden; das Löschen von Browserdaten entfernt auch die lokalen Decks.

Einzelne Deckdateien besitzen application=swccg-v3-deck und schema=1. Sie enthalten nur Namen, Seite, Format, Karten-IDs, Anzahlen und Startort-IDs, keine Kartenbilder, Regeltexte oder privaten Transkriptionen. Ein Import legt einen neuen Entwurf an und überschreibt keinen gleichnamigen Bibliothekseintrag. Ungültiges JSON, fremde Dateiformate und zusätzliche Textfelder werden vor einer Übernahme zurückgewiesen. Unvollständige, strukturell gültige Decks können importiert und korrigiert werden; sie werden dadurch noch nicht spielbereit.

Gespeichert werden höchstens 40 Decks mit jeweils höchstens 120 unterschiedlichen Kartenzeilen und 60 Kopien pro Zeile. Die höhere Zeilengrenze erlaubt das vorübergehende Bearbeiten unvollständiger oder übergroßer Entwürfe; spielbar bleiben ausschließlich geprüfte 60-Karten-Listen. Dateien sind auf 512.000 Bytes begrenzt. Für den lokalen JSON-Speicher besteht zusätzlich eine begrenzte Zeichenlänge.

Erkannte Änderungen eines anderen Tabs verhindern das Überschreiben eines inzwischen geänderten oder gelöschten Decks; **Als Kopie speichern** erhält den eigenen Entwurf. Ein anderweitig geänderter automatischer Editorentwurf wird ebenfalls nicht still überschrieben. Speicherfehler werden angezeigt. Defekte gespeicherte Daten werden nicht automatisch gelöscht. Im Editor kann zunächst eine lokale Rohsicherung exportiert und anschließend ausdrücklich nur der defekte Deckspeicher zurückgesetzt werden. Partie und Editorentwurf bleiben dabei erhalten. LocalStorage bietet keine Datenbanktransaktion über mehrere Tabs; diese Vergleiche schützen erkannte Konflikte, keine beliebig gleichzeitigen Schreibzugriffe.

## Laden und Trennung

Die kleine Bibliotheks-/Validierungsanbindung lädt mit V3, damit gespeicherte Decknamen ohne zusätzliche Katalogdownloads in der Startauswahl erscheinen. Die Editoroberfläche und ihr CSS laden erst beim Öffnen. Hoth und spätere Kataloge/Regeln werden erst für ein ausdrücklich gewähltes entsprechendes Editorformat nachgeladen. Die Sammlerdatenbank wird nicht angefordert. Es werden keine V2-Regeln, V2-Deckdaten oder privaten Prüfdateien gelesen.

Die Regeldateien und vorgegebenen Decklisten bleiben unverändert. Dadurch bleiben ihre vorhandenen Match-Audit-Fingerprints gültig. Neue Funktionen liegen ausschließlich in V3-Assets und der V3-Oberfläche; Builder und lokaler Testserver geben nur diese benannten Assets zusätzlich frei.

## Prüfstand und Veröffentlichung

Die abschließenden Prüf- und Veröffentlichungsbelege werden nach erfolgreicher Gesamtprüfung ergänzt.
