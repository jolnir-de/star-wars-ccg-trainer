/* Loaded only on explicit editor access. The active match is never edited. */
globalThis.V3DeckEditor=(()=>{
 let draft=null,base=null,dirty=false,draftRaw=null,draftError='',status='',request=0,page=0,search='',set='',type='',ready=false,sourcesOpen=false,moreOpen=false;
 const $=el,esc=escapeHTML,clone=structuredClone;
 const fresh=()=>{const side=draft?.side??(launchFaction?sideName[launchFaction]:playerSide());return {name:'Mein '+side+'-Side-Deck',side,format:draft?.format??launchFormat(),cards:[],startingLocations:[]};};
 const count=id=>draft.cards.find(c=>c.id===id)?.count??0;
 const externalCount=id=>draft.externalCards?.find(c=>c.id===id)?.count??0;
 function saveDraft(){
  try{if(draftError)throw Error(draftError);if(localStorage.getItem(V3DeckModel.draftKey)!==draftRaw)throw Error('Ein anderer Tab hat den Editorentwurf geändert. Exportiere deinen Entwurf oder speichere ihn als benanntes Deck.');
   const value=JSON.stringify({schema:1,deck:V3DeckModel.clean(draft),base});localStorage.setItem(V3DeckModel.draftKey,value);draftRaw=value;return true;
  }catch(e){draftError=e.message;status='Entwurf nicht automatisch gespeichert: '+e.message;return false;}
 }
 function restore(){
  try{draftRaw=localStorage.getItem(V3DeckModel.draftKey);if(draftRaw===null){draft=fresh();return;}
   if(draftRaw.length>V3DeckModel.maxBytes)throw Error('Entwurf zu groß.');const data=JSON.parse(draftRaw);
   if(data?.schema!==1||(data.base!==null&&typeof data.base!=='string'))throw Error('Unbekannter Entwurf.');
   draft=V3DeckModel.clean(data.deck);base=data.base===null?null:JSON.stringify(V3DeckModel.clean(JSON.parse(data.base)));dirty=!draft.id||JSON.stringify(V3Decks.find(draft.id))!==JSON.stringify(draft);
  }catch(e){draft=fresh();base=null;draftError='Gespeicherter Entwurf nicht lesbar: '+e.message;status=draftError+' Die vorhandenen Daten werden erhalten. Exportiere bei Bedarf die Rohsicherung und starte ausdrücklich einen neuen Entwurf.';}
 }
 async function open(id){
  if(!ready){restore();ready=true;}
  if(id&&!(draft?.id===id&&dirty)){
   const item=V3Decks.find(id);if(!item){status='Deck nicht gefunden.';render();return false;}
   if(dirty&&!confirm('Aktuellen Editorentwurf ersetzen? Exportiere ihn vorher, wenn du ihn behalten möchtest.')){render();return false;}
   draft=item;base=JSON.stringify(item);dirty=false;status='';saveDraft();
  }
  return loadFormat();
 }
 async function loadFormat(){
  const token=++request;page=0;set='';type='';search='';$('deckEditorBody').textContent='Karten für '+formatName(draft.format)+' werden geladen …';
  try{await V3Decks.ensure(draft.format);if(token!==request||!$('deckEditorDialog').open)return false;render();return true;}
  catch(e){if(token!==request)return false;status=e.message+' Dein Entwurf bleibt erhalten.';render();return false;}
 }
 function close(){if(dirty&&draftError&&!confirm('Der Entwurf ist nicht automatisch gesichert. Trotzdem schließen? Du kannst ihn vorher als Datei exportieren.'))return false;request++;$('deckEditorDialog').close();return true;}
 function changed(){dirty=true;saveDraft();page=Math.min(page,Math.max(0,Math.ceil(filtered().length/30)-1));renderLists();}
 function filtered(){return V3DeckModel.filter(V3Decks.cardsFor(draft.format),{side:draft.side,set,type,search});}
 function allCards(){return new Map(V3Decks.cardsFor(V3DeckModel.formats.at(-1)).map(c=>[c.id,c]));}
 function formatOptions(){return V3DeckModel.formats.map(f=>'<option value="'+f+'" '+(draft.format===f?'selected':'')+'>'+esc(formatName(f))+'</option>').join('');}
 function render(){
  const cards=V3Decks.cardsFor(draft.format),types=[...new Set(cards.filter(c=>c.side===draft.side).map(c=>c.type))].sort(),sets=PremiereData.PLAY_FORMATS[draft.format];
  $('deckEditorBody').innerHTML='<p class="hint">Eigene Decks bleiben lokal. Die laufende Partie bleibt unverändert.</p>'
   +'<div class="editor-meta"><label>Name <input id="editorName" maxlength="80" value="'+esc(draft.name)+'"></label><label>Seite <select id="editorSide"><option '+(draft.side==='Light'?'selected':'')+'>Light</option><option '+(draft.side==='Dark'?'selected':'')+'>Dark</option></select></label><label>Format <select id="editorFormat">'+formatOptions()+'</select></label></div>'
   +'<details id="editorSources" '+(sourcesOpen?'open':'')+'><summary>Gespeicherte Decks &amp; Vorlagen</summary>'
   +'<div class="editor-library"><label>Gespeicherte Decks <select id="editorLibrary"><option value="">Deck öffnen …</option>'+V3Decks.items().map(d=>'<option value="'+d.id+'">'+esc(d.name)+' · '+d.side+' · '+V3DeckModel.total(d)+'/60</option>').join('')+'</select></label><button id="editorNew" type="button">Neuer Entwurf</button><button id="editorImport" type="button">Deck importieren</button><input id="editorFile" type="file" accept=".json,application/json" hidden></div>'
   +'<div class="editor-template"><label>Vorlage <select id="editorTemplate">'+(V3Decks.choices(draft.format,formatDeckChoices?.[draft.format])?.[draft.side.toLowerCase()]??[]).map(c=>'<option value="'+esc(deckId(c.deck))+'">'+esc(deckName(c.deck))+'</option>').join('')+'</select></label><button type="button" id="editorCopyTemplate">Vorlage kopieren</button><button type="button" id="editorRetry">Format erneut laden</button></div>'
   +'</details>'
   +'<div id="editorValidation" role="status" aria-live="polite"></div><p id="editorStatus" role="status"></p>'
   +'<div class="editor-actions"><button id="editorSave" type="button">Deck speichern</button><button id="editorSaveCopy" type="button">Als Kopie speichern</button><button id="editorUse" type="button">Deck für neue Partie wählen</button><button id="editorExport" type="button">Deck exportieren</button></div><details id="editorMore" '+(moreOpen?'open':'')+'><summary>Weitere Aktionen &amp; Rohsicherung</summary><div class="editor-actions"><button id="editorDelete" type="button">Gespeichertes Deck löschen</button><button id="editorRaw" type="button">Rohsicherung exportieren</button><button id="editorReset" type="button" '+(V3Decks.error()?'':'hidden')+'>Defekten Deckspeicher zurücksetzen</button></div></details>'
   +'<div class="editor-columns"><section aria-labelledby="editorPoolTitle"><h3 id="editorPoolTitle">Kartenpool</h3><div class="editor-filters"><label>Suche <input id="editorSearch" type="search" value="'+esc(search)+'" placeholder="Name, Fähigkeit oder Merkmal"></label><label>Edition <select id="editorSet"><option value="">Alle</option>'+sets.map(s=>'<option value="'+s+'">'+esc(PremiereData.EDITIONS[s]?.name??['Premiere','A New Hope','Hoth','Dagobah','Cloud City','Jabba’s Palace','Special Edition'][Number(s)-1])+'</option>').join('')+'</select></label><label>Typ <select id="editorType"><option value="">Alle</option>'+types.map(t=>'<option>'+esc(t)+'</option>').join('')+'</select></label></div><div id="editorPool"></div><div class="editor-paging"><button id="editorPrevious" type="button">Zurück</button><span id="editorPage"></span><button id="editorNext" type="button">Weiter</button></div></section><section aria-labelledby="editorDeckTitle"><h3 id="editorDeckTitle">Dein Deck</h3><div id="editorDeck"></div></section></div>';
  $('editorSources').ontoggle=()=>{sourcesOpen=$('editorSources').open;};$('editorMore').ontoggle=()=>{moreOpen=$('editorMore').open;};
  $('editorSet').value=set;$('editorType').value=type;
  $('editorLibrary').onchange=()=>{const id=$('editorLibrary').value;if(id)open(id);};
  $('editorName').oninput=()=>{draft.name=$('editorName').value;status='';dirty=true;saveDraft();renderValidation();};
  $('editorSide').onchange=()=>{const side=$('editorSide').value;if(draft.cards.length&&!confirm('Seite wechseln und die Karten dieses Entwurfs entfernen?')){$('editorSide').value=draft.side;return;}draft={name:'Mein '+side+'-Side-Deck',side,format:draft.format,cards:[],startingLocations:[]};base=null;dirty=true;status='';saveDraft();loadFormat();};
  $('editorFormat').onchange=()=>{draft.format=$('editorFormat').value;if(draft.format!==PremiereData.ORIGINAL_FORMAT)delete draft.externalCards;status='';dirty=true;saveDraft();loadFormat();};
  $('editorSearch').oninput=()=>{search=$('editorSearch').value;page=0;renderLists();};
  $('editorSet').onchange=()=>{set=$('editorSet').value;page=0;renderLists();};$('editorType').onchange=()=>{type=$('editorType').value;page=0;renderLists();};
  $('editorPrevious').onclick=()=>{page=Math.max(0,page-1);renderLists();};$('editorNext').onclick=()=>{page++;renderLists();};
  $('editorNew').onclick=newDraft;$('editorCopyTemplate').onclick=copyTemplate;$('editorSave').onclick=()=>save();$('editorSaveCopy').onclick=()=>save(true);$('editorUse').onclick=use;
  $('editorExport').onclick=()=>download(V3DeckModel.exportDeck(draft),'swccg-v3-deck.json');$('editorImport').onclick=()=>$('editorFile').click();
  $('editorFile').onchange=async()=>{const input=$('editorFile'),file=input.files?.[0];if(!file)return;try{if(file.size>V3DeckModel.maxBytes)throw Error('Datei zu groß.');await importText(await file.text());}catch(e){status='Import fehlgeschlagen: '+e.message;renderValidation();}finally{input.value='';}};
  $('editorDelete').onclick=remove;$('editorRaw').onclick=()=>{try{download(JSON.stringify({library:V3Decks.raw(),draft:localStorage.getItem(V3DeckModel.draftKey)},null,2),'swccg-v3-decks-rohsicherung.json');}catch(e){status='Rohsicherung nicht verfügbar: '+e.message;renderValidation();}};
  $('editorReset').onclick=()=>{if(confirm('Nur den defekten lokalen Deckspeicher löschen? Die Partie und der Editorentwurf bleiben erhalten. Exportiere vorher eine Rohsicherung.'))try{V3Decks.reset();status='Deckspeicher zurückgesetzt.';render();}catch(e){status=e.message;renderValidation();}};
  $('editorRetry').onclick=()=>{status='';return loadFormat();};renderLists();
 }
 function renderValidation(){
  const checked=V3Decks.validate(draft),saved=!!draft.id&&!dirty;
  $('editorValidation').className=checked.valid?'editor-valid':'editor-invalid';
  $('editorValidation').innerHTML='<strong>'+checked.total+' / 60 Karten · '+(checked.valid?'regelgeprüft und spielbereit':'Entwurf')+'</strong><ul>'+checked.errors.map(e=>'<li>'+esc(e)+'</li>').join('')+'</ul>'+(checked.warnings.length?'<p>'+checked.warnings.map(esc).join(' ')+'</p>':'');
  $('editorStatus').textContent=status||(draftError?'Entwurf nicht automatisch gesichert: '+draftError:dirty?'Entwurf automatisch im Browser gesichert. Benanntes Deck bitte separat speichern.':saved?'Gespeichertes Deck geöffnet.':'Neuer Entwurf.');
  $('editorUse').disabled=!checked.valid;$('editorDelete').disabled=!draft.id;$('editorSave').disabled=!!V3Decks.error();$('editorSaveCopy').disabled=!!V3Decks.error();
 }
 function cardRow(card,selected,objective=false){
  const id=card.id,externalOnly=!selected&&draft.format===PremiereData.ORIGINAL_FORMAT&&(card.type==='Defensive Shield'||id==='Dark:6435'),n=externalOnly?externalCount(id):count(id),name=card.name??id,encoded=esc(JSON.stringify(id)),method=externalOnly?'externalAmount':'amount',setter=externalOnly?'externalSetCount':'setCount';
  const location=selected&&card.type==='Location',extra=draft.format===PremiereData.ORIGINAL_FORMAT?'<button type="button" class="editor-extra" onclick="V3DeckEditor.'+(externalOnly&&id!=='Dark:6435'?'amount':'externalAmount')+'('+encoded+',1)">'+(externalOnly&&id!=='Dark:6435'?'Ins 60er-Deck':'Als Zusatzkarte')+' +</button>':'';
  return '<li class="editor-card" data-editor-card="'+esc(id)+'"><div><button type="button" class="editor-card-name" onclick="inspectDeckCard('+encoded+')">'+esc(name)+'</button><small>'+esc(card.type??'Nicht im geladenen Format')+(card.set?' · Edition '+esc(card.set):'')+(card.deploy!==null&&card.deploy!==undefined?' · Deploy '+esc(card.deploy):'')+'</small>'+(location?'<label class="editor-start"><input type="checkbox" '+(draft.startingLocations.includes(id)?'checked':'')+' '+(objective?'disabled':'')+' onchange="V3DeckEditor.start('+encoded+',this.checked)"> Als Startort anbieten</label>':'')+extra+'</div><div class="editor-count"><button type="button" aria-label="'+esc(name)+' entfernen" onclick="V3DeckEditor.'+method+'('+encoded+',-1)" '+(n?'':'disabled')+'>−</button><input aria-label="Anzahl '+esc(name)+'" type="number" min="0" max="60" value="'+n+'" onchange="V3DeckEditor.'+setter+'('+encoded+',this.value)"><button type="button" aria-label="'+esc(name)+' hinzufügen" onclick="V3DeckEditor.'+method+'('+encoded+',1)" '+(n>=60?'disabled':'')+'>+</button></div></li>';
 }
 function renderLists(){
  const matches=filtered(),pages=Math.max(1,Math.ceil(matches.length/30));page=Math.min(page,pages-1);
  $('editorPool').innerHTML='<ul class="editor-cards">'+matches.slice(page*30,page*30+30).map(c=>cardRow(c,false)).join('')+'</ul>'+(matches.length?'':'<p>Keine passenden Karten.</p>');
  const byId=allCards();$('editorDeck').innerHTML='<p class="hint">'+(draft.cards.some(e=>byId.get(e.id)?.type==='Objective')?'Das Objective bestimmt den Startaufbau. Seine erforderlichen Karten müssen in den 60 Karten enthalten sein.':'Markiere mindestens einen enthaltenen Ort als Startort. Mehrere Orte erlauben eine neue Wahl bei gleichem gegnerischem Ortsnamen.')+'</p><ul class="editor-cards">'+draft.cards.slice().sort((a,b)=>(byId.get(a.id)?.name??a.id).localeCompare(byId.get(b.id)?.name??b.id)).map(e=>cardRow(byId.get(e.id)??{id:e.id,name:e.id},true,draft.cards.some(c=>byId.get(c.id)?.type==='Objective'))).join('')+'</ul>';
  if(draft.format===PremiereData.ORIGINAL_FORMAT)$('editorDeck').innerHTML+=externalMarkup(byId);
  $('editorPage').textContent=(page+1)+' / '+pages+' · '+matches.length+' Karten';$('editorPrevious').disabled=page===0;$('editorNext').disabled=page+1>=pages;renderValidation();
 }

 function externalMarkup(byId){const cards=draft.externalCards??[],total=cards.reduce((n,c)=>n+c.count,0);return '<h3>Zusatzstapel und Aufbaukarten · '+total+'</h3><p class="hint">Diese Karten zählen nicht zu den 60 Karten. Bis zu zehn Zusatzkarten benötigen deinen Starting Effect. Jabba’s Prize ist nur als zusätzliche Aufbaukarte für Carbon Chamber Testing erlaubt.</p><ul class="editor-cards">'+cards.map(e=>{const c=byId.get(e.id),id=esc(JSON.stringify(e.id));return '<li class="editor-card" data-editor-external="'+esc(e.id)+'"><button type="button" class="editor-card-name" onclick="inspectDeckCard('+id+')">'+esc(c?.name??e.id)+'</button><div class="editor-count"><button type="button" aria-label="Zusatzkarte entfernen" onclick="V3DeckEditor.externalAmount('+id+',-1)">−</button><span>'+e.count+'</span><button type="button" aria-label="Zusatzkarte hinzufügen" onclick="V3DeckEditor.externalAmount('+id+',1)">+</button></div></li>';}).join('')+'</ul>';}
 function externalSetCount(id,value){const n=Number(value),c=allCards().get(id);if(draft.format!==PremiereData.ORIGINAL_FORMAT||!Number.isInteger(n)||n<0||n>10||!c||c.side!==draft.side){status='Ungültige Zusatzkartenanzahl.';renderLists();return false;}const next=(draft.externalCards??[]).filter(e=>e.id!==id);if(n)next.push({id,count:n});try{V3DeckModel.clean({...draft,externalCards:next});}catch(e){status=e.message;renderLists();return false;}draft.externalCards=next;status='';changed();return true;}

 function setCount(id,value){
  const n=Number(value);if(!Number.isInteger(n)||n<0||n>60){status='Eine Kartenanzahl von 0 bis 60 eingeben.';renderLists();return false;}
  const card=allCards().get(id);if(n>count(id)&&(!card||card.side!==draft.side||!PremiereData.PLAY_FORMATS[draft.format].includes(card.set))){status='Diese Karte gehört nicht zum gewählten Kartenpool.';renderLists();return false;}
  let entry=draft.cards.find(e=>e.id===id);if(!entry&&n){if(draft.cards.length>=120)return false;draft.cards.push({id,count:n});}else if(entry)entry.count=n;
  draft.cards=draft.cards.filter(e=>e.count>0);if(!n)draft.startingLocations=draft.startingLocations.filter(v=>v!==id);status='';changed();return true;
 }
 function start(id,on){if(!draft.cards.some(e=>e.id===id)||allCards().get(id)?.type!=='Location')return false;draft.startingLocations=draft.startingLocations.filter(v=>v!==id);if(on)draft.startingLocations.push(id);status='';changed();return true;}
 function resetDraftStorage(){if(draftError){if(!confirm('Den nicht lesbaren oder anderweitig geänderten Editorentwurf bewusst ersetzen? Benannte Decks und Partie bleiben erhalten.'))return false;try{draftRaw=localStorage.getItem(V3DeckModel.draftKey);draftError='';}catch(e){status=e.message;renderValidation();return false;}}return true;}
 function newDraft(){if(dirty&&!confirm('Aktuellen Entwurf durch ein leeres Deck ersetzen?'))return false;if(!resetDraftStorage())return false;draft=fresh();base=null;dirty=true;status='Neuer Entwurf angelegt.';saveDraft();return loadFormat();}
 function copyTemplate(){const choice=V3Decks.choices(draft.format,formatDeckChoices?.[draft.format])?.[draft.side.toLowerCase()].find(c=>deckId(c.deck)===$('editorTemplate').value);if(!choice)return false;if(dirty&&!confirm('Aktuellen Entwurf durch eine Kopie der Vorlage ersetzen?'))return false;if(!resetDraftStorage())return false;draft={name:(deckName(choice.deck)+' (Kopie)').slice(0,80),side:draft.side,format:draft.format,cards:clone(choice.definition.cards),startingLocations:clone(choice.definition.startingLocations),...(choice.definition.externalCards?{externalCards:clone(choice.definition.externalCards)}:{})};base=null;dirty=true;status='Vorlage kopiert; das Original bleibt unverändert.';saveDraft();render();return true;}
 async function importText(text){const next=V3DeckModel.importDeck(text);if(dirty&&!confirm('Aktuellen Entwurf durch das importierte Deck ersetzen?'))return false;if(!resetDraftStorage())return false;draft=next;base=null;dirty=true;status='Importiert als neuer Entwurf; vor dem Spielstart folgt die Regelprüfung.';saveDraft();return loadFormat();}
 function save(copy=false){try{const value=clone(draft);if(copy)delete value.id;const item=V3Decks.put(value,copy?null:base);draft=item;base=JSON.stringify(item);dirty=false;saveDraft();status=V3Decks.validate(item).valid?'Spielbereites Deck gespeichert.':'Unfertiges Deck als Entwurf gespeichert; noch nicht für den Spielstart verfügbar.';render();return item;}catch(e){status='Speichern fehlgeschlagen: '+e.message;renderValidation();return false;}}
 async function use(){if(!V3Decks.validate(draft).valid)return false;const item=dirty||!draft.id?save():draft;if(!item)return false;launchOpen=true;launchFaction=item.side.toLowerCase();if(!await V3Decks.select(item.id))return false;close();return true;}
 function remove(){if(!draft.id||!confirm('Dieses gespeicherte Deck löschen? Laufende Partien und der Editorentwurf bleiben erhalten.'))return false;try{V3Decks.remove(draft.id,base);delete draft.id;base=null;dirty=true;saveDraft();status='Deck aus der Bibliothek gelöscht. Der Entwurf bleibt hier erhalten.';render();return true;}catch(e){status=e.message;renderValidation();return false;}}
 function download(text,name){const url=URL.createObjectURL(new Blob([text],{type:'application/json'})),link=document.createElement('a');link.href=url;link.download=name;link.click();URL.revokeObjectURL(url);}
 return {open,close,start,setCount,externalSetCount,externalAmount:(id,delta)=>externalSetCount(id,externalCount(id)+delta),amount:(id,delta)=>setCount(id,count(id)+delta),importText,save,use,externalChange:()=>{if($('deckEditorDialog').open){status='Deckbibliothek in anderem Tab geändert. Dein sichtbarer Entwurf bleibt erhalten.';render();}},snapshot:()=>clone(draft)};
})();
