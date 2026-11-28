let combatView=null;
const combatCardMarkup=source=>source?drainSourceMarkup(source):'<span class="drain-muted">Spielregel / Lernübung</span>';
function combatNumber(value){return Number.isFinite(value)?value.toLocaleString('de-DE',{maximumFractionDigits:8}):'unbekannt';}
function combatVisible(row){return row.canceled||row.value===null||row.value!==0||(row.rows??[]).some(combatVisible)||/Grundwert|Pilot|keine|Ability 0|Power 0/.test(row.label??'');}
function combatRowsMarkup(row,depth=0,inheritedCanceled=false){
 const canceled=inheritedCanceled||row.canceled;if(!combatVisible(row))return '';
 if(row.rows)return '<details class="combat-group depth-'+Math.min(depth,3)+'"'+(depth<2?' open':'')+'><summary>'+escapeHTML(row.label)+' · <strong>'+combatNumber(row.value)+'</strong></summary>'+row.rows.map(child=>combatRowsMarkup(child,depth+1,canceled)).join('')+'</details>';
 return '<div class="combat-term'+(canceled?' combat-canceled':'')+(row.kind==='gap'?' combat-gap':'')+'"><span class="combat-number" title="'+escapeHTML(row.value)+'">'+(Number.isFinite(row.value)&&row.value>0?'+':'')+combatNumber(row.value)+'</span><div>'+escapeHTML(row.label)+(canceled?' · ersetzt / aufgehoben':'')+(Number.isInteger(row.site)?'<small>'+escapeHTML(state.locations[row.site]?.name??'Standort '+row.site)+'</small>':'')+'</div><div>'+combatCardMarkup(row.source)+'</div></div>';
}
function combatHasUnknown(row){return row.value===null||(row.rows??[]).some(combatHasUnknown);}
function combatTrigger(site,side){return '<button type="button" class="combat-calculation-trigger" aria-haspopup="dialog" onclick="openCombatCalculation('+site+',\''+side+'\')">Power / Ability erklären</button>';}
function openCombatCalculation(site,side='both',initiator){
 if(!state?.locations[site])return;combatView={site,side,initiator,locked:side==='both'};if(el('extraActionDialog').open)el('extraActionDialog').close();renderCombatCalculation();if(!el('combatCalculationDialog').open)el('combatCalculationDialog').showModal();
}
function selectCombatMoment(locked){if(!combatView)return;combatView.locked=locked;renderCombatCalculation();}
function selectCombatSide(side){if(!combatView)return;combatView.side=side;renderCombatCalculation();}
function combatFinalPowerMarkup(side,snapshot){
 const x=battleSession;if(!x||x.site!==combatView.site)return '';
 const saved=x.v3PowerExplanation??snapshot,part=battlePowerBreakdown(snapshot.totals)[side],records=(saved.powerSources??x.v3PowerSources??[]).filter(row=>row.field==='powerMod'&&row.side===side);
 const sum=records.reduce((n,r)=>n+r.amount,0),gap=part.modifier-sum;
 return '<section class="combat-final"><h3>Festgestellte Power nach Kampfmodifikatoren: '+combatNumber(part.power)+'</h3><p>'+combatNumber(part.base)+' Karten-Power + '+combatNumber(part.modifier)+' Kampfmodifikatoren'+(part.multiplier!==1?' · anschließend × '+part.multiplier:'')+' · vor Battle Destiny.</p>'+records.map(row=>combatRowsMarkup({value:row.amount,source:row.source,label:row.label})).join('')+(gap?combatRowsMarkup({value:gap,source:null,label:'Manueller / weiterer Kampfmodifikator'}):'')+(part.multiplier!==1?'<p>Power-Multiplikator: '+combatCardMarkup(saved.multiplierSources?.[side]??null)+'</p>':'')+(saved.swapPower?'<p>Power zwischen beiden Seiten getauscht: '+combatCardMarkup(saved.swapPowerSource)+'</p>':'')+'</section>';
}
function renderCombatCalculation(){
 if(!combatView||!state?.locations[combatView.site])return;
 const {site,side,initiator}=combatView,x=battleSession,locked=combatView.locked&&x?.site===site&&x.v3PowerExplanation&&(x.decidedPower||x.damage?.power),snapshot=locked?x.v3PowerExplanation:explainCombatTotals(site,initiator);
 el('combatCalculationTitle').textContent='Power & Ability · '+state.locations[site].name;
 const sides=side==='both'?PremiereGame.sides:[side];
 el('combatCalculationBody').innerHTML='<nav class="combat-side-tabs" aria-label="Seite für Berechnung">'+[['both','Beide Seiten'],['Light','Light Side'],['Dark','Dark Side']].map(([value,label])=>'<button type="button" aria-pressed="'+(side===value)+'" onclick="selectCombatSide(\''+value+'\')">'+label+'</button>').join('')+'</nav>'+(x?.site===site&&x.v3PowerExplanation?'<div class="combat-side-tabs"><button type="button" aria-pressed="'+!!locked+'" onclick="selectCombatMoment(true)">Festgestellte Kampfwerte</button><button type="button" aria-pressed="'+!locked+'" onclick="selectCombatMoment(false)">Aktuelle Standortwerte</button></div>':'')+'<p class="hint">'+(locked?'Gesicherte Werte bei der Power-Feststellung, vor Verlusten.':x?.site===site?'Aktuelle Kampfteilnehmer; Antworten und weitere Aktionen können Werte ändern.':initiator?'Kampfvorschau: '+initiator+' Side würde angreifen.':'Aktuelle Standortwerte. Angriffs- und Verteidigungsboni gelten erst im entsprechenden Kampf.')+'</p><div class="combat-sides '+(side==='both'?'compare':'single')+'">'+sides.map(actor=>{
 const power=snapshot.rows.find(row=>row.channel==='teamPower'&&row.label.startsWith(actor)),ability=snapshot.rows.find(row=>row.channel==='teamAbility'&&row.label.startsWith(actor)),key=actor.toLowerCase();
 return '<section class="combat-side '+key+'"><h3>'+actor+' Side · Power '+combatNumber(snapshot.totals[key+'Power'])+' · Ability '+(combatHasUnknown(ability)&&Number.isFinite(ability.value)?'mindestens ':'')+combatNumber(snapshot.totals[key+'Ability'])+'</h3>'+combatRowsMarkup(power)+combatRowsMarkup(ability)+(snapshot.draws?'<p>Battle-Destiny nach diesem Regelstand: <strong>'+combatNumber(snapshot.draws[actor])+'</strong> Ziehung(en). Eingesetzte oder gesperrte Ability und weitere Kartentexte sind dabei berücksichtigt.</p>':'')+combatFinalPowerMarkup(actor,snapshot)+(snapshot.excluded?.some(e=>e.side===actor)?'<details class="combat-excluded"><summary>Weitere Karten: kein eigenständiger Einheitenbeitrag</summary>'+snapshot.excluded.filter(e=>e.side===actor).map(e=>'<p>'+combatCardMarkup(e.card)+' · '+escapeHTML(e.reason)+'</p>').join('')+'</details>':'')+'</section>';
 }).join('')+'</div>';
}
