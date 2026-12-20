'use strict';
const endorCharacterResponseBase={response:withShipWeaponResponse,finish:finishPileInterrupt,shoot:shootWeapon,immediate:fireImmediateWeapon};
withShipWeaponResponse=function(frame,done){
 const shot=frame.shot;
 if(endorEnabled()&&frame.kind==='weaponTarget'&&shot?.host?.id==='Light:543'&&seLive(shot.host)&&shot.weapon?.id==='Light:42'&&shot.target?.type==='Character'&&shot.from!==shot.targetSlot)shot.endorJanseUsed=true;
 return endorCharacterResponseBase.response(frame,done);
};
finishPileInterrupt=function(frame){
 if(endorEnabled()&&!frame.cancelled&&frame.card.id==='Light:2308'&&frame.shot?.endorJanseUsed&&!frame.seScrambledLost)frame={...frame,rule:{...frame.rule,pile:'Used'}};
 return endorCharacterResponseBase.finish(frame);
};
function endorWithWeaponAction(base,side,shot,done){
 if(!endorEnabled())return base(side,shot,done);
 const previous=state.endorWeaponAction;state.endorWeaponAction=shot;
 const restore=()=>{if(previous===undefined)delete state.endorWeaponAction;else state.endorWeaponAction=previous;};
 try{return base(side,shot,(...args)=>{restore();done(...args);});}catch(error){restore();throw error;}
}
shootWeapon=function(side,shot,done){return endorWithWeaponAction(endorCharacterResponseBase.shoot,side,shot,done);};
fireImmediateWeapon=function(side,shot,done){return endorWithWeaponAction(endorCharacterResponseBase.immediate,side,shot,done);};
endorResponses.push((side,window)=>{
 const shot=state.endorWeaponAction;
 if(!endorEnabled()||window.kind!=='destiny'||window.purpose!=='weapon'||window.side!==side||window.draw.cancelled||window.endorJunkinDraw||shot?.host?.id!=='Light:2232'||!seLive(shot.host)||shot.weapon?.id!=='Light:515')return [];
 return [-1,1].map(amount=>seOption(shot.host,'endorJunkinDraw',[amount],'Junkin: Granaten-Destiny '+(amount>0?'+1':'−1'),()=>{window.endorJunkinDraw=true;V3Battle.drawChange(window.draw,Math.max(0,window.draw.value+amount),shot.host,'Junkin: gewählte Granaten-Destiny');return true;},{seValue:0}));
});
