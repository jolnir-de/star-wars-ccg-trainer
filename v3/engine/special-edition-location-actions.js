'use strict';
function seRetrieveMatching(side,source,predicate){
 const own=seOwn(side);seChoose(side,source,'Retrieve',own.lost.filter(predicate).map(card=>({args:[card.instanceId],card,label:card.name+' in die Used Pile bergen'})),choice=>{const at=own.lost.indexOf(choice.card);if(at>=0)PremiereGame.retrieveCard(state,side,at);});
}
seProviders.push(side=>{
 const out=[],own=seOwn(side),active=state.activeSide===side,control=active&&state.phase===1&&!battleSession,deploy=active&&state.phase===2&&!battleSession;
 for(const [slot,source]of state.locations.entries()){if(source?.set!=='7'||!seOwnSiteText(slot,side))continue;const ours=sePrintedOwn(slot,side),id=source.id;
  if(control&&ours&&['Light:446','Dark:445'].includes(id)&&!seUsed(source,'retrieve')&&forceBudget(side)>=1&&own.lost.some(c=>CloudCityRules.city(c)||CloudCityRules.cloud(c)))out.push(sePayAction(source,'retrieve',[],'Cloud-City-Location aus Lost bergen (1 Force)',1,()=>{seRetrieveMatching(side,source,c=>c.type==='Location'&&(CloudCityRules.city(c)||CloudCityRules.cloud(c)));return true;},{site:slot}));
  if(control&&ours&&id==='Dark:2085'&&seControl(side,slot)&&!seUsed(source,'retrieve')&&forceBudget(side)>=3&&own.lost.some(c=>c.type==='Starship'&&/Victory/i.test(c.subType)))out.push(sePayAction(source,'retrieve',[],'Victory-class Star Destroyer aus Lost bergen (3 Force)',3,()=>{seRetrieveMatching(side,source,c=>c.type==='Starship'&&/Victory/i.test(c.subType));return true;},{site:slot}));
  if(deploy&&ours&&id==='Light:928')out.push(...seFarmDeployOptions(side,source,slot));
  if(deploy&&ours&&['Light:2391','Dark:2390'].includes(id)&&!seUsed(source,'creatureDeploy'))out.push(...jpDeployOptions(side,source,'deck',c=>c.type==='Creature',{site:slot}).map(o=>({...o,resolve:s=>{const r=o.resolve(s);if(r)seMark(source,'creatureDeploy');return r;}})));
  if(deploy&&!ours&&id==='Light:674')out.push(...jpDeployOptions(side,source,'deck',c=>seName(c,'IT-O (Eyetee-Oh)')||seName(c,'Hypo'),{site:slot}));
  if(deploy&&ours&&id==='Light:2115'){
   const offers=jpDeployOptions(side,source,'deck',c=>seName(c,'Big One')||seTitle(c).includes('asteroid cave'));
   out.push(...offers.filter(o=>o.site===slot||DagobahRules.cave(o.card)&&state.locations[o.site]?.dagobahSystemSlot===slot));
  }
 }
 for(const [slot,stack]of Object.entries(state.convertedLocations??{})){
  const index=Number(slot),control=seControl(side,index);
  for(const source of stack??[])if(source.id==='Dark:671'&&sePrintedSide(index,side)!==source.side&&control)out.push(seOption(source,'raiseControlRoom',[index,source.instanceId],'Konvertierten Detention Block Control Room aufdecken',()=>{
   const i=stack.indexOf(source);if(i<0)return false;const old=state.locations[index];stack.splice(i,1);stack.push(old);state.locations[index]=source;seRecord(source,'Detention Block Control Room liegt wieder oben.');return true;
  },{site:index}));
 }
 return out;
});
seResponses.push((side,window)=>{
 if(window.kind!=='drain'||window.side===side||!seCity(window.site))return [];
 const out=[];
 for(const [slot,source]of state.locations.entries())if(source?.id==='Light:454'&&seOwnSiteText(slot,side)&&seControl(side,slot)&&!seUsed(source,'cancelDrain')){
  const cost=sePrintedOwn(slot,side)?1:2;if(forceBudget(side)>=cost)out.push(sePayAction(source,'cancelDrain',[slot],'North Corridor: Force Drain auf Cloud City aufheben ('+cost+' Force)',cost,()=>{PremiereGame.cancelResponse(state.game,window);return true;},{site:slot,seValue:4}));
 }
 return out;
});
const seSiteActionBase={travel:travelOptions,draw:drawDestinySeries,sabacc:ccSabaccStakes,attack:attackRunBonus};
travelOptions=function(card,side,from,to,...args){
 let moves=seSiteActionBase.travel(card,side,from,to,...args);if(!seEnabled()||state.phase!==4||state.activeSide!==side)return moves;
 const source=state.locations[from],destination=state.locations[to];
 if(source?.set!=='7'||!seOwnSiteText(from,side)||!sePrintedOwn(from,side)||movementPrevented(card)||!PremiereUnits.active(card)||regularMovementUsed(card))return moves;
 if(source.id==='Light:2436'&&card.type==='Character'&&seName(destination,'Tatooine: Mos Eisley')&&!moves.some(m=>m.kind==='Anchorhead'))moves.push(V3CostTrace.move({kind:'Anchorhead',cost:1},1,source,'Anchorhead: Sonderbewegung nach Mos Eisley',from));
 if(source.id==='Dark:460'&&seCity(to)&&destination.locationTags?.includes('Exterior')&&!moves.some(m=>m.kind==='Upper Walkway'))moves.push(V3CostTrace.move({kind:'Upper Walkway',cost:0},0,source,'Upper Walkway: kostenlose Bewegung zur Cloud-City-Außensite',from));
 return moves;
};
drawDestinySeries=function(side,kind,count,modifier,done,rows=[]){
 if(seEnabled()&&kind==='battle'&&battleSession){
  const slot=battleSession.site,source=state.locations[slot];
  if(['Light:711','Dark:710'].includes(source?.id)&&seOwnSiteText(slot,side)&&!sePrintedOwn(slot,side)){modifier--;rows=[...rows,V3Battle.row(-1,source,'Desert: jeder Battle-Destiny-Draw −1')];}
  if(source?.id==='Dark:2460'&&seOwnSiteText(slot,side)&&sePrintedOwn(slot,side)){const n=state.locations.filter((c,i)=>c&&isSite(c)&&sitePlanet(c)==='tatooine'&&seBattleground(i)&&seOccupy(side,i)).length;modifier+=n;rows=[...rows,V3Battle.row(n,source,'Krayt Dragon Pass: besetzte Tatooine-Battleground-Sites')];}
 }
 return seSiteActionBase.draw(side,kind,count,modifier,done,rows);
};
ccSabaccStakes=function(winner,...args){
 if(seEnabled()&&winner&&state.cloudCitySabacc&&!state.cloudCitySabacc.jpVariant){
  const gambler=state.cloudCitySabacc.players[winner],e=gambler&&seEntry(gambler),loc=e&&state.locations[e.slot];
  if(loc&&['Light:440','Dark:439'].includes(loc.id)&&sePrintedOwn(e.slot,winner)&&seOwnSiteText(e.slot,winner)&&seTrait(gambler,'gambler')&&PremiereLocations.present(state,gambler,e.slot))PremiereGame.retrieveForce(state,winner,ccPersona(gambler,'Lando')?3:2);
 }
 return seSiteActionBase.sabacc(winner,...args);
};
attackRunBonus=function(run,...args){
 let value=seSiteActionBase.attack(run,...args);if(!seEnabled())return value;
 for(const [slot,c]of state.locations.entries())if(c?.id==='Light:2856'){
  if(seOwnSiteText(slot,'Light')&&sePrintedOwn(slot,'Light')&&seControl('Light',slot))value+=2;
  if(seOwnSiteText(slot,'Dark')&&!sePrintedOwn(slot,'Dark')&&seOccupy('Dark',slot))value-=4;
 }
 for(const e of seAll('Light','Light:1628'))if(/war room/.test(seTitle(state.locations[e.slot]))&&state.locations[e.slot]?.owner==='Light')value++;
 if(seAll('Light','Light:474').some(e=>seName(state.locations[e.slot],'Yavin 4: Massassi War Room')))value+=seAll('Light').filter(e=>seTrait(e.card,'rebel tech')&&/war room/.test(seTitle(state.locations[e.slot]))).length;
 return value;
};
