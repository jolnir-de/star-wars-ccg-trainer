'use strict';
const endorDamageBase={preview:battleDamagePreview,draw:drawDestinySeries,loss:loseOwnedCard};
function endorDamageDifference(result){
 for(const side of PremiereGame.sides){const enemy=PremiereGame.otherSide(side),field=side.toLowerCase()+'Damage';let value=Math.max(0,result[enemy.toLowerCase()+'Total']-result[side.toLowerCase()+'Total']);for(const m of battleSession.damageMultipliers??[])if(!m.loser||m.loser===side)value*=m.multiplier;const before=result[field];result[field]=value;if(value!==before)v3ResultChange(result,side,'damage',before,value,'Aktualisierte Power-Differenz mit Battle-Damage-Multiplikatoren',[]);}
 if(typeof endorApplyDamagePolicies==='function')endorApplyDamagePolicies(result);
}
function endorApplyBarich(result,side,row){
 if(!result)return;const enemy=PremiereGame.otherSide(side),power=enemy.toLowerCase()+'Total',attrition=side.toLowerCase()+'Attrition',terms=[V3Battle.row(-row.amount,row.source,'Barich')];
 for(const [field,owner,kind]of [[power,enemy,'power'],[attrition,side,'attrition']]){const before=result[field];result[field]=Math.max(0,before-row.amount);v3ResultChange(result,owner,kind,before,result[field],'Barich verringert gegnerische Attrition und Gesamt-Power',terms);}
 endorDamageDifference(result);
}
battleDamagePreview=function(...args){
 const fixed=!!(battleSession?.damage||battleSession?.powerResult),result=endorDamageBase.preview(...args);if(!result||!endorEnabled()||!battleSession?.segmented||fixed)return result;
 for(const side of PremiereGame.sides){const enemy=PremiereGame.otherSide(side),key=enemy.toLowerCase(),rows=endorAttritionRows(side).filter(r=>r.label!=='Barich: gegnerische Attrition verringern'),field=side.toLowerCase()+'Attrition',before=result[field];
  const all=endorCharacterBattleBase.attrition(side),base=Number.isFinite(battleSession[key+'Destiny'])?Math.max(0,battleSession[key+'Destiny']+(battleSession[key+'Bonus']??0)-(battleSession.hothReduction?.[enemy]??0)):null;
  if(all!==null&&base!==null){result[field]=Math.max(0,before+all-base+rows.reduce((n,r)=>n+r.value,0));v3ResultChange(result,side,'attrition',before,result[field],'Zusätzliche Karten-Attrition',rows);}
 }
 for(const side of PremiereGame.sides)if(battleSession.endorBarich?.[side])endorApplyBarich(result,side,battleSession.endorBarich[side]);
 return result;
};
drawDestinySeries=function(side,kind,count,modifier,done,rows=[]){
 if(endorEnabled()&&kind==='battle'&&battleSession){
  const slot=battleSession.site,enemy=PremiereGame.otherSide(side);
  if(isSite(state.locations[slot]))for(const e of endorBattleSources(side,'Light:1532'))if(endorBattleWith(e.card,side,c=>['Derlin','Cracken','Madine'].some(name=>ccPersona(c,name)))||isExteriorPlanetSite(state.locations[slot])&&endorBattleEntries(side).filter(other=>other.card!==e.card&&endorScout(other.card)).length>=2){modifier++;rows=[...rows,V3Battle.row(1,e.card,'Page mit Scout-Unterstützung: jeder Battle-Destiny-Draw +1')];}
  if(isSystem(state.locations[slot]))for(const e of endorActive(enemy,'Light:1695').filter(e=>endorWarRoom(e))){modifier--;rows=[...rows,V3Battle.row(-1,e.card,'Mon Mothma am eigenen War Room: jeder gegnerische System-Battle-Destiny-Draw −1')];}
 }
 return endorDamageBase.draw(side,kind,count,modifier,done,rows);
};
loseOwnedCard=function(card,side,source='table',site,forfeited=false){
 if(endorEnabled()&&forfeited&&card.id==='Dark:2229'&&seLive(card)&&endorAt(side,site).some(e=>e.card!==card&&endorBikerScout(e.card))){const debt=battleSession?.damage?.debt[side];if(debt){debt.attrition=0;debt.damage=0;debt.forceOnly=0;}}
 return endorDamageBase.loss(card,side,source,site,forfeited);
};
endorResponses.push((side,window)=>{
 if(window.kind!=='characterLost'||!window.forfeited||window.fallen?.id!=='Light:905'||seOwner(window.fallen)!==side||!seLive(window.fallen)||!battleSession?.damage?.debt[side]?.attrition||!endorAt(side,window.site).some(e=>e.card!==window.fallen&&endorEwok(e.card)&&cardAbility(e.card)>1))return [];
 return [seOption(window.fallen,'endorTribesman',[],'Ewok Tribesman erfüllt alle verbleibende Attrition',()=>{battleSession.damage.debt[side].attrition=0;return true;},{seValue:5})];
});
