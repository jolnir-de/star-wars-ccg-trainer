'use strict';
const r2DevicesImplemented=new Set(['Light:1670','Light:1812']);
const r2Armor=c=>origEnabled()?(c?.attachments??[]).find(d=>d.id==='Light:1670'&&origLive(d)):null;
const r2JournalWeapon=c=>(c?.weapons??[]).find(w=>w.uniquenessLimit===1&&w.type==='Weapon'&&/lightsaber/i.test(w.name));
function r2Journal(c){if(!origEnabled()||!r2JournalWeapon(c))return null;const at=origEntry(c);if(!at)return null;for(const e of origUnits())if(e.side===at.side&&e.slot===at.slot&&e.card.type==='Character'&&!e.card.inactive&&!e.card.captured&&!e.card.missing&&PremiereLocations.physicalPlace(e)===PremiereLocations.physicalPlace(at)){const journal=e.card.attachments?.find(d=>d.id==='Light:1812'&&origLive(d));if(journal)return journal;}return null;}
const r2DeviceBase={options:hothEffectOptions,settle:settleHothEffect,power:cardPowerModifier,immune:battleImmunity,defense:PremiereWeapons.defense,traits:characterTraits,spy:isSpyCharacter,skill:PremiereUnits.hasSkill,weaponCost:weaponDeployCost,shot:weaponShot,allowed:ccCardPlayAllowed,interrupts:hothInterruptOptions,steal:takeStolenTableCard,suppress:seSuppressDrain};
const r2AlreadyArmored=c=>Number.isFinite(c.armor)||(c.attachments??[]).some(d=>/armor/i.test(d.name));
hothEffectOptions=function(side,w=null){let out=r2DeviceBase.options(side,w);if(!origEnabled())return out;out=out.filter(o=>!(o.host&&r2Journal(o.host)&&(o.card.id==='Dark:1701'||activeCardRules(o.card,'disarmHost').length)));
 if(w||state.phase!==2||state.activeSide!==side||battleSession)return out;for(const [index,card]of origOwn(side).hand.entries())if(r2DevicesImplemented.has(card.id)&&withinDeploymentLimit(card,side))for(const e of r2Physical(side).filter(e=>e.card.type==='Character')){
  const c=e.card,armor=card.id==='Light:1670';if(armor?!PremiereUnits.hasSubtype(c,'Rebel')||r2AlreadyArmored(c):!r2Persona(c,'Luke')&&!r2Persona(c,'Obi-Wan'))continue;
  const cost=armor&&!r2Persona(c,'Leia')?2:0;if(cost<=forceBudget(side))out.push({card,index,choice:[index,'r2Device',c.instanceId],host:c,cost,label:card.name+' auf '+c.name});
 }return out;};
settleHothEffect=function(frame){if(!origEnabled())return r2DeviceBase.settle(frame);if(frame.host&&r2Journal(frame.host)&&(frame.card.id==='Dark:1701'||activeCardRules(frame.card,'disarmHost').length))frame.cancelled=true;
 if(!r2DevicesImplemented.has(frame.card.id))return r2DeviceBase.settle(frame);if(frame.cancelled){loseOwnedCard(frame.card,frame.side);return;}(frame.host.attachments??=[]).push(frame.card);openDeploymentReaction(frame.side,[frame.card]);};
cardPowerModifier=function(c,side,slot,...args){let n=r2DeviceBase.power(c,side,slot,...args);const armor=r2Armor(c);if(armor)n+=combatTerm(3,armor,'Mercenary Armor: Power +3');return n;};
battleImmunity=function(side,c,slot,...args){const n=r2DeviceBase.immune(side,c,slot,...args),armor=r2Armor(c);return armor?V3Protection.max(n,3,armor,'Mercenary Armor: immun gegen Attrition < 3'):n;};
PremiereWeapons.defense=function(c,ability,...args){return r2DeviceBase.defense(c,r2Armor(c)?Math.max(4,ability??0):ability,...args);};
characterTraits=function(c){const out=r2DeviceBase.traits(c);return r2Armor(c)&&!out.includes('spy')?[...out,'spy']:out;};
isSpyCharacter=function(c){return !!r2Armor(c)||r2DeviceBase.spy(c);};
PremiereUnits.hasSkill=function(c,skill){return skill==='spy'&&!!r2Armor(c)||r2DeviceBase.skill(c,skill);};
weaponDeployCost=function(w,h,...args){return r2Armor(h)&&/blaster/i.test(w.name)?0:r2DeviceBase.weaponCost(w,h,...args);};
weaponShot=function(w,h,t,d,...args){const shot=r2DeviceBase.shot(w,h,t,d,...args);return shot&&r2Armor(h)&&/blaster/i.test(w.name)?{...shot,cost:0}:shot;};
const r2ArmorOnTable=()=>origEnabled()&&r2Physical().some(e=>e.card.type==='Character'&&r2Armor(e.card));
ccCardPlayAllowed=function(c,side,...args){return !(r2ArmorOnTable()&&origTitle(c)==='imperial barrier')&&r2DeviceBase.allowed(c,side,...args);};
hothInterruptOptions=function(side,w=null){return r2DeviceBase.interrupts(side,w).filter(o=>!r2ArmorOnTable()||origTitle(o.card)!=='imperial barrier');};
takeStolenTableCard=function(side,actor,target,...args){if(!origEnabled()||target.card?.id!=='Light:1812')return r2DeviceBase.steal(side,actor,target,...args);const at=origEntry(target.card),host=target.host??at?.carriers?.[0],i=host?.attachments?.indexOf(target.card)??-1;if(i<0)return false;host.attachments.splice(i,1);loseOwnedCard(target.card,origOwner(target.card));return true;};
seSuppressDrain=function(plan,predicate,sources){if(!origEnabled())return r2DeviceBase.suppress(plan,predicate,sources);const records=weaponRecords().filter(e=>r2Journal(e.host)&&r2JournalWeapon(e.host)===e.card);return r2DeviceBase.suppress(plan,row=>predicate(row)&&!records.some(e=>row.source?.instanceId===e.card.instanceId||row.source?.id===e.card.id),sources);};
origResponses.push((side,w)=>{
 if(w.kind!=='destiny'||w.purpose!=='weapon'||w.cancelled||w.draw.cancelled||!battleSession)return [];return activeBattleUnits(side).filter(c=>c.type==='Character'&&r2Journal(c)&&!origUsed(c,'r2JournalCancel','battle')).map(c=>origOption(r2Journal(c),'r2JournalCancel',[c.instanceId],c.name+': Waffen-Destiny aufheben',()=>{if(w.cancelled||w.draw.cancelled)return false;origMark(c,'r2JournalCancel','battle');w.draw.cancelled=true;return true;}));
});
OriginalRules.addImplementation('reflections-ii-devices',r2DevicesImplemented);
