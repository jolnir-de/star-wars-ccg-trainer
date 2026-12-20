'use strict';
ccInterruptProviders.push(({card,index,side,enemy,own,window,add})=>{
 if(!endorEnabled()||card.set!=='8'||!window)return;
 const offer=(key,args,label,resolve,extra={})=>add(card,index,'jp:endor:'+key,args,label,{pile:'Used',jpResolve:resolve,...extra});
 if(['Light:381','Dark:480'].includes(card.id)&&window.kind==='battle'&&!activationLocked(side)&&own.deck.length)offer('battleActivate',[],'Destiny ziehen und bis zu so viel Force aktivieren',(_p,done)=>drawDestinySeries(side,'endorActivate',1,0,draws=>{
  const total=draws.some(d=>!d.cancelled&&Number.isFinite(d.value))?PremiereBattle.total(draws):0,max=Math.max(0,Math.floor(Math.min(total??0,PremiereGame.reserveCards(own.deck).length)));
  if(!max){done();return;}
  seChoose(side,card,'EndorActivate',Array.from({length:max},(_,n)=>({args:[n+1],label:(n+1)+' Force aktivieren'})),choice=>{activateReserve(side,Number(choice.args[0]));done();},{botChoice:offers=>offers.at(-1)});
 }));
 if(card.id==='Dark:982'&&window.side===enemy&&['deployment','hothMoved'].includes(window.kind))for(const target of window.kind==='deployment'?window.targets??[]:[window.card]){
  const entry=seEntry(target);if(!entry||entry.side!==enemy||target.subType!=='Rebel'||!isSite(state.locations[entry.slot])||!endorPresent(side,entry.slot).some(c=>characterTraits(c).includes('trooper')&&(c.weapons??[]).length))continue;
  offer('freezeRebel',[target.instanceId],target.name+' bis Zugende festsetzen',(_p,done)=>{target.endorFreezeUntil=state.game.timing.turn;(state.endorFreezeLimits??=[]).push({side,site:entry.slot,until:state.game.timing.turn,source:V3Battle.ref(card)});done();},{cost:1,target,site:entry.slot});
 }
 if(card.id==='Light:895'&&window.side===enemy&&['deployment','hothMoved'].includes(window.kind))for(const target of window.kind==='deployment'?window.targets??[]:[window.card]){
  const entry=seEntry(target);if(!entry||entry.side!==enemy||!(endorAtst(target)||HothRules.creatureVehicle(target))||!endorPresent(side,entry.slot).some(endorEwok))continue;
  offer('ewokTrip',[target.instanceId],target.name+' mit Ewoks aufhalten',(_p,done)=>drawDestinySeries(side,'endorEwokTrip',1,0,draws=>{
   const total=draws.some(d=>!d.cancelled&&Number.isFinite(d.value))?PremiereBattle.total(draws):null,current=seEntry(target);if(total!==null&&current){const stats=craftStats(target,current.slot);if(endorAtst(target)){if(total+2>stats.armor)target.crashed=true;}else if(total>PremiereWeapons.defense(target,cardAbility(target),stats))loseTableCard(current.side,current.slot,target);}done();
  }),{target,site:entry.slot});
 }
 if(['Light:1584','Dark:101'].includes(card.id)&&window.kind==='drain'&&window.side===enemy&&!window.cancelled&&isExteriorPlanetSite(state.locations[window.site])&&!endorProtectedDrain(enemy,window.site)&&!endorAt(enemy,window.site).some(e=>['Vehicle','Starship'].includes(e.card.type)))offer('cancelDrain',[],'Force Drain aufheben und auf vermissten Charakter prüfen',(parent,done)=>{
  PremiereGame.cancelResponse(state.game,parent,side);drawDestinySeries(side,'endorWilderness',1,0,draws=>{const characters=endorAt(enemy,parent.site).filter(e=>e.card.type==='Character'),total=draws.some(d=>!d.cancelled&&Number.isFinite(d.value))?PremiereBattle.total(draws):null;if(total===null||total<=characters.length||!characters.length){done();return;}seChoose(side,card,'EndorWilderness',characters.map(e=>({args:[e.card.instanceId],card:e.card,label:e.card.name+' vermissen lassen'})),choice=>{hothMakeMissing(choice.card,enemy,parent.site,card);done();});});
 },{pile:'Lost',site:window.site});
});
const endorInterruptDamagePolicyBase=endorApplyDamagePolicies;
endorApplyDamagePolicies=function(result){
 endorInterruptDamagePolicyBase(result);if(!endorEnabled()||!battleSession||!result)return;
 for(const side of PremiereGame.sides){const row=(state.endorFreezeLimits??[]).find(r=>r.side===side&&r.site===battleSession.site&&r.until===state.game.timing.turn),field=side.toLowerCase()+'Damage',before=result[field];if(row&&before>4){result[field]=4;v3ResultChange(result,side,'damage',before,4,'Freeze!: Battle Damage an dieser Site auf 4 begrenzt',[V3Battle.row(4-before,row.source,'Freeze!')]);}}
};
