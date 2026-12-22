'use strict';
const otWeaponBase={shot:weaponShot,resolve:hothResolveShot,power:cardPowerModifier,forfeit:cardForfeitValueAt,stats:craftStats,travel:travelOptions,options:baseBattleWeaponOptions,total:seWeaponTotalRows,mark:markWeaponFired};
const otCreatureTarget=c=>c?.type==='Creature'||c?.type==='Vehicle'&&c.subType==='Creature';
const otWeaponDefs=[
 ['Light:105',{deploy:h=>ccPersona(h,'Amidala')?0:null,cost:0,draws:1,targets:['Character','Creature'],effect:'otAmidala',bonus:t=>otCreatureTarget(t)?2:0,onlyPrintedTargets:true}],
 ['Light:300',{deploy:h=>h.id==='Light:925'?0:null,cost:0,draws:1,targets:[],onlyPrintedTargets:true}],
 ['Light:372',{deploy:h=>ccPersona(h,'Captain Tarpals')?0:null,cost:0,draws:1,bonus:3,targets:['Character','Creature','Vehicle'],effect:'otTarpals',onlyPrintedTargets:true}],
 ['Light:822',{deploy:h=>otGungan(h)?0:null,cost:0,draws:1,targets:['Character'],effect:'otElectropole',onlyPrintedTargets:true}],
 ['Light:1963',{deploy:h=>h.type==='Starship'&&/N-1/i.test(h.subType)?1:null,cost:1,draws:1,targets:['Starship'],onlyPrintedTargets:true}],
 ['Dark:45',{deploy:h=>otAAT(h)?0:null,cost:0,draws:1,bonus:t=>t.type==='Vehicle'&&!otCreatureTarget(t)?3:1,targets:['Character','Creature','Vehicle'],effect:'otAatCannon',adjacent:true,onlyPrintedTargets:true}],
 ['Dark:783',{deploy:otDroidShip,cost:2,draws:1,targets:['Starship'],effect:'hit',onlyPrintedTargets:true}],
 ['Dark:868',{deploy:h=>otAAT(h)?0:null,cost:1,draws:1,targets:['Character','Creature','Vehicle'],effect:'otEnergy',onlyPrintedTargets:true}],
 ['Dark:2341',{deploy:h=>h.id==='Dark:2268'?0:null,cost:0,draws:2,bonus:2,targets:['Character','Creature','Vehicle'],onlyPrintedTargets:true}]
];
// Correct the predicate-shaped deploy entry into the normal numeric-cost API.
otWeaponDefs.find(([id])=>id==='Dark:783')[1].deploy=h=>otDroidShip(h)?0:null;
PremiereWeapons.registerExpansion(otWeaponDefs);
for(const [id,spec]of [['Light:1982',["Qui-Gon Jinn's Lightsaber",2,0,['Character','Creature']]],['Dark:630',["Maul's Double-Bladed Lightsaber",2,0,['Character']]]]){enhPermanentSpecs[id]=spec;PremiereWeapons.registerExpansion([['enh:weapon:'+id,{deploy:()=>null,cost:0,draws:2,bonus:0,targets:spec[3],effect:'zero',saber:true,onlyPrintedTargets:true}]]);}
weaponShot=function(w,h,t,d,...args){if(origEnabled()&&w.id==='Dark:868'&&t.type==='Creature')return null;if(origEnabled()&&w.id==='Dark:45'&&otCreatureTarget(t)){if(origEntry(h)?.slot!==origEntry(t)?.slot)return null;d=Number.isFinite(d)?d:0;}const shot=otWeaponBase.shot(w,h,t,d,...args);if(!shot||!origEnabled())return shot;
 if(w.id==='Dark:45'){shot.cost=t.type==='Character'?1:0;if(otCreatureTarget(t)){shot.draws=0;shot.bonus=0;}}
 return shot;};
baseBattleWeaponOptions=function(side,timing='weapons',x=battleSession,...args){if(!origEnabled()||!x)return otWeaponBase.options(side,timing,x,...args);const used=x.usedWeapons,counts=x.enhShots,changed=[];if(used)x.usedWeapons=used.filter(w=>!(w.enhHost==='Dark:630'&&(counts?.[w.enhHostInstanceId]??0)<2));if(counts)for(const e of origAll(side,'Dark:630'))if((counts[e.card.instanceId]??0)<2){changed.push([e.card.instanceId,counts[e.card.instanceId]]);counts[e.card.instanceId]=0;}try{return otWeaponBase.options(side,timing,x,...args);}finally{if(used)x.usedWeapons=used;for(const [id,value]of changed){if(value===undefined)delete counts[id];else counts[id]=value;}}};
origWeaponDrawSelectors.push((side,shot,draws,complete)=>{if(shot.weapon.id!=='Dark:2341')return false;shot.v3CandidateDraws=draws.map(V3Battle.drawSnapshot);const valid=draws.filter(d=>!d.cancelled&&Number.isFinite(d.value));if(valid.length<2){complete(valid);return true;}origChoose(side,shot.weapon,'StAPDestiny',valid.map((draw,index)=>({args:[index],card:draw.card,label:'Destiny '+draw.value+' verwenden',draw})),choice=>complete([choice.draw]),{botChoice:offers=>offers.reduce((a,b)=>a.draw.value>=b.draw.value?a:b)});return true;});
markWeaponFired=function(shot){const result=otWeaponBase.mark(shot);if(origEnabled()&&shot.weapon.id==='Light:372'&&origEntry(shot.weapon))seLoseFromTable(shot.weapon,'used');return result;};
function otWeaponTurnValue(card,key){return card[key]?.turn===state.game.timing.turn?card[key]:null;}
hothResolveShot=function(side,shot,total,draws,complete){if(!origEnabled())return otWeaponBase.resolve(side,shot,total,draws,complete);const w=shot.weapon,t=shot.target,slot=shot.targetSlot??battleSession?.site,enemy=origOwner(t)??PremiereGame.otherSide(side),defense=updatedShotDefense(shot,slot);
 if(w.id==='Dark:783'&&total!==null&&total+1===defense){t.origTheedPowerZero={turn:state.game.timing.turn,source:V3Battle.ref(w)};if(battleSession)recordBattleShot(battleSession,side,shot,total,defense,false);complete();return true;}
 if(!['otAmidala','otTarpals','otElectropole','otAatCannon','otEnergy'].includes(shot.effect))return otWeaponBase.resolve(side,shot,total,draws,complete);
 v3RecordWeaponDraws(shot,draws);
 const record=hit=>{if(battleSession)recordBattleShot(battleSession,side,shot,total,defense,hit);};
 if(shot.effect==='otEnergy'){
  if(total===null){record(false);complete();return true;}
  origChoose(side,w,'EnergySubtract',[{args:[0],label:'Waffen-Destiny '+total+' beibehalten',value:total},{args:[-1],label:'Waffen-Destiny auf '+Math.max(0,total-1)+' reduzieren',value:Math.max(0,total-1)}],choice=>{
   total=choice.value;const values=[...new Set(t.destinyValues?.length?t.destinyValues:[PremiereBattle.printedDestiny(t)])].filter(Number.isFinite);
   const check=value=>{const hit=total===value;shot.v3Comparisons={mode:'destinyMatch',targetDestiny:value,chosenTotal:total};record(hit);if(hit)ccBeforeWeaponHit(side,shot,slot,()=>{applyWeaponResult({...shot,effect:'hit'},enemy,slot);complete();});else complete();};
   if(values.length>1)origChoose(enemy,w,'EnergyTargetDestiny',values.map(value=>({args:[value],label:t.name+' zählt als Destiny '+value,value})),c=>check(c.value),{botChoice:offers=>offers.find(o=>o.value!==total)??offers[0]});else check(values[0]);
  });return true;
 }
 const success=shot.effect==='otAatCannon'&&otCreatureTarget(t)||total!==null&&total>defense;record(success);
 if(success){
  if(shot.effect==='otAmidala'){if(otCreatureTarget(t))seLoseFromTable(t);else{t.origTheedPowerZero={turn:state.game.timing.turn,source:V3Battle.ref(w)};t.origTheedForfeitZero={turn:state.game.timing.turn,source:V3Battle.ref(w)};}}
  if(shot.effect==='otTarpals'){(t.origTheedPowerPenalties??=[]).push({turn:state.game.timing.turn,amount:-3,source:V3Battle.ref(w)});t.origTheedLandspeedZero={turn:state.game.timing.turn,source:V3Battle.ref(w)};}
  if(shot.effect==='otElectropole')(t.origTheedPowerPenalties??=[]).push({turn:state.game.timing.turn,amount:-4,source:V3Battle.ref(w)});
  if(shot.effect==='otAatCannon')seLoseFromTable(t);
 }
 if(shot.effect==='otTarpals'){const e=origEntry(w);if(e)seLoseFromTable(w,'used');}
 complete();return true;
};
cardPowerModifier=function(c,side,slot,...args){const n=otWeaponBase.power(c,side,slot,...args);if(!origEnabled())return n;const zero=otWeaponTurnValue(c,'origTheedPowerZero');if(zero)return V3CombatTrace.fixed('modifierPower',n,-(c.power??0),zero.source,'Theed-Waffe: Power 0 bis Zugende');const penalties=new Map();for(const p of c.origTheedPowerPenalties??[])if(p.turn===state.game.timing.turn&&(!penalties.has(p.source.id)||p.amount<penalties.get(p.source.id).amount))penalties.set(p.source.id,p);return n+[...penalties.values()].reduce((sum,p)=>sum+combatTerm(p.amount,p.source,'Electropole: Power-Abzug bis Zugende'),0);};
cardForfeitValueAt=function(c,...args){const zero=origEnabled()&&v3ForfeitReductionAllowed(c,...args)&&otWeaponTurnValue(c,'origTheedForfeitZero');return zero?V3Forfeit.set(0,zero.source,'Amidalas Blaster: Forfeit 0 bis Zugende',c):otWeaponBase.forfeit(c,...args);};
craftStats=function(c,slot,...args){const s=otWeaponBase.stats(c,slot,...args);if(origEnabled()&&otWeaponTurnValue(c,'origTheedPowerZero'))s.power=V3CombatTrace.reset('craftPower',0,c.origTheedPowerZero.source,'Waffenwirkung: Power 0');if(origEnabled()&&otWeaponTurnValue(c,'origTheedLandspeedZero')&&Number.isFinite(s.landspeed))s.landspeed=0;return s;};
travelOptions=function(c,side,from,to,...args){return origEnabled()&&otWeaponTurnValue(c,'origTheedLandspeedZero')?otWeaponBase.travel(c,side,from,to,...args).filter(m=>m.kind!=='Landspeed'):otWeaponBase.travel(c,side,from,to,...args);};
origProviders.push(side=>{
 if(!battleSession||battleSession.segment!=='weapons'||battleSession.weaponTurn!==side||battleSession.origTheedCeaseWeapons)return [];const out=[],slot=battleSession.site,enemy=PremiereGame.otherSide(side);
 for(const c of activeBattleUnits(side).filter(c=>c.id==='Light:925'&&origLive(c)))for(const weapon of (c.weapons??[]).filter(w=>w.id==='Light:300'&&origLive(w))){const used=battleSession.origBoomaShots?.[weapon.instanceId]??0;if(used>=2||!PremiereUnits.canUseWeapon(state,c,weapon))continue;out.push(origOption(weapon,'booma',[c.instanceId],'Booma-Destiny ziehen ('+(2-used)+' Versuche übrig)',()=>{(battleSession.origBoomaShots??={})[weapon.instanceId]=used+1;PremiereUnits.recordWeaponUse(state,c,weapon);const previous=otCurrentShot;otCurrentShot={weapon,host:c,from:slot,targetSlot:slot,cost:0,draws:1};drawDestinySeries(side,'weapon',1,0,draws=>{otCurrentShot=previous;const n=PremiereBattle.total(draws),targets=otPhysical(enemy,slot).filter(c=>['Character','Vehicle'].includes(c.type));origRecord(weapon,'Booma: Destiny '+(n??'?')+' gegen '+targets.length+' gegnerische Charaktere / Fahrzeuge');if(n===null||n>=targets.length)return;origChoose(enemy,weapon,'BoomaLoss',targets.map(card=>({args:[card.instanceId],card,label:card.name+' verlieren'})),choice=>seLoseFromTable(choice.card));});return true;}));}
 return out;
});
origResponses.push((side,w)=>{
 const out=[],shot=battleSession?.v3ActiveShot;
 if(w.kind==='finishedBattle')for(const e of origUnits().filter(e=>e.side===side&&e.slot===w.site&&w.participants?.[side]?.includes(e.card)))for(const weapon of (e.card.weapons??[]).filter(c=>c.id==='Light:822'&&origLive(c)))out.push(origOption(weapon,'electropoleReturn',[],'Electropole oben auf Reserve legen',()=>seLoseFromTable(weapon,'deck')));
 if(w.kind==='destiny'&&w.purpose==='weapon'&&shot?.weapon?.id==='Dark:868'&&!w.draw.cancelled)for(const e of origAt(side,shot.from,'Dark:1843'))if(!w.origOomAdjusted?.includes(e.card.instanceId))for(const amount of [-1,1])out.push(origOption(e.card,'oomEnergy',[amount],'Energy-Shell-Destiny '+(amount>0?'+1':'−1'),()=>{(w.origOomAdjusted??=[]).push(e.card.instanceId);V3Battle.drawChange(w.draw,Math.max(0,w.draw.value+amount),e.card,'OOM-9: Energy-Shell-Destiny');return true;}));
 return out;
});
const OriginalTheedWeaponsImplemented=new Set(['Light:300','Light:822','Light:105','Light:372','Dark:45','Dark:783','Dark:868','Dark:2341','Light:1982','Dark:630']);
OriginalRules.addImplementation('theed-weapons',OriginalTheedWeaponsImplemented);
