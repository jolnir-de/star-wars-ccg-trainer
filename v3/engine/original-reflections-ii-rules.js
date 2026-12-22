'use strict';
const r2Id=(c,...ids)=>ids.includes(c?.id);
const r2Physical=(side,slot)=>origPhysicalEntries(side,slot);
const r2Present=(side,slot)=>PremiereLocations.presentCards(state,side,slot);
const r2Pilots=c=>(c.occupants??[]).filter(o=>o.role==='pilot'&&PremiereUnits.active(o.card));
const r2Aboard=c=>(c.occupants??[]).filter(o=>PremiereUnits.active(o.card));
const r2Independent=c=>c?.type==='Starship'&&c.cardIcons?.includes('Independent');
const r2Freighter=c=>c?.type==='Starship'&&/freighter/i.test(c.subType??'');
const r2Smuggler=c=>enTrait(c,'smuggler');
const r2Persona=(c,p)=>ccPersona(c,p);
const r2HasPhysical=(side,slot,p)=>r2Physical(side,slot).some(e=>r2Persona(e.card,p));
const r2LiveEntries=(side,slot)=>r2Physical(side,slot).filter(e=>origLive(e.card));
const r2Aricas=(side,slot)=>origUnits().filter(e=>(!side||origOwner(e.card)===side)&&(slot===undefined||e.slot===slot)&&e.card.id==='Dark:130'&&origLive(e.card)&&PremiereLocations.physicalPlace(e)===e.slot);
const r2Effects=(id,side)=>origEnabled()?origEffects(id,side):[];
const r2Objective=(side,id,back)=>{const o=seObjective(side);return origEnabled()&&o&&!o.outOfPlay&&(!id||o.card.id===id)&&(back===undefined||o.flipped===back)?o:null;};
function origR2CounterKind(c){if(!origGameEnabled())return null;return r2Id(c,'Light:97','Dark:96')?'Alter':r2Id(c,'Light:2218','Dark:2219')?'Sense':null;}
