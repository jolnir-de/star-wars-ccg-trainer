'use strict';
function endorScoutOrSpy(card){return endorScout(card)||isSpyCharacter(card);}
function endorAllBattleAbilityScouts(side){const entries=endorBattleEntries(side),providers=entries.filter(e=>e.card.type==='Character'&&battleAbilityAt(e.card,battleSession.site)>0);return providers.length>0&&providers.every(e=>endorScoutOrSpy(e.card))&&!entries.some(e=>['Vehicle','Starship'].includes(e.card.type)&&craftStats(e.card,e.slot).powered&&(permanentPilotAbility(e.card)??0)>0);}
ccInterruptProviders.push(({card,index,side,enemy,window,add})=>{
 if(!endorEnabled()||card.set!=='8'||window||!endorBattleAction(side))return;
 const members=endorBattleEntries(side).map(e=>e.card),opponents=endorBattleEntries(enemy).map(e=>e.card),site=battleSession.site;
 const offer=(key,label,resolve,pile='Used')=>add(card,index,'jp:endor:'+key,[],label,{pile,jpResolve:(_p,done)=>{resolve();done();}});
 const destiny=(amount,pile='Used')=>offer('battleDestiny',amount+' Battle Destiny hinzufügen',()=>scheduleBattleDestiny(side,'battle',amount),pile);
 if(card.id==='Light:581'&&members.some(c=>/\bshuttle\b/i.test(c.subType??'')||/\bshuttle\b/i.test(c.name)))destiny(1);
 const defending=battleSession.initiator===enemy,ewoks=members.filter(endorEwok);
 if(card.id==='Light:895'&&defending&&ewoks.length)offer('ewokPower','Gesamte Battle-Power +2',()=>seBattleModifier(side,'power',2,card));
 if(card.id==='Light:2311'&&defending&&ewoks.length)destiny(1,'Lost');
 if(card.id==='Light:1217'&&members.some(c=>ccPersona(c,'Han'))&&members.some(c=>ccPersona(c,'Leia')))destiny(2,'Lost');
 if(card.id==='Light:2795'&&isSite(state.locations[site])&&members.some(c=>ccPersona(c,'C-3PO')))destiny(ewoks.length>=3?2:1,'Lost');
 if(['Light:944','Dark:1877'].includes(card.id)&&state.locations.filter((loc,i)=>isSite(loc)&&adjacentSites(i,site)&&endorAt(side,i).some(e=>e.card.type==='Weapon')).length>=2)offer('adjacentFire','Gesamte Power +3 und eine Battle Destiny',()=>{seBattleModifier(side,'power',3,card);scheduleBattleDestiny(side,'battle',1);});
 if(['Light:2403','Dark:2288'].includes(card.id)&&endorAllBattleAbilityScouts(side)){const amount=Math.min(6,members.filter(endorScoutOrSpy).length);offer('scoutDestiny','Gesamte Battle Destiny +'+amount,()=>{(battleSession.endorInterruptDestiny??=[]).push({side,value:amount,source:V3Battle.ref(card)});});}
});
const endorInterruptBattleBase={destiny:hothBattleDestinyResult};
hothBattleDestinyResult=function(side,draws,totals,...args){const result=endorInterruptBattleBase.destiny(side,draws,totals,...args);if(endorEnabled()&&battleSession&&draws.some(d=>!d.cancelled&&Number.isFinite(d.value))){const rows=(battleSession.endorInterruptDestiny??[]).filter(r=>r.side===side).map(r=>V3Battle.row(r.value,r.source,'Scout-/Spy-Interrupt: gesamte Battle Destiny'));const key=side.toLowerCase()+'Destiny';if(Number.isFinite(battleSession[key]))battleSession[key]+=rows.reduce((n,r)=>n+r.value,0);(battleSession.seBattleDestinyRows??={})[side]=[...battleSession.seBattleDestinyRows?.[side]??[],...rows];}return result;};
