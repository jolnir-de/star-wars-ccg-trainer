'use strict';
const seSquadronBase={formations:formationActions,weaponDestiny:hothWeaponDestiny,minimum:minimumBattleDestinyAbility,craft:craftStats,entryRules:hothDeploymentAllowed};
formationActions=function(side){
 const options=seSquadronBase.formations(side);if(!seEnabled()||state.activeSide!==side||state.phase!==2)return options;
 const own=seOwn(side);
 own.hand.forEach((card,index)=>{if(card.id!=='Light:2839'||!withinDeploymentLimit(card,side))return;
  own.board.forEach((row,site)=>{
   const fighters=row.filter(ship=>PremiereUnits.fighter(ship)&&/X-wing/i.test(ship.subType)&&PremiereUnits.active(ship));
   for(let a=0;a<fighters.length;a++)for(let b=a+1;b<fighters.length;b++)for(let c=b+1;c<fighters.length;c++){
    const members=[fighters[a],fighters[b],fighters[c]];
    options.push({card,members,site,cost:0,args:['formSquadron',index,site,...members.map(ship=>row.indexOf(ship))],label:card.name+' · drei X-wings ersetzen; auf Used legen'});
   }
  });
 });return options;
};
hothWeaponDestiny=function(side,shot,...args){
 let value=seSquadronBase.weaponDestiny(side,shot,...args);
 if(seEnabled()&&shot.host?.id==='Light:340'&&seLive(shot.host))value+=v3WeaponTerm(1,shot.host,'B-wing Attack Fighter: jeder Waffen-Destiny-Draw +1');
 return value;
};
minimumBattleDestinyAbility=function(side,slot,...args){
 let required=seSquadronBase.minimum(side,slot,...args);
 if(seEnabled())for(const c of sePresent(PremiereGame.otherSide(side),slot))if(c.id==='Dark:2704'&&seLive(c)&&seHasCrew(c,p=>ccPersona(p,'Vader')))required=Math.max(required,5.000001);
 return required;
};
seProviders.push(side=>{
 if(state.activeSide!==side)return [];
 const out=[];
 for(const e of seAll(side,'Light:340'))if(forceBudget(side)>=1)for(const mine of allWeaponEntries().filter(m=>m.slot===e.slot&&seName(m.card,'Orbital Mine')&&PremiereLocations.physicalPlace(m)===PremiereLocations.physicalPlace(e)))out.push(sePayAction(e.card,'defuse',[mine.card.instanceId],'Orbital Mine '+mine.card.name+' entschärfen (1 Force)',1,()=>{loseTableCard(mine.side,mine.slot,mine.card);return true;}));
 return out;
});
