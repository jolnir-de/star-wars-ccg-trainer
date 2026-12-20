'use strict';
function enBlowSite(slot){const c=state.locations[slot];if(!c||c.blownAway)return;for(const side of PremiereGame.sides)for(const card of seOwn(side).board[slot].slice())loseTableCard(side,slot,card);for(const effect of (state.locationEffects?.[slot]??[]).slice())cancelLocationEffect(slot,effect);for(const weapon of (state.locationWeapons?.[slot]??[]).slice())loseTableCard(weapon.owner??weapon.side,slot,weapon);c.blownAway=true;c.gameTextCancelled=true;c.icons={light:0,dark:0};}
function enEpicAttempt(side,effect,slot){
 const source=effect.card;enMark(source,'attempt');const objective=enObjective(side,enObjectiveIds.strike,true),bonus=objective?2:0;
 drawDestinySeries(side,'epic',2,bonus,draws=>{
  const charges=[...(state.locationEffects?.[slot]??[]).map(e=>e.card),...(state.locationWeapons?.[slot]??[])].filter(c=>seName(c,'Explosive Charge')).length;
  const frame={kind:'enEpicBeforeTotal',side,site:slot,card:source,enTotalBonus:0};withShipWeaponResponse(frame,response=>{
  const junkin=seAt(side,slot,'Light:2232').length*charges,hewex=seAll(PremiereGame.otherSide(side),'Dark:1623').filter(e=>seOnPlanet(e.slot,'endor')).length;
  const total=draws.length===2?PremiereBattle.total(draws)+3*charges+junkin-hewex+(response??frame).enTotalBonus:null;enRecord(source,'Deactivate The Shield Generator: '+(total??'fehlgeschlagen')+' (Grenze > 12).');
  if(total===null||total<=12)return;
  const back=state.locations.findIndex(c=>c&&!c.blownAway&&seSetupMatch(c,'Back Door'));
  const finish=()=>{const platform=state.locations.findIndex(c=>c&&seSetupMatch(c,'Landing Platform'));enBlowSite(slot);if(platform>=0)enBlowSite(platform);hothForceLoss(PremiereGame.otherSide(side),8,'Deactivate The Shield Generator',()=>{});};
  const moveNext=()=>{const cards=seOwn(side).board[slot].filter(c=>c.type==='Character');if(back<0||!cards.length){finish();return;}const card=cards[0];enChoose(side,source,'BunkerEscape',[{args:['move'],label:card.name+' zur Back Door verlagern'},{args:['stay'],label:card.name+' im Bunker lassen'}],choice=>{if(choice.args[0]==='move'){seOwn(side).board[slot].splice(seOwn(side).board[slot].indexOf(card),1);seOwn(side).board[back].push(card);}else card.enBunkerStay=true;moveRemaining();});};
  const moveRemaining=()=>{const cards=seOwn(side).board[slot].filter(c=>c.type==='Character'&&!c.enBunkerStay);if(!cards.length){for(const c of seOwn(side).board[slot])delete c.enBunkerStay;finish();return;}const card=cards[0];enChoose(side,source,'BunkerEscape',[{args:['move'],label:card.name+' zur Back Door verlagern'},{args:['stay'],label:card.name+' im Bunker lassen'}],choice=>{if(choice.args[0]==='move'){seOwn(side).board[slot].splice(seOwn(side).board[slot].indexOf(card),1);seOwn(side).board[back].push(card);}else card.enBunkerStay=true;moveRemaining();});};
  moveNext();});
 },objective?[V3Battle.row(2,objective.card,'Garrison Destroyed: jede Epic-Event-Destiny +2')]:[]);return true;
}
enProviders.push(side=>{
 if(state.activeSide!==side||battleSession)return [];const out=[],own=seOwn(side);
 if(state.phase===2)for(const card of own.hand)if(card.id==='Light:646'&&withinDeploymentLimit(card,side))for(const [slot,c]of state.locations.entries())if(c&&!c.blownAway&&seSetupMatch(c,'Bunker')&&!seTable().some(e=>e.card.id===card.id))out.push(enOption(card,'epicDeploy',[card.instanceId,slot],'Deactivate The Shield Generator auf Bunker',()=>{const i=own.hand.indexOf(card);if(i<0)return false;own.hand.splice(i,1);(state.locationEffects[slot]??=[]).push({card,target:side,site:slot});return true;},{site:slot}));
 if(state.phase===1)for(const [slot,list]of Object.entries(state.locationEffects??{}))for(const effect of list)if(effect.card.id==='Light:646'&&seOwner(effect.card)===side&&!enUsed(effect.card,'attempt')&&seControl(side,Number(slot))&&sePresent(side,Number(slot)).some(c=>c.subType==='Rebel'))out.push(enOption(effect.card,'epicAttempt',[Number(slot)],'Bunker sprengen: zwei Destiny, +3 je Explosive Charge; Erfolg > 12',()=>enEpicAttempt(side,effect,Number(slot)),{site:Number(slot)}));
 return out;
});
EndorLocationsImplemented.add('Light:646');
