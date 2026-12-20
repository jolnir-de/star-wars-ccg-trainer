const v3AdviceCache=V3Advisor.createCache();
let v3AdviceShown=null;
const v3AdviceRendered=new WeakMap();
function v3AdviceFill(node,model,html){if(v3AdviceRendered.get(node)!==model){const open=node.querySelector?.('.advisor-fold')?.open??true;node.innerHTML=html;const fold=node.querySelector?.('.advisor-fold');if(fold)fold.open=open;v3AdviceRendered.set(node,model);}}
const v3AdviceSection=(title,body)=>'<details class="advisor-fold" open><summary>'+escapeHTML(title)+'</summary>'+body+'</details>';
function v3AdviceModel(available,side=playerSide()){
 const game=state.game;
 const key=[state.phase,state.activeSide,battleSession?.segment,PremiereGame.responseWindow(game)?.kind,available.map(a=>[a.kind,a.args,a.cost])];
 return v3AdviceCache.get(state,game.revision,side,JSON.stringify(key),()=>{
  const {view,actions}=plannedBotPosition(available,side,'balanced',{advisor:true});
  const result=V3Advisor.assess(view,actions,PremiereBot);
  // An unscored expansion prompt is not evidence that the action is poor.
  if(view.required)result.holdReason='Eine offene Regelentscheidung muss zuerst abgeschlossen werden. Passen ist hier nur möglich, wenn es als legale Aktion angeboten wird; Pflichtverluste lassen sich damit nicht überspringen.';
  else if(result.recommendation?.score>0)result.holdReason='Als Alternative kannst du die aktuelle Stellung und Force für spätere Aktionen oder Antworten erhalten. Dafür verzichtest du jetzt auf den oben beschriebenen Vorteil.';
  const weak=result.unfavorable,projected=weak?actions[weak.index]:null;
  if(weak&&!Number.isFinite(weak.score)&&weak.kind!=='battle'&&!projected?.unpowered&&!projected?.unpowersCarrier)result.unfavorable=null;
  return {...result,sites:view.sites.map(s=>s?.name??''),waiting:!available.length,ended:!!state.gameWinner};
 });
}
function v3AdviceAction(row,available){
 if(!row)return '';
 const a=available[row.index];if(!a)return '';
 const names={activate:'Force aktivieren ('+(a.amount??a.args[0])+')',draw:'Eine Karte nachziehen',advance:'Zur nächsten Phase / zum nächsten Zug',passWeapons:'Im Waffen-Segment passen',destiny:'Battle Destiny ziehen',skipDestiny:'Auf Battle Destiny verzichten',battleReview:'Kampfbericht abschließen'};
 const name=a.label??names[a.kind]??[a.card?.name??a.ship?.name,playmatActionLabel(a)].filter(Boolean).join(' · ');
 const where=state.locations[row.site]?.name;
 return escapeHTML(name)+(where?' · '+escapeHTML(where):'')+' <small>'+escapeHTML(playmatActionCost(a))+'</small>';
}
function v3AdviceBattleMarkup(b,sites){
 const immunity=rows=>rows?.length?rows.map(r=>escapeHTML(r.name)+' ('+(r.threshold==='alle'?'vollständig':[r.threshold>0?'unter '+combatNumber(r.threshold):'',r.atThree?'bei genau 3':''].filter(Boolean).join(' und '))+')').join(', '):'keine bekannte';
 return '<article class="advisor-battle '+b.tone+'" data-advisor-verdict="'+escapeHTML(b.verdict)+'"><details><summary>'+escapeHTML(sites[b.site]??'Location')+' · '+b.verdict+'</summary><p>'+escapeHTML(b.reason)+'</p>'
  +(b.ownPower===undefined?'':'<div class="advisor-table-wrap"><table><caption>Sichtbare Kampfgrundlage</caption><thead><tr><th>Wert</th><th>Du</th><th>Gegner</th></tr></thead><tbody>'
  +[['Power',b.ownPower,b.rivalPower],['Ability',b.ownAbility,b.rivalAbility],['Mögliche Battle-Destiny-Ziehungen',b.ownDraws,b.rivalDraws],['Bezahlbare Schussangebote nach Startkosten',b.ownWeapons,b.rivalWeapons],['Forfeit der Kampfteilnehmer',b.ownForfeit,b.rivalForfeit],['Power + Modell-Destiny',b.expectedOwn,b.expectedRival]].map(([label,a,c])=>'<tr><th>'+label+'</th><td>'+combatNumber(a)+'</td><td>'+combatNumber(c)+'</td></tr>').join('')+'</tbody></table></div><p><b>Attrition-Immunität:</b> Du: '+immunity(b.ownImmunity)+'; Gegner: '+immunity(b.rivalImmunity)+'. '+(b.ownAttritionPrevented?'Deine Attrition wird hier aufgehoben. ':'')+(b.rivalAttritionPrevented?'Gegnerische Attrition wird hier aufgehoben. ':'')+'Treffer können trotzdem Pflichtverluste erzeugen.</p><p><b>Kampfkosten:</b> '+combatNumber(b.cost)+' Force. <b>Sichtbares Verlustrisiko:</b> bis ca. '+combatNumber(b.downside)+' Power-Differenz im vorsichtigen Modell (eigene Destiny 0, gegnerische Ø 3).</p><p><b>Kontrolle danach:</b> '+escapeHTML(b.control)+'</p>')
  +'<p class="advisor-uncertainty">'+escapeHTML(b.uncertainty)+'</p></details></article>';
}
function v3AdviceMarkup(model,available,compact=false){
 if(model.ended)return '<p>Partie beendet. Die Kampfberichte bleiben zur Auswertung verfügbar.</p>';
 if(model.waiting)return '<p>Der Gegner beziehungsweise die Spielengine ist am Zug. Der Berater zeigt wieder eine Empfehlung, sobald du eine Entscheidung treffen kannst.</p>';
 const row=(heading,r,cls)=>'<section class="'+cls+'"><h4>'+heading+'</h4>'+(r?'<p>'+v3AdviceAction(r,available)+'</p><p>'+escapeHTML(r.reason)+'</p>':'<p>'+escapeHTML(cls==='advisor-warn'?'Keine eindeutig ungünstige zusätzliche Aktion erkannt.':model.holdReason)+'</p>')+'</section>';
 return '<p class="advisor-context">'+escapeHTML(model.side+' Side · '+model.phase+' · '+model.force+' Force verfügbar'+(model.window?' · Antwortfenster':''))+'</p>'
  +row('Empfehlung',model.recommendation,'advisor-primary')
  +'<details'+(compact?'':' open')+'><summary>Alternative, Zurückhalten & Risiken</summary>'+row('Alternative',model.alternative,'advisor-alternative')
  +row('Eher ungünstig',model.unfavorable,'advisor-warn')+'<p><b>Force zurückhalten / passen:</b> '+escapeHTML(model.holdReason)+(model.required?' Eine offene Pflichtentscheidung muss zuerst regelgerecht abgeschlossen werden.':'')+'</p></details>'
  +(model.battles.length?'<details class="advisor-battles" open><summary>Kampfentscheidung · '+model.battles.length+' Ort(e)</summary>'+model.battles.map(b=>v3AdviceBattleMarkup(b,model.sites)).join('')+'</details>':'')
  +'<small class="advisor-caveat">'+escapeHTML(model.caveat)+'</small>';
}
function renderV3Advisor(available){
 const model=v3AdviceModel(available);v3AdviceShown=model;
 const html=v3AdviceMarkup(model,available);
 const panel=el('phaseAdvisor');panel.hidden=!!state.cloudCitySabacc;v3AdviceFill(panel,model,v3AdviceSection('Dein Phasenberater',html));
 const extra=el('extraActionAdvisor');extra.hidden=!model.required;v3AdviceFill(extra,model,extra.hidden?'':v3AdviceSection('Berater zur Entscheidung',v3AdviceMarkup(model,available,true)));
 const battle=el('battleAdvisor');battle.hidden=!battleSession||!!state.gameWinner;v3AdviceFill(battle,model,battle.hidden?'':v3AdviceSection('Dein Kampfberater',v3AdviceMarkup(model,available,true)));
}
