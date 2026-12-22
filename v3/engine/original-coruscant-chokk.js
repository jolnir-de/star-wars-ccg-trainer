'use strict';
const corChokkBase={power:cardPowerModifier,defense:PremiereWeapons.defense,total:seWeaponTotalRows};
function origForfeitReductionSource(c,side,slot){if(!origEnabled()||c?.type!=='Character'||!PremiereLocations.present(state,c,slot))return null;return corPresent(side,slot).find(e=>e.card.id==='Dark:412')?.card??null;}
function origForfeitReductionPrevented(c,side,slot){return !!origForfeitReductionSource(c,side,slot);}
cardPowerModifier=function(c,side,slot,...args){let n=corChokkBase.power(c,side,slot,...args);if(origEnabled()&&origLive(c)&&c.id==='Dark:412'&&battleSession?.site===slot&&battleSession.initiator!==side&&battleCandidates(side,slot).includes(c))n+=combatTerm(3,c,'Chokk verteidigt Battle: Power +3');return n;};
PremiereWeapons.defense=function(c,...args){let n=corChokkBase.defense(c,...args);if(origEnabled()&&c?.type==='Character'&&String(c.subType).split('/').includes('Alien')&&seTrait(c,'leader')){const e=origEntry(c);if(e&&PremiereLocations.present(state,c,e.slot)&&corPresent(e.side,e.slot).some(e=>e.card.id==='Dark:412'))n+=2;}return n;};
seWeaponTotalRows=function(side,shot,...args){const rows=corChokkBase.total(side,shot,...args);if(origEnabled()&&shot.host?.id==='Dark:412'&&origLive(shot.host)&&/blaster/i.test(shot.weapon?.name))rows.push(V3Battle.row(2,shot.host,'Chokk: gesamte Blaster-Destiny +2'));return rows;};
// Shared integration tests cover positive bonuses and negative weapon resets.
OriginalRules.addImplementation('coruscant-chokk',['Dark:412']);
