'use strict';
const corWeaponDefs=[
 ['Light:1725',{deploy:h=>PremiereUnits.hasSkill(h,'warrior')||h.warrior?1:null,cost:1,draws:1,bonus:2,targets:['Character','Creature','Vehicle'],effect:'hit',onlyPrintedTargets:true}],
 ['Dark:1724',{deploy:h=>h.warrior||seTrait(h,'battle droid')?1:null,cost:1,draws:1,bonus:2,targets:['Character','Creature','Vehicle'],effect:'hit',onlyPrintedTargets:true}],
 ['Dark:1723',{deploy:h=>h.warrior||seTrait(h,'battle droid')?1:null,cost:1,draws:1,bonus:1,targets:['Character','Creature','Vehicle'],effect:'hit',onlyPrintedTargets:true}],
 ['Dark:205',{deploy:h=>seTrait(h,'battle droid')?0:null,cost:1,draws:1,bonus:1,targets:['Character','Creature'],effect:'hit',forfeit:-4,onlyPrintedTargets:true}],
 ['Light:1730',{deploy:h=>h.warrior?1:null,cost:0,draws:1,bonus:0,targets:['Character','Creature','Vehicle'],effect:'hit',onlyPrintedTargets:true}],
 ['Light:1892',{deploy:h=>ccPersona(h,'Panaka')?0:null,cost:0,draws:1,bonus:2,targets:['Character','Creature','Vehicle'],effect:'hit',onlyPrintedTargets:true}]
];
PremiereWeapons.registerExpansion(corWeaponDefs);
const corWeaponBase={rows:seWeaponTotalRows,hit:applyWeaponResult,total:hothBattlePower,deploy:weaponDeployCost};
seWeaponTotalRows=function(side,shot,...args){const rows=corWeaponBase.rows(side,shot,...args);if(origEnabled()&&shot.weapon.id==='Light:1730'&&seTrait(shot.host,'leader'))rows.push(V3Battle.row(1,shot.weapon,'Naboo Security Officer Blaster: Anführer +1'));return rows;};
applyWeaponResult=function(shot,side,slot,...args){const result=corWeaponBase.hit(shot,side,slot,...args);if(origEnabled()&&shot.weapon?.id==='Light:1892'&&['Character','Vehicle'].includes(shot.target?.type)&&battleSession)battleSession.corPanakaPower=origOwner(shot.host);return result;};
hothBattlePower=function(side,...args){return corWeaponBase.total(side,...args)+(origEnabled()&&battleSession?.corPanakaPower===side?combatTerm(3,combatSource('Light:1892'),'Panakas Blaster: Treffer +3 gesamte Power','teamPower'):0);};
OriginalRules.addImplementation('coruscant-weapons',corWeaponDefs.map(([id])=>id));

const corPowerZeroBase=cardPowerModifier;
cardPowerModifier=function(c,side,slot,...args){if(origEnabled()&&seCardCondition(c,'power').some(r=>['Light:1235','Dark:1784'].includes(r.source?.id)))return combatTerm(-(c.power??0),c,'Senats-Interrupt: Power 0 bis Zugende');return corPowerZeroBase(c,side,slot,...args);};

const corObjectivePoliticsBase=corPolitics;
corPolitics=function(c){const n=corObjectivePoliticsBase(c);if(!origEnabled()||!['Rebel','Imperial'].some(t=>String(c?.subType).split('/').includes(t))||!seTrait(c,'leader')||cardAbility(c)>=4||corTurn(c).some(r=>Number.isFinite(r.reset)))return n;return n+2*corAnyObjective().length;};

const corFreonProtect=corProtectDraw;
corProtectDraw=function(w){if(origEnabled()&&w?.kind==='destiny'&&w.purpose==='battle'&&battleSession&&isSite(state.locations[battleSession.site])&&battleCandidates(w.side,battleSession.site).some(c=>c.id==='Light:984'&&origLive(c)))w.corCannotCancel=true;return corFreonProtect(w);};

const corFinalSenatePower=cardPowerModifier;
cardPowerModifier=function(c,side,slot,...args){if(origEnabled()&&battleSession?.site===slot&&corRules.senate(state.locations[slot])&&c.type==='Character')return combatTerm(corPolitics(c)-(c.power??0),state.locations[slot],'Galactic Senate: endgültiger Politics-Wert statt individueller Power');return corFinalSenatePower(c,side,slot,...args);};

const corBlasterHit=applyWeaponResult;
applyWeaponResult=function(shot,side,slot,...args){if(origEnabled()&&shot.weapon?.id==='Dark:205'&&battleSession)seTargetTurn(shot.target,shot.weapon,'corBattleDroidForfeit',state.game.timing.turn,-4);return corBlasterHit(shot,side,slot,...args);};
const corBlasterForfeit=cardForfeitValueAt;
cardForfeitValueAt=function(c,side,slot,...args){const n=corBlasterForfeit(c,side,slot,...args);return !origEnabled()||!battleSession?n:Math.max(0,n+seCardCondition(c,'corBattleDroidForfeit').reduce((n,r)=>n+V3Forfeit.add(r.value,r.source,'Battle Droid Blaster Rifle: Forfeit -4'),0));};
