'use strict';
const origPremiumActionBase={power:cardPowerModifier,damage:battleDamageAction};
origResponses.push((side,w)=>{
 if(w.kind!=='deployment'||w.side!==side)return [];
 const out=[];for(const c of w.targets??[])if(['Light:131','Dark:388'].includes(c.id)&&origLive(c)&&!w.origPremiumSearched?.includes(c.instanceId))out.push(origOption(c,'premiumDeploySearch',[],'Nicht-einzigartigen Alien aus Reserve auf die Hand nehmen',()=>{(w.origPremiumSearched??=[]).push(c.instanceId);origSearch(side,c,'deck',x=>x.type==='Character'&&PremiereUnits.hasSubtype(x,'Alien')&&origPremiumNonunique(x));return true;}));return out;
});
origProviders.push(side=>{
 const out=[],enemy=PremiereGame.otherSide(side),active=state.activeSide===side,deploy=active&&state.phase===2&&!battleSession;
 for(const source of origAll(side)){
  const c=source.card;
  if(['Light:2054','Dark:2358'].includes(c.id)&&!origUsed(c,'recruitBoost'))for(const t of origPhysicalEntries(side,source.slot).filter(t=>t.card!==c&&t.card.type==='Character'&&origPremiumNonunique(t.card)&&PremiereUnits.hasSubtype(t.card,side==='Light'?'Rebel':'Imperial')&&PremiereUnits.hasSkill(t.card,'warrior')&&origSame(source,t)))out.push(origOption(c,'recruitBoost',[t.card.instanceId],t.card.name+' bis Zugende Power +1',()=>{origMark(c,'recruitBoost');t.card.origRecruitPower={turn:state.game.timing.turn,source:V3Battle.ref(c)};return true;}));
  if(c.id==='Light:2491'&&state.phase===1){const remaining=origPhysicalEntries(side,source.slot).filter(e=>e.card!==c&&seTrait(e.card,'musician')&&origSame(source,e)).length-(c.origTednUse?.turn===state.game.timing.turn?c.origTednUse.count:0);if(remaining>0&&forceBudget(side)>=1)for(const t of origPhysicalEntries(enemy,source.slot).filter(t=>t.card.type==='Character'&&PremiereUnits.hasSubtype(t.card,'Alien')&&origSame(source,t)))out.push(origOption(c,'tednText',[t.card.instanceId],t.card.name+' Spieltext bis Zugende aufheben (1 Force)',()=>{spendForce(side,1);c.origTednUse={turn:state.game.timing.turn,count:(c.origTednUse?.turn===state.game.timing.turn?c.origTednUse.count:0)+1};seTargetTurn(t.card,c,'textOff',state.game.timing.turn);return true;},{cost:1}));}
 }
 if(deploy)for(const e of origPremiumControls(side,'Dark:677'))if(PremiereLocations.printedSide(state,e.slot,side)==='Dark')out.push(...jpDeployOptions(side,{...e.card,set:'7'},'deck',c=>isSite(c)&&c.locationTags?.includes('Docking Bay')));
 return out;
});
cardPowerModifier=function(c,side,slot,...args){let n=origPremiumActionBase.power(c,side,slot,...args);if(origEnabled()&&c.origRecruitPower?.turn===state.game.timing.turn)n+=combatTerm(1,c.origRecruitPower.source,'Recruit / Cadet: Power +1 in diesem Zug');return n;};
battleDamageAction=function(side,kind,args){const x=battleSession,debt=x?.damage?.debt?.[side],option=origEnabled()&&kind==='battleForfeit'?battleDamageOptions(side).find(o=>o.kind===kind&&o.args.length===args.length&&o.args.every((v,i)=>v===args[i])):null,c=option?.card;
 const veteran=c&&['Light:2054','Dark:2358'].includes(c.id)&&origLive(c)&&origPhysicalEntries(side,x.site).find(e=>e.card!==c&&e.card.type==='Character'&&PremiereUnits.hasSubtype(e.card,side==='Light'?'Rebel':'Imperial')&&(seTrait(e.card,'leader')||seTrait(e.card,'trooper')&&!['Light:2054','Dark:2358'].includes(e.card.id)));
 const result=origPremiumActionBase.damage(side,kind,args);if(result&&veteran&&debt&&!debt.immunity.includes(c)){debt.attrition=0;log(c.name+' erfüllt mit dem Veteranen '+veteran.card.name+' die restliche Attrition.');}return result;
};
const OriginalPremiumActionsImplemented=new Set(['Light:1590','Light:131','Dark:388','Light:2054','Dark:2358','Dark:677','Light:2491']);
OriginalRules.addImplementation('premium-actions',OriginalPremiumActionsImplemented);
