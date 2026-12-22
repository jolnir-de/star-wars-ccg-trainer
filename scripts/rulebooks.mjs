// Own German reading guides, not translations or copies of the original books.
// Original archive: https://www.starwarsccg.org/rules/
const pdf=name=>'https://res.starwarsccg.org/rules/'+name+'.pdf';
const book=(id,title,group,edition,file,lead,sections)=>({id,title,group,edition,source:pdf(file),lead,sections});
export const rulebookGroups=[['grundregeln','Originale Grundregeln & Nachschlagewerke'],['erweiterungen','Originale Erweiterungsbeilagen'],['lernhilfen','Lernhilfen & Players Committee']];
export const rulebooks=[
 book('regelbuch-1998','Grundregelbuch · Special Edition','grundregeln','Decipher · November 1998','rulebookv2',
 'Der Einstieg in den zusammengefassten Regelstand der Special Edition. Das historische Original trägt die Bezeichnung „Version 2.0“.',[
 ['Das Spielprinzip','Deine Karten sind zugleich Einheiten, Ressourcen und Lebenspunkte. Aus dem Reserve Deck aktivierst du Force. Bezahlte Force wandert in den Used Pile und später zurück unter dein Deck; verlorene Karten kommen in den Lost Pile.'],
 ['Ein Zug in sechs Phasen','Aktivieren, Kontrollieren, Ausspielen, Kämpfen, Bewegen und Nachziehen bilden den Ablauf. Plane Ausgaben für Einheiten, Bewegung und neue Handkarten gemeinsam. Wer Orte kontrolliert, kann mit Force Drains gegnerische Kartenverluste verursachen.'],
 ['Zum Nachschlagen','Das Buch erklärt die Grundabläufe. Für einzelne Begriffe und Karteninteraktionen gehört das Glossar desselben Regelstands dazu. Spätere Ergänzungen können die historischen Angaben ändern.']]),
 book('glossar-1998','Glossar · Special Edition','grundregeln','Decipher · November 1998','swccgglossary',
 'Das alphabetische Nachschlagewerk zum Grundregelbuch von 1998.',[
 ['Gezielt nachschlagen','Suche nach dem englischen Kartentitel oder dem Regelbegriff. Das Glossar erklärt unter anderem Kartentypen, Orte, Bewegung, Kämpfe und das Zusammenspiel von Karten. Es ist als Begleiter beim Spielen gedacht.'],
 ['Klarstellung und Errata','Ein Eintrag kann die Anwendung einer Regel erläutern oder den gültigen Kartentext ändern. Lies deshalb auch Hinweise auf andere Begriffe und ausdrücklich gekennzeichnete Änderungen.'],
 ['Den Zeitraum beachten','Das Glossar dokumentiert den damaligen Stand. Für spätere Decipher-Regeln prüfst du zuerst das ergänzende Glossary Supplement; für heutiges PC-Spiel die dort geltenden Dokumente.']]),
 book('glossar-ergaenzung','Glossar-Ergänzung','grundregeln','Decipher · 29. Januar 2002','swccgglossarysupplement',
 'Die späte Ergänzung zu Regelbuch und Glossar der Special Edition.',[
 ['Reihenfolge beim Nachschlagen','Prüfe bei einer Kartenfrage zunächst diese Ergänzung. Ein gleichnamiger Eintrag ersetzt den älteren Glossareintrag, sofern nicht ausdrücklich auf eine ergänzende Verwendung verwiesen wird.'],
 ['Änderungen erkennen','Das Dokument unterscheidet neue Änderungen des Spielablaufs von Klarstellungen und bereits veröffentlichtem Material. Beachte die im Original genannten Wirksamkeitsdaten.'],
 ['Zusammen verwenden','Diese Ergänzung ist kein eigenständiger Einstieg. Sie baut auf Grundregelbuch und Glossar auf und behandelt viele Sonderfälle und Kartentextkorrekturen.']]),
 book('a-new-hope','A New Hope','erweiterungen','Decipher · Regelbeilage','anewhoperules',
 'Die erste Erweiterung ergänzt neue Kartenarten und besondere Spielsituationen.',[
 ['Neue Werkzeuge','Immediate Effects bleiben nach ihrem Ausspielen auf dem Tisch. Bei einem Used Or Lost Interrupt wählst du die angebotene Verwendungsart. Force zu verlieren ist etwas anderes, als Force zu verwenden.'],
 ['Neue Schauplätze und Aktionen','Die Beilage behandelt unter anderem Undercover-Spione, Gefangennahmen, Traktorstrahlen und den Angriff auf den ersten Todesstern. Diese Abläufe benötigen die jeweils passenden Karten.'],
 ['Historischer Stand','Spätere Beilagen überarbeiten einzelne Verfahren, besonders das Gefangennehmen. Verwende die ursprünglichen Regeln daher zusammen mit dem vereinbarten Regelstand.']]),
 book('hoth','Hoth','erweiterungen','Decipher · Regelbeilage','hothrules',
 'Die Eisschlacht bringt eine geordnete Landschaft und besondere Gefahren.',[
 ['Orte richtig anlegen','Innen- und Außenorte werden in zusammenhängenden Gruppen angelegt. Docking Bays verbinden die Bereiche; nummerierte Marker legen die Reihenfolge der Hoth-Orte fest.'],
 ['Schild und Eiswüste','Der Energieschild verändert, welche Aktionen an geschützten Orten möglich sind. Vermisste Charaktere, Suchaktionen und Kreaturen benötigen ihre eigenen Abläufe. Der genaue Kartentext bleibt entscheidend.'],
 ['Ältere Regeln ersetzen','Diese historische Beilage ändert ausdrücklich Teile der Premiere- und A-New-Hope-Regeln. Bei einer alten Partie zählt deshalb auch, welche Erweiterungsregeln ihr verwendet.']]),
 book('dagobah','Dagobah','erweiterungen','Decipher · Regelbeilage','dagobahrules',
 'Jedi-Ausbildung und neue Sektoren erweitern Boden- und Raumspiel.',[
 ['Dagobah erreichen','Das direkte Ausspielen vieler Einheiten ist auf Dagobah eingeschränkt. Eine ausdrückliche Kartenerlaubnis oder die Anreise mit einem geeigneten Raumschiff eröffnet andere Wege. Normales Shuttling ist hier ausgeschlossen.'],
 ['Sektoren und Ausbildung','Asteroidensektoren schaffen zusätzliche Raumorte mit eigenen Bewegungsregeln. Jedi-Tests verbinden Mentor, Schüler und Ausbildungsbedingungen. Prüfe vor jedem Versuch, ob die benötigten Karten und Voraussetzungen vorliegen.'],
 ['Regelentwicklung','Die Beilage ist ein historischer Zwischenstand. Besonders die Sektorregeln wurden später weiterentwickelt.']]),
 book('cloud-city','Cloud City','erweiterungen','Decipher · Regelbeilage','cloudcityrules',
 'Bespin verbindet Wolkensektoren mit Kopfgeldjagd und Gefangenen.',[
 ['Durch die Wolken','Wolkensektoren liegen zwischen System und Boden. Sie beeinflussen die Wege von Sternjägern und Cloud Cars sowie die Kosten anderer Transporte. Die Beilage überarbeitet außerdem die bisherigen Sektorregeln.'],
 ['Gefangene begleiten','Beim Gefangennehmen wird zwischen Übernahme durch eine Eskorte, Inhaftierung und Flucht unterschieden. Gefangene können mit ihrer Eskorte reisen; eingefrorene Gefangene folgen zusätzlichen Regeln.'],
 ['Weitere Sonderfälle','Auch Lando, Seitenwechsel und weitere Kartenmechaniken werden erläutert. Lies bei solchen Aktionen die vollständigen Bedingungen im Original und im passenden späteren Glossar.']]),
 book('jabbas-palace','Jabba’s Palace','erweiterungen','Decipher · Regelbeilage','jabbaspalacerules',
 'Jabbas Palast ergänzt die Ortsanordnung auf Tatooine und neue Startmöglichkeiten.',[
 ['Palast und Raumhafen','Palastorte besitzen eine besondere Anordnung. Mos Eisley soll mit Cantina und Docking Bay 94 zusammenbleiben. Die Wüste kann Charaktere mit geringer Landspeed festhalten, ohne dieselbe Beschränkung auf Fahrzeuge zu übertragen.'],
 ['Vor der ersten Runde','Starting Interrupts verändern die Vorbereitung nach ihren eigenen Texten. Auch die Auswahl der Startorte wird ergänzt, weil nun ein nicht einzigartiger Ort als Startort verwendet werden kann.'],
 ['Spezies und Einzigartigkeit','Vertreter in der Audience Chamber können anderen Angehörigen ihrer Spezies helfen. Zusätzliche Hinweise erklären Änderungen an der Einzigartigkeit von Karten.']]),
 book('enhanced-premiere','Enhanced Premiere','erweiterungen','Decipher · Regelhinweise 1998','enhancedpremiererules',
 'Die kurze Beilage erklärt fest integrierte Charakterwaffen und den Verteidigungswert.',[
 ['Waffe und Charakter bilden eine Einheit','Eine permanente Waffe lässt sich grundsätzlich nicht wie eine separate Waffenkarte übertragen oder aus einem Stapel zurückholen. Besondere Markerkarten können ihren Einsatz beeinflussen.'],
 ['Verteidigungswert lesen','Bei Charakteren zählt der höhere Wert aus Ability und Armor. Bei Raumschiffen und Fahrzeugen ist es Armor beziehungsweise Maneuver; Kreaturen besitzen eigene Verteidigungsangaben.'],
 ['Beim Angriff prüfen','Die konkrete Waffenkarte bestimmt, welches Ziel erlaubt ist und welcher Vergleich einen Treffer ergibt. Die Beilage ergänzt diese Kartentexte um gemeinsame Begriffe.']]),
 book('endor','Endor','erweiterungen','Decipher · Regel- und Draftbeilage','endorrules',
 'Die Beilage verbindet Ortsregeln mit einer eigenständigen Draft-Spielweise.',[
 ['Den Waldmond aufbauen','Das Original zeigt die Anordnung der Endor-Orte. Der Back Door muss innerhalb der Außenorte nicht unmittelbar beim Bunker liegen.'],
 ['Biker Scouts einordnen','Biker Scouts zählen auch als Trooper, Scout und Stormtrooper. Solche Eigenschaften sind relevant, wenn andere Karten bestimmte Gruppen ansprechen.'],
 ['Draft statt festem Deck','Ein weiterer Teil beschreibt ein Endor-Draftturnier. Diese Deckzusammenstellung ist ein eigenes Format; übertrage ihre Vorgaben nicht ungeprüft auf eine normale konstruierte Partie. Eine damalige Bog-wing-Korrektur ist ebenfalls enthalten.']]),
 book('death-star-ii','Death Star II','erweiterungen','Decipher · Regelbeilage','deathstariirules',
 'Der zweite Todesstern bekommt eigene Orte, Sektoren und Flottenbefehle.',[
 ['Zwei getrennte Todessterne','Death Star und Death Star II sind unterschiedliche Spielobjekte. Ein Verweis auf den ersten Todesstern gilt nicht automatisch für den zweiten. Die Ortsauswahl pro Spieler unterliegt zusätzlichen Einschränkungen.'],
 ['In den Todesstern fliegen','Seine inneren Sektoren haben besondere Zugangs- und Bewegungsregeln für Sternjäger. Normales Ausspielen, Kämpfen und Force Drains finden dort nicht statt.'],
 ['Befehle berücksichtigen','Admiral’s Orders beeinflussen das Spiel nach ihren eigenen Texten und besonderen Regeln. Prüfe bei einem Flottenkampf auch diese ausliegenden Karten.']]),
 book('reflections-ii','Reflections II','erweiterungen','Decipher · Regelbeilage','reflections2rules',
 'Kombinationskarten verbinden bekannte Funktionen in einer einzigen Karte.',[
 ['Zwei Titel, eine Karte','Das kaufmännische Und im Titel kennzeichnet eine Combo Card. Gespielt wird nach ihrem eigenen aufgedruckten Text, der von den früheren Einzelkarten abweichen kann.'],
 ['Einzigartigkeit und Ziele','Für die Einzigartigkeit zählen beide enthaltenen Titel. Ein Effekt, der einen Teil anspricht, betrifft die gesamte Kombinationskarte. Kombinierte Charaktere bleiben spieltechnisch eine Charakterkarte.'],
 ['Weitere Inhalte','Die Beilage stellt außerdem Figuren aus dem Expanded Universe und ihre literarischen Hintergründe vor. Diese Hintergrundtexte sind von den eigentlichen Combo-Regeln zu unterscheiden.']]),
 book('tatooine','Tatooine','erweiterungen','Decipher · Regelkarten 2001','tatooinerules',
 'Podrennen eröffnen eine zusätzliche Auseinandersetzung neben den normalen Kämpfen.',[
 ['Am Rennen teilnehmen','Der Epic Event beschreibt den Ablauf. Eine Podracer-Karte verbessert deine Möglichkeiten; die Regeln sehen auch eine Teilnahme ohne eigene Podracer-Karte vor.'],
 ['Rennergebnis verwalten','Verwendete Race-Destiny-Karten werden in Reihenfolge gestapelt. Ihre Summe und weitere Modifikatoren bilden das Rennergebnis. Beschädigung und Reparatur verändern, wie ein Podracer seine gezogenen Werte nutzen kann.'],
 ['Neue Symbole','Die Regelkarten erläutern außerdem neue Zugehörigkeits- und Episode-I-Symbole. Eine Editionsbeilage bedeutet nicht automatisch, dass alle ihre Mechaniken im Trainer spielbar sind.']]),
 book('coruscant','Coruscant','erweiterungen','Decipher · Regelkarten 2001','coruscantrules',
 'Politik und Senatsmehrheiten ergänzen die militärische Auseinandersetzung.',[
 ['Mehrheit im Senat','Politics ist ein eigener Zahlenwert. Im Galactic Senate bestimmt der Vergleich der gesamten Politics, welche Seite die Mehrheit besitzt. Der Senat ist kein Battleground.'],
 ['Agenden und politische Effekte','Senatoren können gemeinsame Agenden haben. Political Effects nutzen solche Bedingungen für ihre eigenen Wirkungen; ihr Text muss jeweils genau geprüft werden.'],
 ['Weitere Klarstellungen','Die Beilage erklärt unter anderem Droiden mit Presence, Handelsföderationssymbole und die Ortsanordnung auf Naboo. Palpatine und der Emperor werden hier als getrennte Personas behandelt.']]),
 book('reflections-iii','Reflections III','erweiterungen','Decipher · Regelbeilage 2001','reflectionsiiirules',
 'Defensive Shields und neue Zusatzkosten erweitern Vorbereitung und Kartenverwaltung.',[
 ['Vor Spielbeginn','Starting Effects stellen nach ihrem Text eine zusätzliche Auswahl an Defensive Shields bereit. Diese Auswahl ist vom normalen Deck zu unterscheiden; der Starting Effect selbst gehört zum Deck.'],
 ['Schilde und Wartung','Defensive Shields können gegnerische Strategien begrenzen. Maintenance-Karten verlangen zu festgelegten Zeitpunkten eine der angebotenen Entscheidungen: erhalten, recyceln oder opfern.'],
 ['Lichtschwertkampf','Lightsaber Combat ist ein eigener Ablauf und kein gewöhnliches Duell. Die passenden Objectives und Kartentexte bestimmen Bedingungen und Ergebnis. Die Beilage ergänzt auch Regeln zu einzigartigen und beschränkten Karten.']]),
 book('theed-palace','Theed Palace','erweiterungen','Decipher · Kartenliste und Regelhinweise 2001','theedpalacerules',
 'Die Originaldatei verbindet Kartenlisten mit kurzen Hinweisen zu Naboo.',[
 ['Unterwasserorte erkennen','Das Unterwassersymbol kennzeichnet überflutete Sites. Das Symbol allein erzeugt keine zusätzliche allgemeine Sonderregel; einzelne Karten können solche Orte ausdrücklich betreffen.'],
 ['Blockade Flagship','Ein weiterer Hinweis behandelt das zerstörte Blockade Flagship. Für die genauen Auswirkungen sind die Regelnotiz und die zugehörigen Kartentexte gemeinsam zu lesen.'],
 ['Listen richtig nutzen','Ein Großteil des Blatts dient dem Prüfen der Karten und ihrer Bildvarianten. Eine Sammlerliste ersetzt weder den Kartentext noch die vollständigen Regeln des gewählten Formats.']]),
 book('esb-starter','The Empire Strikes Back · Zwei-Spieler-Starter','erweiterungen','Decipher · Einführungsregelbuch','esb2prules',
 'Ein historischer Einstieg mit zwei gegnerischen Decks und Beispielen aus der Originaltrilogie.',[
 ['Schrittweise lernen','Das Buch erklärt Kartenarten, Force-Kreislauf, Vorbereitung und die Phasen eines Zuges. Beginne mit dem Zusammenspiel von Reserve Deck, Force Pile, Used Pile und Lost Pile.'],
 ['Boden und Weltraum','Charaktere bewegen sich zwischen passenden Sites; Raumschiffe verbinden Systeme. Kämpfe vergleichen die beteiligten Werte und können Kartenverluste auslösen.'],
 ['Als Zeitdokument lesen','Dieses Einführungsbuch gehört zum damaligen Starterprodukt. Für spätere Editionen und Sonderfälle ziehst du die jeweils neueren Regelbücher und Ergänzungen hinzu.']]),
 book('premiere-faq','Premiere · Häufige Regelfragen','erweiterungen','Decipher · 27. November 1996','premierefaq',
 'Die frühe Fragensammlung erläutert Begriffe, Phasen und einzelne Karten.',[
 ['Nach Problem suchen','Das Inhaltsverzeichnis führt von allgemeinen Fragen über Timing, React und Destiny bis zu Force Drains, Ausspielen, Bewegung und Kämpfen. Weitere Abschnitte sind nach Kartentypen geordnet.'],
 ['Presence und Kartentext','Besonders bei Ortskontrolle und Zielauswahl lohnt die Unterscheidung der englischen Regelbegriffe. Suche zusätzlich nach dem konkreten Kartennamen.'],
 ['Historische Antworten','Die Antworten dokumentieren den Stand von 1996. Spätere Glossare und Errata können sie ersetzen; verwende sie deshalb nicht ungeprüft als heutige Turnierregeln.']]),
 book('einsteiger','Einsteigerregelbuch','lernhilfen','Players Committee · zweite Ausgabe 2021','SWCCG-Beginners-Rulebook-v2',
 'Ein kompakter Einstieg in die Grundabläufe des Spiels.',[
 ['Force als gemeinsame Ressource','Verwende Karten aus dem Force Pile, um Aktionen zu bezahlen oder neue Karten zu ziehen. Used Pile und Reserve Deck halten verwendete Ressourcen im Kreislauf; der Lost Pile sammelt dauerhafte Verluste.'],
 ['Mit den Phasen üben','Lerne zuerst Activate, Control, Deploy, Battle, Move und Draw. Kontrollierte Orte und passende Einheiten geben deinem Zug ein Ziel. Plane vor dem Ausspielen auch die spätere Bewegung.'],
 ['Danach vertiefen','Das kurze Buch unterstützt den Einstieg. Für Sonderfälle und genaue Karteninteraktionen gibt es das ausführliche Advanced Rulebook.']]),
 book('beispielpartie','Beispielpartie · Zwei-Spieler-Einstieg','lernhilfen','Archivierte Lernhilfe','SWCCG-Sample-Game',
 'Eine kommentierte Partie macht den Ablauf zwischen Light Side und Dark Side greifbar.',[
 ['Vom Startort zum ersten Zug','Beide Seiten wählen einen Startort, legen ihn offen aus und bereiten ihre Kartenstapel vor. Orte verschiedener Systeme werden getrennt angeordnet.'],
 ['Aktionen im Zusammenhang sehen','Die Beispielzüge zeigen, wie Force-Aktivierung, Einheiten, Bewegung, Kämpfe und Nachziehen ineinandergreifen. Beobachte, wie Entscheidungen in einer Phase die Möglichkeiten der nächsten beeinflussen.'],
 ['Mit festen Voraussetzungen','Die dargestellte Partie ist ein Lernbeispiel mit bestimmten Decks. Sie erklärt nicht jeden Sonderfall und ersetzt keine vollständige Regelreferenz.']]),
 book('advanced','Advanced Rulebook','lernhilfen','Players Committee · Ausgabe 2023','SWCCG_2023_AdvancedRulebook',
 'Die ausführliche PC-Regelreferenz ordnet Abläufe und Sonderfälle nach Themen.',[
 ['Vom Ablauf zum Sonderfall','Das Buch behandelt Grundlagen, Aktionen, Kartentypen, Orte, Bewegung und Kämpfe. Verwende für eine Frage zuerst den passenden Themenabschnitt und anschließend die Kartenhinweise.'],
 ['Anhänge einbeziehen','Errata und Card Rulings sind Teil der Referenz. Ein gedruckter Kartentext allein reicht bei betroffenen Karten deshalb nicht immer aus.'],
 ['Regelstand unterscheiden','Diese PC-Ausgabe ist keine ursprüngliche Decipher-Veröffentlichung. Für aktuelle Turnierpartien gehören auch später veröffentlichte Current Rulings dazu; für historische Partien vereinbart ihr einen datierten Stand.']]),
];
export const rulebookPages=['regelbuecher/index.html',...rulebooks.map(book=>'regelbuecher/'+book.id+'.html')];
const esc=text=>text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const shell=(title,body)=>`<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)} · Star Wars CCG Trainer</title><meta name="description" content="Deutsche Regelübersichten mit Links zu den englischen Originalen des Star Wars Customizable Card Game."><link rel="icon" type="image/svg+xml" href="../assets/favicon.svg"><link rel="stylesheet" href="../assets/site.css"><link rel="stylesheet" href="../assets/rulebooks.css"></head><body><a class="skip" href="#inhalt">Zum Inhalt</a><header class="topbar"><div class="wrap header-inner"><a class="wordmark" href="../">STAR WARS CCG<span>TRAINER · FANPROJEKT</span></a><nav aria-label="Hauptnavigation"><a href="../anleitungen/">Anleitungen</a><a href="../editionen.html">Editionen & Karten</a><a href="./" aria-current="page">Regelbücher</a><a class="nav-play" href="../v3.html">Spielen ↗</a></nav></div></header>${body}<footer class="wrap footer"><p>Unabhängiges, inoffizielles Fanprojekt. Marken und Originaldokumente gehören ihren jeweiligen Rechteinhabern.</p><nav aria-label="Weiterführende Links"><a href="../">Startseite</a><a href="./">Alle Regelbücher</a><a href="https://www.starwarsccg.org/rules/">Regelarchiv des Players Committee</a></nav></footer></body></html>\n`;
export function renderRulebookPage(path){
 if(path==='regelbuecher/index.html')return shell('Regelbücher',`<main class="wrap rulebook-library" id="inhalt"><p class="eyebrow">Holocron · Regelarchiv</p><h1>Regelbücher.</h1><p class="intro">Die Originale finden. Die Grundlagen auf Deutsch verstehen.</p><p>Hier findest du ${rulebooks.length} Dokumente aus dem Regelarchiv des Players Committee: Grundregeln, Glossare, Erweiterungsbeilagen und Lernhilfen. Jedes Dokument hat eine eigene deutsche Übersicht und unten einen Link zum englischen Original.</p><aside class="callout"><strong>Eigene deutsche Regelübersichten</strong><p>Die Seiten sind kurze Lesehilfen, keine vollständigen Übersetzungen. Historische Beilagen können von späteren Regeln abweichen. Ein Eintrag im Archiv schaltet keine zusätzlichen Karten oder Regeln im Trainer frei.</p></aside><nav class="toc" aria-label="Dokumentgruppen">${rulebookGroups.map(([id,title])=>`<a href="#${id}">${title}</a>`).join('')}</nav>${rulebookGroups.map(([id,title])=>`<section class="rulebook-group" id="${id}"><h2>${title}</h2><div class="rulebook-grid">${rulebooks.filter(book=>book.group===id).map(book=>`<a class="rulebook-card" href="${book.id}.html"><span class="tag">${esc(book.edition)}</span><h3>${esc(book.title)}</h3><p>${esc(book.lead)}</p><span class="rulebook-read">Deutsche Übersicht lesen <span aria-hidden="true">→</span></span></a>`).join('')}</div></section>`).join('')}<section class="rulebook-source"><h2>Quelle des Verzeichnisses</h2><p><a href="https://www.starwarsccg.org/rules/">Offizielles Regelarchiv des Players Committee</a>. Die einzelnen Originaldateien sind auf den zugehörigen Leseseiten verlinkt.</p></section></main>`);
 const book=rulebooks.find(book=>path===`regelbuecher/${book.id}.html`);if(!book)throw Error('Unknown rulebook page: '+path);
 return shell(book.title,`<main class="wrap article rulebook-reader" id="inhalt"><a class="back-link" href="./">← Alle Regelbücher</a><p class="eyebrow">${esc(book.edition)}</p><h1>${esc(book.title)}</h1><p class="intro">${esc(book.lead)}</p><p class="rulebook-label">Deutsche Regelübersicht · eigene Zusammenfassung</p><nav class="toc" aria-label="Auf dieser Seite">${book.sections.map(([title],index)=>`<a href="#abschnitt-${index+1}">${esc(title)}</a>`).join('')}</nav>${book.sections.map(([title,text],index)=>`<section id="abschnitt-${index+1}"><h2>${esc(title)}</h2><p>${esc(text)}</p></section>`).join('')}<aside class="callout"><p>Diese kurze Übersicht ersetzt das Original nicht. Historische Regeln und spätere Klarstellungen können voneinander abweichen. Für den Trainer gilt der dort umgesetzte Regelstand.</p></aside><section class="rulebook-source" id="quelle"><h2>Original & Quelle</h2><p><a class="button" href="${esc(book.source)}" target="_blank" rel="noopener noreferrer">${esc(book.title)} · Original öffnen (PDF, Englisch) ↗</a></p><p class="small">${esc(book.edition)} · Archiv des Star Wars CCG Players Committee. Das Original öffnet in einem neuen Tab.</p></section><a class="back-link" href="./#${book.group}">← Weitere Dokumente dieser Gruppe</a></main>`);
}
