'use strict';
const seStorageFilters={
 'Light:875':c=>c.type==='Character'&&c.subType==='Rebel',
 'Light:2036':c=>PremiereUnits.fighter(c),
 'Dark:773':c=>PremiereUnits.fighter(c),
 'Dark:2362':c=>c.type==='Character'&&PremiereUnits.hasSubtype(c,"Imperial")
};
let seEnumeratingPile=false;
function seDeployFromPile(side,source,list,token,{free=false,forcePhase=false}={}){
 if(seEnumeratingPile)return [];const out=[],own=seOwn(side);
 seEnumeratingPile=true;
 try{for(const card of list.slice()){
  const index=own.hand.length,previousFree=state.jpFreeDeploy,previousEnumeration=jpEnumerating;own.hand.push(card);state.jpFreeDeploy=free?card:null;jpEnumerating=true;
  let actions;try{actions=ccAsDeployment(side,()=>legalActions(state,side).filter(a=>a.card===card&&['deploy','deployWithPilot','transport','hothAction'].includes(a.kind)));}finally{own.hand.splice(index,1);state.jpFreeDeploy=previousFree;jpEnumerating=previousEnumeration;}
  for(const action of actions)out.push(seOption(card,'storageDeploy',[source.instanceId,token,card.instanceId,action.kind,...action.args],source.name+' → '+(action.label??card.name+' ausspielen'),()=>{
   const at=list.indexOf(card);if(at<0)return false;list.splice(at,1);own.hand.push(card);
   const before=state.jpFreeDeploy;state.jpFreeDeploy=free?card:null;
   let result;try{result=ccAsDeployment(side,()=>executeAction(action));}finally{state.jpFreeDeploy=before;}
   if(!result||own.hand.includes(card)){const i=own.hand.indexOf(card);if(i>=0){own.hand.splice(i,1);list.splice(at,0,card);}return false;}
   return true;
  },{cost:action.cost??0,site:action.site??action.to??action.slot,seValue:3}));
 }}finally{seEnumeratingPile=false;}
 return out;
}
seProviders.push(side=>{
 if(state.activeSide!==side||state.phase!==2||battleSession)return [];
 return seActiveEffects(null,side).filter(e=>seStorageFilters[e.card.id]&&e.support?.length).flatMap(e=>seDeployFromPile(side,e.card,e.support,'effect'));
});
seResponses.push((side,window)=>{
 if(window.kind!=='drain'||window.side===side)return [];
 const out=[],own=seOwn(side);
 for(const effect of seActiveEffects(null,side).filter(e=>seStorageFilters[e.card.id]&&!seUsed(e.card,'cancelDrain')))for(const card of own.hand.filter(c=>c.uniquenessLimit!==1&&seStorageFilters[effect.card.id](c))){
  out.push(seOption(effect.card,'storeDrain',[card.instanceId],card.name+' auf '+effect.card.name+' legen · Force Drain aufheben',()=>{
   const at=own.hand.indexOf(card);if(at<0)return false;own.hand.splice(at,1);(effect.support??=[]).push(card);seMark(effect.card,'cancelDrain');PremiereGame.cancelResponse(state.game,window);return true;
  },{seValue:4}));
 }
 return out;
});
function seFreeStoredDeployment(side,source,list){
 const choices=seDeployFromPile(side,source,list,'canceled',{free:true,forcePhase:true});
 if(!choices.length){for(const c of list.splice(0))loseOwnedCard(c,c.owner??side,'support');delete seState().pendingStorage;return;}
 seChoose(side,source,'CanceledStorage',[{args:['done'],label:'Nicht weiter deployen; übrige Karten gehen verloren'},...choices.map((offer,i)=>({args:[i],card:offer.card,label:offer.label,offer}))],choice=>{
  if(choice.args[0]==='done'){for(const c of list.splice(0))loseOwnedCard(c,c.owner??side,'support');delete seState().pendingStorage;return;}
  choice.offer.resolve(side);seFreeStoredDeployment(side,source,list);
 });
}
const seStorageCancelBase=cancelTableEffect;
cancelTableEffect=function(effect,canceledBy){
 if(!seEnabled()||!seStorageFilters[effect.card.id]||!effect.support?.length)return seStorageCancelBase(effect,canceledBy);
 const side=effect.card.owner??effect.card.side;
 if(canceledBy!==PremiereGame.otherSide(side))return seStorageCancelBase(effect,canceledBy);
 const list=effect.support.splice(0);seState().pendingStorage={side,source:effect.card,cards:list};const result=seStorageCancelBase(effect,canceledBy);
 (state.hothDeferred??=[]).push(()=>seFreeStoredDeployment(side,effect.card,list));
 return result;
};
