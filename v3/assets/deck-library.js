/* V3 local decks. Only identifiers/counts are stored or exported, never card texts. */
const V3DeckModel=(()=>{
 const formats=['premiere','a-new-hope','hoth','dagobah','cloud-city','jabbas-palace','special-edition','endor','death-star-ii'].map((_,i,a)=>a.slice(0,i+1).join('-')).concat('premiere-a-new-hope-hoth-dagobah-cloud-city-jabbas-palace-special-edition-endor-death-star-ii-enhanced','premiere-a-new-hope-hoth-dagobah-cloud-city-jabbas-palace-special-edition-endor-death-star-ii-enhanced-original');
 const key='swccg.v3.customDecks',draftKey='swccg.v3.deckEditor.draft',maxBytes=512000,maxDecks=40;
 const custom=id=>typeof id==='string'&&/^custom-[a-z]{16,40}$/.test(id);
 function clean(value,{requireId=false}={}){
  if(!value||typeof value!=='object'||Array.isArray(value)||Object.keys(value).some(k=>!['id','name','side','format','cards','startingLocations','externalCards'].includes(k)))throw Error('Unbekannte Deckfelder. Es werden nur Name, Seite, Format, Karten-IDs und Anzahlen unterstützt.');
  if(typeof value.name!=='string'||value.name.length>80||!['Light','Dark'].includes(value.side)||!formats.includes(value.format)||!Array.isArray(value.cards)||value.cards.length>120||!Array.isArray(value.startingLocations)||value.startingLocations.length>60||(value.id!==undefined&&!custom(value.id))||(requireId&&!custom(value.id)))throw Error('Ungültige Deckangaben.');
  const ids=new Set(),cards=value.cards.map(entry=>{
   if(!entry||Object.keys(entry).some(k=>!['id','count'].includes(k))||typeof entry.id!=='string'||!new RegExp('^'+value.side+':\\d+$').test(entry.id)||!Number.isInteger(entry.count)||entry.count<1||entry.count>60||ids.has(entry.id))throw Error('Ungültige, doppelte oder seitenfremde Kartenzeile.');
   ids.add(entry.id);return {id:entry.id,count:entry.count};
  });
  if(value.startingLocations.some(id=>typeof id!=='string'||!ids.has(id))||new Set(value.startingLocations).size!==value.startingLocations.length)throw Error('Startorte müssen unterschiedliche enthaltene Karten sein.');
  let externalCards;
  if(value.externalCards!==undefined){
   if(value.format!==formats.at(-1)||!Array.isArray(value.externalCards)||value.externalCards.length>11)throw Error('Ungültiger Zusatzstapel.');
   const extraIds=new Set();externalCards=value.externalCards.map(row=>{
    if(!row||Object.keys(row).some(k=>!['id','count'].includes(k))||typeof row.id!=='string'||!new RegExp('^'+value.side+':\\d+$').test(row.id)||!Number.isInteger(row.count)||row.count<1||row.count>10||extraIds.has(row.id))throw Error('Ungültige Zusatzkartenzeile.');
    extraIds.add(row.id);return {id:row.id,count:row.count};
   });
   const externalCount=externalCards.reduce((n,row)=>n+row.count,0),prize=externalCards.find(row=>row.id==='Dark:6435');
   if(externalCount>(prize?.count===1?11:10))throw Error('Höchstens zehn Zusatzkarten plus gegebenenfalls Jabba’s Prize erlaubt.');
  }
  return {...(value.id?{id:value.id}:{}),name:value.name.trim(),side:value.side,format:value.format,cards,startingLocations:[...value.startingLocations],...(externalCards!==undefined?{externalCards}:{})};
 }
 function parse(raw){
  if(raw===null)return [];
  if(typeof raw!=='string'||raw.length>maxBytes)throw Error('Deckspeicher zu groß.');
  const data=JSON.parse(raw);if(data?.schema!==1||!Array.isArray(data.decks)||data.decks.length>maxDecks)throw Error('Unbekannter Deckspeicher.');
  const decks=data.decks.map(d=>clean(d,{requireId:true}));if(new Set(decks.map(d=>d.id)).size!==decks.length)throw Error('Doppelte Deckkennung.');return decks;
 }
 const total=d=>d.cards.reduce((n,c)=>n+c.count,0);
 const definition=d=>({...((d.externalCards??[]).length?{externalCards:d.externalCards.map(c=>({...c}))}:{}),cards:d.cards.map(c=>({...c})),startingLocations:[...d.startingLocations],theme:{id:d.id??'custom-draft',name:d.name||'Unbenanntes Deck',description:'Eigenes lokales V3-Deck'}});
 function validate(value,{catalog,opposite,readDecks,rules}){
  let deck;try{deck=clean(value);}catch(e){return {valid:false,total:0,errors:[e.message],warnings:[]};}
  const count=total(deck),errors=[],warnings=[];if(!deck.name)errors.push('Bitte gib einen Decknamen ein.');
  if(count!==60)errors.push('Genau 60 Karten erforderlich; aktuell '+count+'.');
  const byId=new Map(catalog.map(c=>[c.id,c]));
  for(const entry of deck.cards)if(!byId.has(entry.id))errors.push('Karte nicht im gewählten Format: '+entry.id+'.');
  let built;
  if(!errors.length)try{const payload={schema:1,decks:{[deck.side]:definition(deck),[deck.side==='Light'?'Dark':'Light']:opposite}};built=readDecks(payload,catalog,{format:deck.format,cardRulesVersion:rules})[deck.side.toLowerCase()];}catch(e){errors.push(e.message);}
  if(!deck.cards.some(e=>byId.get(e.id)?.type==='Character'))warnings.push('Keine Charaktere: Besatzung und Presence besonders prüfen.');
  if(!deck.cards.some(e=>byId.get(e.id)?.type==='Location'))warnings.push('Keine Locations im Deck.');
  return {valid:!errors.length,total:count,errors,warnings,...(built?{choice:{definition:definition(deck),deck:built}}:{})};
 }
 function importDeck(raw){
  if(typeof raw!=='string'||raw.length>maxBytes)throw Error('Deckdatei zu groß.');
  const data=JSON.parse(raw);if(data?.application!=='swccg-v3-deck'||data.schema!==1||Object.keys(data).some(k=>!['application','schema','deck'].includes(k)))throw Error('Keine unterstützte V3-Deckdatei.');
  const deck=clean(data.deck);delete deck.id;return deck;
 }
 function exportDeck(deck){const copy=clean(deck);delete copy.id;return JSON.stringify({application:'swccg-v3-deck',schema:1,deck:copy},null,2);}
 function filter(catalog,{side,set='',type='',search=''}={}){const query=search.trim().toLocaleLowerCase('de');return catalog.filter(c=>c.side===side&&(!set||c.set===set)&&(!type||c.type===type)&&(!query||[c.name,c.subType,c.texts?.explanationDe,c.texts?.active,c.gametext,...(c.characteristics??[])].filter(Boolean).join(' ').toLocaleLowerCase('de').includes(query))).sort((a,b)=>a.name.localeCompare(b.name,'de')||a.id.localeCompare(b.id));}
 return {formats,key,draftKey,maxBytes,maxDecks,custom,clean,parse,total,definition,validate,importDeck,exportDeck,filter};
})();
if(typeof module!=='undefined')module.exports=V3DeckModel;

const V3Decks=(()=>{
 let decks=[],raw=null,error='',loaded=false;const cache=new Map();let selecting=0,pendingSelection=false;
 const dom=()=>typeof document.querySelectorAll==='function'&&!!document.body;
 function load(force=false){try{const next=localStorage.getItem(V3DeckModel.key);if(!force&&loaded&&next===raw&&!error)return;raw=next;decks=V3DeckModel.parse(raw);error='';}catch(e){decks=[];error='Lokaler Deckspeicher nicht lesbar: '+e.message;}loaded=true;cache.clear();}
 function items(){load();return structuredClone(decks);}
 function find(id){return items().find(d=>d.id===id);}
 function cardsFor(format){const allowed=PremiereData.PLAY_FORMATS[format]??[];return [...new Map([...(catalog??[]),...(aNewHopeCatalog??[]),...(hothCatalog??[]),...(dagobahCatalog??[]),...(cloudCityCatalog??[]),...(jabbasPalaceCatalog??[]),...(specialEditionCatalog??[]),...(endorCatalog??[]),...(deathStarIICatalog??[]),...(enhancedCatalog??[]),...(typeof originalCatalog==='undefined'?[]:originalCatalog??[])].filter(c=>allowed.includes(c.set)).map(c=>[c.id,c])).values()];}
 function validate(deck){
  const base=formatDeckChoices?.[deck.format];if(!base)return {valid:false,total:V3DeckModel.total(deck),errors:['Format muss zur Regelprüfung geladen werden.'],warnings:[],unloaded:true};
  return V3DeckModel.validate(deck,{catalog:cardsFor(deck.format),opposite:base[deck.side==='Light'?'dark':'light'][0].definition,readDecks:readStarterDecks,rules:deck.format===PremiereData.ORIGINAL_FORMAT?PremiereData.ORIGINAL_RULES_VERSION:latestCardRulesVersion});
 }
 function choices(format,base){
  if(!base)return base;load();const key=format+'|'+raw;
  if(cache.has(key))return cache.get(key);
  const result={light:[...base.light],dark:[...base.dark]};
  for(const item of decks.filter(d=>d.format===format)){const checked=validate(item);if(checked.valid)result[item.side.toLowerCase()].push(checked.choice);}
  cache.set(key,result);return result;
 }
 function commit(next){
  if(error)throw Error(error+' Exportiere bei Bedarf die Rohsicherung und setze dann den Deckspeicher zurück.');
  if(localStorage.getItem(V3DeckModel.key)!==raw){load();throw Error('Ein anderer Tab hat die Decks verändert. Prüfe den neuen Stand; dein Entwurf bleibt erhalten.');}
  if(next.length>V3DeckModel.maxDecks)throw Error('Maximal '+V3DeckModel.maxDecks+' gespeicherte Decks. Exportiere und entferne bei Bedarf alte Decks.');
  const value=JSON.stringify({schema:1,decks:next});V3DeckModel.parse(value);localStorage.setItem(V3DeckModel.key,value);raw=value;decks=next;cache.clear();refresh();
 }
 function put(value,base){
  load();let record=V3DeckModel.clean(value);if(!record.name)throw Error('Bitte gib einen Decknamen ein.');
  if(record.id){const current=decks.find(d=>d.id===record.id);if(!current||JSON.stringify(current)!==base)throw Error('Dieses Deck wurde inzwischen geändert oder gelöscht. Speichere deinen Entwurf als Kopie.');}
  else{do{record.id='custom-'+Array.from(crypto.getRandomValues(new Uint8Array(20)),v=>String.fromCharCode(97+v%26)).join('');}while(decks.some(d=>d.id===record.id));}
  record=V3DeckModel.clean(record,{requireId:true});
  const next=decks.filter(d=>d.id!==record.id);next.push(record);commit(next);return structuredClone(record);
 }
 function remove(id,base){load();const current=decks.find(d=>d.id===id);if(!current||JSON.stringify(current)!==base)throw Error('Deck inzwischen geändert. Bitte neu öffnen.');commit(decks.filter(d=>d.id!==id));}
 function reset(){const current=localStorage.getItem(V3DeckModel.key);if(current!==raw){load();throw Error('Deckspeicher inzwischen geändert. Bitte neu prüfen.');}localStorage.removeItem(V3DeckModel.key);raw=null;decks=[];error='';cache.clear();refresh();}
 function refresh(){if(!dom()||!formatDeckChoices)return;selectPlayFormat(launchFormat());renderLaunch();}
 async function ensure(format){
  if(!V3DeckModel.formats.includes(format))throw Error('Unbekanntes Format.');
  if(formatDeckChoices?.[format])return true;
  if(format===mixedFormat){const [payload,variants]=await Promise.all([readLocalJson('v3/data/a-new-hope.json'),readLocalJson('v3/data/play-format-decks.json')]);aNewHopeCatalog=readCatalog(payload,PremiereData.A_NEW_HOPE);formatDeckChoices[format]=PremiereData.readFormatDeckChoices(format,launchDeckSources.deckLists,launchDeckSources.themedLists,variants,[...catalog,...aNewHopeCatalog]);return true;}
  return (format===PremiereData.ORIGINAL_FORMAT?ensureOriginalFormat:format===enhancedFormat?ensureEnhancedFormat:format===deathStarIIFormat?ensureDeathStarIIFormat:format===endorFormat?ensureEndorFormat:format===specialEditionFormat?ensureSpecialEditionFormat:format===jabbasPalaceFormat?ensureJabbasPalaceFormat:format===cloudCityFormat?ensureCloudCityFormat:format===dagobahFormat?ensureDagobahFormat:ensureHothFormat)();
 }
 async function select(id){
  const entry=find(id),request=++selecting;if(!entry||!launchOpen){pendingSelection=false;if(dom())syncLaunchStartButtons();return false;}
  pendingSelection=true;if(dom())syncLaunchStartButtons();
  try{await ensure(entry.format);if(request!==selecting||!launchOpen)return false;
   const latest=find(id);if(!latest||JSON.stringify(latest)!==JSON.stringify(entry))throw Error('Deck inzwischen geändert. Bitte erneut wählen.');
   const result=validate(entry);if(!result.valid)throw Error(result.errors.join(' '));
   launchFaction=entry.side.toLowerCase();el('playerSideChoice').value=entry.side;el('playerSideChoice').disabled=false;el('gameMode').value='';selectPlayFormat(entry.format);deckSelector(launchFaction).value=entry.id;previewStartingLocations();renderLaunch();return true;
  }catch(e){saveStatus(e.message);return false;}finally{if(request===selecting){pendingSelection=false;if(dom())syncLaunchStartButtons();}}
 }
 function renderLaunchDecks(){
  if(!dom())return;const box=el('customDeckSection');box.hidden=!launchOpen||!launchFaction||!!PremiereLearning.lesson(el('gameMode').value);if(box.hidden)return;
  const entries=items().filter(d=>d.side.toLowerCase()===launchFaction);
  box.innerHTML='<h2>Eigene Decks</h2><p class="hint">Nur in diesem Browser gespeichert. '+(error?escapeHTML(error):'Unfertige Decks bleiben als Entwurf erhalten.')+'</p><button type="button" onclick="openDeckEditor()">Deck erstellen / bearbeiten</button>'+entries.map(d=>{
   const checked=validate(d),ready=checked.valid||checked.unloaded&&checked.total===60&&!!d.name;
   return '<div class="custom-deck-row"><button type="button" data-custom-deck="'+d.id+'" onclick="V3Decks.select('+escapeHTML(JSON.stringify(d.id))+')" '+(ready?'':'disabled')+' aria-pressed="'+(launchFormat()===d.format&&deckSelector(launchFaction).value===d.id)+'"><strong>'+escapeHTML(d.name)+'</strong><small>'+escapeHTML(formatName(d.format))+' · '+checked.total+'/60 · '+(checked.valid?'spielbereit':checked.unloaded?'Prüfung beim Laden':'Entwurf')+'</small></button><button type="button" class="launch-primary" data-launch-start="'+d.id+'" data-format="'+d.format+'" aria-label="Spiel starten mit '+escapeHTML(d.name)+'" onclick="'+escapeHTML('return startLaunchDeck('+JSON.stringify(d.id)+','+JSON.stringify(d.format)+')')+'" hidden>Spiel starten</button><button type="button" onclick="openDeckEditor('+escapeHTML(JSON.stringify(d.id))+')">Bearbeiten</button></div>';
  }).join('');
 }
 if(typeof addEventListener==='function')addEventListener('storage',event=>{if(event.key===V3DeckModel.key||event.key===null){load();refresh();globalThis.V3DeckEditor?.externalChange();}});
 return {pending:()=>pendingSelection,cancel:()=>{selecting++;pendingSelection=false;},load,items,find,choices,validate,cardsFor,ensure,select,put,remove,reset,refresh,renderLaunch:renderLaunchDecks,custom:V3DeckModel.custom,error:()=>{load();return error;},raw:()=>raw};
})();
