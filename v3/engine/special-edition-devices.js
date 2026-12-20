'use strict';
seProviders.push(side=>{
 const out=[],own=seOwn(side);
 if(state.activeSide===side&&state.phase===2&&!battleSession)own.hand.forEach((card,index)=>{
  if(!['Light:1927','Light:2832','Dark:961','Dark:1155'].includes(card.id)||!withinDeploymentLimit(card,side))return;
  const cost=card.id==='Light:2832'?1:0;if(cost>forceBudget(side))return;
  const add=(target,slot)=>{const deviceCost=Math.max(0,cost-(seAll(side,'Light:145').some(e=>e.slot===slot)?1:0));out.push(seOption(card,'deviceDeploy',[index,target?.instanceId??slot],(target?.name??state.locations[slot].name)+' · Gerät ausspielen',()=>{
   own.hand.splice(own.hand.indexOf(card),1);spendForce(side,deviceCost);
   if(target)(target.attachments??=[]).push(card);else(state.locationEffects[slot]??=[]).push({card,target:side,site:slot,seDevice:true});
   (state.deployedThisTurn??=[]).push(card);openDeploymentReaction(side,[card]);return true;
  },{cost:deviceCost,site:slot,target}));};
  if(card.id==='Dark:961'){state.locations.forEach((loc,slot)=>{if(seOnCloud(slot)&&!PremiereLocations.effectsAt(state,slot).some(e=>e.card.id===card.id))add(null,slot);});return;}
  if(card.id==='Dark:1155'){
   if(!seAll(side).some(e=>PremiereUnits.bountyHunter(e.card)||PremiereUnits.hasSubtype(e.card,"Imperial")&&seTrait(e.card,'leader')))return;
   for(const e of seUnits().filter(e=>e.side!==side&&e.card.type==='Starship'&&(!e.unavailable||e.card.concealed)))add(e.card,e.slot);return;
  }
  for(const e of seAll(side))if(e.card.type==='Character'&&e.card.subType==='Rebel')add(e.card,e.slot);
 });
 if(state.activeSide===side&&state.phase===1&&!battleSession)for(const e of seAll(side,'Light:1927'))if(!seUsed(e.card,'search')&&seOwn(side).deck.some(c=>c.type==='Device'||c.type==='Weapon'&&!/lightsaber/i.test(c.name))){const host=seUnits().find(h=>h.card.attachments?.includes(e.card))?.card;if(host&&PremiereUnits.canUseDevice(state,host,e.card))out.push(sePayAction(e.card,'search',[],'Gerät oder Waffe außer Lightsaber aus Reserve holen',0,()=>{PremiereUnits.recordDeviceUse(state,host,e.card);seSearch(side,e.card,'deck',c=>c.type==='Device'||c.type==='Weapon'&&!/lightsaber/i.test(c.name));return true;}));}
 if(state.activeSide===side&&state.phase===4&&!battleSession)for(const e of seUnits().filter(e=>e.card.id==='Dark:1155'&&seOwner(e.card)===side&&seLive(e.card))){const host=seUnits().find(h=>h.card.attachments?.includes(e.card))?.card;if(!host)continue;for(const claw of seTable().filter(r=>seName(r.card,'Landing Claw')&&(r.target===host||r.host===host)))out.push(seOption(e.card,'cancelClaw',[claw.card.instanceId],'Landing Claw auf diesem Schiff aufheben',()=>{cancelTableEffect(claw);return true;}));}
 return out;
});
const seDeviceBase={activate:activateReserve,travel:travelOptions};
function seSearchBonus(game,side,slot){
 if(!seEnabled()||game!==state)return 0;
 const scanners=seAll(side,'Light:1927').filter(e=>e.slot===slot&&PremiereLocations.present(state,e.card,slot));
 return scanners.length?2:0;
}
activateReserve=function(side,count,drawMask=0){
 if(!seEnabled())return seDeviceBase.activate(side,count,drawMask);
 const own=seOwn(side),previous=new Set(own.force),result=seDeviceBase.activate(side,count,drawMask),activated=own.force.filter(c=>!previous.has(c));
 const sources=seTable().filter(e=>e.card.id==='Dark:961'&&seOwner(e.card)===side&&seLive(e.card)&&!seUsed(e.card,'activationDraw'));
 const next=()=>{
  const source=sources.shift();if(!source||!activated.some(c=>own.force.includes(c)))return;
  const cards=activated.filter(c=>own.force.includes(c));
  seChoose(side,source.card,'RefineryDraw',[{args:['pass'],label:'Diese Floating Refinery nicht zum Ziehen nutzen'},...cards.map((c,index)=>({args:[index],label:'Aktivierte Karte '+(index+1)+' verdeckt auf die Hand nehmen'}))],choice=>{
   if(choice.args[0]==='pass'){next();return;}
   const card=cards[choice.args[0]],at=own.force.indexOf(card);if(at<0){next();return;}
   own.force.splice(at,1);own.hand.push(card);seMark(source.card,'activationDraw');
   if(CloudCityRules.cloud(card)||seTrait(card,'miner'))seChoose(side,source.card,'RefineryReveal',[{args:['reveal'],card,label:card.name+' offen zeigen und 1 Force bergen'},{args:['hide'],label:'Karte verdeckt behalten'}],answer=>{if(answer.args[0]==='reveal'){seRecord(source.card,'Floating Refinery zeigt '+card.name+' und birgt 1 Force.');PremiereGame.retrieveForce(state,side,1,()=>next());}else next();},{publicView:false});
   else next();
  },{publicView:false});
 };
 if(sources.length&&activated.length)(state.hothDeferred??=[]).push(next);
 return result;
};
travelOptions=function(card,side,from,to,...args){
 let moves=seDeviceBase.travel(card,side,from,to,...args);if(!seEnabled()||card.type!=='Starship')return moves;
 const beacon=seUnits().find(e=>e.card.id==='Dark:1155'&&seOwner(e.card)===side&&seLive(e.card)&&e.slot===to);
 if(beacon)moves=moves.map(m=>V3CostTrace.move({...m,cost:0},m.cost,beacon.card,'Homing Beacon: Bewegung zu diesem Ort kostenlos',to));
 return moves;
};
