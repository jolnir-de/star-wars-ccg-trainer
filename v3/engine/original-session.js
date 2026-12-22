'use strict';
const origGameEnabled=()=>!!currentGame()&&(currentGame()?.cardRulesVersion??0)>=OriginalRules.VERSION&&currentGame()?.playFormat===OriginalRules.FORMAT;
const origEnabled=()=>!!state&&origGameEnabled();
let origCatalog=[],origUpdating=false;
const origOwn=seOwn,origUnits=enUnits,origOwner=enOwner,origEntry=enEntry,origTitle=OriginalRules.title;
const origAll=(side,id)=>enAll(side,id).filter(e=>origLive(e.card)),origAt=(side,slot,id)=>origAll(side,id).filter(e=>e.slot===slot),origHas=(side,id)=>origAll(side,id).length>0,origEffects=enEffects,origSame=enSame,origOnPlanet=enOnPlanet,origBattleground=enBattleground,origControl=enControl,origOccupy=enOccupy;
const origFind=(name,side,pile)=>seFind(name,side,pile??origCatalog);
const origProviders=[],origResponses=[],origTiming=[],origContinuousProviders=[];
const origUsed=(c,key,scope='turn')=>ccUsed(scope==='game'?{...c,instanceId:origOwner(c)+':'+c.id}:c,'orig:'+key,scope);
const origMark=(c,key,scope='turn')=>ccMark(scope==='game'?{...c,instanceId:origOwner(c)+':'+c.id}:c,'orig:'+key,scope);
const origOption=(c,key,args,label,resolve,extra={})=>({...ccOption(c,'orig:'+key,[c.instanceId??c.uid??c.id,...args],label,(side,...rest)=>{const window=PremiereGame.responseWindow(state.game),battle=battleSession,result=resolve(side,...rest);if(result!==false&&window)ccAnswer(side,window);else if(result!==false&&battle&&battle===battleSession&&battle.segment==='weapons'&&battle.weaponTurn===side)finishWeaponAction(side,false);return result;},extra),seValue:extra.seValue??1.5});
const origChoose=(side,c,key,choices,done,extra={})=>ccChoose(side,c,'ORG'+key,choices,done,extra);
const origPick=(side,c,key,choices,done,extra={})=>sePick(side,c,'EHP'+key,choices,done,extra);
function origSearch(side,c,pile,predicate,done=()=>{}){
 const list=origOwn(side)[pile];if(pile!=='deck'||list.some(card=>!PremiereGame.isReserveInsert(card)&&predicate(card)))return enSearch(side,c,pile,predicate,done);
 const verifier=PremiereGame.otherSide(side),finish=()=>{seShuffle(side);done(null);};
 origChoose(verifier,c,'ReserveVerification',[{args:['verify'],label:'Erfolglose Reserve-Suche überprüfen'},{args:['skip'],label:'Auf Überprüfung verzichten'}],choice=>{if(choice?.args[0]!=='verify'){finish();return;}jpPeek(verifier,c,list.filter(card=>!PremiereGame.isReserveInsert(card)),()=>withShipWeaponResponse({kind:'originalReserveVerified',side:verifier,searchedSide:side,card:c},finish));});
}
const origRecord=(c,message,extra={})=>enRecord(c,message,{edition:'origanced',...extra});
ccProviders.push(side=>origEnabled()?origProviders.flatMap(p=>p(side)):[]);
ccResponseProviders.push((side,w)=>origEnabled()?origResponses.flatMap(p=>p(side,w)):[]);
ccTiming.push(event=>origEnabled()?origTiming.flatMap(p=>p(event)):[]);
ccContinuousProviders.push(()=>{if(!origEnabled()||origUpdating)return;origUpdating=true;try{for(const update of origContinuousProviders)update();}finally{origUpdating=false;}});

const origBattleDestinySchedulers=[];
function origScheduleAutomaticBattleDestinies(x){if(!origEnabled()||x.origAutomaticDestiniesScheduled)return;x.origAutomaticDestiniesScheduled=true;for(const provider of origBattleDestinySchedulers)for(const draw of provider(x))if(draw.count>0&&(draw.purpose!=='attrition'||x.battleDrawSucceeded?.[draw.side]))(x.additionalDestinies??=[]).push(draw);}

const origAbilityOverrides=[];
function origAbilityOverride(side,slot,value,kind){if(!origEnabled())return null;let result=null,current=value;for(const provider of origAbilityOverrides){const next=provider({side,slot,kind,value:current});if(next&&Number.isFinite(next.value)){if(kind==='battle')V3CombatTrace.term('teamAbility',next.value-current,next.source,next.label??'Gesamt-Ability laut Kartenregel',slot);current=next.value;result=next;}}return result;}
function origTotalAbility(side,slot,value,kind){return origAbilityOverride(side,slot,value,kind)?.value??value;}

const origWeaponDrawSelectors=[];
function origSelectWeaponDestinies(side,shot,draws,complete){if(origEnabled())for(const select of origWeaponDrawSelectors)if(select(side,shot,draws,complete))return;complete(draws);}

function origCraftCargo(card){const entry=origEntry(card);return !!entry?.carriers.some(host=>(host.occupants??[]).some(o=>o.card===card&&['cargo','hangar'].includes(o.role)));}
function origLive(card){if(!enLive(card))return false;if(!origEnabled()||!['Vehicle','Starship'].includes(card?.type))return true;const entry=origEntry(card);if(!entry)return true;if(origCraftCargo(card)||card.type==='Starship'&&landedAt(card,entry.slot)||card.disabled||card.crashed)return false;const crew=(card.occupants??[]).filter(o=>PremiereUnits.active(o.card));const permanent=permanentPilotAbility(card)!==null;if(card.type==='Starship'||PremiereUnits.combat(card)){const translator=card.type==='Starship'&&PremiereUnits.fighter(card)&&card.attachments?.some(d=>d.id==='Light:155'&&enLive(d))&&crew.some(o=>['passenger','astromech'].includes(o.role)&&(o.card.navComputer||o.card.characteristics?.includes('r-unit')));return permanent||crew.some(o=>o.role==='pilot')||!!translator;}return permanent||PremiereUnits.creatureVehicle(card)||PremiereUnits.tube(card)||crew.some(o=>o.role==='driver');}

const origUnitRemovalHooks=[];
function origBeforeUnitRemove(card,process,survive,resume){if(origEnabled())for(const hook of origUnitRemovalHooks)if(hook(card,process,survive,resume)===true)return true;return false;}

let originalGenerationContext=null;
const origGenerationLimits=[];
const origGenerationContextActive=()=>!!originalGenerationContext;
function origGenerationLimit(side,slot){let cap=Infinity,source=null;const limit=(n,c)=>{if(n<cap){cap=n;source=c;}};
 if(typeof otOccupationBlocks==='function'&&otOccupationBlocks(side,slot))limit(0,state.originalNabooOccupation?.find(r=>r.side!==side)?.source);
 for(const provider of origGenerationLimits){const rule=provider(side,slot);if(rule)limit(rule.cap,rule.source);}
 const r2=typeof origR2GenerationRule==='function'&&origR2GenerationRule(side,slot);if(r2&&!(r2.cap===1&&typeof origTheedWysGenerationImmune==='function'&&origTheedWysGenerationImmune(side,slot)))limit(r2.cap,r2.source);
 if(typeof origTatCampBay==='function'&&origTatCampBay(slot))limit(1,origEffects().find(e=>['Light:2516','Dark:1146'].includes(e.card.id))?.card);
 if(PremiereLocations.effectsAt(state,slot).some(e=>e.justiceMode==='generation'))limit(0,PremiereLocations.effectsAt(state,slot).find(e=>e.justiceMode==='generation').card);
 const suppressed=state.hothGenerationSuppression?.some(r=>r.side===side&&r.slot===slot&&r.turn===state.game.timing.turn),image=hothEffects('Dark:1253').some(e=>e.site===slot||adjacentSites(e.site,slot)||origPhysicalEntries(null,slot).some(e=>origTitle(e.card)==='darth vader'));
 if(suppressed||image&&PremiereLocations.presence(state,side,slot,cardAbility)!==true)limit(0,hothEffects('Dark:1253')[0]?.card);
 const obi=dagoEffects('Light:1808').some(e=>e.site===slot||adjacentSites(e.site,slot))||origPhysicalEntries('Light',slot).some(e=>/^obi-wan/.test(origTitle(e.card)))&&dagoEffects('Light:1808').length;
 if(obi&&PremiereLocations.presence(state,side,slot,cardAbility)!==true)limit(0,dagoEffects('Light:1808')[0]?.card);
 if(typeof ds2LukeGenerationBlocked==='function'&&ds2LukeGenerationBlocked(side)&&ds2Luke()?.slot===slot)limit(0,seObjective(side)?.card);
 return {cap,source};
}
function origGenerationTerm(side,slot,value,source){if(!origEnabled()||!originalGenerationContext||originalGenerationContext.side!==side||!Number.isFinite(value)||!Number.isInteger(slot)||slot<0)return value;const row=originalGenerationContext.sites.get(slot)??{value:0,...origGenerationLimit(side,slot)};const applied=value>0?Math.min(value,Math.max(0,row.cap-row.value)):value;row.value=Math.max(0,row.value+applied);originalGenerationContext.sites.set(slot,row);originalGenerationContext.rows.push({site:slot,amount:applied,original:value,source:V3Battle.ref(source),...(applied!==value?{limitedBy:V3Battle.ref(row.source)}:{})});return applied;}
