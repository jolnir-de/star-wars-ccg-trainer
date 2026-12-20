/* V3-only, derived learning history. It never writes to the rules, RNG or autosave. */
const V3Study=(()=>{
 const histories=new WeakMap();
 const dom=()=>typeof document.querySelectorAll==='function'&&!!document.body;
 const plainAction=a=>({kind:a.kind,args:structuredClone(a.args??[])});
 const same=(a,b)=>a?.kind===b?.kind&&JSON.stringify(a.args)===JSON.stringify(b.args);
 function book(game=currentGame()){
  if(!game)return [];
  if(!histories.has(game))histories.set(game,[]);
  return histories.get(game);
 }
 function describe(action,row){
  const names={activate:(action.amount??action.args[0])+' Force aktivieren',advance:'Phase / Zug abschließen',draw:'Karte nachziehen',passResponse:'Im Antwortfenster passen',passWeapons:'Waffeneinsatz beenden',passDamage:'Schadensschritt abschließen',destiny:'Battle Destiny ziehen',skipDestiny:'Auf Battle Destiny verzichten',battleReview:'Kampfbericht abschließen'};
  const candidate=action.card??action.ship,known=v3BotVisibleInstances(playerSide());
  for(const card of PremiereGame.zones(state,playerSide()).hand)known.add(card.instanceId);
  const source=candidate&&(known.has(candidate.instanceId)||state.locations.includes(candidate))?candidate:null;
  const title=candidate&&!source?(names[action.kind]??'Regelentscheidung ausführen'):action.label??names[action.kind]??[source?.name,playmatActionLabel(action)].filter(Boolean).join(' · ');
  return {...plainAction(action),title,reason:row?.reason??'Die Spielengine hat diese Aktion als regelgerecht angeboten. Für diese Auswahl liegt keine vollständige strategische Bewertung vor.',
   cost:playmatActionCost(action),site:Number.isInteger(row?.site)?state.locations[row.site]?.name:null,
   source:source?.id?{id:source.id,name:source.name}:null};
 }
 function before(action,commandIndex=activeSave?.commands.length??0){
  if(!state?.game||setupDecks||state.gameWinner||action?.side!==playerSide())return null;
  const offers=legalActions(state,playerSide()),index=offers.findIndex(a=>same(a,action));
  if(index<0)return null;
  const model=v3AdviceModel(offers),row=model.ranked.find(r=>r.index===index);
  const best=model.recommendation,alternative=best?.index===index?model.alternative:best;
  const chosen=describe(offers[index],row),other=alternative?describe(offers[alternative.index],alternative):null;
  const score=action.kind==='advance'?0:row?.score;
  const missed=!model.required&&best?.index!==index&&best?.score>0&&Number.isFinite(score)&&best.score-score>=1.5;
  return {game:state.game,turn:state.turn,activeSide:state.activeSide,phase:german[state.phase],force:model.force,commandIndex,
   chosen,alternative:other,good:!model.required&&row?.score>0&&best?.index===index,missed:!!missed,
   required:model.required,preparation:model.holdReason};
 }
 function after(checkpoint,accepted){
  if(!checkpoint||!accepted)return;
  const {game,...entry}=checkpoint,history=book(game);
  let turn=history.at(-1);
  if(!turn||turn.turn!==entry.turn||turn.activeSide!==entry.activeSide){
   turn={turn:entry.turn,activeSide:entry.activeSide,count:0,decisions:[],good:null,missed:null,preparation:''};history.push(turn);
   if(history.length>3)history.shift();
  }
  turn.count++;
  if(entry.good&&!turn.good)turn.good=entry;
  if(entry.missed&&!turn.missed)turn.missed=entry;
  const force=PremiereGame.zones(state,playerSide()).force.length;
  const next=state.phase<2?'Plane deinen nächsten Deploy und seine zulässigen Ziele.':state.phase===2?'Prüfe vor der Kampfphase Besatzung, Waffen und das verbleibende Budget.':state.phase===3?'Bereite nach dem Kampf sichere Bewegung und spätere Kontrolle vor.':state.phase===4?'Prüfe, welche Orte du im nächsten eigenen Kontrollschritt halten und drainen kannst.':'Entscheide beim Nachziehen bewusst, wie viel Force für Antworten und den nächsten Aufbau übrig bleiben soll.';
  turn.preparation=force+' Force bleiben nach deiner Aktion verfügbar. '+next;
  // Retain meaningful decisions and phase exits; cap DOM and memory growth.
  if(entry.good||entry.missed||entry.required||entry.chosen.kind==='advance'){
   turn.decisions.push(entry);if(turn.decisions.length>12)turn.decisions.shift();
  }
  render();
 }
 function snapshot(){return structuredClone(book());}
 function source(card){return card?'<button type="button" class="study-source" onclick="openCardById('+escapeHTML(JSON.stringify(card.id))+')">'+escapeHTML(card.name)+'</button>':'';}
 function choice(c){return '<b>'+escapeHTML(c.title)+'</b>'+(c.site?' · '+escapeHTML(c.site):'')+' <small> · Kosten: '+escapeHTML(c.cost)+'</small><p>'+escapeHTML(c.reason)+'</p>'+source(c.source);}
 function render(){if(!dom())return;el('studyTurnButton').disabled=!book().length;}
 function open(){
  if(!dom())return false;
  const history=book();
  el('studyTurnBody').innerHTML='<p class="hint">Orientierung aus deiner damaligen Sicht; keine Garantie für den besten Zug.</p><details><summary>Grundlage &amp; Umfang</summary><p>Bewertungen aus deiner damaligen zulässigen Sicht. Orientierung, keine optimale Zugberechnung. Neu bekannt gewordene Karten werden nicht rückwirkend eingerechnet. Die letzten drei Züge mit eigenen Entscheidungen bleiben hier; der Szenario-Export erhält die ganze Partie.</p></details>'+(history.length?history.slice().reverse().map((t,ti)=>'<article class="study-turn"><h3>Runde '+t.turn+' · '+escapeHTML(t.activeSide)+' am Zug · '+t.count+' eigene Aktion(en)</h3><section><h4>Guter Schritt</h4>'+(t.good?choice(t.good.chosen):'<p>Für diesen Zug wurde noch kein eindeutig bevorzugter freiwilliger Schritt erkannt.</p>')+'</section><section><h4>Mögliche verpasste Gelegenheit</h4>'+(t.missed?'<p>Als du „'+escapeHTML(t.missed.chosen.title)+'“ gewählt hast, bewertete der Berater diese Alternative höher:</p>'+choice(t.missed.alternative):'<p>Keine eindeutig besser bewertete freiwillige Alternative festgehalten. Das ist keine Garantie für einen fehlerfreien Zug.</p>')+'</section><section><h4>Vorbereitung für den nächsten Zug</h4><p>'+escapeHTML(t.preparation||'Presence sichern, benötigte Besatzung und Force-Budget für den nächsten Aufbau prüfen.')+'</p></section><details><summary>Wichtige Entscheidungen mit Alternativen ('+t.decisions.length+')</summary>'+t.decisions.map((d,i)=>'<section class="study-decision"><h4>'+escapeHTML(d.phase)+' · '+d.force+' Force vor der Aktion</h4>'+choice(d.chosen)+(d.required?'<p>Offene Regelentscheidung: Diese Auswahl wird nicht als verpasste strategische Gelegenheit gewertet.</p>':'')+(d.alternative?'<details><summary>Damals angebotene Alternative</summary>'+choice(d.alternative)+'</details>':'<p>Keine bewertete Alternative vorhanden.</p>')+'<button type="button" onclick="V3Study.exportPosition('+ti+','+i+')">Position vor dieser Entscheidung exportieren</button></section>').join('')+'</details></article>').join(''):'<p>Nach deiner ersten Aktion erscheint hier der Rückblick.</p>');
  el('studyTurnDialog').showModal();return true;
 }
 function exportPosition(turnIndex,decisionIndex){
  const decision=book().slice().reverse()[turnIndex]?.decisions[decisionIndex],saved=scenarioSnapshot();
  if(!decision||!saved)return false;
  // Replaying a prefix verifies it without disturbing the current game. Its ending
  // revision/RNG are obtained by replaying with rollback handled by the adapter.
  const previous={state,setupDecks,battleSession,undoAvailable};
  const commands=saved.commands.slice(0,decision.commandIndex);
  try{
   if(!replayScenario(saved,commands,false))return false;
   const game=currentGame();exportScenario({...saved,commands,revision:game.revision,randomState:game.randomState,exposureRevision:0});return true;
  }finally{({state,setupDecks,battleSession,undoAvailable}=previous);}
 }
 return {before,after,snapshot,render,open,exportPosition};
})();
