# V3: Kämpfe verfolgen und selbst abschließen

V3 3.0.0-preview.6 zeigt fünf klar markierte Kampfsegmente: Eröffnung, Waffen, Destiny & Power, Verluste und Ergebnis. Zwei gegenüberliegende Parteien, aktive Priorität und rote Trefferkennzeichen zeigen den aktuellen Ablauf. V2.19.3 bleibt unverändert.

## Bedienung

**Angriff erklären** öffnet beim angebotenen Waffenangriff eine unverbindliche Ansicht mit Feuerkosten, Anzahl der Ziehungen, Waffenboni, Abzügen und Vergleichswert. Quellkarten lassen sich anklicken. Noch unbekannte Destiny-Werte werden nicht vorhergesagt. Während einer Erklärung warten automatische Bot-Aktionen.

Nach einem Schuss bleibt **Rechnung & Wirkung ansehen** verfügbar. Die Ansicht unterscheidet Modifikatoren je Ziehung von einmaligen Waffenboni, zeigt aufgehobene Draws und besondere Vergleiche wie kombinierte Angriffe, Atgar, Harpoon, Vibro-Ax oder Destiny-Gleichheit. Änderungen werden in den tatsächlichen Regelpfaden erfasst; die Oberfläche wertet keine Kartentexte selbstständig aus. Nicht annotierte Restanteile werden als weitere Anpassung gekennzeichnet statt einer geratenen Quelle zugeordnet.

Power, Battle Destiny, zusätzliche Attrition, Reduktionen und Battle-Damage-Multiplikatoren sind im Schadenssegment und Ergebnis aufklappbar. Der Attrition-Schutz nennt die wirksame Grenze pro Einheit; Immunität schützt weder vor Waffentreffern noch vor Battle Damage. Die Anzeige verwendet den tatsächlich für die Schadensregulierung festgestellten Schutz. Auch die bisher fehlenden Erweiterungsquellen werden einzeln aufgeführt: Piloten und Geräte, Jedi-Tests, Effects, Standortregeln, Musiker sowie zeitweilige Interrupt-/Waffenwirkungen. Schwächerer nicht kumulierender Schutz bleibt als unwirksamer Beitrag erkennbar. Failure At The Cave nennt den ausgesetzten Jedi-Test und die aufhebende Karte. Vollständige Immunität wird als ∞ dargestellt.

**Der Gegner reguliert seine Verluste weiterhin automatisch.** Danach bleibt das Ergebnisfenster offen. Es nennt seine tatsächlichen Entscheidungen: Forfeit-Karte und Wert, beglichene Attrition/Battle Damage, Force-Verluste aus den jeweiligen Stapeln und offen bekannte mitverlorene Ausrüstung. Überlebende Kampfteilnehmer bleiben sichtbar. Bei verdeckter Lost Pile werden verlorene Life-Force-Karten anonym erfasst und angezeigt.

Erst **Kampf abschließen** gibt die Oberfläche für das weitere Spiel frei. Escape und automatischer Bot schließen das Ergebnis nicht. Noch offene regelbedingte Nachwirkungen müssen vorher abgewickelt werden. Das Ergebnis wird nach Reload/Import wiederhergestellt; danach lässt es sich über **Letzten Kampf ansehen** erneut öffnen. Ältere V3-Replays ohne Bestätigungsaktion bleiben ausführbar.

Kurzes Laserfeuer und das Aufdecken einer Waffen-Destiny verwenden Web Animations ohne zusätzliche Bilddateien, Audio oder Wartezeiten. **Animationen** schaltet sie aus; die Betriebssystemeinstellung für reduzierte Bewegung wird respektiert. Bewegungen der Animation ändern keinen Spielzustand.

Vor einem angebotenen Forfeit öffnet **Forfeit erklären** dieselbe optionale Detailansicht: gedruckter Wert, Boni und Abzüge, Ersetzungen, Nullsetzungen und die Untergrenze null werden mit ihren Quellkarten gezeigt. Grundwerte für Brainiac, Septoid, Holograms und Tonnika Sisters bleiben als besondere Werte gekennzeichnet. Die Quelle von Waffen-Abzügen und zeitweiligem Schutz wird beim tatsächlichen Ausspielen gespeichert.

Bei Beginn der Schadensregulierung werden die öffentlichen Forfeit-/Schutzwerte gesichert. Für jede tatsächliche Forfeit-Zahlung bleibt zusätzlich die unmittelbar davor gültige Rechnung erhalten, auch wenn Quellkarten anschließend den Tisch verlassen. Das Ansehen ändert weder Force noch Zufallsfolge; automatische Bot-Entscheidungen warten währenddessen. Für ältere manuell gesetzte Szenario-Modifikatoren ohne Quelle steht ausdrücklich ein gespeicherter Modifikator, keine erfundene Quellkarte.

## Technische Prüfung

Der Kampfbeleg enthält ausschließlich skalare Verweise auf öffentliche Karten, Werte und Entscheidungen, keine zusätzlichen Karteninstanzen. Verdeckte Life-Force-Verluste speichern weder Namen noch Karten-/Instanz-ID. Die neue Bestätigung ist eine gespeicherte, deterministisch wiederholbare Aktion; Regelstand 35 und Speicherformat 3 bleiben bestehen.

Die zusätzlichen Quellenprüfungen vergleichen Immunität und Forfeit sämtlicher 367 Einheiten an sieben Orten mit V2, prüfen gestapelte Ausrüstung/globalen Effects ohne unerklärte Restanteile, Aufhebungen, nicht kumulierenden Schutz, geschlossene Träger und deterministische Forfeit-Belege für beide Seiten. Die Browserprüfung ergänzt die Quellkarte im Forfeit-Popup, mobile Breiten und den Beleg nach Reload.

Die Featuretests prüfen beide Spielseiten, echte Forfeit-/Force-Zahlungen, verdeckte Lost Piles, unveränderliche Waffen-Vorschauen, Destiny-Quellen über alle Erweiterungs-Wrapper, 2.569 Verteidigungs-/Armor-/Maneuver-Fälle im Vergleich zu V2 und deterministisches Fortsetzen/Import mit 120 Karten. Der Browsercheck prüft Waffenansicht, automatische gegnerische Verluste, Reload im Angriff und im Ergebnis, Escape, manuelles Abschließen, erneutes Ansehen sowie 1440/390/320 Pixel und reduzierte Bewegung. Die bisherigen Regeln, Browserabläufe und 84 eingefrorenen V2-Dateien bleiben Teil der Gesamtabnahme.

Genau 16 Premiere-Drucktexte bleiben öffentlich. Die übrigen 308 privaten Texte werden nicht gelesen, kopiert oder veröffentlicht.
