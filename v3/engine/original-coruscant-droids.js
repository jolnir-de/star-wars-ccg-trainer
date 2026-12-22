'use strict';
const corDroidSpecs={'Dark:721':{cost:1,bonus:0,loss:1},'Dark:1886':{cost:0,bonus:1,loss:2},'Dark:1887':{cost:0,bonus:2,loss:1}};
const corDroidBase={mount:mountWeapons,hit:applyWeaponResult,draws:battleDestinyDrawCount,immune:battleImmunity};
const corDroidCache=new WeakMap();
function corDroidWeapon(c){if(!origEnabled()||!corDroidSpecs[c?.id]||!origLive(c)||PremiereWeapons.disarmed(c))return null;if(!corDroidCache.has(c))corDroidCache.set(c,{id:'cor:droid:'+c.id,name:'Twin Cannons',type:'Weapon',subType:'Character',owner:origOwner(c),side:c.side,corDroidHost:c.id,corHostId:c.instanceId,corPermanent:true});return corDroidCache.get(c);}
PremiereWeapons.registerExpansion(Object.entries(corDroidSpecs).map(([id,s])=>['cor:droid:'+id,{deploy:()=>null,cost:s.cost,draws:1,bonus:s.bonus,targets:['Character','Vehicle'],effect:'hit',onlyPrintedTargets:true}]));
mountWeapons=function(m){const out=corDroidBase.mount(m),w=corDroidWeapon(m.host);return w?[...out,w]:out;};
applyWeaponResult=function(shot,side,slot,...args){const result=corDroidBase.hit(shot,side,slot,...args);if(origEnabled()&&shot.weapon?.corPermanent)dagoLoss(side,corDroidSpecs[shot.weapon.corDroidHost].loss,'Twin Cannons',()=>{});return result;};
const corDestroyer=c=>!!c&&(corDroidSpecs[c.id]||seTrait(c,'destroyer droid'));
battleDestinyDrawCount=function(side,slot,...args){let n=corDroidBase.draws(side,slot,...args);if(!origEnabled()||n===null)return n;const members=battleCandidates(side,slot).filter(origLive);if(n===0&&members.some(c=>c.id==='Dark:1886'||c.id==='Dark:721'&&battleCandidates(side,slot).some(x=>x!==c&&corDestroyer(x))))n=1;if(members.some(c=>c.id==='Dark:1887'&&isSite(state.locations[slot])&&battleCandidates(side,slot).some(x=>x!==c&&corDestroyer(x))))n++;return n;};
battleImmunity=function(side,c,slot,...args){const n=corDroidBase.immune(side,c,slot,...args);return origEnabled()&&origLive(c)&&c.id==='Dark:1886'?V3Protection.max(n,4,c,'P-59: Immunität < 4'):n;};
OriginalRules.addImplementation('coruscant-droids',Object.keys(corDroidSpecs));
