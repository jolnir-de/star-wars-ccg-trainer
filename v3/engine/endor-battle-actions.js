'use strict';
const endorBattleActionBase={draws:battleDestinyDrawCount,power:hothBattlePower};
endorProviders.push(side=>{
 if(!battleSession||battleSession.damage||battleSession.resolved)return [];
 const out=[],enemy=PremiereGame.otherSide(side),slot=battleSession.site;
 for(const e of endorBattleSources(side)){
  const c=e.card,crew=endorCrewEntry(c);
  if(c.id==='Light:2808'&&!seUsed(c,'endorWicket','battle'))for(const target of endorPresent(enemy,slot).filter(c=>c.type==='Character'&&activeBattleUnits(enemy).includes(c)&&Number.isFinite(cardAbility(c))))out.push(sePayAction(c,'endorWicket',[target.instanceId],target.name+' mit Wicket aus dem Battle ausschließen',0,()=>{drawDestinySeries(side,'endorWicket',1,0,draws=>{const value=draws.length?PremiereBattle.total(draws):null;if(value!==null&&value>cardAbility(target))(battleSession.excludedUnits??=new Set()).add(target);seRecord(c,'Wicket: Destiny '+value+' gegen Ability '+cardAbility(target)+'.');});return true;},{scope:'battle',target,seValue:4}));
  if(c.id==='Dark:1625'&&crew?.role==='pilot'&&endorCombat(crew.host)&&seHasCrew(crew.host,p=>p.id==='Dark:1543')&&battleSession[side.toLowerCase()+'Card']===null&&!seUsed(c,'endorMarquand','battle'))out.push(sePayAction(c,'endorMarquand',[],'Marquand mit Watts: eine Battle Destiny hinzufügen',0,()=>{(battleSession.endorAdditionalDraws??={Light:0,Dark:0})[side]++;return true;},{scope:'battle',seValue:3}));
  if(c.id==='Dark:547'&&crew&&['pilot','driver'].includes(crew.role)&&crew.host.type==='Vehicle'&&endorBattleWith(c,side,p=>p.id==='Dark:2224')&&!seUsed(c,'endorMisik','battle'))out.push(sePayAction(c,'endorMisik',[],'Misik: Maneuver des Fahrzeugs zur Gesamt-Power addieren',0,()=>{const maneuver=craftStats(crew.host,slot).maneuver;if(Number.isFinite(maneuver))seBattleModifier(side,'power',maneuver,c);return true;},{scope:'battle',seValue:3}));
 }
 return out;
});
battleDestinyDrawCount=function(side,slot,...args){let count=endorBattleActionBase.draws(side,slot,...args);if(endorEnabled()&&count!==null&&battleSession?.site===slot){count+=battleSession.endorAdditionalDraws?.[side]??0;const enemy=PremiereGame.otherSide(side);if(endorDresselian(enemy)||endorBattleSources(enemy,'Dark:1756').length&&endorBattleEntries(side).some(e=>SpecialEditionRules.operative(e.card)))count=Math.min(count,1);}return count;};
endorResponses.push((side,window)=>{
 const out=[],slot=window.site??battleSession?.site;
 if(window.kind==='weaponTarget'&&window.shot?.target?.id==='Light:396'&&seOwner(window.shot.target)===side&&seLive(window.shot.target)&&!window.endorRoared)out.push(seOption(window.shot.target,'endorRoar',[],'Chewie brüllt: Verteidigungswert = 4',()=>{window.endorRoared=true;V3Battle.change(window.shot,'defense',4,window.shot.target,'Chewie brüllt: Verteidigungswert = 4');return true;},{seValue:Math.max(0,4-window.shot.defense)}));
 if(window.kind==='destiny'&&window.purpose==='battle'&&window.side===side&&!window.draw.cancelled&&battleSession&&forceBudget(side)>=2)for(const e of endorBattleSources(side,'Dark:496').filter(e=>!seUsed(e.card,'endorIgarRedraw','battle')&&endorBattleWith(e.card,side,c=>ccPersona(c,'Veers')||ccPersona(c,'Tagge'))))out.push(sePayAction(e.card,'endorIgarRedraw',[],'Igar: Battle Destiny aufheben und neu ziehen (2 Force)',2,()=>{window.draw.cancelled=true;window.redraw=true;return true;},{scope:'battle',seValue:3}));
 return out;
});
