'use strict';
const endorNamedCancellations={
 'Light:844':{pile:'Used',immune:true,titles:['Tatooine Occupation','Cloud City Occupation','Rebel Base Occupation']},
 'Dark:846':{pile:'Used',immune:true,titles:['Tatooine Celebration','Cloud City Celebration','Coruscant Celebration']},
 'Light:963':{pile:'Used',titles:['Early Warning Network',"It's An Older Code"]},
 'Light:2386':{pile:'Lost',titles:['Counter Assault']},
 'Light:2586':{pile:'Used',titles:['Trooper Charge','Blasted Droid','Trooper Assault','Dark Jedi Presence']},
 'Light:2905':{pile:'Lost',titles:['Dead Ewok','Imperial Tyranny',"Empire's New Order"]},
 'Dark:813':{pile:'Lost',titles:['Sound The Attack']},
 'Dark:1620':{pile:'Used',immune:true,titles:['Frozen Assets']}
};
function endorCardBeingPlayed(window){return !!window?.card&&!window.cancelled&&(window.card.type==='Interrupt'?window.kind==='interrupt':window.card.type==='Effect'&&(window.hothEffect||['effect','tableEffect','locationEffect','lostPileEffect','reserveInsert'].includes(window.kind))&&!seTable().some(e=>e.card===window.card));}
ccInterruptProviders.push(({card,index,side,window,add})=>{
 if(!endorEnabled())return;const spec=endorNamedCancellations[card.id];if(!spec)return;
 const matches=target=>spec.titles.some(title=>seName(target,title)),extra={pile:spec.pile,immuneSense:!!spec.immune};
 if(window){if(endorCardBeingPlayed(window)&&matches(window.card))add(card,index,'jp:endor:cancelNamed',[],'Gerade gespieltes '+window.card.name+' aufheben',{...extra,jpResolve:(parent,done)=>{PremiereGame.cancelResponse(state.game,parent,side);done();}});return;}
 if(!endorTopLevelInterrupt(side))return;
 for(const effect of seTable().filter(e=>e.card.type==='Effect'&&matches(e.card)))add(card,index,'jp:endor:cancelNamedEffect',[effect.card.instanceId],effect.card.name+' vom Tisch aufheben',{...extra,target:effect.card,jpResolve:(_p,done)=>{hothCancelEffect(dagoOriginalEffect(effect));done();}});
});
