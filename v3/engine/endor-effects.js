'use strict';
const endorTableEffects=new Set(['Light:74','Light:211','Light:507','Light:1216','Light:1317','Dark:106','Dark:208','Dark:241','Dark:588','Dark:836','Dark:1256','Dark:1258','Dark:1905','Dark:2193']);
const endorEffectBase={options:hothEffectOptions,settle:settleHothEffect};
function endorScoutControlSites(side){return state.locations.flatMap((loc,slot)=>endorSite(loc)&&seControl(side,slot)&&endorAt(side,slot).some(e=>endorBikerScout(e.card)||endorAtst(e.card)&&craftStats(e.card,slot).powered)?[slot]:[]);}
function endorWarningGroup(slot){const loc=state.locations[slot],system=endorRelatedSystem(slot);return system>=0?locationGroup(state.locations[system]):locationGroup(loc)??locationTitle(loc).split(':')[0];}
function endorWarningAvailable(slot){return !Object.values(state.locationEffects??{}).flat().some(e=>e.card.id==='Dark:803'&&endorWarningGroup(e.site)===endorWarningGroup(slot));}
function endorEffectDeployOptions(side,window=null){
 if(!endorEnabled()||window||state.activeSide!==side||state.phase!==2||battleSession)return [];
 const out=[],enemy=PremiereGame.otherSide(side);
 const add=(card,index,args,label,extra={})=>{const cost=extra.cost??(['Light:2819','Dark:1830'].includes(card.id)?2:0);if(cost<=forceBudget(side)&&withinDeploymentLimit(card,side))out.push({card,index,choice:[index,'endorEffect',...args],label:card.name+' · '+label,cost,...extra});};
 for(const [index,card]of seOwn(side).hand.entries()){
  if(card.set!=='8'||card.type!=='Effect')continue;
  if(endorTableEffects.has(card.id)){add(card,index,[],'Auf den Tisch deployen',{target:side});continue;}
  for(const [site,loc]of state.locations.entries()){
   if(card.id==='Dark:124'&&isSystem(loc)&&locationTitle(loc)==='carida'||card.id==='Dark:423'&&seName(loc,'Endor: Back Door')||card.id==='Dark:1901'&&seName(loc,'Endor: Bunker')||card.id==='Dark:2202')add(card,index,[site],loc.name,{site});
   if(card.id==='Dark:803'&&isSite(loc)&&loc.locationTags.includes('Interior')&&PremiereLocations.conditions(state,site,side).scompLink&&endorWarningAvailable(site))add(card,index,[site],loc.name,{site});
   if(card.id==='Dark:885'&&isSystem(loc)&&locationTitle(loc)==='endor'&&endorScoutControlSites(side).length>=3||card.id==='Dark:1830'&&isSystem(loc)&&locationTitle(loc)==='endor'&&!state.locations.some((c,i)=>endorSite(c)&&seControl(enemy,i)))add(card,index,[site],loc.name,{site});
   if(card.id==='Light:2819'&&endorSite(loc)&&endorAt(side,site).some(e=>endorEwok(e.card)))add(card,index,[site],loc.name,{site});
   if(card.id==='Light:1224'&&isSite(loc)&&/war room/.test(locationTitle(loc))&&seLocationOwner(site)===side)add(card,index,[site],loc.name,{site});
  }
  for(const e of endorAll()){
   const host=e.card;if(host.type!=='Character')continue;
   const own=e.side===side;
   if(card.id==='Light:573'&&ccPersona(host,'Leia')&&seActiveEffects('Light:2512').length||card.id==='Light:2512'&&ccPersona(host,'Chewie')||card.id==='Light:1224'&&ccPersona(host,'Han')||card.id==='Dark:2793'&&own&&(/^(?:general|commander)\b/.test(seTitle(host))||characterTraits(host).some(t=>['general','commander'].includes(t))))add(card,index,[host.instanceId],host.name,{host});
   if(card.id==='Dark:2081'&&e.side===enemy&&!isDroid(host)&&isSite(state.locations[e.slot])&&endorAll(side).some(s=>endorScout(s.card)&&isSite(state.locations[s.slot])&&(s.slot===e.slot||adjacentSites(s.slot,e.slot))))add(card,index,[host.instanceId],host.name,{host,target:host});
  }
 }
 return out;
}
hothEffectOptions=function(side,window=null){return endorEffectBase.options(side,window).concat(endorEffectDeployOptions(side,window));};
settleHothEffect=function(frame){
 if(!endorEnabled()||frame.card.set!=='8')return endorEffectBase.settle(frame);
 if(frame.cancelled){loseOwnedCard(frame.card,frame.side);return;}
 const {card,side,site,host}=frame,effect={...frame,target:frame.target??side,seEffect:true,endorEffect:true};for(const key of ['kind','choice','index','resolve'])delete effect[key];
 if(host){(host.attachments??=[]).push(card);(state.tableEffects??=[]).push(effect);}
 else if(Number.isInteger(site))((state.locationEffects??={})[site]??=[]).push(effect);
 else(state.tableEffects??=[]).push(effect);
 seRecord(card,card.name+' dauerhaft deployed.');
};
