'use strict';
const endorManeuverBase={response:withShipWeaponResponse,draw:drawDestinySeries,duel:endorVehicleDuel};
let endorManeuverPendingShot=null;
// Every firing path supplies weaponTarget, including artillery outside battle.
// Capture its shot at the start of the actual draw series, then reuse the
// existing asynchronous weapon-action scope through all draws/substitutions.
withShipWeaponResponse=function(frame,done){
 if(!endorEnabled()||frame.kind!=='weaponTarget')return endorManeuverBase.response(frame,done);
 return endorManeuverBase.response(frame,(...args)=>{
  if(args[0]?.cancelled)return done(...args);
  const previous=endorManeuverPendingShot;endorManeuverPendingShot=frame.shot;
  try{return done(...args);}finally{endorManeuverPendingShot=previous;}
 });
};
drawDestinySeries=function(side,kind,count,modifier,done,rows=[]){
 if(!endorEnabled()||kind!=='weapon'||!endorManeuverPendingShot)return endorManeuverBase.draw(side,kind,count,modifier,done,rows);
 const shot=endorManeuverPendingShot;
 return endorWithWeaponAction((actor,_shot,complete)=>endorManeuverBase.draw(actor,kind,count,modifier,complete,rows),side,shot,done);
};
endorVehicleDuel=function(side,source,ours,theirs,done){
 if(!endorEnabled())return endorManeuverBase.duel(side,source,ours,theirs,done);
 const previous=state.endorManeuverDuel;state.endorManeuverDuel={side,source,ours,theirs};
 const restore=()=>{if(previous===undefined)delete state.endorManeuverDuel;else state.endorManeuverDuel=previous;};
 try{return endorManeuverBase.duel(side,source,ours,theirs,()=>{restore();done();});}catch(error){restore();throw error;}
};
function endorManeuverComparison(shot,entry){
 if(!shot)return null;
 const rule=PremiereWeapons.definition(shot.weapon);
 if(rule?.harpoon&&shot.host===entry.card)return 'harpoon';
 if(shot.target!==entry.card)return null;
 if(shot.effect==='atgar')return 'atgar';
 const stats=craftStats(entry.card,entry.slot);
 return !Number.isFinite(rule?.threshold)&&shot.effect!=='jawaSteal'&&!Number.isFinite(stats.armor)&&Number.isFinite(stats.maneuver)?'defense':null;
}
ccInterruptProviders.push(({card,index,side,window,add})=>{
 if(!endorEnabled()||card.id!=='Dark:52'||!window)return;
 const shot=window.kind==='weaponTarget'?window.shot:window.kind==='destiny'&&window.purpose==='weapon'?state.endorWeaponAction:null;
 const duel=window.kind==='destiny'&&window.purpose==='endorVehicleDuel'&&state.endorManeuverDuel?.side===side?state.endorManeuverDuel:null;
 for(const entry of endorAll(side).filter(endorAccelerateTarget)){
  const comparison=endorManeuverComparison(shot,entry);
  if(!comparison&&duel?.ours!==entry.card)continue;
  add(card,index,'jp:endor:accelerateResponse',[entry.card.instanceId],entry.card.name+': Maneuver-Vergleich mit Accelerate ändern',{pile:'Used',target:entry.card,site:entry.slot,jpResolve:(_p,done)=>{
   const current=seEntry(entry.card);
   if(current?.side===side&&endorAccelerateTarget(current)){
    const before=craftStats(entry.card,current.slot).maneuver;
    endorSetTurnTerms(entry.card,card,{power:1,maneuver:2,landspeed:1});
    const delta=craftStats(entry.card,current.slot).maneuver-before;
    if(delta&&comparison&&comparison!=='atgar')V3Battle.change(shot,'defense',shot.defense+(comparison==='harpoon'?-delta:delta),card,'Accelerate: geänderter Maneuver-Vergleich');
   }
   done();
  }});
 }
});
