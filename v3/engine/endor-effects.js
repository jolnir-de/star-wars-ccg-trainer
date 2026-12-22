'use strict';
// Only cards whose entire rules are implemented belong in this set.
const EndorEffectsImplemented=new Set();
const enEffectTable=new Set(['Light:74','Light:211','Light:507','Light:1216','Light:1317','Dark:106','Dark:208','Dark:241','Dark:588','Dark:836','Dark:1256','Dark:1258','Dark:1905','Dark:2193']);
// Printed identity and physical presence survive cancellation of game text.
const enEffectTargets=(side,id)=>enUnits().filter(e=>!e.unavailable&&(!side||e.side===side)&&(!id||e.card.id===id));
const enEffectTargetsAt=(side,slot,id)=>enEffectTargets(side,id).filter(e=>e.slot===slot);
const enEffectPresent=(side,slot)=>PremiereLocations.presentCards(state,side,slot);
const enExterior=slot=>!!state.locations[slot]&&isExteriorPlanetSite(state.locations[slot]);
const enTurn=()=>state.game.timing.turn;
function enCondition(card,key){return (card?.enConditions??[]).filter(r=>r.key===key&&r.turn===enTurn());}
function enSetCondition(card,source,key,value=true){(card.enConditions??=[]).push({key,value,turn:enTurn(),source:V3Battle.ref(source)});}
function enEffect(side,id){return enEffects(id,side)[0];}
function enArmed(card){return (card.weapons??[]).some(enLive)||/permanent weapon.*blaster/i.test(card.gametext??'');}
function enTraining(card,side){const e=enEffect(side,side==='Light'?'Light:507':'Dark:1256');return e&&card.subType===(side==='Light'?'Rebel':'Imperial')&&card.uniquenessLimit!==1&&(card.weapons??[]).some(w=>enLive(w)&&w.uniquenessLimit!==1&&/blaster/i.test(w.name))?e:null;}
function enLowSites(side){return state.locations.flatMap((loc,slot)=>loc&&isSite(loc)&&enBattleground(slot)&&enOccupy(side,slot)&&enUnits().some(e=>e.side===side&&e.slot===slot&&!e.unavailable&&e.card.type==='Character'&&!e.card.undercover&&Number.isFinite(printedBattleDestiny(e.card))&&printedBattleDestiny(e.card)<4)?[slot]:[]);}
const enEffectBase={options:hothEffectOptions,settle:settleHothEffect,forfeit:cardForfeitValueAt,immunity:battleImmunity,weapon:hothWeaponDestiny,total:hothBattleDestinyResult,alter:alterTarget,move:hothMovementAllowed,deploy:characterLocationAllowed,craftDeploy:craftDeployCost};
function enEffectDeployOptions(side,window){
 if(window||state.activeSide!==side||state.phase!==2||battleSession)return [];
 const out=[],enemy=PremiereGame.otherSide(side);
 enOwn(side).hand.forEach((card,index)=>{
  if(card.set!=='8'||card.type!=='Effect'||!withinDeploymentLimit(card,side))return;
  const add=(args,label,extra={})=>{const cost=extra.cost??0;if(cost<=forceBudget(side))out.push({card,index,choice:[index,'enEffect',...args],label:card.name+' · '+label,cost,...extra});};
  if(enEffectTable.has(card.id)){add([],'Auf Tisch ausspielen');return;}
  if(card.id==='Light:573'&&!enEffects('Light:2512').length)return;
  for(const e of enEffectTargets()){
   if(card.id==='Light:573'&&e.side===side&&ccPersona(e.card,'Leia')||card.id==='Light:1224'&&e.side===side&&ccPersona(e.card,'Han')||card.id==='Light:2512'&&e.side===side&&ccPersona(e.card,'Chewie')||card.id==='Dark:2793'&&e.side===side&&(enTrait(e.card,'general')||enTrait(e.card,'commander')))add([e.card.instanceId],e.card.name,{host:e.card});
   if(card.id==='Dark:2081'&&e.side===enemy&&e.card.type==='Character'&&!isDroid(e.card)&&isSite(state.locations[e.slot])&&enEffectTargets(side).some(s=>enScout(s.card)&&isSite(state.locations[s.slot])&&(s.slot===e.slot||adjacentSites(s.slot,e.slot))))add([e.card.instanceId],e.card.name,{host:e.card});
  }
  state.locations.forEach((loc,site)=>{
   if(!loc)return;
   if(card.id==='Light:1224'&&(loc.owner??loc.side)===side&&/war room/i.test(loc.name))add([site],loc.name,{site});
   if(card.id==='Dark:423'&&/\bback door$/i.test(enTitle(loc))||card.id==='Dark:1901'&&/\bbunker$/i.test(enTitle(loc)))add([site],loc.name,{site});
   if(card.id==='Dark:124'&&isSystem(loc)&&locationTitle(loc)==='carida')add([site],loc.name,{site});
   if(card.id==='Dark:803'&&isSite(loc)&&loc.locationTags?.includes('Interior')&&loc.cardIcons?.includes('Scomp Link'))add([site],loc.name,{site});
   if(card.id==='Dark:2202')add([site],loc.name,{site});
   if(card.id==='Light:2819'&&enOnPlanet(site,'endor')&&enEffectPresent(side,site).some(enEwok))add([site],loc.name,{site,cost:2});
  });
 });return out;
}
hothEffectOptions=function(side,window=null){return enEffectBase.options(side,window).concat(enEnabled()?enEffectDeployOptions(side,window):[]);};
settleHothEffect=function(frame){
 if(!enEnabled()||frame.card.set!=='8')return enEffectBase.settle(frame);
 if(frame.cancelled){loseOwnedCard(frame.card,frame.side);return;}
 const e={...frame,target:frame.side,enEffect:true};for(const k of ['kind','choice','index','resolve'])delete e[k];
 if(frame.host){(frame.host.attachments??=[]).push(frame.card);(state.tableEffects??=[]).push(e);}
 else if(Number.isInteger(frame.site))(state.locationEffects[frame.site]??=[]).push(e);else(state.tableEffects??=[]).push(e);
 enRecord(frame.card,frame.card.name+' liegt aktiv aus.');
};
cardForfeitValueAt=function(card,side,slot,...args){
 let n=enEffectBase.forfeit(card,side,slot,...args);if(!enEnabled()||n===null)return n;
 const training=enTraining(card,side);if(training)n+=V3Forfeit.add(2,training.card,'Ausbildung: bewaffneter nicht-einzigartiger Soldat');
 const scout=enBiker(card)?enEffects('Dark:2193')[0]:enEffect(side,'Light:1216');if(scout&&(enBiker(card)||enScout(card)&&card.uniquenessLimit!==1))n+=V3Forfeit.add(1,scout.card,'Scout: Forfeit +1');
 const order=enEffects(card.subType==='Rebel'?'Light:1317':'Dark:1258')[0];if(order&&card.uniquenessLimit===1&&['Rebel','Imperial'].some(type=>PremiereUnits.hasSubtype(card,type))&&cardAbility(card)<3)n+=V3Forfeit.add(2,order.card,'Aufstand / Haftbefehl: Forfeit +2');
 for(const r of state.enEwokForfeit??[])if(r.side===side&&r.turn===enTurn()&&enEwok(card))n+=V3Forfeit.add(r.value,r.source,'Ewok-Forfeit bis Zugende');
 for(const r of enCondition(card,'forfeit'))n+=V3Forfeit.add(r.value,r.source,'Interrupt bis Zugende');
 const zero=v3ForfeitReductionAllowed(card,side,slot)&&enCondition(card,'forfeitZero')[0];return zero?V3Forfeit.set(0,zero.source,'Forfeit bis Zugende 0',card):Math.max(0,n);
};
battleImmunity=function(side,card,slot,...args){let n=enEffectBase.immunity(side,card,slot,...args);if(!enEnabled()||!enExterior(slot))return n;const source=ccPersona(card,'Han')&&enBattleground(slot)?enEffect(side,'Light:1224'):ccPersona(card,'Chewie')?enEffects('Light:2512',side).find(e=>e.host===card):null;return source?V3Protection.max(n,4,source.card,'Endor-Unterstützung: immun gegen Attrition < 4'):n;};
hothWeaponDestiny=function(side,shot,...args){let n=enEffectBase.weapon(side,shot,...args);if(!enEnabled())return n;for(const r of enCondition(shot.host,'weaponDraw'))n+=v3WeaponTerm(r.value,r.source,'Scout-Feuerunterstützung');const e=enEffects('Light:2512',side).find(e=>e.host===shot.host);if(e&&enBattleground(shot.targetSlot??battleSession?.site)&&enEffectTargetsAt(side,enEntry(shot.host)?.slot).some(e=>ccPersona(e.card,'Han')))n+=v3WeaponTerm(1,e.card,'That’s One: Chewie mit Han');return n;};
hothBattleDestinyResult=function(side,draws,totals){const result=enEffectBase.total(side,draws,totals);if(!enEnabled()||!battleSession||!draws.some(d=>!d.cancelled))return result;let n=0;for(const c of activeBattleUnits(side)){if(PremiereLocations.present(state,c,battleSession.site)&&enTraining(c,side))n++;for(const e of enEffects('Dark:2793',side))if(e.host===c)n+=ccPersona(c,'Igar')?2:1;}n+=(battleSession.enDestinyModifiers??[]).filter(r=>r.side===side).reduce((a,r)=>a+r.value,0);battleSession[side.toLowerCase()+'Destiny']+=n;return result;};
alterTarget=function(card,slot){if(!enEnabled()||card?.set!=='8')return enEffectBase.alter(card,slot);const side=enOwner(card);if(['Light:507','Dark:1256'].includes(card.id))return !enEffectTargets(side).some(e=>(e.card.weapons??[]).some(w=>enLive(w)&&w.uniquenessLimit!==1&&/blaster/i.test(w.name)));if(card.id==='Dark:124'){const e=enEffects(card.id,side).find(e=>e.card===card);return !e||!enOccupy(side,e.site);}return enEffectBase.alter(card,slot);};
function enClosed(side,to){return enEnabled()&&side==='Light'&&/\bbunker$/i.test(enTitle(state.locations[to]))&&enEffects('Dark:423','Dark').length>0;}
hothMovementAllowed=function(side,card,from,to,...args){return !enClosed(side,to)&&!enCondition(card,'frozen').length&&enEffectBase.move(side,card,from,to,...args);};
characterLocationAllowed=function(card,loc,...args){return !enClosed(enOwner(card),state.locations.indexOf(loc))&&enEffectBase.deploy(card,loc,...args);};
craftDeployCost=function(card,loc,side,...args){return enClosed(side,state.locations.indexOf(loc))?null:enEffectBase.craftDeploy(card,loc,side,...args);};
enContinuousProviders.push(()=>{
 for(const e of enEffects()){
  const side=enOwner(e.card),enemy=PremiereGame.otherSide(side),id=e.card.id;
  if(['Light:1216','Dark:2193'].includes(id)&&enLowSites(side).length<2)hothCancelEffect(dagoOriginalEffect(e));
  if(id==='Dark:423'&&state.locations.some((loc,i)=>loc&&(/\bback door$|\blanding platform$/i.test(enTitle(loc)))&&enControl(enemy,i)))hothCancelEffect(dagoOriginalEffect(e));
  if(id==='Light:2819'&&enControl(enemy,e.site))hothCancelEffect(dagoOriginalEffect(e));
 }
});
enTiming.push(event=>{
 const tasks=[],side=state.activeSide;
 if(event==='phase:start')for(const e of enEffects()){
  const owner=enOwner(e.card),enemy=PremiereGame.otherSide(owner);
  if(state.phase===5&&['Light:1216','Dark:2193'].includes(e.card.id)&&!enLowSites(enemy).length)tasks.push(done=>dagoLoss(enemy,1,e.card.name,done));
  if(state.phase===1&&owner===side&&e.card.id==='Dark:2081'){
   const slot=enEntry(e.host)?.slot,scouts=enEffectTargetsAt(side,slot).map(e=>e.card).filter(c=>enScout(c)&&!c.undercover);if(scouts.length)tasks.push(done=>dagoLoss(enemy,scouts.some(enBiker)?3:2,e.card.name,done));
  }
 }return tasks;
});
enProviders.push(side=>{
 if(state.activeSide!==side||battleSession)return [];const out=[];
 for(const e of enEffects(null,side)){
  const names=e.card.id==='Light:1224'&&state.phase===2?["that's one",'count me in',"i'm with you too"]:e.card.id==='Dark:2793'&&state.phase===1?['imperial propaganda']:null;
  if(names&&!enUsed(e.card,'search')&&enOwn(side).deck.some(c=>names.includes(enTitle(c))))out.push(enOption(e.card,'search',[],'Passende Karte aus Reserve auf die Hand',()=>{enMark(e.card,'search');enSearch(side,e.card,'deck',c=>names.includes(enTitle(c)));return true;}));
  if(['Light:1317','Dark:1258'].includes(e.card.id)&&state.phase===2&&!enUsed(e.card,'bay'))out.push(...jpDeployOptions(side,e.card,'deck',c=>isSite(c)&&c.locationTags?.includes('Docking Bay')).map(o=>({...o,resolve:s=>{const r=o.resolve(s);if(r)enMark(e.card,'bay');return r;}})));
 }return out;
});
