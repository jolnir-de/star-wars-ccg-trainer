'use strict';
// AR chapter6: count modifiers, apply prohibiting conditions, then compare with
// eligible "if unable to otherwise" draw counts. Never add those counts together.
const origFinalDestinyBase=battleDestinyDrawCount;
const origFinalBattleDestinyCaps=[],origFinalBattleDestinyMinimums=[];
origFinalBattleDestinyCaps.push((side,slot)=>{const enemy=PremiereGame.otherSide(side),loc=state.locations[slot],members=battleCandidates(side,slot);let limit=Infinity;
 if(origBattleground(slot)&&(isSystem(loc)&&corInMajority(enemy,'Light:1160')||isSite(loc)&&corInMajority(enemy,'Dark:812')))limit=1;
 if(isSite(loc)&&members.some(c=>c.id==='Light:984'&&origLive(c)))limit=Math.min(limit,2);
 if((origEffects().some(e=>corSymmetryIds.includes(e.card.id)&&origOwner(e.card)===enemy)||typeof origR3Shield==='function'&&origR3Shield(enemy,['Light:117','Dark:2813']))&&members.some(c=>c.uniquenessLimit!==1&&(PremiereUnits.fighter(c)||String(c.subType).split('/').includes('Alien'))))limit=Math.min(limit,2);
 if(seLocationText(slot,side)){const printed=sePrintedSide(slot,side);if(loc?.id==='Light:1636'&&printed==='Dark'&&origRace().winner===enemy)limit=Math.min(limit,1);if(loc?.id==='Light:2432'&&printed==='Dark'&&!corPhysicalPresent(side,slot).some(e=>e.card.type==='Starship'&&e.card.cardIcons?.some(i=>['Trade Federation','Independent Starship'].includes(i))))limit=Math.min(limit,1);if(loc?.id==='Dark:2478'&&printed==='Light'&&corWattoAt(slot))limit=0;}
 if(battleSession?.ds2OneDestiny?.includes(side))limit=Math.min(limit,1);
 if(isSystem(loc)&&typeof otPresent==='function'&&otPresent(enemy,slot).some(c=>c.id==='Dark:727'&&origLive(c)&&otWith(c,otDroidShip)))limit=Math.min(limit,1);
 if(typeof r2HasPhysical==='function'&&!r2HasPhysical(null,slot,'Vader')&&r2LiveEntries(enemy,slot).some(e=>e.card.id==='Dark:1090'))limit=Math.min(limit,1);
 if(battleCandidates(enemy,slot).some(c=>c.id==='Dark:1756'&&origLive(c))&&members.some(SpecialEditionRules.operative)||enDresselianBattle(enemy,slot))limit=Math.min(limit,1);
 if(loc?.locationTags?.includes('Mobile')&&enhEffects('Dark:591',enemy).length)limit=Math.min(limit,2);return limit;
});
origFinalBattleDestinyMinimums.push((side,slot)=>{const members=battleCandidates(side,slot),live=members.filter(origLive),loc=state.locations[slot];let n=fallbackBattleDestinyCount(side,slot);
 if(live.some(c=>c.id==='Dark:1886'||c.id==='Dark:721'&&members.some(x=>x!==c&&corDestroyer(x))||c.id==='Light:1089'&&members.some(x=>x!==c&&seTrait(x,'gungan'))||c.id==='Light:1727'&&members.some(x=>x!==c&&corN1(x))||c.id==='Dark:2200'&&isSite(loc)&&members.some(x=>x!==c&&seTrait(x,'battle droid'))||c.id==='Dark:2494'&&['tatooine: cantina','tatooine: mos espa','tatooine: marketplace'].includes(origTitle(loc))||['Light:5552','Light:5849'].includes(c.id)&&!c.pilotsEjected||c.id==='Dark:290'))n=Math.max(n,1);
 if(typeof origR2BattleDestinyMinimum==='function')n=Math.max(n,origR2BattleDestinyMinimum(side,slot));if(typeof origTheedBattleDestinyMinimum==='function')n=Math.max(n,origTheedBattleDestinyMinimum(side,slot));
 // Earlier expansions' explicit conditional fallback clauses.
 for(const c of live){if(c.id==='Dark:472'&&isExteriorPlanetSite(loc)||c.id==='Light:337'&&isSite(loc)&&members.filter(m=>m.type==='Character').length===1||c.id==='Dark:2394'&&members.filter(m=>m.id==='Dark:2394').length>=2||c.id==='Light:904'&&enOnPlanet(slot,'endor')&&enPresent(side,slot).some(x=>x!==c&&enTrait(x,'ewok'))||c.id==='Dark:2278'&&(c.occupants??[]).some(o=>o.role==='pilot'&&o.card.id==='Dark:287'&&origLive(o.card)))n=Math.max(n,1);
  for(const o of (c.occupants??[]).filter(o=>o.role==='pilot'&&PremiereUnits.active(o.card)&&origLive(o.card))){const p=o.card,name=origTitle(c);if(p.id==='Light:2018'&&c.type==='Starship'&&state.locations.some(l=>isSystem(l)&&seName(l,'Ralltiir'))||p.id==='Dark:1876'&&c.characteristics?.includes('Independent (starship)')||p.id==='Dark:166'&&enATST(c)||p.id==='Dark:1518'&&c.id==='Dark:2497'||p.id==='Light:471'&&name==='tala 1'||p.id==='Light:1017'&&ds2CharType(c,'freighter')||p.id==='Light:1069'&&ds2CharType(c,'Y-wing')||p.id==='Light:1075'&&name==='green squadron 1'||p.id==='Light:1080'&&ds2CharType(c,'A-wing')||p.id==='Light:1520'&&name==='tala 2'||p.id==='Light:2654'&&(name==='green squadron 3'||ds2CharType(c,'X-wing'))||p.id==='Light:2787'||p.id==='Dark:476'&&name==='onyx 1'||p.id==='Dark:788'&&name==='saber 3'||p.id==='Dark:1631'&&name==='saber 2')n=Math.max(n,1);}
 }return n;
});
battleDestinyDrawCount=function(side,slot,...args){const n=origFinalDestinyBase(side,slot,...args);if(!origEnabled()||n===null)return n;const cap=Math.min(Infinity,...origFinalBattleDestinyCaps.map(p=>p(side,slot))),minimum=Math.max(0,...origFinalBattleDestinyMinimums.map(p=>p(side,slot)));return Math.max(minimum,Math.min(n,cap));};
