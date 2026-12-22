const saveKey='swccg.v3.autosave';
const saveVersion=3;
let deckChoices, formatDeckChoices, activeSave, resumeCandidate, lastSavedValue=null, activeSaveStored=false, replayingGame=false;
let lessonDecks, undoAvailable=false, closedReview=null;

const learningMode=()=>!!(state?.trainingBattle||state?.game?.lesson);
const showLearningBotHand=()=>learningMode()&&el('showBotHand').checked;
const lessonProgress=()=>state?.game?.lesson?
 PremiereLearning.progress(state.game.lesson,state.game.actions,!!battleSession):null;

function renderLearning(){
 const active=learningMode()&&!state?.gameWinner,progress=lessonProgress();
 el('lessonPanel').hidden=!active;
 if(!active)return;
 const title=PremiereLearning.lesson(state.game?.lesson)?.title??'Lernmodus';
 el('lessonTitle').textContent=title+(progress?' · '+Math.min(progress.index+1,progress.total)+' / '+progress.total:'');
 el('lessonHint').textContent=progress?(progress.hint??lessonCompleteMessage):'';
 const canUndo=undoAvailable&&activeSave?.commands.length>(activeSave.exposureRevision??0)&&!showLearningBotHand();
 el('undoGame').disabled=!canUndo;
 el('undoStatus').textContent=canUndo?'':showLearningBotHand()?'Die offene Bot-Hand verhindert Rückgängig.':
  'Verfügbar nach einer eigenen Aktion ohne neue Karteninformationen oder Zufallsziehung.';
}

function learningCheckpoint(action){
 if(!learningMode()||action?.side!==playerSide()||!['activate','advance','move'].includes(action.kind)||
    action.kind==='activate'&&action.args.length!==1||showLearningBotHand()||pendingActionReason()||!state.game?.publicHistory)return null;
 const game=state.game;
 const own=PremiereGame.zones(state,playerSide()),bot=PremiereGame.zones(state,botSide());
 const cards=pile=>(pile??[]).map(card=>card.instanceId);
 return {random:game.randomState,revision:game.revision,turn:state.turn,phase:state.phase,events:game.publicHistory.length,
  deck:cards(own.deck),force:cards(own.force),
  unchanged:JSON.stringify([own.hand,own.lost,bot.deck,bot.hand,bot.force,bot.used,bot.lost].map(cards)),
  used:cards(own.used)};
}

function reversibleLearningAction(action,before){
 if(!before||state.activeSide!==playerSide())return false;
 const after=learningCheckpoint(action);
 if(!after||before.random!==after.random||before.turn!==after.turn||after.revision!==before.revision+1||
    before.unchanged!==after.unchanged)return false;
 const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 if(action.kind==='activate'){
  const amount=action.args[0],remaining=before.deck.length-amount;
  return remaining>=0&&after.events===before.events+1&&equal(before.deck.slice(0,remaining),after.deck)&&
   equal([...before.force,...before.deck.slice(remaining).reverse()],after.force)&&equal(before.used,after.used);
 }
 if(!equal(before.deck,after.deck))return false;
 if(action.kind==='advance')return before.phase<5&&after.phase===before.phase+1&&after.events===before.events&&
  equal(before.force,after.force)&&equal(before.used,after.used);
 const remaining=after.force.length;
 return after.events===before.events+1&&remaining<=before.force.length&&equal(before.force.slice(0,remaining),after.force)&&
  equal([...before.used,...before.force.slice(remaining).reverse()],after.used);
}

function saveStatus(message){
 const status=el('gameSaveStatus');
 if(status.textContent!==message)status.textContent=message;
}

function parseSavedGame(value){
  const saved=JSON.parse(value);
  const lesson=PremiereLearning.lesson(saved?.lesson);
  const course=saved?.course===undefined?null:V3Courses.get(saved.course);
  if((saved?.course!==undefined&&(!course||course.lesson!==saved.lesson||saved.playFormat!==premiereFormat||saved.trainingBattle||saved.seed!==PremiereLearning.lesson(course.lesson).seed))||saved?.version!==saveVersion||saved.cardRevision!==REVISION||!Array.isArray(saved.commands)||
     (saved.playFormat!==undefined&&(!Object.hasOwn(PremiereData.PLAY_FORMATS,saved.playFormat)||
      !Number.isInteger(saved.cardRulesVersion)||saved.cardRulesVersion<PremiereData.EXPANSION_RULES_VERSION))||
     ([mixedFormat,hothFormat,dagobahFormat,cloudCityFormat,jabbasPalaceFormat,specialEditionFormat,endorFormat,deathStarIIFormat,enhancedFormat,PremiereData.ORIGINAL_FORMAT].includes(saved.playFormat)?saved.expansionRevision!==REVISION||!!lesson:saved.expansionRevision!==undefined)||
     (saved.playFormat===hothFormat&&saved.cardRulesVersion<PremiereData.HOTH_RULES_VERSION)||
     (saved.playFormat===dagobahFormat&&saved.cardRulesVersion<PremiereData.DAGOBAH_RULES_VERSION)||
     (saved.playFormat===cloudCityFormat&&saved.cardRulesVersion<PremiereData.CLOUD_CITY_RULES_VERSION)||
     (saved.playFormat===jabbasPalaceFormat&&saved.cardRulesVersion<PremiereData.JABBAS_PALACE_RULES_VERSION)||
     (saved.playFormat===endorFormat&&saved.cardRulesVersion<PremiereData.ENDOR_RULES_VERSION)||
     (saved.playFormat===deathStarIIFormat&&saved.cardRulesVersion<PremiereData.DEATH_STAR_II_RULES_VERSION)||
     (saved.playFormat===enhancedFormat&&saved.cardRulesVersion<PremiereData.ENHANCED_RULES_VERSION)||
     (saved.playFormat===PremiereData.ORIGINAL_FORMAT&&saved.cardRulesVersion!==PremiereData.ORIGINAL_RULES_VERSION)||
     (saved.playFormat===specialEditionFormat&&saved.cardRulesVersion<PremiereData.SPECIAL_EDITION_RULES_VERSION)||
     saved.commands.length>30000||
     !Number.isInteger(saved.seed)||saved.seed<0||saved.seed>4294967295||typeof saved.trainingBattle!=='boolean'||
     (saved.cardRulesVersion!==undefined&&(!Number.isInteger(saved.cardRulesVersion)||saved.cardRulesVersion<0||saved.cardRulesVersion>(saved.playFormat===PremiereData.ORIGINAL_FORMAT?PremiereData.ORIGINAL_RULES_VERSION:latestCardRulesVersion)))||
     (saved.botStrategyVersion!==undefined&&![0,1,2,3,4,latestBotStrategyVersion].includes(saved.botStrategyVersion))||
     (saved.botStrategyVersion>=3?!PremiereBot.isStyle(saved.botPlayStyle):saved.botPlayStyle!==undefined)||
     (saved.lesson!==undefined&&(!lesson||(saved.playerSide??'Light')!==(lesson.side??'Light')||
      lesson.fixedSeed&&saved.seed!==lesson.seed))||
     (saved.playerSide!==undefined&&!PremiereGame.sides.includes(saved.playerSide))||
     (saved.playerSide==='Dark'&&!usesBotPlanner(saved.botStrategyVersion))||
     (saved.peekDeadline!==undefined&&(!Number.isSafeInteger(saved.peekDeadline)||saved.peekDeadline<0))||
     (saved.exposureRevision!==undefined&&(!Number.isInteger(saved.exposureRevision)||saved.exposureRevision<0||
      saved.exposureRevision>saved.commands.length))){
   throw new Error('Unbekannter Spielstand');
  }
  return saved;
}

function readSavedGame(){
 try {
  lastSavedValue=localStorage.getItem(saveKey);
  return lastSavedValue===null?null:parseSavedGame(lastSavedValue);
 }catch{
  saveStatus('Der gespeicherte Spielstand konnte nicht geladen werden.');
  return null;
 }
}

function saveActiveGame(){
 if(!activeSave||replayingGame)return;
 try {
  if(localStorage.getItem(saveKey)!==lastSavedValue){
   saveStatus('Ein anderer Tab hat den Spielstand geändert. Speichern pausiert.');
   return;
  }
  const value=JSON.stringify(scenarioSnapshot());
  localStorage.setItem(saveKey,value);
  lastSavedValue=value;
  activeSaveStored=true;
  saveStatus('Partie automatisch gespeichert');
 }catch{
  saveStatus('Automatisches Speichern im Browser fehlgeschlagen.');
 }
}

function recordGameCommand(command,allowUndo=false){
 if(!activeSave||replayingGame)return;
 activeSave.commands.push(command);
 undoAvailable=allowUndo;
 saveActiveGame();
 renderLearning();
}

function beginSavedScenario(seed,trainingBattle,decks,cardRulesVersion,botStrategyVersion,key,side,style,format){
 if(!start(seed,!key,trainingBattle,decks,cardRulesVersion,botStrategyVersion,side,style,format))return false;
 if(!key)return true;
 setupDecks.game.lesson=key;
 const lesson=PremiereLearning.lesson(key);
 const startingLocations={Dark:lesson.darkStart,Light:'Light:2447'};
 for(const chooser of [botSide(),playerSide()]){
  const choice=legalActions(null,chooser).find(option=>option.card?.id===startingLocations[chooser]);
  if(!performAction(choice,false))return false;
 }
 return requestAction('beginGame',playerSide(),[],false);
}

function activateSave(saved){
 activeSave=saved;
 closedReview=null;
 resumeCandidate=null;
 el('resumeGame').hidden=true;
 el('gameMode').value=saved.lesson??'';
 el('playerSideChoice').value=saved.playerSide??'Light';
 el('playerSideChoice').disabled=!!saved.lesson;
}

function startNewGame(seed,trainingBattle=false,key,keepLauncher=false){
 const lesson=PremiereLearning.lesson(key);
 const format=lesson?premiereFormat:launchFormat();
 V3Decks.load();
 const available=V3Decks.choices(format,formatDeckChoices?.[format]);
 if(!available)return false;
 const side=lesson?(lesson.side??'Light'):el('playerSideChoice').value||'Light';
 const fixed=key?lessonDecks[key]:null;
 if(!fixed&&['light','dark'].some(s=>V3Decks.custom(deckSelector(s).value)&&!available[s].some(({deck})=>deckId(deck)===deckSelector(s).value))){saveStatus('Ein ausgewähltes eigenes Deck ist nicht mehr spielbereit. Bitte neu auswählen.');return false;}
 const choices={light:selectedDeck('light',available),dark:selectedDeck('dark',available)};
 let matchSeed=lesson?.fixedSeed?lesson.seed:seed??lesson?.seed;
 if(!fixed&&!keepLauncher&&el('autoBotDeck').checked){
  const opponent=PremiereGame.otherSide(side).toLowerCase();
  const themes=available[opponent].filter(({deck})=>deck.theme&&!V3Decks.custom(deckId(deck))&&(format!==hothFormat||deck.cards.some(card=>card.set===PremiereData.HOTH))&&(format!==dagobahFormat||deck.cards.some(card=>card.set===PremiereData.DAGOBAH))&&(format!==cloudCityFormat||deck.cards.some(card=>card.set===PremiereData.CLOUD_CITY))&&(format!==jabbasPalaceFormat||deck.cards.some(card=>card.set===PremiereData.JABBAS_PALACE))&&(format!==endorFormat||deck.cards.some(card=>card.set===PremiereData.ENDOR))&&(format!==deathStarIIFormat||deck.cards.some(card=>card.set===PremiereData.DEATH_STAR_II))&&(format!==specialEditionFormat||deck.cards.some(card=>card.set===PremiereData.SPECIAL_EDITION)));
  if(themes.length){
   matchSeed??=Math.floor(Math.random()*4294967296);
   const roll=PremiereGame.random({randomState:matchSeed});
   choices[opponent]=themes[Math.floor(roll*themes.length)];
  }
 }
 const {light,dark}=choices;
 const decks=fixed?.decks??{light:light.deck,dark:dark.deck};
 const definition=fixed?.definition??{schema:1,decks:{Light:light.definition,Dark:dark.definition}};
 const botVersion=key||keepLauncher?2:Number(el('botStrength').value)||latestBotStrategyVersion;
 const style=el('botPlayStyle').value||'balanced';
 el('showBotHand').checked=false;
 if(!beginSavedScenario(matchSeed,trainingBattle,decks,undefined,botVersion,key,side,style,format))return false;
 undoAvailable=false;
 activateSave({version:saveVersion,cardRevision:REVISION,cardRulesVersion:currentGame().cardRulesVersion,botStrategyVersion:currentGame().botStrategyVersion,
  seed:currentGame().seed,trainingBattle,playerSide:side,decks:definition,commands:[],playFormat:format,
  ...([mixedFormat,hothFormat,dagobahFormat,cloudCityFormat,jabbasPalaceFormat,specialEditionFormat,endorFormat,deathStarIIFormat,enhancedFormat,PremiereData.ORIGINAL_FORMAT].includes(format)?{expansionRevision:REVISION}:{}),...(key?{lesson:key}:{}),
  ...(botVersion>=3?{botPlayStyle:style}:{})});
 activeSaveStored=false;
 launchOpen=keepLauncher;
 presentGame();
 return true;
}

function previewStartingLocations(){
 if(!setupDecks||!activeSave||activeSave.commands.length||PremiereLearning.lesson(el('gameMode').value)||launchOpen&&activeSaveStored)return;
 const stored=activeSaveStored;
 if(startNewGame(activeSave.seed,activeSave.trainingBattle,undefined,launchOpen)&&stored)saveActiveGame();
}

function replayScenario(saved,commands=saved.commands,verify=true){
 const previous={state,setupDecks,battleSession,undoAvailable};
 replayingGame=true;
 undoAvailable=false;
 try {
  const format=saved.playFormat;
  if([mixedFormat,hothFormat,dagobahFormat,cloudCityFormat,jabbasPalaceFormat,specialEditionFormat,endorFormat,deathStarIIFormat,enhancedFormat,PremiereData.ORIGINAL_FORMAT].includes(format)&&!formatDeckChoices?.[format])throw new Error('Erweiterung fehlt');
  const scenarioCatalog=format===PremiereData.ORIGINAL_FORMAT?[...catalog,...aNewHopeCatalog,...hothCatalog,...dagobahCatalog,...cloudCityCatalog,...jabbasPalaceCatalog,...specialEditionCatalog,...endorCatalog,...deathStarIICatalog,...enhancedCatalog,...originalCatalog]:format===enhancedFormat?[...catalog,...aNewHopeCatalog,...hothCatalog,...dagobahCatalog,...cloudCityCatalog,...jabbasPalaceCatalog,...specialEditionCatalog,...endorCatalog,...deathStarIICatalog,...enhancedCatalog]:format===deathStarIIFormat?[...catalog,...aNewHopeCatalog,...hothCatalog,...dagobahCatalog,...cloudCityCatalog,...jabbasPalaceCatalog,...specialEditionCatalog,...endorCatalog,...deathStarIICatalog]:format===endorFormat?[...catalog,...aNewHopeCatalog,...hothCatalog,...dagobahCatalog,...cloudCityCatalog,...jabbasPalaceCatalog,...specialEditionCatalog,...endorCatalog]:format===specialEditionFormat?[...catalog,...aNewHopeCatalog,...hothCatalog,...dagobahCatalog,...cloudCityCatalog,...jabbasPalaceCatalog,...specialEditionCatalog]:format===jabbasPalaceFormat?[...catalog,...aNewHopeCatalog,...hothCatalog,...dagobahCatalog,...cloudCityCatalog,...jabbasPalaceCatalog]:format===cloudCityFormat?[...catalog,...aNewHopeCatalog,...hothCatalog,...dagobahCatalog,...cloudCityCatalog]:format===dagobahFormat?[...catalog,...aNewHopeCatalog,...hothCatalog,...dagobahCatalog]:format===hothFormat?[...catalog,...aNewHopeCatalog,...hothCatalog]:format===mixedFormat?[...catalog,...aNewHopeCatalog]:format===premiereFormat?catalog:[...catalog,...supplementalCatalog];
  const decks=readStarterDecks(saved.decks,scenarioCatalog,{format,cardRulesVersion:saved.cardRulesVersion??0});
  if(!beginSavedScenario(saved.seed,saved.trainingBattle,decks,saved.cardRulesVersion??0,saved.botStrategyVersion??0,saved.lesson,
     saved.playerSide,saved.botPlayStyle,format))
   throw new Error('Ungültiger Spielstart');
  for(const [commandIndex,command] of commands.entries()){
   const before=learningCheckpoint(command),studyBefore=command.type==='action'?V3Study.before(command,commandIndex):null;
   const accepted=command.type==='bot'?botNextStep(command.repeatPhase===true,command.adaptive===true):
    command.type==='action'&&Array.isArray(command.args)&&requestAction(command.kind,command.side,command.args);
   if(!accepted)throw new Error('Ungültige Spielaktion');
   V3Study.after(studyBefore,true);
   undoAvailable=reversibleLearningAction(command,before);
  }
  if(verify&&(currentGame().revision!==saved.revision||currentGame().randomState!==saved.randomState))throw new Error('Abweichender Spielstand');
  if(verify&&state?.pendingCardView?.mode==='scompPeek'&&state.pendingCardView.side===playerSide()){
   // Replaying the peek rebuilds its choices but must never grant more viewing time.
   const frame=state.pendingCardView;
   frame.expiresAt=Math.min(frame.expiresAt,saved.peekDeadline??0);
  }
 }catch{
  ({state,setupDecks,battleSession,undoAvailable}=previous);
  return false;
 }finally{
  replayingGame=false;
 }
 return true;
}

function syncScenarioControls(saved){
 selectPlayFormat(saved.playFormat??premiereFormat);
 el('gameSeed').value=String(saved.seed);
 el('trainingBattle').checked=saved.trainingBattle;
 el('botPlayStyle').value=saved.botPlayStyle??'balanced';el('botStrength').value=String(saved.botStrategyVersion===3?3:saved.botStrategyVersion===4?4:5);
 for(const side of Object.keys(sideName)){
  const id=deckId(currentGame().starterDecks[side]);
  deckSelector(side).value=deckChoices[side].some(({deck})=>deckId(deck)===id)?id:'starter';
 }
}

function resumeGameFromUI(){
 const saved=resumeCandidate;
 if(!saved)return false;
 if(saved.playFormat===PremiereData.ORIGINAL_FORMAT&&!formatDeckChoices?.[PremiereData.ORIGINAL_FORMAT])return ensureOriginalFormat().then(()=>resumeGameFromUI()).catch(()=>{saveStatus('Originalkarten konnten nicht geladen werden. Bitte erneut versuchen.');return false;});
 if(saved.playFormat===enhancedFormat&&!formatDeckChoices?.[enhancedFormat])return ensureEnhancedFormat().then(()=>resumeGameFromUI()).catch(()=>{saveStatus('Enhanced-Karten konnten nicht geladen werden. Bitte erneut versuchen.');return false;});
 if(saved.playFormat===deathStarIIFormat&&!formatDeckChoices?.[deathStarIIFormat])return ensureDeathStarIIFormat().then(()=>resumeGameFromUI()).catch(()=>{saveStatus('Death Star II konnte nicht geladen werden. Bitte erneut versuchen.');return false;});
 if(saved.playFormat===endorFormat&&!formatDeckChoices?.[endorFormat])return ensureEndorFormat().then(()=>resumeGameFromUI()).catch(()=>{saveStatus('Endor konnte nicht geladen werden. Bitte erneut versuchen.');return false;});
 if(saved.playFormat===specialEditionFormat&&!formatDeckChoices?.[specialEditionFormat])return ensureSpecialEditionFormat().then(()=>resumeGameFromUI()).catch(()=>{saveStatus('Special Edition konnte nicht geladen werden. Bitte erneut fortsetzen.');return false;});
 if(saved.playFormat===jabbasPalaceFormat&&!formatDeckChoices?.[jabbasPalaceFormat])return ensureJabbasPalaceFormat().then(()=>resumeGameFromUI()).catch(()=>{saveStatus('Jabba’s Palace konnte nicht geladen werden. Bitte erneut fortsetzen.');return false;});
 if(saved.playFormat===cloudCityFormat&&!formatDeckChoices?.[cloudCityFormat])return ensureCloudCityFormat().then(()=>resumeGameFromUI()).catch(()=>{saveStatus('Cloud City konnte nicht geladen werden. Bitte erneut fortsetzen.');return false;});
 if(saved.playFormat===dagobahFormat&&!formatDeckChoices?.[dagobahFormat])return ensureDagobahFormat().then(()=>resumeGameFromUI()).catch(()=>{saveStatus('Dagobah konnte nicht geladen werden. Bitte erneut fortsetzen.');return false;});
 if(saved.playFormat===hothFormat&&!formatDeckChoices?.[hothFormat])return ensureHothFormat().then(()=>resumeGameFromUI()).catch(()=>{saveStatus('Hoth konnte nicht geladen werden. Bitte erneut fortsetzen.');return false;});
 el('showBotHand').checked=false;
 if(!replayScenario(saved)){
  saveStatus('Diese Partie konnte mit der aktuellen Version nicht fortgesetzt werden.');
  return false;
 }
 activateSave(saved);
 launchOpen=false;
 activeSaveStored=true;
 syncScenarioControls(saved);
 saveStatus('Gespeicherte Partie fortgesetzt');
 presentGame();
 return true;
}

function startFromUI(){
 if(V3Decks.pending())return false;
 const input=el('gameSeed');
 if(!input.validity.valid){input.reportValidity();return;}
 if(lastSavedValue!==null&&!confirm('Neue Partie starten? Der bisherige Spielstand wird ersetzt.'))return;
 const key=el('gameMode').value||undefined;
 if(startNewGame(input.value?Number(input.value):undefined,el('trainingBattle').checked,key))saveActiveGame();
}

function undoLearningStep(){
 if(!learningMode()||!undoAvailable||!activeSave||pendingActionReason()||showLearningBotHand()||
    activeSave.commands.length<=(activeSave.exposureRevision??0))return false;
 const commands=activeSave.commands.slice(0,-1);
 if(!replayScenario(activeSave,commands,false)){
  saveStatus('Die Aktion konnte nicht rückgängig gemacht werden.');
  return false;
 }
 activeSave={...activeSave,commands};
 saveActiveGame();
 presentGame();
 return true;
}

function scenarioSnapshot(){
 if(!activeSave||!currentGame())return null;
 const {revision,randomState}=currentGame();
 const snapshot={...activeSave,commands:activeSave.commands.slice(),revision,randomState};
 const frame=state?.pendingCardView;
 if(frame?.mode==='scompPeek'&&frame.side===playerSide())snapshot.peekDeadline=frame.expiresAt;
 else delete snapshot.peekDeadline;
 return snapshot;
}

function currentReview(result){
 return {result,turn:state?.turn??0,seed:currentGame()?.seed,
  force:PremiereGame.sides.map(side=>state?.[side==='Light'?'deck':'botDeck']?.some(PremiereGame.isReserveInsert)?
   '?':lifeForceRemaining(side)),
  events:currentGame()?.publicHistory?.slice()??[],scenario:scenarioSnapshot()};
}

function openGameReview(){
 const review=closedReview??(state?.gameWinner?currentReview(state.gameWinner):null);
 if(!review)return false;
 const result={Light:'Light Side gewinnt',Dark:'Dark Side gewinnt',Simultaneous:'Unentschieden',stopped:'Partie manuell beendet'};
 el('gameReviewSummary').textContent=[result[review.result],'Seed '+review.seed,'Runden '+review.turn,
  'Life Force · Light '+review.force[0]+' / Dark '+review.force[1]].join(' · ');
 el('gameReviewEvents').innerHTML=review.events.map(({turn,side,phase,message})=>
  '<li><small>Runde '+turn+' · '+escapeHTML(side)+' · '+escapeHTML(german[phase])+'</small><div>'+escapeHTML(message)+'</div></li>').join('');
 el('exportGame').hidden=!review.scenario;
 el('exportGame').onclick=review.scenario?()=>exportScenario(review.scenario):null;
 if(!el('gameReview').open)el('gameReview').showModal();
 return true;
}

function exportScenario(scenario){
 const url=URL.createObjectURL(new Blob([JSON.stringify(scenario,null,2)],{type:'application/json'}));
 const link=document.createElement('a');
 link.href=url;
 link.download='swccg-v3-partie-'+scenario.seed+'.json';
 link.click();
 URL.revokeObjectURL(url);
}

function importScenario(value){
 let saved;
 try{saved=parseSavedGame(value);}catch{
  saveStatus('Die Datei enthält kein unterstütztes Szenario.');
  return false;
 }
 if(saved.playFormat===PremiereData.ORIGINAL_FORMAT&&!formatDeckChoices?.[PremiereData.ORIGINAL_FORMAT])return ensureOriginalFormat().then(()=>importScenario(value)).catch(()=>{saveStatus('Originalkarten konnten nicht geladen werden.');return false;});
 if(saved.playFormat===enhancedFormat&&!formatDeckChoices?.[enhancedFormat])return ensureEnhancedFormat().then(()=>importScenario(value)).catch(()=>{saveStatus('Enhanced-Karten konnten nicht geladen werden.');return false;});
 if(saved.playFormat===deathStarIIFormat&&!formatDeckChoices?.[deathStarIIFormat])return ensureDeathStarIIFormat().then(()=>importScenario(value)).catch(()=>{saveStatus('Death Star II konnte nicht geladen werden. Bitte erneut versuchen.');return false;});
 if(saved.playFormat===endorFormat&&!formatDeckChoices?.[endorFormat])return ensureEndorFormat().then(()=>importScenario(value)).catch(()=>{saveStatus('Endor konnte nicht geladen werden. Bitte erneut versuchen.');return false;});
 if(saved.playFormat===specialEditionFormat&&!formatDeckChoices?.[specialEditionFormat])return ensureSpecialEditionFormat().then(()=>importScenario(value)).catch(()=>{saveStatus('Special Edition konnte nicht geladen werden.');return false;});
 if(saved.playFormat===jabbasPalaceFormat&&!formatDeckChoices?.[jabbasPalaceFormat])return ensureJabbasPalaceFormat().then(()=>importScenario(value)).catch(()=>{saveStatus('Jabba’s Palace konnte nicht geladen werden.');return false;});
 if(saved.playFormat===cloudCityFormat&&!formatDeckChoices?.[cloudCityFormat])return ensureCloudCityFormat().then(()=>importScenario(value)).catch(()=>{saveStatus('Cloud City konnte nicht geladen werden.');return false;});
 if(saved.playFormat===dagobahFormat&&!formatDeckChoices?.[dagobahFormat])return ensureDagobahFormat().then(()=>importScenario(value)).catch(()=>{saveStatus('Dagobah konnte nicht geladen werden.');return false;});
 if(saved.playFormat===hothFormat&&!formatDeckChoices?.[hothFormat])return ensureHothFormat().then(()=>importScenario(value)).catch(()=>{saveStatus('Hoth konnte nicht geladen werden.');return false;});
 if((activeSave||lastSavedValue!==null)&&!confirm('Szenario laden und die bisherige Partie ersetzen?'))return false;
 el('showBotHand').checked=false;
 if(!replayScenario(saved)){
  saveStatus('Das Szenario enthält ungültige Decks oder Aktionen.');
  return false;
 }
 activateSave(saved);
 launchOpen=false;
 activeSaveStored=false;
 syncScenarioControls(saved);
 saveActiveGame();
 presentGame();
 return true;
}

function restartScenario(){
 const saved=scenarioSnapshot()??closedReview?.scenario;
 if(!saved||!confirm('Dieses Szenario mit denselben Decks und demselben Seed neu starten?'))return false;
 const opening={...saved,commands:[]};
 delete opening.exposureRevision;
 el('showBotHand').checked=false;
 if(!replayScenario(opening,opening.commands,false)){
  saveStatus('Das Szenario konnte nicht neu gestartet werden.');
  return false;
 }
 activateSave(opening);
 launchOpen=false;
 syncScenarioControls(opening);
 saveActiveGame();
 presentGame();
 return true;
}

function endGameFromUI(){
 if(!currentGame()||state?.gameWinner||!confirm('Laufende Partie beenden und ihren lokalen Spielstand löschen?'))return false;
 const review=currentReview('stopped');
 let otherSave=false,removed=false;
 try{
  if(activeSaveStored){
   if(localStorage.getItem(saveKey)===lastSavedValue){
    localStorage.removeItem(saveKey);
    lastSavedValue=null;
    removed=true;
   }else otherSave=true;
  }
 }catch{
  const message='Der lokale Spielstand konnte nicht gelöscht werden.';
  saveStatus(message);
  if(el('battleAnalysis').open)el('battlePriority').textContent=message;
  return false;
 }
 activeSave=null;
 activeSaveStored=false;
 undoAvailable=false;
 closedReview=review;
 resumeCandidate=otherSave?readSavedGame():null;
 state=setupDecks=battleSession=null;
 launchOpen=true;
 launchFaction=null;
 el('gameMode').value='';
 selectPlayFormat(premiereFormat);
 presentGame();
 el('setup').style.display='none';
 el('gameTable').hidden=true;
 el('controlPanel').style.display='none';
 el('outOfPlay').hidden=true;
 el('phaseHelp').hidden=true;
 el('lessonPanel').hidden=true;
 V3Courses.render();V3Study.render();
 el('forceControls').hidden=true;
 el('drainLossControls').hidden=true;
 el('playerReactControls').hidden=true;
 el('playerCustodyControls').hidden=true;
 el('step').disabled=true;
 el('stats').textContent='';
 el('gameMessage').hidden=false;
 el('instruction').textContent='Partie beendet';
 el('hint').textContent='Du kannst die Partie auswerten, das Szenario neu starten oder eine neue Partie beginnen.';
 el('resumeGame').hidden=!resumeCandidate;
 saveStatus(otherSave?'Der Autosave wurde in einem anderen Tab geändert.':removed?'Lokaler Spielstand gelöscht':'');
 el('launchTitle').focus({preventScroll:true});
 return true;
}

