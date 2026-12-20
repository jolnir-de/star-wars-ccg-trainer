'use strict';
const endorCharacterBattleBase={draws:battleDestinyDrawCount,immunity:battleImmunity,total:hothBattleDestinyResult,power:hothBattlePower,attrition:battleAttritionAgainst,weapon:hothWeaponDestiny,drain:forceDrainEffects};
function endorBattleEntries(side,slot=battleSession?.site){if(!battleSession||battleSession.site!==slot)return [];const members=activeBattleUnits(side);return endorAt(side,slot).filter(e=>members.includes(e.card)||e.carriers.some(c=>members.includes(c))&&!excludedAtBattle(e.card,slot));}
const endorBattleSources=(side,id)=>endorBattleEntries(side).filter(e=>(!id||e.card.id===id)&&seLive(e.card));
function endorBattleWith(card,side,predicate,present=false){const e=seEntry(card);return !!e&&(side?endorBattleEntries(side,e.slot):PremiereGame.sides.flatMap(s=>endorBattleEntries(s,e.slot))).some(other=>other.card!==card&&predicate(other.card)&&(!present||PremiereLocations.physicalPlace(e)===PremiereLocations.physicalPlace(other)));}
function endorDresselian(side){return !!battleSession&&isSite(state.locations[battleSession.site])&&state.locations[battleSession.site].locationTags.includes('Exterior')&&endorBattleSources(side,'Light:776').length>0&&endorBattleEntries(PremiereGame.otherSide(side)).some(e=>e.card.subType==='Alien'&&e.card.uniquenessLimit!==1);}
battleDestinyDrawCount=function(side,slot,...args){
 let count=endorCharacterBattleBase.draws(side,slot,...args);if(!endorEnabled()||count===null||!battleSession||battleSession.site!==slot)return count;
 for(const e of endorBattleSources(side)){
  const c=e.card,crew=endorCrewEntry(c);
  if(c.id==='Light:904'&&endorSurface(slot)&&endorBattleWith(c,null,endorEwok,true))count=Math.max(count,1);
  if(c.id==='Dark:166'&&crew?.role==='pilot'&&endorAtst(crew.host)||c.id==='Dark:1518'&&crew?.role==='pilot'&&crew.host.id==='Dark:2497')count=Math.max(count,1);
  if(c.id==='Dark:496'&&crew?.role==='pilot'&&(crew.host.id==='Dark:2495'||/\bAT-AT\b/.test(crew.host.subType)&&crew.host.uniquenessLimit!==1))count++;
  if(c.id==='Dark:541'&&isSite(state.locations[slot])&&endorBattleWith(c,side,other=>other.id==='Dark:2231'))count++;
 }
 const enemy=PremiereGame.otherSide(side);
 if(endorDresselian(enemy)||endorBattleSources(enemy,'Dark:1756').length&&endorBattleEntries(side).some(e=>SpecialEditionRules.operative(e.card)))count=Math.min(count,1);
 return count;
};
battleImmunity=function(side,card,slot,...args){let value=endorCharacterBattleBase.immunity(side,card,slot,...args);if(endorEnabled()&&card.id==='Light:776'&&seLive(card)&&endorDresselian(side))value=V3Protection.max(value,4,card,'Dresselian im äußeren Battle gegen nicht einzigartigen Alien');return value;};
hothBattleDestinyResult=function(side,draws,totals){
 const result=endorCharacterBattleBase.total(side,draws,totals);if(!endorEnabled()||!battleSession||!draws.some(d=>!d.cancelled))return result;
 const slot=battleSession.site,rows=[];
 for(const e of endorBattleSources(side)){
  const c=e.card,crew=endorCrewEntry(c);
  if(c.id==='Dark:535'&&crew?.role==='pilot'&&endorBike(crew.host))rows.push(V3Battle.row(1,c,'Avarik steuert Speeder Bike im Battle'));
  if(c.id==='Dark:2229'&&endorBattleWith(c,side,other=>other.id==='Dark:535'))rows.push(V3Battle.row(2,c,'Elsek im Battle mit Avarik'));
 }
 if(endorSurface(slot)&&endorBattleEntries(side).some(e=>endorEwok(e.card)))for(const e of endorActive(side,'Light:1574').filter(e=>endorSurface(e.slot)))rows.push(V3Battle.row(1,e.card,'Logray auf Endor: Ewok im Battle'));
 const key=side.toLowerCase()+'Destiny';if(Number.isFinite(battleSession[key]))battleSession[key]+=rows.reduce((n,r)=>n+r.value,0);
 (battleSession.seBattleDestinyRows??={})[side]=[...battleSession.seBattleDestinyRows?.[side]??[],...rows];return result;
};
hothBattlePower=function(side,slot,...args){
 let value=endorCharacterBattleBase.power(side,slot,...args);if(!endorEnabled())return value;
 for(const e of endorActive(side,'Dark:1623').filter(e=>e.slot===slot))value+=combatTerm(endorPresent(side,slot).filter(c=>characterTraits(c).includes('trooper')).length,e.card,'Hewex: gesamte Power je anwesendem eigenen Trooper','teamPower');
 return value;
};
function endorAttritionRows(side){
 if(!endorEnabled()||!battleSession)return [];
 const enemy=PremiereGame.otherSide(side),slot=battleSession.site,rows=[];
 for(const e of endorBattleSources(enemy)){
  const c=e.card,crew=endorCrewEntry(c);
  if(c.id==='Light:2582')rows.push(V3Battle.row(endorBattleEntries(enemy).filter(e=>endorEwok(e.card)).length,c,'Threepio: Attrition je eigenem Ewok im Battle'));
  if(c.id==='Dark:166'&&crew?.role==='pilot'&&endorAtst(crew.host))rows.push(V3Battle.row(1,c,'AT-ST Pilot: kumulative zusätzliche Attrition'));
  if(c.id==='Dark:2497'&&seHasCrew(c,(p,role)=>role==='pilot'&&p.id==='Dark:1518'))rows.push(V3Battle.row(1,c,'Arnet steuert Tempest Scout 1: Attrition +1'));
  if(c.id==='Dark:1527'&&state.locations[slot].locationTags.includes('Exterior')){const present=endorPresent(enemy,slot);rows.push(V3Battle.row(2*Math.min(present.filter(endorBikerScout).length,present.filter(p=>characterTraits(p).includes('trooper')&&!endorBikerScout(p)).length),c,'Grond: Attrition je anwesendem Biker-Scout-/Trooper-Paar'));}
 }
 const barich=battleSession.endorBarich?.[side];if(barich)rows.push(V3Battle.row(-barich.amount,barich.source,'Barich: gegnerische Attrition verringern'));
 return rows.filter(r=>r.value);
}
battleAttritionAgainst=function(side,...args){
 const value=endorCharacterBattleBase.attrition(side,...args);return value===null?null:Math.max(0,value+endorAttritionRows(side).reduce((n,r)=>n+r.value,0));
};
hothWeaponDestiny=function(side,shot,...args){
 let value=endorCharacterBattleBase.weapon(side,shot,...args);if(!endorEnabled())return value;
 if(shot.weapon?.subType==='Character'&&['Light:543','Light:1526'].includes(shot.host?.id)&&seLive(shot.host))value+=v3WeaponTerm(1,shot.host,'Janse / Greeve: jeder Charakterwaffen-Destiny-Draw +1');
 if(shot.host?.id==='Dark:2495'&&seLive(shot.host))value+=v3WeaponTerm(1,shot.host,'Tempest 1: jeder Waffen-Destiny-Draw +1');
 if(endorCombat(shot.host))for(const o of seCrew(shot.host).filter(o=>o.role==='pilot'&&o.card.id==='Dark:1543'&&seLive(o.card)).slice(0,1))value+=v3WeaponTerm(shot.host.id==='Dark:2498'||endorBattleWith(o.card,side,p=>p.id==='Dark:1625',true)?2:1,o.card,'Watts: Waffen-Destiny des gesteuerten Combat Vehicle');
 return value;
};
forceDrainEffects=function(side,slot,...args){const plan=endorCharacterBattleBase.drain(side,slot,...args);if(!plan||!endorEnabled()||!endorSurface(slot))return plan;
 const rows=endorActive(side,'Light:1416').filter(e=>endorSurface(e.slot)&&endorPresent(side,e.slot).includes(e.card)&&endorPresent(side,slot).some(c=>c!==e.card&&endorEwok(c))).map(e=>V3DrainTrace.term('modifier',1,e.card,'Kazak unterstützt anderes anwesendes eigenes Ewok',e.slot));return V3DrainTrace.modify(plan,rows);
};
endorResponses.push((side,window)=>{
 if(window.kind!=='destiny'||window.purpose!=='battle'||window.side===side||window.draw.cancelled||!battleSession||forceBudget(side)<2)return [];
 const slot=battleSession.site;return endorBattleSources(side,'Light:1025').filter(e=>!seUsed(e.card,'endorSoloCancel','battle')&&endorBattleWith(e.card,side,c=>ccPersona(c,'Chewie')||state.locations[slot].locationTags.includes('Exterior')&&endorScout(c))).map(e=>sePayAction(e.card,'endorSoloCancel',[],'General Solo: gegnerische Battle Destiny aufheben (2 Force)',2,()=>{window.draw.cancelled=true;return true;},{scope:'battle',seValue:5}));
});
