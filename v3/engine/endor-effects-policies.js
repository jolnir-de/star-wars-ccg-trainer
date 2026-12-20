'use strict';
const endorEffectPolicyBase={relocate:groupRelocationOptions,immunity:battleImmunity,weapon:hothWeaponDestiny,announce:announceHothInterrupt,responses:interruptResponses,battle:hothBattleDestinyResult,drain:forceDrainEffects};
function endorEffectInterruptUsed(card,side){
 if(!endorEnabled())return false;
 if(card.id==='Light:1217'&&seActiveEffects('Light:573',side).length)return true;
 return card.id==='Light:1546'&&!!battleSession&&seActiveEffects('Light:2512',side).some(e=>endorThatsOnePair(side,e.host)&&seEntry(e.host)?.slot===battleSession.site);
}
announceHothInterrupt=function(side,option,...args){if(endorEffectInterruptUsed(option.card,side))option={...option,rule:{...option.rule,pile:'Used'}};return endorEffectPolicyBase.announce(side,option,...args);};
interruptResponses=function(side,window){const out=endorEffectPolicyBase.responses(side,window);return endorEnabled()&&seName(window?.card,'Visored Vision')&&seActiveEffects('Light:2512').length?out.filter(o=>o.kind!=='sense'&&o.interrupt!=='sense'):out;};
hothBattleDestinyResult=function(side,draws,totals,...args){const result=endorEffectPolicyBase.battle(side,draws,totals,...args);if(!endorEnabled()||!battleSession||!draws.some(d=>!d.cancelled))return result;const rows=[];for(const e of seActiveEffects('Dark:2793',side))if(endorBattleEntries(side).some(entry=>entry.card===e.host))rows.push(V3Battle.row(e.host.id==='Dark:496'?2:1,e.card,'Well-earned Command: gesamte Battle Destiny'));const key=side.toLowerCase()+'Destiny';if(Number.isFinite(battleSession[key]))battleSession[key]+=rows.reduce((n,r)=>n+r.value,0);(battleSession.seBattleDestinyRows??={})[side]=[...battleSession.seBattleDestinyRows?.[side]??[],...rows];return result;};
forceDrainEffects=function(side,slot,...args){const plan=endorEffectPolicyBase.drain(side,slot,...args);if(!plan||!endorEnabled()||!isHoloSite(state.locations[slot]))return plan;const source=seActiveEffects('Dark:2793',side)[0];return source?V3DrainTrace.modify(plan,[V3DrainTrace.term('modifier',1,source.card,'Well-earned Command: Force Drain am Holosite +1',slot)]):plan;};
groupRelocationOptions=function(side){const offers=endorEffectPolicyBase.relocate(side);if(!endorEnabled()||!seActiveEffects('Light:1317').length&&!seActiveEffects('Dark:1258').length)return offers;return state.activeSide!==side||state.phase!==4?[]:offers.filter(o=>isSite(state.locations[o.site])&&state.locations[o.site].locationTags.includes('Exterior')).map(o=>({...o,destinations:o.destinations.filter(i=>isSite(state.locations[i])&&state.locations[i].locationTags.includes('Exterior'))})).filter(o=>o.destinations.length);};
battleImmunity=function(side,card,slot,...args){let value=endorEffectPolicyBase.immunity(side,card,slot,...args);if(!endorEnabled()||!isSite(state.locations[slot])||!state.locations[slot].locationTags.includes('Exterior'))return value;
 const thatsOne=seActiveEffects('Light:2512',side).find(e=>e.host===card),wonder=ccPersona(card,'Han')&&seBattleground(slot)&&seActiveEffects('Light:1224',side)[0];
 if(thatsOne||wonder)value=V3Protection.max(value,4,(thatsOne||wonder).card,'Benannter Held an passender äußerer Site: Immun gegen Attrition < 4');return value;
};
function endorThatsOnePair(side,host){const effect=seActiveEffects('Light:2512',side).find(e=>e.host===host),entry=seEntry(host);return effect&&entry&&isSite(state.locations[entry.slot])&&seBattleground(entry.slot)&&endorAt(side,entry.slot).some(e=>ccPersona(e.card,'Han'))?effect:null;}
hothWeaponDestiny=function(side,shot,...args){let value=endorEffectPolicyBase.weapon(side,shot,...args);const effect=endorEnabled()&&endorThatsOnePair(side,shot.host);if(effect)value+=v3WeaponTerm(1,effect.card,'That’s One: Chewie mit Han an Battleground-Site, jeder Waffen-Destiny-Draw +1');return value;};
endorProviders.push(side=>{
 if(state.activeSide!==side||battleSession)return [];const out=[];
 for(const effect of seActiveEffects(null,side)){
  if(state.phase===2&&['Light:1317','Dark:1258'].includes(effect.card.id)&&!seUsed(effect.card,'endorDockingBay','phase'))for(const offer of jpDeployOptions(side,effect.card,'deck',c=>c.type==='Location'&&/\bdocking bay\b/i.test(c.name)))out.push({...offer,resolve:actor=>{if(seUsed(effect.card,'endorDockingBay','phase'))return false;const result=offer.resolve(actor);if(result)seMark(effect.card,'endorDockingBay','phase');return result;}});
  const allowed=effect.card.id==='Light:1224'&&state.phase===2?c=>['Light:2512','Light:573'].includes(c.id)||seName(c,"I'm With You Too"):effect.card.id==='Dark:2793'&&state.phase===1?c=>c.id==='Dark:1280':null;
  if(allowed&&!seUsed(effect.card,'endorEffectSearch')&&seOwn(side).deck.some(allowed))out.push(sePayAction(effect.card,'endorEffectSearch',[],'Benannte Karte aus Reserve auf die Hand nehmen',0,()=>{seSearch(side,effect.card,'deck',allowed);return true;}));
 }return out;
});
let endorCrossfireChecking=false;
function endorCrossfireSuspends(side,slot){
 if(!endorEnabled()||endorCrossfireChecking||!Number.isInteger(slot))return false;
 const enemy=PremiereGame.otherSide(side);if(!seActiveEffects('Dark:588',enemy).length)return false;
 endorCrossfireChecking=true;try{return endorAt(enemy,slot).some(e=>PremiereLocations.presentAt(e,slot)&&(e.card.type==='Weapon'||['Starship','Vehicle'].includes(e.card.type)&&(craftStats(e.card,slot).maneuver??0)>3));}finally{endorCrossfireChecking=false;}
}
