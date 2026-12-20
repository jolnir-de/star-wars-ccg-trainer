'use strict';
function endorEpicEffects(side){return Object.entries(state.locationEffects??{}).flatMap(([slot,effects])=>effects.filter(e=>e.card.id==='Light:646'&&seOwner(e.card)===side&&seLive(e.card)&&!state.locations[slot]?.blownAway).map(e=>({...e,site:Number(slot)})));}
function endorEpicCharges(slot){return new Set([...endorAt(null,slot,'Light:915').map(e=>e.card),...(state.locationWeapons?.[slot]??[]),...(state.locationEffects?.[slot]??[]).map(e=>e.card)].filter(card=>card.id==='Light:915')).size;}
function endorEpicCharacterRows(side,slot){const rows=[],charges=endorEpicCharges(slot);for(const e of endorActive(side,'Light:2232').filter(e=>e.slot===slot))rows.push(V3Battle.row(charges,e.card,'Junkin: Epic-Gesamtsumme +1 je Explosive Charge'));for(const e of endorActive(PremiereGame.otherSide(side),'Dark:1623').filter(e=>endorSurface(e.slot)))rows.push(V3Battle.row(-1,e.card,'Hewex auf Endor: Epic-Gesamtsumme −1'));return rows;}
function endorFlipDestroyedSite(slot){
 const loc=state.locations[slot];if(!loc)return;
 (state.endorDestroyedNames??=[]).push(locationTitle(loc));loc.endorOriginalName=loc.name;loc.endorDestroyed=true;loc.blownAway=true;loc.faceDown=true;loc.gameTextCancelled=true;loc.name='Unbenannte Endor-Site';loc.sePlanet='endor';loc.gametext='';loc.icons={light:0,dark:0};loc.locationTags=['Exterior','Planet'];
 for(const old of state.convertedLocations?.[slot]??[])loseOwnedCard(old,old.side);if(state.convertedLocations)delete state.convertedLocations[slot];
}
function endorDemolishBunker(side,source,site){
 const platform=state.locations.findIndex(c=>c&&!c.blownAway&&/^endor: landing platform/.test(locationTitle(c))),sites=[site,...(platform>=0?[platform]:[])];
 // Per AR 2023, cards at both sites are lost first, the 8 Force is then
 // applied, the site cards turn face-down, and the causing Epic Event is lost.
 for(const slot of sites){
  for(const actor of PremiereGame.sides)for(const card of seOwn(actor).board[slot].slice())loseTableCard(actor,slot,card,false,false,true,true);
  for(const weapon of (state.locationWeapons?.[slot]??[]).slice())loseTableCard(seOwner(weapon),slot,weapon,false,false,true,true);if(state.locationWeapons)delete state.locationWeapons[slot];
  for(const effect of [...(state.locationEffects?.[slot]??[])])if(effect.card!==source)cancelLocationEffect(slot,effect);
  for(const bluff of state.locations[slot].bluffs??[])loseOwnedCard(bluff,'Dark');delete state.locations[slot].bluffs;
 }
 const finish=()=>{for(const slot of sites)endorFlipDestroyedSite(slot);const row=state.locationEffects?.[site],index=row?.findIndex(e=>e.card===source)??-1;if(index>=0)row.splice(index,1);loseOwnedCard(source,side);delete state.endorEpic;for(const update of endorContinuousProviders)update();seRecord(source,'Bunker zerstört; '+(platform>=0?'Landing Platform ebenfalls zerstört; ':'')+'Gegner verliert 8 Force.');};
 if(!beginForceLoss(PremiereGame.otherSide(side),8,{reason:'endorBunker',after:finish}))finish();
}
function endorEvacuate(side,source,site){
 const back=state.locations.findIndex(c=>c&&!c.blownAway&&locationTitle(c)==='endor: back door');
 const next=()=>{const cards=back<0?[]:endorAt(side,site).filter(e=>e.card.type==='Character');if(!cards.length){endorDemolishBunker(side,source,site);return;}
  seChoose(side,source,'EndorEvacuate',[{args:['done'],label:'Keine weitere Figur verlegen'},...cards.map(e=>({args:[e.card.instanceId],card:e.card,label:e.card.name+' kostenlos zur Back Door verlegen'}))],choice=>{if(!choice.card){endorDemolishBunker(side,source,site);return;}const entry=seEntry(choice.card);if(!entry||!detachTableCard(entry.side,entry.slot,choice.card))return false;seOwn(side).board[back].push(choice.card);next();return true;},{botChoice:offers=>offers.find(o=>o.card)??offers[0]});
 };next();
}
endorProviders.push(side=>{
 if(state.activeSide!==side||battleSession)return [];const out=[],own=seOwn(side);
 if(state.phase===2)own.hand.forEach((card,index)=>{if(card.id!=='Light:646')return;for(const [site,loc]of state.locations.entries())if(loc&&!loc.blownAway&&locationTitle(loc)==='endor: bunker')out.push(seOption(card,'endorEpicDeploy',[index,site],'auf '+loc.name+' ausspielen',()=>{if(own.hand[index]!==card)return false;own.hand.splice(index,1);(state.locationEffects[site]??=[]).push({card,target:side,site,endorEpic:true});return true;},{site,seValue:2}));});
 if(state.phase===1)for(const effect of endorEpicEffects(side))if(!seUsed(effect.card,'endorEpicAttempt')&&seControl(side,effect.site)&&endorAt(side,effect.site).some(e=>e.card.subType==='Rebel'))out.push(seOption(effect.card,'endorEpicAttempt',[effect.site],'Bunker sprengen: zwei Epic-Event-Destiny ziehen',()=>{
  seMark(effect.card,'endorEpicAttempt');state.endorEpic={side,source:effect.card,site:effect.site,step:'destiny'};
  drawDestinySeries(side,'endorEpic',2,0,draws=>{const total=PremiereBattle.total(draws),charges=endorEpicCharges(effect.site),rows=[...endorEpicCharacterRows(side,effect.site),...(state.endorEpic.modifiers??[])],extra=rows.reduce((n,r)=>n+r.value,0),result=Number.isFinite(total)?total+3*charges+extra:null;seRecord(effect.card,'Bunker-Versuch: '+total+' + '+3*charges+' durch '+charges+' Explosive Charges, weitere Modifikatoren '+extra+' = '+result+'; erforderlich > 12.',{rows});
   if(result!==null&&result>12){state.endorEpic.step='evacuate';endorEvacuate(side,effect.card,effect.site);}else delete state.endorEpic;
  });return true;
 },{site:effect.site,seValue:endorEpicCharges(effect.site)?6:1}));
 return out;
});
const endorEpicLayoutBase={positions:locationPositionsForCard,sites:planetSites};
locationPositionsForCard=function(side,card){return endorEnabled()&&(state.endorDestroyedNames??[]).includes(locationTitle(card))?[]:endorEpicLayoutBase.positions(side,card);};
planetSites=function(region){const sites=endorEpicLayoutBase.sites(region);return endorEnabled()&&region==='endor'?[...new Set([...sites,...state.locations.flatMap((loc,i)=>loc?.endorDestroyed?[i]:[])])]:sites;};
