'use strict';
const seEffectTable=new Set(['Light:748','Light:772','Light:875','Light:1056','Light:1641','Light:1775','Light:2036','Light:2244','Light:2185','Light:2663','Light:2776','Light:2815','Dark:281','Dark:6178','Dark:773','Dark:945','Dark:950','Dark:1783','Dark:1850','Dark:1912','Dark:2107','Dark:2196','Dark:2362']);
const seSystemEffects={
 'Light:429':['bespin','celebration',2],'Light:531':['corellia'],'Light:562':['coruscant','celebration',2],'Light:766':['death star','noDarkJedi'],'Light:1451':['ralltiir'],'Light:2280':['roche'],'Light:2433':['tatooine','celebration',2],
 'Light:2536':[['tatooine','dagobah'],'targetSystem'],'Dark:14':[['death star','coruscant'],'targetSystem'],'Dark:20':[['yavin 4','hoth'],'noObiWan'],'Dark:431':['bespin','occupation',2],'Dark:1458':['kuat'],'Dark:2034':['rebelBase','occupation',2],'Dark:2086':['rendili'],'Dark:2264':['wakeelmui'],'Dark:2434':['tatooine','occupation',2]
};
function seRelatedBattlegrounds(side,slot){
 const region=locationTitle(state.locations[slot]);
 return state.locations.flatMap((loc,i)=>isSite(loc)&&seBattleground(i)&&seOccupy(side,i)&&(region==='bespin'?seCity(i):sitePlanet(loc)===region)?[i]:[]);
}
function seEffectDeployOptions(side,window=null){
 const out=[],own=seOwn(side),enemy=PremiereGame.otherSide(side);
 const add=(card,index,args,label,extra={})=>{
  const cost=extra.cost??(['Light:748','Dark:2107'].includes(card.id)?4:card.id==='Light:1164'?(typeof seSentryEmpowered==='function'&&seSentryEmpowered(card)?0:2):0);
  if(cost<=forceBudget(side)&&withinDeploymentLimit(card,side))out.push({card,index,choice:[index,'seEffect',...args],label:card.name+' · '+label,cost,...extra});
 };
 own.hand.forEach((card,index)=>{
  if(card.set!=='7'||card.type!=='Effect')return;
  if(window){
   if(card.id==='Light:1134'&&window.kind==='characterLost'&&window.side===side&&window.forfeited&&window.fallen.subType==='Rebel'&&cardAbility(window.fallen)>2&&seBattleground(window.site)&&own.lost.includes(window.fallen))add(card,index,[window.fallen.instanceId],state.locations[window.site].name,{site:window.site,sacrificed:window.fallen});
   return;
  }
  if(state.activeSide!==side||state.phase!==2||battleSession)return;
  if(seEffectTable.has(card.id)){add(card,index,[],'Auf Tisch ausspielen',{target:card.id==='Light:1056'?enemy:side});return;}
  const spec=seSystemEffects[card.id];
  if(spec)for(const [site,loc]of state.locations.entries())if(isPlanetSystem(loc)&&((Array.isArray(spec[0])?spec[0]:[spec[0]]).includes(locationTitle(loc))||spec[0]==='rebelBase'&&loc.locationTags?.includes('Rebel Base'))){
   if(spec[2]&&seRelatedBattlegrounds(side,site).length<spec[2])continue;
   if(spec[1]==='noDarkJedi'&&seAll().some(e=>e.card.type==='Character'&&e.side==='Dark'&&cardAbility(e.card)>5)||spec[1]==='noObiWan'&&seAll().some(e=>ccPersona(e.card,'Obi-Wan')))continue;
   if(spec[1]==='targetSystem'){for(const [targetSystem,target]of state.locations.entries())if(isSystem(target)&&targetSystem!==site)add(card,index,[site,targetSystem],loc.name+' · Zielsystem '+target.name,{site,targetSystem});}
   else add(card,index,[site],loc.name,{site});
  }
  if(card.id==='Light:1164')for(const [site,loc]of state.locations.entries())if(isSite(loc)&&sitePlanet(loc)==='hoth')for(const sentryMode of ['deploy','destiny','power'])add(card,index,[site,sentryMode],loc.name+' · Sentry-Modus '+sentryMode,{site,sentryMode});
  if(card.id==='Light:1296')for(const [site,loc]of state.locations.entries())if(isSite(loc)&&loc.locationTags?.includes('Interior')&&loc.locationTags?.includes('Rebel Base'))add(card,index,[site],loc.name,{site});
  if(card.id==='Dark:194')for(const [site,loc]of state.locations.entries())if(isExteriorPlanetSite(loc)&&sitePlanet(loc)==='tatooine')for(const direction of [-1,1])add(card,index,[site,direction],loc.name+' · Richtung '+direction,{site,direction});
  if(card.id==='Dark:720')for(const [site,loc]of state.locations.entries())if(seName(loc,"Tatooine: Lars' Moisture Farm"))for(const e of seAll(enemy).filter(e=>ccPersona(e.card,'Obi-Wan')||ccPersona(e.card,'Luke')))add(card,index,[site,e.card.instanceId],loc.name+' → '+e.card.name,{site,target:e.card});
  if(card.id==='Light:1661')for(const [site,loc]of state.locations.entries())if(isExteriorPlanetSite(loc))for(const e of seAll(enemy).filter(e=>e.card.type==='Vehicle'&&/^Combat/i.test(e.card.subType)&&sitePlanet(state.locations[e.slot])===sitePlanet(loc)))add(card,index,[site,e.card.instanceId],loc.name+' → '+e.card.name,{site,target:e.card});
  if(card.id==='Light:1662')for(const e of seAll(side).filter(e=>e.card.type==='Character'&&cardAbility(e.card)>3))add(card,index,[e.card.instanceId],e.card.name,{host:e.card,meditationTurn:state.game.timing.turn});
  if(card.id==='Dark:712')for(const e of seAll(side).filter(e=>seTrait(e.card,'hutt')))add(card,index,[e.card.instanceId],e.card.name,{host:e.card});
  if(card.id==='Dark:1348')for(const e of seAll(side).filter(e=>seTrait(e.card,'gangster')||PremiereUnits.bountyHunter(e.card)))add(card,index,[e.card.instanceId],e.card.name,{host:e.card});
  if(card.id==='Dark:2427')for(const e of seAll(enemy).filter(e=>isSpyCharacter(e.card)||e.card.subType==='Rebel'&&seTrait(e.card,'leader')))add(card,index,[e.card.instanceId],e.card.name,{host:e.card,target:e.card});
 });
 return out;
}
const seEffectBase={options:hothEffectOptions,settle:settleHothEffect};
hothEffectOptions=function(side,window=null){return seEffectBase.options(side,window).concat(seEnabled()?seEffectDeployOptions(side,window):[]);};
settleHothEffect=function(frame){
 if(!seEnabled()||frame.card.set!=='7')return seEffectBase.settle(frame);
 if(frame.cancelled){loseOwnedCard(frame.card,frame.side);return;}
 const {card,side,site,host}=frame,effect={...frame,target:frame.target??side,seEffect:true};delete effect.kind;delete effect.choice;delete effect.index;delete effect.resolve;
 if(host){(host.attachments??=[]).push(card);(state.tableEffects??=[]).push(effect);}
 else if(Number.isInteger(site))(state.locationEffects[site]??=[]).push(effect);
 else(state.tableEffects??=[]).push(effect);
 if(frame.sacrificed){const lost=seOwn(side).lost,at=lost.indexOf(frame.sacrificed);if(at>=0){(state.outOfPlay??=[]).push(lost.splice(at,1)[0]);PremiereGame.retrieveForce(state,side,2*seEffects('Light:1134').length);}}
 seRecord(card,card.name+' liegt dauerhaft aktiv aus.');
};
