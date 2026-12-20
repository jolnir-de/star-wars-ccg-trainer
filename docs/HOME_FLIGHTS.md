# 3D-Flüge auf der Startseite

Die Startseite zeigt einen X-Wing mit vier geöffneten S-Flügeln und einen folgenden TIE Fighter. Beide Schiffe bestehen aus lokalen dreidimensionalen Geometrien mit Tiefenpuffer, Perspektive, Beleuchtung und unterschiedlichen Flugabständen. Die Modelle drehen und neigen sich während des Vorbeiflugs. Es werden keine externen Modelle, Texturen oder Bibliotheken geladen.

Die beiden Dateien `assets/home-flights.js` und `assets/home-flights.css` gehören ausschließlich zur Startseite. Der Builder versieht sie mit Inhalts-Hashes. Weder `v2.html` noch `v3.html` bindet sie ein; deren Spiel- und Ladebudgets bleiben erhalten. Die zusätzlichen Dateien haben zusammen ein geprüftes Limit von 8 KiB gzip.

Die Taste unten rechts pausiert die Animation; die Einstellung bleibt unter `swccg.home.flightsPaused` gespeichert. Sie ist per Tastatur bedienbar und auf Mobilgeräten mindestens 44 Pixel groß. Bei reduzierter Bewegung im Betriebssystem wird die Szene ausgeblendet und die Animation nicht gestartet. Versteckte Tabs und verlassene Seiten halten die Zeichenschleife an. Die Auflösung ist auf das 1,5-Fache der CSS-Auflösung begrenzt, die Zeichenschleife auf höchstens 30 Bilder pro Sekunde.

Ohne WebGL oder bei Verlust des Grafik-Kontexts bleibt die normale Startseite mit ihren Spieleinstiegen bedienbar. Eine nicht nutzbare Pause-Taste wird ausgeblendet. Spielstände werden nicht gelesen oder verändert.

Die Browserabnahme prüft tatsächlich unterschiedliche gerenderte Bilder, das unveränderte Bild nach dem Pausieren, gespeicherte Einstellungen, Tastaturbedienung, reduzierte Bewegung, schmale Displays und den Einstieg ohne WebGL. Die Paketprüfung begrenzt die Dateigröße und erhält die V2-Prüfsummen sowie die getrennten V3-Ressourcen.
