'use strict';
const OriginalRules=(()=>{
 const VERSION=40,FORMAT=PremiereData.ORIGINAL_FORMAT,SETS=PremiereData.ORIGINAL_SETS;
 const title=c=>EnhancedRules.title(c);
 const implementations=new Map();
 function addImplementation(name,ids){if(implementations.has(name))throw Error('Duplicate original implementation '+name);implementations.set(name,new Set(ids));}
 function registerCards(cards){const ids=new Set([...implementations.values()].flatMap(s=>[...s]));const definitions=cards.filter(c=>SETS.includes(c.set)&&ids.has(c.id)&&!PremiereCardRules.entry(c).effects.length).map(c=>({id:c.id,complete:true,effects:[{event:'originalGameText',since:VERSION,summary:c.texts?.explanationDe??c.gametext}]}));if(definitions.length)PremiereCardRules.registerExpansion(definitions);return ids;}
 return Object.freeze({VERSION,FORMAT,SETS,title,registerCards,addImplementation});
})();
if(typeof module!=='undefined')module.exports=OriginalRules;
