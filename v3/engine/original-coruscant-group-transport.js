'use strict';
const corGroupIds=['Light:1820','Dark:1463'];
PremiereCardRules.registerExpansion(corGroupIds.map(id=>({id,complete:true,effects:[{event:'groupRelocation',since:40,summary:'In eigener Move Phase beliebige eigene Charaktere zwischen äußeren Sites transportieren. Destiny als Force-Kosten oder Interrupt verlieren.'}]})));
const corGroupBase={options:groupRelocationOptions,finish:finishGroupRelocation};
groupRelocationOptions=function(side){return corGroupBase.options(side).filter(o=>!origEnabled()||!corGroupIds.includes(o.card.id)||state.activeSide===side&&state.phase===4&&state.locations[o.site]?.locationTags?.includes('Exterior')).map(o=>!origEnabled()||!corGroupIds.includes(o.card.id)?o:{...o,destinations:o.destinations.filter(i=>state.locations[i]?.locationTags?.includes('Exterior'))}).filter(o=>!o.destinations||o.destinations.length);};
// The ordinary selector targets both sites and the characters, draws destiny,
// and pays the variable Force cost as initiation. Only then may Sense respond.
finishGroupRelocation=function(record){if(!origEnabled()||!corGroupIds.includes(record.card.id))return corGroupBase.finish(record);const {side,card,targets,destination}=record,origin=record.site??targets[0]?.slot;
 const frame={side,card,targets,destination,kind:'interrupt',interrupt:'hoth',mode:'cc:jp:orig:corGroup',rule:{pile:'Used'},cost:0,label:card.name+' · Charaktergruppe transportieren',jpResolve:(_p,done)=>{for(const t of targets){const current=origEntry(t.card);if(current&&current.side===side&&current.slot===origin&&!current.unavailable&&hothMovementAllowed(side,t.card,current.slot,destination,'relocate'))jpRelocate(t.card,destination);}queueRuleResponse({kind:'transportCompleted',side,card,site:destination,targets:targets.map(t=>t.card)});done();}};
 (state.hothResolvingInterrupts??=[]).push(frame);if(hasInterruptResponse(frame))PremiereGame.openResponse(state.game,frame);else settleHothInterrupt(frame,null);
};
OriginalRules.addImplementation('coruscant-group-transport',corGroupIds);
