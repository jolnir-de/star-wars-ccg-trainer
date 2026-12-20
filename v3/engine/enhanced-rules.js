'use strict';
const EnhancedRules=(()=>{
 const VERSION=39,FORMAT='premiere-a-new-hope-hoth-dagobah-cloud-city-jabbas-palace-special-edition-endor-death-star-ii-enhanced',SETS=['108','109','110'];
 const title=c=>String(c?.enhPrintedName??c?.ds2PrintedName??c?.enPrintedName??c?.sePrintedName??c?.name??'').replace(/^(?:[•*]|<>|◊)+\s*/,'').toLowerCase();
 function registerCards(cards){const ids=new Set([...(typeof EnhancedUnitsImplemented==='undefined'?[]:EnhancedUnitsImplemented),...(typeof EnhancedCloudObjectivesImplemented==='undefined'?[]:EnhancedCloudObjectivesImplemented),...(typeof EnhancedPalaceObjectivesImplemented==='undefined'?[]:EnhancedPalaceObjectivesImplemented)]);const definitions=cards.filter(c=>SETS.includes(c.set)&&ids.has(c.id)&&!PremiereCardRules.entry(c).effects.length).map(c=>({id:c.id,complete:true,effects:[{event:'enhancedGameText',since:VERSION,summary:c.texts?.explanationDe??c.gametext}]}));if(definitions.length)PremiereCardRules.registerExpansion(definitions);return ids;}
 return Object.freeze({VERSION,FORMAT,SETS,title,registerCards});
})();
if(typeof module!=='undefined')module.exports=EnhancedRules;
