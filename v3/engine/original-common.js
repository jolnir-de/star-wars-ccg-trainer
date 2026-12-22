'use strict';
// The permanent pilot icon on Presence-icon droid starfighters provides a
// functioning pilot without granting character ability. It survives blank text.
const origCommonPilotBase=sePermanentPilotAdjust;
sePermanentPilotAdjust=function(card,value){value=origCommonPilotBase(card,value);return origGameEnabled()&&OriginalRules.SETS.includes(card.set)&&['Starship','Vehicle'].includes(card.type)&&card.cardIcons?.includes('Presence')&&card.cardIcons?.includes('Pilot')&&!card.pilotsEjected?0:value;};

function origIntrinsicPresence(card){return origGameEnabled()&&!!card?.cardIcons?.includes('Presence');}

function origUnitPowerOverride(c,side,slot){return origEnabled()&&c.origTheedPowerZero?.turn===state.game.timing.turn?{value:0,source:c.origTheedPowerZero.source,label:'Waffenwirkung: Power 0 bis Zugende'}:null;}

const origPhysicalEntries=(side,slot)=>origUnits().filter(e=>!e.unavailable&&(!side||e.side===side)&&(slot===undefined||e.slot===slot));

const origLandedBase=landedAt;
landedAt=function(card,slot){return origLandedBase(card,slot)||origEnabled()&&['Starship','Vehicle'].includes(card.type)&&origCraftCargo(card);};

function origDroidCanDrive(card){return origGameEnabled()&&card?.type==='Character'&&card.subType==='Droid'&&(card.cardIcons?.some(i=>['Presence','Pilot','Warrior'].includes(i))||card.extraText?.some(t=>/Protocol Droid|Vehicle Droid|Battle Droid/i.test(t)));}
const origEscortBase=PremiereUnits.canEscort;
PremiereUnits.canEscort=function(card,...args){return origGameEnabled()&&PremiereUnits.active(card)&&card.type==='Character'&&card.subType==='Droid'&&card.cardIcons?.includes('Presence')||origEscortBase(card,...args);};
const origLandedAbilityBase=cardAbility;
cardAbility=function(card,...args){if(origEnabled()&&['Starship','Vehicle'].includes(card?.type)){const e=origEntry(card),pilot=permanentPilotAbility(card);if(e&&landedAt(card,e.slot)&&pilot!==null&&!card.asleep)return V3CombatTrace.term('ability',pilot,card,'Permanenter Pilot als Passagier: Presence-Ability');}return origLandedAbilityBase(card,...args);};
