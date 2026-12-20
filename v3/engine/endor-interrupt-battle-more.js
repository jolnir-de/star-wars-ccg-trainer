'use strict';
const endorLateBattleBase={preview:battleDamagePreview,total:seWeaponTotalRows};
function endorApplyLateBattleReduction(result,row){
 const side=row.side,enemy=PremiereGame.otherSide(side),attrition=side.toLowerCase()+'Attrition',before=result[attrition];result[attrition]=Math.max(0,before-row.amount);v3ResultChange(result,side,'attrition',before,result[attrition],'Interrupt: gegnerische Attrition verringern',[V3Battle.row(-row.amount,row.source,'Gezogene Destiny von Attrition abziehen')]);
 if(row.power){const key=enemy.toLowerCase()+'Total',power=result[key];result[key]=Math.max(0,power-row.amount);v3ResultChange(result,enemy,'power',power,result[key],'Main Course: gegnerische Gesamt-Power verringern',[V3Battle.row(-row.amount,row.source,'Main Course')]);endorDamageDifference(result);}
}
battleDamagePreview=function(...args){const fixed=!!(battleSession?.damage||battleSession?.powerResult),result=endorLateBattleBase.preview(...args);if(endorEnabled()&&!fixed&&result)for(const row of battleSession?.endorLateReductions??[])endorApplyLateBattleReduction(result,row);return result;};
seWeaponTotalRows=function(side,shot){return endorLateBattleBase.total(side,shot).concat(endorEnabled()?shot.endorTotalRows??[]:[]);};
ccInterruptProviders.push(({card,index,side,enemy,window,add})=>{
 if(!endorEnabled()||card.set!=='8')return;
 const offer=(key,args,label,resolve,extra={})=>add(card,index,'jp:endor:'+key,args,label,{pile:'Lost',jpResolve:resolve,...extra});
 const ours=endorBattleEntries(side).map(e=>e.card),opponents=endorBattleEntries(enemy).map(e=>e.card),x=battleSession;
 if(card.id==='Dark:1288'){
  if(!window&&endorBattleAction(side)&&x.initiator===side&&ours.some(c=>c.type==='Character'&&c.subType==='Imperial'&&endorNonunique(c))&&opponents.some(c=>c.type==='Character'&&c.subType==='Alien'))offer('tyrannyBattle',[],'Eine Battle Destiny und gegebenenfalls Power +3',(_p,done)=>{scheduleBattleDestiny(side,'battle',1);if(opponents.some(c=>endorEwok(c)||jpSpecies(c,'elom')||SpecialEditionRules.operative(c)))seBattleModifier(side,'power',3,card);done();});
  if(window?.kind==='weaponTarget'&&window.side===side&&window.shot?.target?.type==='Character'&&window.shot.target.subType==='Alien'&&seOwner(window.shot.target)===enemy&&endorNonunique(window.shot.target))offer('tyrannyWeapon',[],'Gesamte Waffen-Destiny +2',(parent,done)=>{(parent.shot.endorTotalRows??=[]).push(V3Battle.row(2,card,'Imperial Tyranny: gesamte Waffen-Destiny +2'));done();});
 }
 if(window?.kind!=='battleOutcome'||!x||x.damage||x.resolved||!x.battleDrawSucceeded?.[enemy])return;
 let counts=[],power=false;
 if(card.id==='Light:2823'&&ours.some(c=>ccPersona(c,'Han'))&&ours.some(c=>ccPersona(c,'Leia')||ccPersona(c,'Chewie')))counts=[1];
 if(card.id==='Dark:2182'&&ours.some(c=>ccPersona(c,'Igar'))&&ours.some(c=>ccPersona(c,'Grond')||ccPersona(c,'Dyer')))counts=[1];
 if(card.id==='Dark:1620'&&opponents.some(a=>a.subType==='Alien'&&opponents.some(r=>r!==a&&r.subType==='Rebel'))&&!opponents.some(c=>endorDroidClass(c,'protocol'))){counts=opponents.some(c=>c.subType==='Rebel'&&ccPersona(c,'Han'))?[1,2]:[1];power=true;}
 for(const count of counts)offer('reduceAttrition',[count],count+' Destiny von gegnerischer Attrition'+(power?' und Power':'')+' abziehen',(parent,done)=>drawDestinySeries(side,'endorAttritionReduction',count,0,draws=>{const amount=draws.some(d=>!d.cancelled&&Number.isFinite(d.value))?PremiereBattle.total(draws):null;if(Number.isFinite(amount)){const row={side,amount,power,source:V3Battle.ref(card)};(x.endorLateReductions??=[]).push(row);endorApplyLateBattleReduction(parent.result,row);}done();}),{pile:card.id==='Dark:1620'?'Lost':'Used',endorDrawCount:count});
});
