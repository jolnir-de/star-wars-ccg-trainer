// V3 public battle receipts. All references are scalars; hidden Life Force identities are never stored.
const V3Battle = (()=>{
 const drainRef=typeof V3DrainTrace==='undefined'?require('./drain-explanation.js').ref:V3DrainTrace.ref;
 const ref=card=>card?.uid?card:drainRef(card);
 const row=(value,source,label,extra={})=>({value,source:ref(source),label,...extra});
 const sum=rows=>rows.filter(r=>!r.canceled).reduce((n,r)=>n+(Number.isFinite(r.value)?r.value:0),0);
 const clone=value=>value==null?value:structuredClone(value);
 function pending(){return !!(state?.pendingCustody?.length||state?.pendingCardView||state?.pendingReserveSearch||state?.pendingForceLoss||state?.automatedPending||state?.game?.timing.pending||state?.game&&PremiereGame.responseWindow(state.game));}
 function review(){const r=state?.v3BattleReport;return r?.awaiting?r:null;}
 function blocks(){return !!review()&&(!battleSession||!!state.gameWinner)&&(!pending()||!!state.gameWinner);}
 function publicIds(){const ids=[];const view=PremiereGame.playerView(state,playerSide());const visit=value=>{if(!value||typeof value!=='object')return;if(value.id&&value.instanceId)ids.push(value.instanceId);for(const key of ['occupants','weapons','attachments','cloudCityStored'])for(const entry of value[key]??[])visit(entry.card??entry);};for(const side of PremiereGame.sides)for(const cards of view.players[side].board??[])for(const card of cards??[])visit(card);return ids;}
 function record(x=battleSession){
  if(!x||!state?.game)return null;
  if(!x.v3Report){const serial=(state.v3BattleSerial??0)+1;state.v3BattleSerial=serial;
   x.v3Report={schema:1,id:serial,turn:state.game.timing.turn,site:x.site,location:ref(state.locations[x.site]),initiator:x.initiator,status:'active',shots:[],payments:[],losses:[],participants:{},publicIds:publicIds(),openingCost:typeof battleInitiationCost==='function'?battleInitiationCost(x.site):null};
   for(const side of PremiereGame.sides)x.v3Report.participants[side]=(x.participants?.[side]??battleCandidates(side,x.site)).map(ref);
  }
  return x.v3Report;
 }
 function begin(x){return record(x);}
 function sync(x=battleSession){const r=record(x);if(!r)return null;r.shots=clone(x.weaponResults??[]);r.publicIds=[...new Set([...(r.publicIds??[]),...publicIds()])];for(const side of PremiereGame.sides)r.participants[side]=[...new Map([...(r.participants[side]??[]),...(x.participants?.[side]??[]).map(ref)].map(c=>[c.uid,c])).values()];r.stage=x.segment??'weapons';return r;}
 function debt(value){return value?{damage:value.damage,attrition:value.attrition,forceOnly:value.forceOnly??0,hits:(value.hits??[]).map(ref),charged:(value.charged??[]).map(ref),immunity:(value.immunity??[]).map(ref)}:null;}
 function damageReady(x){const r=record(x);if(!r||!x.damage)return;r.result=clone(x.damage.result);r.power=clone(x.damage.power);r.calculation=clone(x.damage.result.v3Calculation??null);r.initial=Object.fromEntries(PremiereGame.sides.map(side=>[side,debt(x.damage.initial[side])]));r.powerSources=clone(x.v3PowerExplanation??null);r.protection=clone(x.v3Protection??null);}
 function complete(x,reason='Kampf beendet',result){const r=sync(x);if(!r)return null;
  if(x.damage){damageReady(x);r.remaining=Object.fromEntries(PremiereGame.sides.map(side=>[side,debt(x.damage.debt[side])]));}
  if(result)r.result=clone(result);r.reason=reason;r.status='complete';r.awaiting=true;
  r.survivors=Object.fromEntries(PremiereGame.sides.map(side=>[side,(x.participants?.[side]??[]).filter(card=>PremiereLocations.findEntry(state,card)?.slot===x.site).map(ref)]));
  state.v3BattleReport=r;return r;
 }
 function acknowledge(id){const r=review();if(!r||r.id!==id||!blocks())return false;r.awaiting=false;return true;}
 function observe(action){const x=battleSession,r=record(x),window=state?.game&&PremiereGame.responseWindow(state.game);return {x,r,action,previousReview:review(),wasBlocking:blocks(),source:ref(window?.card??(['battleForceLoss','finishCardInformation'].includes(action.kind)?null:action.card)),before:Object.fromEntries(PremiereGame.sides.map(side=>[side,debt(x?.damage?.debt[side])])),lossIndex:r?.losses.length??0};}
 function after(observation,result){if(!result||!observation)return;const {x,r,action,previousReview}=observation;
  if(previousReview&&observation.wasBlocking&&action.kind!=='battleReview')previousReview.awaiting=false;
  if(r&&x.damage)for(const side of PremiereGame.sides){const before=observation.before[side],after=debt(x.damage.debt[side]);if(!before)continue;
   const payment=side===action.side&&['battleForfeit','talzForfeit','battleHandForfeit','battleForceLoss','passDamage','damageRelief'].includes(action.kind),changed=before.damage!==after.damage||before.attrition!==after.attrition||before.hits.length!==after.hits.length;
   if(payment||changed)r.payments.push({kind:payment?action.kind:'effect',side,source:observation.source,card:payment&&action.kind!=='battleForceLoss'?ref(action.card):null,target:payment?ref(action.target):null,value:payment?action.value??null:null,before,after,damagePaid:Math.max(0,before.damage-after.damage),attritionPaid:Math.max(0,before.attrition-after.attrition),hit:!!action.hit,charged:!!action.charged,losses:r.losses.slice(observation.lossIndex).filter(loss=>loss.side===side)});
  }
  if(x&&battleSession!==x&&!r?.awaiting)complete(x,'Kampf beendet');
  if(state?.gameWinner&&battleSession&&!battleSession.v3Report?.awaiting){const final=complete(battleSession,'Die Partie endet während des Kampfes');final.finalWinner=state.gameWinner;}
  if(battleSession)sync(battleSession);
 }
 function destination(card){if(!card)return null;for(const side of PremiereGame.sides)for(const pile of ['lost','used','hand'])if(PremiereGame.zones(state,side)[pile]?.some(c=>c.instanceId===card.uid))return {side,pile};if(state.outOfPlay?.some(c=>c.instanceId===card.uid))return {pile:'outOfPlay'};const entry=PremiereGame.sides.flatMap(side=>PremiereLocations.entries(state,side)).find(e=>e.card.instanceId===card.uid);return entry?{side:entry.side,pile:'table',site:entry.slot}:null;}
 function loss(card,side,source='table',site){const r=battleSession?record():review();if(!r)return;
  if(!battleSession&&!(state.pendingForceLoss?.reason==='battleDamage'||pending()))return;
  if(source==='table'&&!r.publicIds?.includes(card.instanceId))return;
  const hidden=source!=='hand'&&source==='lifeForce'&&PremiereGame.lostPileFaceDown(state,side);
  r.losses.push({side,source,site,card:hidden?null:ref(card),hidden,destination:'lost'});
 }
 function forceLoss(card,side,pile,position){if(position!==state)return;const r=battleSession?record():state.pendingForceLoss?.reason==='battleDamage'?review():null;if(!r||!card)return;const hidden=pile!=='hand'&&PremiereGame.lostPileFaceDown(state,side);r.losses.push({side,source:pile,card:hidden?null:ref(card),hidden,force:true,destination:'lost'});}
 function shot(shot,weapon=shot?.weapon,host=shot?.host,target=shot?.target){if(!shot)return shot;if(!shot.v3Shot)shot.v3Shot={cost:[row(shot.cost,weapon,'Feuerkosten laut Waffenregel')],bonus:[row(shot.bonus??0,weapon,'Bonus / Abzug der Waffenregel')],defense:[row(shot.defense,Number.isFinite(PremiereWeapons.definition(weapon)?.threshold)?weapon:target,Number.isFinite(PremiereWeapons.definition(weapon)?.threshold)?'Fester Vergleichswert laut Waffenregel':'Verteidigungs- / Vergleichswert des Ziels')],draws:[row(shot.draws??1,weapon,'Destiny-Ziehungen laut Waffenregel')]};return shot;}
 function change(shot,field,value,source,label){if(!shot.v3Shot)V3Battle.shot(shot);const rows=shot.v3Shot[field]??=[];rows.push(row(value-(shot[field]??0),source,label));shot[field]=value;return value;}
 function snapshot(shot,total,defense,hit){V3Battle.shot(shot);const data=clone(shot.v3Shot);data.weapon=ref(shot.weapon);data.host=ref(shot.host);data.target=ref(shot.target);data.targets=(shot.targets??[shot.target]).map(ref);data.costTotal=shot.cost;data.bonusTotal=shot.bonus??0;data.defenseTotal=defense;data.total=total;data.hit=hit;data.effect=shot.effect;data.from=shot.from;data.site=shot.targetSlot;data.drawReceipts=clone(shot.v3Draws??[]);
  if(sum(data.defense)!==defense&&Number.isFinite(defense))data.defense.push(row(defense-sum(data.defense),null,'Aktualisierter Vergleichswert nach Antworten'));
  if(sum(data.bonus)!==(shot.bonus??0))data.bonus.push(row((shot.bonus??0)-sum(data.bonus),null,'Weiterer Waffenmodifikator'));
  if(sum(data.cost)!==shot.cost)data.cost.push(row(shot.cost-sum(data.cost),null,'Aktualisierte Feuerkosten'));
  data.comparisons=clone(shot.v3Comparisons??null);data.totalRows=clone(shot.v3TotalRows??[]);data.groupPayment=clone(shot.v3GroupPayment??null);data.defenderDraws=clone(shot.v3DefenderDraws??[]);if(Number.isFinite(total)&&!['combined','atgar','harpoon','destinyMatch'].includes(data.comparisons?.mode)){data.attackRows=[...data.drawReceipts.filter(d=>!d.cancelled&&Number.isFinite(d.value)).map(d=>row(d.value,d.card,'Gewertete Waffen-Destiny')), ...clone(data.bonus),...clone(data.totalRows)];if(data.comparisons?.mode==='powerDuel')data.attackRows.push(row(data.comparisons.attackPower,data.host,'Power des Angreifers'));const rest=total-sum(data.attackRows);if(rest)data.attackRows.push(row(rest,null,'Untergrenze / weitere Anpassung des Angriffsergebnisses'));}if(shot.target&&PremiereLocations.findEntry(state,shot.target)){const trace=v3DefenseTrace(shot.target,shot.targetSlot??battleSession?.site??shot.from);if(trace.value===defense)data.defenseTrace=trace;}return data;
 }
 function drawStart(draw,modifier,rows=[]){const printed=PremiereBattle.printedDestiny(draw.card);draw.v3Receipt={card:ref(draw.card),printed,rows:[row(printed,draw.card,'Gedruckte Destiny'),...(rows.length?clone(rows):modifier?[row(modifier,null,'Modifikator je Ziehung')]:[])]};const sumRows=sum(draw.v3Receipt.rows);if(Number.isFinite(draw.value)&&sumRows!==draw.value)draw.v3Receipt.rows.push(row(draw.value-sumRows,null,'Untergrenze / anfänglicher Destiny-Wert'));return draw;}
 function drawChange(draw,value,source,label){if(draw?.v3Receipt&&Number.isFinite(value)&&value!==draw.value){if(Number.isFinite(draw.value))draw.v3Receipt.rows.push(row(value-draw.value,source,label));else{for(const item of draw.v3Receipt.rows)item.canceled=true;draw.v3Receipt.rows.push(row(value,source,label));}}draw.value=value;return value;}
 function drawSnapshot(draw){const receipt=clone(draw.v3Receipt??{card:ref(draw.card),printed:PremiereBattle.printedDestiny(draw.card),rows:[]});receipt.value=draw.value;receipt.cancelled=!!draw.cancelled;if(Number.isFinite(draw.value)&&sum(receipt.rows)!==draw.value)receipt.rows.push(row(draw.value-sum(receipt.rows),null,'Weiterer geänderter Destiny-Wert'));return receipt;}
 return {ref,row,sum,clone,pending,review,blocks,record,begin,sync,debt,damageReady,complete,acknowledge,observe,after,destination,loss,forceLoss,shot,change,snapshot,drawStart,drawChange,drawSnapshot};
})();
if(typeof module!=='undefined')module.exports=V3Battle;else globalThis.V3Battle=V3Battle;
const v3WeaponTerm=(value,source,label,site)=>V3CombatTrace.term('weaponDestiny',value,source,label,site);
function v3WeaponDestinyQuote(side,shot){return V3CombatTrace.capture(()=>V3CombatTrace.group('weaponDestiny','Modifikatoren je Waffen-Destiny',shot.weapon,()=>weaponDestinyModifier(side,shot)));}
function v3RecordWeaponDraws(shot,draws){shot.v3Draws=draws.map(V3Battle.drawSnapshot);}

function v3AlterShot(shot,values,source,label){const copy={...shot,v3Shot:V3Battle.clone(shot.v3Shot)};V3Battle.shot(copy);for(const [field,value]of Object.entries(values))V3Battle.change(copy,field,value,source,label);return copy;}
function v3CancelWeapon(side,shot,reason='Angriff aufgehoben'){if(!battleSession)return;recordBattleShot(battleSession,side,shot,null,shot.defense,false);const result=battleSession.weaponResults.at(-1);result.outcome=reason;result.v3.cancelled=true;result.v3.cancelledBy=V3Battle.ref(typeof drainResolvingSource==='undefined'?null:drainResolvingSource??drainActionSource);}

function v3DrawCombined(draw,terms){const raw=terms.reduce((n,r)=>n+r.value,draw.value),next=Math.max(0,raw);if(draw.v3Receipt){draw.v3Receipt.rows.push(...terms.filter(r=>r.value));if(next!==raw)draw.v3Receipt.rows.push(V3Battle.row(next-raw,null,'Untergrenze: Destiny 0'));}draw.value=next;return next;}
function v3ResultStart(x,parts,result){result.v3Calculation={sides:{}};for(const side of PremiereGame.sides){const enemy=PremiereGame.otherSide(side),p=parts[side],e=parts[enemy],key=side.toLowerCase();result.v3Calculation.sides[side]={power:[V3Battle.row(p.power,null,'Power nach Karten- und Kampfmodifikatoren'),V3Battle.row(p.battle,null,'Battle Destiny',{draws:V3Battle.clone(x[key+'DrawCards']??[])}),V3Battle.row(p.powerDestiny,null,'Weitere Power-Destiny / Lernbonus',{draws:V3Battle.clone((x.additionalDraws??[]).filter(d=>d.side===side&&d.purpose==='power'))})],attrition:[V3Battle.row(e.battle,null,'Battle Destiny der Gegenseite',{draws:V3Battle.clone(x[enemy.toLowerCase()+'DrawCards']??[])}),V3Battle.row(e.attritionDestiny,null,'Zusätzliche Attrition-Destiny / Lernbonus',{draws:V3Battle.clone((x.additionalDraws??[]).filter(d=>d.side===enemy&&d.purpose==='attrition'))})],damage:[]};}return result;}
function v3ResultChange(result,side,field,before,after,label,sources=[]){if(before!==after)result.v3Calculation.sides[side][field].push(V3Battle.row(after-before,null,label,{before,after,sources:sources.filter(Boolean)}));}
function v3ReductionSources(x,side){return Object.entries(x.hothReductions??{}).filter(([key])=>key.startsWith(side+':')).map(([key,value])=>({source:x.v3ReductionSources?.[key]??null,value}));}
function v3DefenseTrace(card,slot){
 const ability=V3CombatTrace.capture(()=>V3CombatTrace.group('ability','Ability des Ziels',card,()=>cardAbility(card))),maneuver=V3CombatTrace.capture(()=>V3CombatTrace.group('maneuver','Maneuver des Ziels',card,()=>craftStats(card,slot),'maneuver')),armor=V3CombatTrace.capture(()=>V3CombatTrace.group('armor','Armor des Ziels',card,()=>craftStats(card,slot),'armor'));
 const stats={armor:armor.totals,maneuver:maneuver.totals},value=PremiereWeapons.defense(card,ability.totals,stats);let rows;
 if(card.type==='Character'){if(value===ability.totals)rows=ability.rows;else rows=[V3Battle.row(value,card,'Höchster gültiger Wert aus Ability, Armor und Maneuver')];}
 else if(value===armor.totals)rows=armor.rows;else if(value===maneuver.totals)rows=maneuver.rows;else rows=[V3Battle.row(value,card,'Verteidigung nach Zielregel')];
 return {value,rows};
}
function v3WeaponQuote(request){if(!state||request.gameId!==currentGame()?.id||request.revision!==currentGame()?.revision)return null;const action=legalActions(state,request.side,request).find(a=>a.kind===request.kind&&a.args.length===request.args.length&&a.args.every((v,i)=>v===request.args[i]));if(!action)return null;const shot=action.kind==='computerFire'?v3ComputerShot(action):action.shot??action;if(!shot.weapon||!shot.host||!shot.target)return null;const data=V3Battle.snapshot(shot,null,shot.defense,false),quote=v3WeaponDestinyQuote(request.side,shot);data.destinyRows=quote.rows[0]?.rows??[];data.drawCount=shot.draws;if(shot.effect==='jpVibro')data.comparisons={mode:'powerDuel',attackPower:creaturePower(shot.host,request.side,shot.from),defensePower:creaturePower(shot.target,PremiereGame.otherSide(request.side),shot.targetSlot)};return data;}
function v3ComputerShot(choice){const {shot,mode,rule,card}=choice;return {...(mode==='combined'?v3AlterShot(shot,{draws:shot.draws*2,cost:shot.cost*2},card,'Targeting Computer: zweimal kombiniert feuern'):shot),computerPenalty:rule.penalty,v3ComputerSource:V3Battle.ref(card)};}
const V3Protection=(()=>{let rows=null;const number=value=>value===Infinity?'alle':value;function term(value,source,label){if(rows)rows.push({value:number(value),source:V3Battle.ref(source),label});return value;}function max(before,next,source,label){const value=Math.max(before,next);if(rows&&value>before)rows.push({value:number(value),before:number(before),source:V3Battle.ref(source),label});return value;}function set(value,source,label){if(rows){for(const row of rows)row.canceled=true;term(value,source,label);}return value;}function scope(card,run){if(!rows)return run();const parent=rows;rows=[];try{const value=run();parent.push({value:number(value),source:V3Battle.ref(card),label:'Schutz der Einheit / des geschlossenen Trägers',rows});return value;}finally{rows=parent;}}function capture(run){const parent=rows;rows=[];try{return {value:run(),rows};}finally{rows=parent;}}return {term,max,set,scope,capture,number};})();
V3Battle.protectionTrace=V3Protection;
