# Falcon-Cockpit und Hyperraumsprung

Die Startseite blickt aus einem filmnahen Cockpit der Millennium Falcon. Die generierte WebP-Kulisse besitzt echte transparente Fenster; dahinter werden die vorhandenen dreidimensionalen Raumschiffe gezeichnet. Auf schmalen Bildschirmen erhält die Fensteransicht eigenen Platz über der lesbaren Hauptkonsole. Kartenrückseiten, Editionsbanner und die Inhalte bleiben reguläre HTML-Elemente.

Nur Links zu den beiden Spielen `v2.html` und `v3.html` lösen beim normalen Aktivieren einen 1,05 Sekunden langen Hyperraumsprung aus. Anleitungen, Kartenarchiv, externe Links, Downloads und neue Tabs behalten ihre normale Navigation. Die echten Linkziele bleiben im HTML erhalten. Modifiziertes Klicken und eine deaktivierte JavaScript-Ausführung funktionieren daher weiterhin als normale Links.

Während des Sprungs ziehen Sternenspuren durch die transparenten Fenster, die Bedienelemente blenden aus und der gewählte Spieleinstieg wird danach geladen. Ein unabhängiger Timer verhindert, dass die Navigation auf Animationsbilder warten muss. Doppelklicks können das erste Ziel nicht ersetzen. Eine überspringbare Statusanzeige übernimmt den Fokus; Escape oder „Sprung überspringen“ öffnen das Ziel sofort. Beim Zurückkehren werden Sperre, Fokus und Bedienbarkeit wiederhergestellt. Reduzierte Bewegung im Betriebssystem überspringt den Effekt vollständig.

Die Flug- und Hyperraumdarstellung sind auf die Startseite begrenzt. Die kleine lokale Canvas-Animation verwendet keine externe Bibliothek und keine Netzwerkanfragen für Modelle. Auflösung und Bildrate sind begrenzt. Das Cockpitbild hat ein eigenes Budget von 600 KiB; der übrige V2-Code-/Datenanteil und die bisherigen Spielstart-Budgets bleiben geschützt. V2-/V3-Spielstände werden durch diese Funktionen nicht gelesen oder verändert.

## Bildquelle

Die Kulisse wurde mit dem integrierten `image_gen`-Werkzeug im normalen Built-in-Modus erzeugt, nicht mit dem CLI/API-Fallback. Sie ist eine generierte Cockpitdarstellung und kein Filmstill. Das Original bleibt im lokalen `generated_images`-Ordner erhalten. Die für das Projekt gespeicherte Bilddatei ist [`assets/falcon-cockpit.webp`](../assets/falcon-cockpit.webp), 1672 × 941 Pixel, 354.360 Bytes. Der Alpha-Kanal wurde bei der WebP-Konvertierung erhalten; zwei zentrale Fensteröffnungen sind transparent geprüft.

Der endgültige, unveränderte Bildprompt ist in [`falcon-cockpit-image-prompt.txt`](falcon-cockpit-image-prompt.txt) dokumentiert.

## Prüfung

Die Browserprüfung kontrolliert die Fenstertransparenz, Desktop-/Handy-Layout, den sichtbaren Sternensprung vor der Navigation, das richtige Ziel trotz Doppelklick, normale Links, neue Tabs, Escape, reduzierte Bewegung, deaktiviertes JavaScript und die Wiederherstellung beim Zurücknavigieren. Die bestehenden Paket-/Isolationsprüfungen schützen weiterhin die unveränderten Spieldateien und privaten Drucktexte.
