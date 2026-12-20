// Presentation and prepared intentions stay outside engine state, autosaves and RNG.
const V3CompactActions=(()=>{
 const $=id=>document.getElementById(id),sig=V3CompactModel.signature;
 let game=null,epoch=0,choice={},context='',pinned=null,details=false,full=false,feedback='',tone='',queue=null,group=null,renderKey='',installed=false;
 const collapseKey='swccg.v3.matchHelperCollapsed';
 let collapsed=false;try{collapsed=localStorage.getItem(collapseKey)==='true';}catch{}
 function setCollapsed(value){collapsed=!!value;try{localStorage.setItem(collapseKey,String(collapsed));}catch{}renderKey='';draw();}
 const phaseKinds=new Set(['activate','drain','draw','advance','retrieve','searchReserve','unitReserveSearch']);
 const names={activate:'Force aktivieren',drain:'Force Drain',draw:'Karte nachziehen',advance:'Phase / Zug abschließen',deploy:'Ausspielen',deployWithPilot:'Mit Pilot ausspielen',move:'Bewegen',transport:'Besatzung / Transport',equip:'Ausrüsten',battle:'Kampfvorschau'};
 const ready=()=>typeof document.querySelectorAll==='function'&&!!document.body;
 const visible=()=>!!state&&!launchOpen&&!setupDecks&&!state.gameWinner;
 function blocked(){return !!(battleSession||V3Battle.blocks()||PremiereGame.responseWindow(state.game)||state.pendingCardView||state.pendingForceLoss||state.pendingReserveSearch||state.pendingCustody?.length||state.game?.timing.pending||state.automatedPending);}
 function sync(){
  if(!ready())return;
  const on=visible();$('quickActionDock').hidden=!on;document.body.classList.toggle('v3-compact-game',on);
  if(game!==currentGame()){game=currentGame();epoch++;choice={};pinned=null;context='';queue=null;group=null;feedback='';renderKey='';if($('quickGroupDialog').open)$('quickGroupDialog').close();}
  if(!on&&$('quickGroupDialog').open)$('quickGroupDialog').close();
 }
 function record(a,index){
  const slot=cardActionSlot(a),hasSite=Number.isInteger(slot)&&!!state.locations[slot];
  const target=hasSite?'site:'+slot:a.target?.instanceId?'card:'+a.target.instanceId:PremiereGame.sides.includes(a.target)?'side:'+a.target:'none';
  let label=a.label??[a.card?.name??a.ship?.name,names[a.kind]??playmatActionLabel(a),a.pilot?'Pilot: '+a.pilot.name:null,a.host?.name,a.amount!==undefined?a.amount+' Force':null,a.movementKind].filter(Boolean).join(' · ');
  if(a.kind==='activate'){const mask=Number(a.args[1]??0);label=(a.amount??a.args[0])+' Force aktivieren'+(mask?' · '+[mask&1?'erste Karte auf die Hand':null,mask&2?'zweite Karte auf die Hand':null].filter(Boolean).join(' und '):' · alle in die Force Pile');}
  return {key:sig(a),index,kind:a.kind+(['transport','hothAction'].includes(a.kind)?':'+(a.mode??a.args[0]):''),kindLabel:names[a.kind]??playmatActionLabel(a),target,targetLabel:hasSite?state.locations[slot].name:a.target?.name??(PremiereGame.sides.includes(a.target)?a.target+' Side':'Kein Ortsziel'),slot:hasSite?slot:null,label:label||names[a.kind]||'Aktion',cost:a.kind==='draw'?'1 Karte: Force Pile → Hand':a.kind==='activate'?(a.amount??a.args[0])+' Force aktivieren':cardActionForceCost(a)!==null?playmatActionCost(a):a.kind==='advance'?'0 Force':'Kosten im Regelablauf prüfen',offer:a};
 }
 function model(available){
  const selectedCard=selectedPlaymatCard(playerSide()),key=[currentGame()?.id,state.phase,selectedCard?.card.instanceId??'none',blocked()].join('|');
  if(context!==key){context=key;choice={};pinned=null;full=false;}
  if(pinned?.revision!==currentGame()?.revision)pinned=null;
  const candidates=blocked()?[]:available.filter(a=>pinned?sig(a)===pinned.key:selectedCard?cardActionMatches(a,selectedCard.card):phaseKinds.has(a.kind));
  const records=candidates.map(a=>record(a,available.indexOf(a)));
  return {...V3CompactModel.resolve(records,choice),records,selectedCard,available};
 }
 function optionMarkup(items,value,placeholder){return (items.length!==1?'<option value="">'+escapeHTML(placeholder)+'</option>':'')+items.map(x=>'<option value="'+escapeHTML(x.key)+'"'+(x.key===value?' selected':'')+'>'+escapeHTML(x.label)+'</option>').join('');}
 function notify(text,type='success'){feedback=text;tone=type;renderKey='';}
 function snapshot(a){
  if(!ready()||!a||!state||a.side!==playerSide())return null;
  const fresh=legalActions(state,a.side).find(x=>sig(x)===sig(a));if(!fresh)return null;
  const r=record(fresh,0);return {side:a.side,label:r.label,target:r.target==='none'?'':r.targetLabel,cost:r.cost};
 }
 function afterAction(a,result,before){
  if(before?.side===playerSide())notify(result?(blocked()?'Begonnen: ':'Ausgeführt: ')+before.label+(before.target?' → '+before.target:'')+(before.cost?' · '+before.cost:''):'Nicht ausgeführt. Spielstand oder legale Ziele haben sich geändert.',result?'success':'error');
  if(ready())draw();
 }
 function markTargets(m){
  for(const node of document.querySelectorAll('.quick-target'))node.classList.remove('quick-target','quick-target-selected');
  for(const node of document.querySelectorAll('.quick-target-pick'))node.remove();
  if(blocked())return;
  const sites=new Map(m.records.filter(r=>r.kind===m.kind&&r.slot!==null).map(r=>[r.slot,r.target]));
  for(const [slot,target]of sites){
   const col=$('playmatLocation'+slot);if(!col)continue;
   col.classList.add('quick-target');const chosen=m.target===target;if(chosen)col.classList.add('quick-target-selected');
   const button=document.createElement('button');button.type='button';button.className='quick-target-pick';button.textContent=chosen?'✓ Gewähltes Ziel':'Als Ziel wählen';button.setAttribute('aria-pressed',String(chosen));button.setAttribute('aria-label',state.locations[slot].name+' als Ziel wählen');
   const version=currentGame().revision,id=currentGame().id;
   button.onclick=()=>{if(currentGame()?.id!==id||currentGame()?.revision!==version)return;choice.target=target;choice.item='';draw();$('quickConfirm')?.focus({preventScroll:true});};col.prepend(button);
  }
 }
 function init(){
  if(installed||!ready())return;installed=true;
  document.addEventListener('keydown',event=>{
   if(!visible()||event.defaultPrevented||event.repeat||document.querySelector('dialog[open]'))return;
   const node=event.target;if(node?.isContentEditable||node?.matches?.('input,textarea'))return;
   if(event.altKey&&!event.ctrlKey&&!event.metaKey){
    const key=event.key.toLowerCase();if(key==='a'){event.preventDefault();setCollapsed(false);$('quickKind')?.focus();}else if(key==='t'){event.preventDefault();prepareAdvice();}else if(key==='m'){event.preventDefault();openGroup();}
   }else if(event.ctrlKey&&event.key==='Enter'&&node?.closest?.('#quickActionDock')){event.preventDefault();$('quickConfirm')?.click();}
   else if(event.key==='Escape'&&!node?.matches?.('select')){event.preventDefault();clearCardSelection();choice={};pinned=null;draw();}
  });
  $('quickGroupDialog').onclose=()=>{scheduleAutomaticBot();};
  if(typeof ResizeObserver!=='undefined')new ResizeObserver(entries=>{document.body.style.setProperty('--quick-dock-height',Math.ceil(entries[0].target.getBoundingClientRect().height)+'px');}).observe($('quickActionDock'));
 }
 function draw(offers){
  if(!ready())return;sync();if(!visible())return;init();
  const available=offers??legalActions(state,playerSide()),m=model(available),advice=v3AdviceModel(available),tip=advice.recommendation;
  $('phaseAdvisor').hidden=collapsed||!details||!!state.cloudCitySabacc;
  $('quickActionDock').dataset.collapsed=String(collapsed);
  const legacy=$('playmatSelection');legacy.dataset.compact=String(!full&&!legacy.closest('dialog')&&!blocked()&&!state.pendingCardView);
  const own=PremiereGame.zones(state,playerSide()),groupSlots=[...new Set(available.filter(a=>a.kind==='move').map(a=>a.from))].filter(slot=>new Set(groupMoveOptions(slot,available).map(a=>a.card)).size>=2);
  const key=JSON.stringify([epoch,currentGame().revision,state.phase,m.selectedCard?.card.instanceId,m.kind,m.target,m.item?.key,collapsed,details,full,feedback,queue?.state,queue?.remaining.length,blocked(),queue?.reason]);
  if(key!==renderKey){
   renderKey=key;const item=m.item,a=item?.offer,version=currentGame().revision,id=currentGame().id;
   const prompt=blocked(),isComplex=!!a?.choices,tipOffer=tip&&available[tip.index],tipName=tipOffer?(tipOffer.card?.name??tipOffer.ship?.name??names[tipOffer.kind]??playmatActionLabel(tipOffer)):'';
   const explanation=prompt?'Offene Regelentscheidung: im zugehörigen Fenster fortsetzen.':state.activeSide!==playerSide()?'Gegner am Zug. Du siehst nur aktuell legale eigene Aktionen.':item?'Auswahl prüfen und ausdrücklich bestätigen.':m.ambiguous?'Mehrere Ausführungen sind möglich. Bitte eine Variante wählen.':m.records.length?'Aktion und Ziel auswählen. Es wird noch nichts bezahlt.':'Wähle eine Hand- oder Tischkarte, um ihre legalen Aktionen zu sehen.';
   $('quickActionDock').innerHTML='<div class="quick-top"><div class="quick-copy"><strong>Partiehelfer · '+(state.activeSide===playerSide()?'Dein Zug':'Gegner am Zug')+' · '+escapeHTML(german[state.phase])+' · '+own.force.length+' Force</strong><span>'+escapeHTML(m.selectedCard?.card.name??'Hand- oder Tischkarte wählen')+'</span></div><button id="quickToggle" type="button" aria-expanded="'+!collapsed+'" aria-controls="quickDockBody">Partiehelfer '+(collapsed?'ausklappen':'einklappen')+'</button><div class="quick-buttons"'+(collapsed?' hidden':'')+'><button id="quickAdvice" type="button" aria-expanded="'+details+'">Beratung '+(details?'ausblenden':'anzeigen')+'</button><button id="quickTip" type="button"'+(!tipOffer||prompt?' disabled':'')+'>★ Tipp vorbereiten</button><button id="quickDetails" type="button"'+(!m.selectedCard&&!prompt?' disabled':'')+'>Alle Aktionen</button></div></div>'
    +'<div id="quickDockBody"'+(collapsed?' hidden':'')+'><div class="quick-fields"><label>Aktion<select id="quickKind"'+(!m.kinds.length?' disabled':'')+'>'+optionMarkup(m.kinds,m.kind,'Aktion wählen')+'</select></label>'
    +'<label>Ziel<select id="quickTarget"'+(!m.targets.length?' disabled':'')+'>'+optionMarkup(m.targets,m.target,'Ziel wählen')+'</select></label>'
    +'<label class="quick-variant"'+(m.variants.length<=1?' hidden':'')+'>Ausführung<select id="quickVariant"'+(!m.variants.length?' disabled':'')+'>'+optionMarkup(m.variants.map((r,i)=>({key:r.key,label:r.label+' · '+r.cost+(m.variants.filter(v=>v.label===r.label&&v.cost===r.cost).length>1?' · Karte / Variante '+(i+1):'')})),m.item?.key??'','Variante wählen')+'</select></label>'
    +'<button id="quickConfirm" type="button" class="quick-main"'+(!a&&!prompt?' disabled':'')+'>'+(prompt?'Entscheidung öffnen':isComplex?'Ziele im Formular festlegen':a?.kind==='battle'?'Kampfvorschau':a?(a.kind==='advance'?(state.phase===5?'Zug beenden':'Phase wechseln'):a.kind==='draw'?'Karte ziehen':a.kind==='move'?'Bewegen':a.kind==='activate'?'Force aktivieren':'Ausführen')+' · '+escapeHTML(item.cost):'Ausführen')+'</button></div>'
    +'<div class="quick-summary"><p class="quick-reason">'+escapeHTML(item&&item.target!=='none'?'Ziel: '+item.targetLabel+'.':explanation)+(tip?' Tipp: '+escapeHTML(tipName)+'.':'')+'</p><div class="quick-shortcuts">'+(a?costTrigger(a):'')+['activate','drain','draw','advance'].filter(kind=>available.some(a=>a.kind===kind)&&!prompt).map(kind=>'<button type="button" data-quick-kind="'+kind+'">'+escapeHTML(names[kind])+'</button>').join('')+(groupSlots.length?'<button id="quickGroup" type="button">Mehrere bewegen</button>':'')+'<button id="quickClear" type="button">Auswahl aufheben</button></div></div>'
    +(queue?'<div class="quick-queue" role="status">'+(queue.done+Number(!!queue.inFlight))+' / '+queue.total+' begonnen · '+escapeHTML(queue.reason??'')+' <button id="quickResume" type="button"'+(blocked()||queue.state!=='pause'?' disabled':'')+'>Rest fortsetzen</button> <button id="quickDrop" type="button">Rest verwerfen</button></div>':'')
    +'<p id="quickFeedback" class="quick-feedback" role="status" aria-live="polite" data-tone="'+tone+'">'+escapeHTML(feedback)+'</p>'
    +'<details class="quick-help"><summary>Tastatur & Hinweise</summary><p>Alt+A: Aktionsleiste · Alt+T: Tipp vorbereiten · Alt+M: Sammelbewegung · Strg+Enter in der Leiste: bestätigen · Escape: Auswahl aufheben. In Texteingaben und anderen Popups greifen diese Kürzel nicht. Gleiche Kartentitel folgen der Reihenfolge auf der Playmat. Vorschläge zahlen keine Force; endgültige Aktionen benötigen deine Bestätigung.</p></details></div>';
   $('quickToggle').onclick=()=>{setCollapsed(!collapsed);$('quickToggle').focus({preventScroll:true});};
   for(const [node,field]of [['quickKind','kind'],['quickTarget','target'],['quickVariant','item']])$(node).onchange=event=>{choice[field]=event.target.value;if(field==='kind'){choice.target='';choice.item='';}if(field==='target')choice.item='';draw();$(node)?.focus({preventScroll:true});};
   $('quickAdvice').onclick=()=>{details=!details;renderKey='';draw();if(details)$('phaseAdvisor').scrollIntoView({block:'nearest'});};
   $('quickTip').onclick=prepareAdvice;$('quickTip').title=tip?.reason??'Keine bewertete Empfehlung verfügbar';$('quickTip').setAttribute('aria-label','Tipp vorbereiten'+(tipName?': '+tipName:''));$('quickDetails').onclick=openDetails;$('quickClear').onclick=()=>{choice={};pinned=null;clearCardSelection();draw();};
   $('quickConfirm').onclick=()=>confirm(item?.key,id,version);
   for(const button of $('quickActionDock').querySelectorAll('[data-quick-kind]'))button.onclick=()=>{selected=-1;selectedTableCard=null;pinned=null;context='';render();choice.kind=button.dataset.quickKind;choice.target='';choice.item='';draw();$('quickTarget')?.focus();};
   if($('quickGroup'))$('quickGroup').onclick=()=>openGroup(groupSlots.length===1?groupSlots[0]:undefined);
   if($('quickResume'))$('quickResume').onclick=runQueue;
   if($('quickDrop'))$('quickDrop').onclick=()=>{queue=null;notify('Restliche Vorbereitung verworfen. Bereits ausgeführte Bewegungen bleiben erhalten.');draw();};
  }
  markTargets(m);
 }
 function prepareAdvice(){
  if(!visible()||blocked())return false;
  if(collapsed)setCollapsed(false);
  const available=legalActions(state,playerSide()),tip=v3AdviceModel(available).recommendation,a=tip&&available[tip.index];if(!a)return false;
  const hand=PremiereGame.zones(state,playerSide()).hand,cards=handPlayCards(a,hand);
  selected=cards.length?hand.indexOf(cards[0]):-1;selectedTableCard=selected<0?a.card??null:null;
  render();pinned={key:sig(a),revision:currentGame().revision};choice={};draw();$('quickConfirm')?.focus({preventScroll:true});return true;
 }
 function openDetails(){
  if(blocked()){if(battleSession)return returnToBattle();if(V3Battle.blocks())return showLastBattle();return openExtraAction();}
  full=true;renderKey='';draw();$('playmatActionTitle')?.scrollIntoView({block:'nearest'});$('playmatActionTitle')?.focus({preventScroll:true});
 }
 function confirm(key,id,revision){
  if(currentGame()?.id!==id||currentGame()?.revision!==revision){notify('Stand geändert. Aktion und Kosten erneut prüfen.','error');draw();return false;}
  if(blocked()){openDetails();return false;}
  const a=legalActions(state,playerSide()).find(a=>sig(a)===key);if(!a){notify('Diese Ausführung ist nicht mehr legal. Bitte neu wählen.','error');draw();return false;}
  if(a.choices){if(Number.isInteger(a.from))openMovement(a.from);else openDetails();return false;}
  if(a.kind==='battle')return openBattlePreview(a);
  const result=dispatchUI(a);if(result&&ready()&&visible()&&!document.querySelector('dialog[open]'))$('quickConfirm')?.focus({preventScroll:true});return result;
 }
 function openGroup(slot){
  if(!visible()||blocked()||state.phase!==4)return false;
  const offers=legalActions(state,playerSide()),slots=[...new Set(offers.filter(a=>a.kind==='move').map(a=>a.from))].filter(s=>new Set(groupMoveOptions(s,offers).map(a=>a.card)).size>=2);
  if(!slots.length)return false;
  group={gameId:currentGame().id,revision:currentGame().revision,slot:slots.includes(slot)?slot:slots.length===1?slots[0]:null,indices:[],to:''};renderGroup(slots);$('quickGroupDialog').showModal();scheduleAutomaticBot();return true;
 }
 function renderGroup(knownSlots){
  const available=legalActions(state,playerSide()),slots=knownSlots??[...new Set(available.filter(a=>a.kind==='move').map(a=>a.from))].filter(s=>new Set(groupMoveOptions(s,available).map(a=>a.card)).size>=2);
  const units=new Map(groupMoveOptions(group.slot,available).map(a=>[a.index,a.card])),plans=groupMovePlans(group.slot,group.indices);
  if(!plans.some(p=>String(p.to)===group.to))group.to=plans.length===1?String(plans[0].to):'';
  const plan=plans.find(p=>String(p.to)===group.to);
  $('quickGroupBody').innerHTML='<label>Ausgangsort<select id="quickGroupSource">'+(slots.length!==1?'<option value="">Ort wählen</option>':'')+slots.map(s=>'<option value="'+s+'"'+(s===group.slot?' selected':'')+'>'+escapeHTML(state.locations[s].name)+'</option>').join('')+'</select></label>'
   +'<fieldset><legend>Karten auswählen</legend><div class="quick-group-cards">'+[...units].map(([index,card])=>'<label><input type="checkbox" value="'+index+'"'+(group.indices.includes(index)?' checked':'')+'>'+escapeHTML(card.name)+' · Karte '+(index+1)+'</label>').join('')+'</div></fieldset>'
   +'<label>Gemeinsames Ziel<select id="quickGroupTarget"'+(!plans.length?' disabled':'')+'>'+optionMarkup(plans.map(p=>({key:String(p.to),label:state.locations[p.to].name+' · '+p.cost+' Force gesamt'})),group.to,'Ziel wählen')+'</select></label>'
   +'<div class="quick-group-review">'+(plan?'<p>'+plan.moves.length+' Karten → '+escapeHTML(state.locations[plan.to].name)+' · <b>'+plan.cost+' Force gesamt</b></p><p>'+escapeHTML(plan.moves.map(m=>m.card.name+(plan.squad?'':' ('+m.cost+')')).join(' · '))+'</p><p>'+(plan.squad?'Gruppenregel von '+escapeHTML(plan.squad.card.name)+': eine legale Regelaktion zum angezeigten gemeinsamen Preis.':'Jede Karte bewegt sich einzeln. Bei Antworten hält der Ablauf an; weitere Kosten werden erst beim Fortsetzen neu geprüft.')+'</p>':group.indices.length<2?'Mindestens zwei Karten auswählen.':'Kein gemeinsames bezahlbares Ziel oder Ziel noch nicht gewählt.')+'</div>'
   +'<button id="quickGroupConfirm" type="button"'+(!plan?' disabled':'')+'>Bewegung bestätigen</button> <button id="quickGroupCancel" type="button">Abbrechen</button>';
  $('quickGroupSource').onchange=e=>{group.slot=e.target.value===''?null:Number(e.target.value);group.indices=[];group.to='';renderGroup();$('quickGroupSource').focus({preventScroll:true});};
  for(const checkbox of $('quickGroupBody').querySelectorAll('input[type=checkbox]'))checkbox.onchange=()=>{group.indices=[...$('quickGroupBody').querySelectorAll('input:checked')].map(c=>Number(c.value));group.to='';renderGroup();$('quickGroupBody').querySelector('input[value="'+checkbox.value+'"]').focus({preventScroll:true});};
  $('quickGroupTarget').onchange=e=>{group.to=e.target.value;renderGroup();$('quickGroupTarget').focus({preventScroll:true});};
  $('quickGroupCancel').onclick=()=>$('quickGroupDialog').close();
  $('quickGroupConfirm').onclick=()=>{
   if(group.gameId!==currentGame().id||group.revision!==currentGame().revision){notify('Stand geändert. Sammelbewegung erneut auswählen.','error');$('quickGroupDialog').close();draw();return;}
   const current=groupMovePlans(group.slot,group.indices).find(p=>String(p.to)===group.to);if(!current)return renderGroup();
   $('quickGroupDialog').close();startGroup(current,group.slot);
  };
 }
 function startGroup(plan,slot){
  if(blocked())return false;
  if(plan.squad){
   const offer=legalActions(state,playerSide()).find(a=>a.kind==='anhCharacter'&&JSON.stringify(a.args)===JSON.stringify(plan.squad.args)&&a.cost===plan.cost);
   return offer?dispatchUI(offer):false;
  }
  queue={gameId:currentGame().id,epoch,side:playerSide(),turn:state.game.timing.turn,to:plan.to,total:plan.moves.length,done:0,state:'ready',remaining:plan.moves.map(m=>({instance:m.card.instanceId,movement:m.movementKind,cost:m.cost,name:m.card.name}))};runQueue();return false;
 }
 function runQueue(){
  const q=queue;if(!q)return false;
  if(q.inFlight){
   if(blocked()){q.state='pause';q.reason='Zuerst die offene Regelentscheidung abschließen.';draw();return false;}
   const arrived=PremiereGame.zones(state,q.side).board[q.to]?.some(c=>c.instanceId===q.inFlight.instance);
   if(!arrived){q.state='stop';q.reason='Die vorherige Karte ist nicht mehr am geplanten Ziel. Rest neu planen.';draw();return false;}
   q.remaining.shift();q.done++;q.inFlight=null;
  }
  for(let n=0;n<q.total&&q.remaining.length;n++){
   const available=legalActions(state,q.side),projected=available.filter(a=>a.kind==='move').map(a=>({instance:a.card.instanceId,to:a.to,movement:a.movementKind,cost:a.cost,offer:a}));
   const step=V3CompactModel.step(q,{gameId:currentGame()?.id,epoch,turn:state.game.timing.turn,side:playerSide(),phase:state.phase,blocked:blocked(),offers:projected});
   if(step.status!=='ready'){q.state=step.status;q.reason=step.reason??'';break;}
   if(!dispatchUI(step.offer.offer)){q.state='stop';q.reason='Die nächste Bewegung wurde nicht ausgeführt.';break;}
   if(blocked()){q.inFlight=q.remaining[0];q.state='pause';q.reason='Offene Regelentscheidung – danach Rest ausdrücklich fortsetzen.';break;}
   const arrived=PremiereGame.zones(state,q.side).board[q.to]?.some(c=>c.instanceId===q.remaining[0].instance);
   if(!arrived){q.state='stop';q.reason='Die Bewegung führte nicht zum geplanten Ziel. Rest neu planen.';break;}
   q.remaining.shift();q.done++;if(queue!==q)break;
  }
  if(queue===q&&!q.remaining.length){queue=null;notify('Sammelbewegung abgeschlossen: '+q.done+' Karten einzeln regelgerecht bewegt.');}
  else if(queue===q){q.state=blocked()?'pause':q.state;q.reason=blocked()?'Offene Regelentscheidung – danach Rest ausdrücklich fortsetzen.':q.reason;}
  draw();return false;
 }
 return {closeGroup:()=>$('quickGroupDialog').close(),render:draw,syncVisibility:sync,beforeAction:snapshot,afterAction,prepareAdvice,openGroup,startGroup,resume:runQueue,confirm,queue:()=>queue};
})();
globalThis.V3CompactActions=V3CompactActions;
