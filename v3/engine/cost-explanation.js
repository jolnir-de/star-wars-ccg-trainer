// V3 collects arithmetic from the existing pricing functions; it never evaluates card text.
const V3CostTrace=(()=>{
 let frame=null,enabled=false;
 const drainRef=typeof V3DrainTrace==='undefined'?require('./drain-explanation.js').ref:V3DrainTrace.ref;
 const ref=input=>{const card=typeof input==='function'?input():input;return card?.uid?card:drainRef(card);};
 const row=(value,source,label,site,extra={})=>({value,source:ref(typeof source==='function'?source():source),label,site,...extra});
 const sum=rows=>rows.filter(r=>!r.canceled).reduce((n,r)=>n+(Number.isFinite(r.value)?r.value:0),0);
 function term(value,source,label='Karten-Spieltext',site){if(frame&&(value!==0||/Grund|kostenfrei|entfallen/i.test(label)))frame.push(row(value,source,label,site));return value;}
 function floor(value){const total=Math.max(0,value);if(total!==value)term(total-value,null,'Untergrenze: 0 Force');return total;}
 function set(value,source,label='Kosten ersetzt',site){if(frame){for(const r of frame)r.canceled=true;frame.push(row(value,source,label,site));}return value;}
 function capture(run){const previous=frame,old=enabled;frame=[];enabled=true;try{const total=run(),rows=frame;if(Number.isFinite(total)&&Math.abs(total-sum(rows))>1e-8)rows.push(row(total-sum(rows),null,'Weiterer Kostenanteil aus dem Regelpfad',null,{gap:true}));return {total,rows};}finally{frame=previous;enabled=old;}}
 function scope(source,label,run){if(!frame)return run();const parent=frame;frame=[];try{const value=run();parent.push({...row(value,source,label),rows:frame});return value;}finally{frame=parent;}}
 function movement(run){const old=enabled,previous=frame;enabled=true;frame=null;try{return run();}finally{enabled=old;frame=previous;}}
 function move(option,base=option.cost,source=null,label='Bewegungsregel',site){if(!enabled)return option;const rows=[row(base,null,'Grundkosten: '+option.kind,site)];if(option.cost!==base)rows.push(row(option.cost-base,source,label,site));else if(source)rows[0]={...rows[0],source:ref(source),label:'Grundkosten: '+label};return {...option,costRows:rows};}
 function change(option,value,source,label,site,replace=false){if(!enabled)return {...option,cost:value};const rows=(option.costRows??[row(option.cost,null,'Grundkosten: '+(option.kind??option.label??'Transport'))]).map(r=>({...r}));if(replace)for(const r of rows)r.canceled=true;rows.push(row(replace?value:value-option.cost,source,label,site));return {...option,cost:value,costRows:rows};}
 const active=()=>enabled;
 return {ref,row,sum,term,floor,set,capture,scope,movement,move,change,active};
})();
if(typeof module!=='undefined')module.exports=V3CostTrace;else globalThis.V3CostTrace=V3CostTrace;
const costTerm=(value,source,label,site)=>V3CostTrace.term(value,source,label,site);
const costFloor=value=>V3CostTrace.floor(value);
const costSet=(value,source,label,site)=>V3CostTrace.set(value,source,label,site);
const costLocation=(slot,side,event)=>V3CostTrace.active()?(PremiereLocations.ruleEntriesAt(state,slot,side,event)[0]?.card??state.locations[slot]):null;
const costUnit=(side,slot,event)=>V3CostTrace.active()?PremiereLocations.entries(state,side).find(e=>e.slot===slot&&!e.unavailable&&activeCardRules(e.card,event).length)?.card:null;
const costFreeSource=(card,side)=>state.hothFreeDeploys?.find(r=>r.side===side&&r.title===locationTitle(card)&&r.turn===state.game.timing.turn)?.source??null;
const costPilot=(pilot,side,loc,host)=>pilot?V3CostTrace.scope(pilot,'Pilot separat ausspielen',()=>{const cost=crewDeployCost(pilot,side,loc);return typeof seCrewCostForHost==='function'?seCrewCostForHost(pilot,host,side,cost):cost;}):0;
function costQuoteFor(action,relax=true){
 if(!state?.game||!action)return null;if(action.gameId!==undefined&&action.gameId!==state.game.id||action.revision!==undefined&&action.revision!==state.game.revision)return null;
 const side=action.side??playerSide(),old=quotingForce;let option;
 try{if(relax)quotingForce=true;option=legalActions(state,side,action).find(o=>o.kind===action.kind&&o.args.length===action.args.length&&o.args.every((v,i)=>v===action.args[i]));}finally{quotingForce=old;}
 if(!option)return null;
 const slot=option.siteIndex??option.site??option.to??cardActionSlot(option),loc=state.locations[slot],card=option.card??option.weapon??option.ship,kind=option.kind;
 let quote;
 try{if(relax)quotingForce=true;
 if(kind==='deploy')quote=V3CostTrace.capture(()=>boardDeployCost(card,loc,side));
 else if(kind==='deployWithPilot')quote=V3CostTrace.capture(()=>craftDeployCost(card,loc,side,option.pilot));
 else if(kind==='move')quote=V3CostTrace.movement(()=>{const move=travelOptions(card,side,option.from,option.to).find(o=>o.kind===(option.movementKind??option.moveKind??option.travelKind??option.movement??action.args[3]));return move?{total:move.cost,rows:move.costRows??[]}:null;});
 else if(kind==='equip')quote=V3CostTrace.capture(()=>{const mount=option.mount??{host:option.host,slot};return weaponDeploymentPrice(side,card,mount,weaponDeployCost(card,mount.host)).cost;});
 else if(kind==='deployDevice')quote=V3CostTrace.capture(()=>deviceDeploymentPrice(side,card,{host:option.host,slot},activeCardRules(card,'device')[0]).cost);
 else if(kind==='deployBolt')quote=V3CostTrace.capture(()=>costTerm(0,card,'Grundkosten des Bolts')+sentryModifier(side,slot,'deploy'));
 else if(kind==='transitGroup')quote=V3CostTrace.movement(()=>{const move=movementOptionsFor(side).find(m=>m.from===option.from&&m.to===option.to&&m.kind==='Docking-Bay-Transit');return move?{total:move.cost,rows:(move.costRows??[V3CostTrace.row(move.cost,state.locations[option.from],'Transit-Kosten am Startort',option.from)]).concat(V3CostTrace.row(0,null,'Einmalige Zahlung für die gesamte gewählte Gruppe'))}:null;});
 else if(kind==='anhCharacter'&&action.args[0]==='squad')quote=V3CostTrace.capture(()=>costTerm(1,card,'Squad-Leader: Grundkosten für die ganze Gruppe')+musicianCoverCharge(state.locations[option.to]));
 else if(kind==='reactDeploy')quote=V3CostTrace.capture(()=>{if(option.mount)return weaponDeploymentPrice(side,card,option.mount,weaponDeployCost(card,option.mount.host)).cost;if(option.placement==='device'&&option.item)return deviceDeploymentPrice(side,card,{host:option.item,slot},activeCardRules(card,'device')[0]).cost;let value=option.pilot?craftDeployCost(card,loc,side,option.pilot):option.placement==='crew'?(jawaCosts.has(card.id)?jawaDeployPayment(card,loc,side)?.own:crewDeployCost(card,side,loc)):boardDeployCost(card,loc,side);if(option.cost===0&&value>0&&activeCardRules(card,'blackFourReact').length){const source=PremiereLocations.presentCards(state,side,slot).find(c=>['black 2','black 3'].includes(locationTitle(c)));if(source)value=costSet(0,source,'Black Squadron: kompletter Deploy-React kostenfrei');}return value;});
 else if(['transport','react'].includes(kind))quote=V3CostTrace.movement(()=>{const choices=kind==='transport'?transportOptions(side):kind==='react'?reactOptions(side,reactResponse()):reactDeployOptions(side,reactResponse());const match=choices.find(o=>o.args?o.args.length===action.args.length&&o.args.every((v,i)=>v===action.args[i]):o.card===card&&o.from===option.from&&o.to===option.to);return match?{total:match.cost,rows:match.costRows??[]}:null;});
 }finally{quotingForce=old;}
 const total=cardActionForceCost(option)??0;
 if(quote&&Number.isFinite(quote.total)&&quote.total!==total)quote={total,rows:quote.rows.concat(V3CostTrace.row(total-quote.total,null,'Weiterer Kostenanteil aus dem Aktionsangebot',slot,{gap:true}))};
 if(!quote||quote.total===null)quote={total,rows:option.costRows??[V3CostTrace.row(total,card??option.source?.card??option.carrier,'Grundkosten laut Aktionsregel',slot)]};
 if(!quote.rows.length)quote.rows=[V3CostTrace.row(total,card,'Grundkosten laut Aktionsregel',slot)];
 const opponentCost=option.opponentCost??option.opposingCost??0,budget=jawaCosts.has(card?.id)?jawaForceBudget(side,opponentCost):forceBudget(side),opponentBudget=ownForceBudget(PremiereGame.otherSide(side));
 return {kind,side,args:action.args.slice(),gameId:state.game.id,revision:state.game.revision,source:V3CostTrace.ref(card),target:V3CostTrace.ref(option.host??option.carrier??loc),from:option.from,to:option.to,location:V3CostTrace.ref(loc),total:quote.total,rows:quote.rows,opponentCost,opponentBudget,budget,affordable:total<=budget&&opponentCost<=opponentBudget,turn:state.game.timing.turn};
}
function costExplainedAction(action){return !!(state&&action?.card&&['Effect','Weapon','Device','JediTest'].includes(action.card.type)&&PremiereGame.zones(state,action.side??playerSide()).hand?.includes(action.card)&&Number.isFinite(cardActionForceCost(action)))||['deploy','deployWithPilot','deployLocation','convertLocation','equip','deployDevice','deployBolt','deployLocationEffect','deployTableEffect','deployLostPileEffect','automatedDeploy','transport','move','react','reactDeploy','squadMove','transitGroup','dockGroup','shuttleVehicle','vehicleSite','moveSeeker','spyAction','anhCharacter','moveMobileSystem'].includes(action?.kind)||/^deploy|^move|^shuttle/.test(action?.kind??'')||/deploy|move|shuttle|jetpack|bombingrun|bridge|belowdecks|artillerydeploy/i.test(action?.mode??action?.ability??'');}

function costMusicianMove(option,to){if(!option.cost)return option;if(!V3CostTrace.active())return {...option,cost:option.cost+musicianCoverCharge(state.locations[to])};const quote=V3CostTrace.capture(()=>musicianCoverCharge(state.locations[to]));let priced=option;for(const row of quote.rows)priced=V3CostTrace.change(priced,priced.cost+row.value,row.source,row.label,row.site);return {...priced,cost:option.cost+quote.total};}
function costCollapsedTravel(option,from,to,free,source){let priced=option;for(const at of [from,to])if(state.locations[at]?.collapsed)priced=V3CostTrace.change(priced,priced.cost+1,()=>state.locations[at],'Eingestürzte Site: Bewegungs-Aufschlag',at);return free?V3CostTrace.change(priced,0,source,'Pilot: kostenfreie Bewegung'):priced;}
function costHothMoveFreeSource(side,card,from,to){
 if(hothCalFree(side,card,from,to))return combatSource('Light:345');
 if(HothRules.atat(card)&&PremiereLocations.ruleAt(state,to,side,'hothAtatFree'))return costLocation(to,side,'hothAtatFree');
 const tech=PremiereLocations.presentCards(state,side,from).find(u=>u.id==='Light:2413'&&!PremiereUnits.textSuppressed(u));if(card.type==='Starship'&&tech)return tech;
 if(card.id==='Light:1665')return hothEffects('Light:889',side).find(e=>sitePlanet(state.locations[e.site])===(sitePlanet(state.locations[from])??locationGroup(state.locations[from])))?.card;
 return state.locations.find((loc,at)=>PremiereLocations.ruleAt(state,at,side,'hothTakeoffFree')&&PremiereLocations.control(state,side,at,cardAbility)===true);
}

function weaponDeploymentPrice(side,weapon,mount,base,free=false){return equipmentPrice(side,mount,free||hothEnabled()&&hothFreeDeploy(weapon,side)?costSet(0,costFreeSource(weapon,side),'Waffe kostenfrei ausspielen'):costFloor(base+sentryModifier(side,mount.slot,'deploy')+(hothEnabled()?hothDeployModifier(weapon,side,mount.slot):0)));}
function deviceDeploymentPrice(side,device,mount,rule){return equipmentPrice(side,mount,hothEnabled()&&hothFreeDeploy(device,side)?costSet(0,costFreeSource(device,side),'Gerät kostenfrei ausspielen'):costFloor(costTerm(hothEnabled()&&device.id==='Dark:1949'&&mount.host.id==='Dark:1950'?0:rule?.cost??0,device,'Grundkosten des Geräts für diesen Träger')+sentryModifier(side,mount.slot,'deploy')+(hothEnabled()?hothDeployModifier(device,side,mount.slot):0)));}
