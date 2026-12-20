'use strict';
const EndorRules=(()=>{
 const VERSION=37,FORMAT='premiere-a-new-hope-hoth-dagobah-cloud-city-jabbas-palace-special-edition-endor';
 const title=card=>String(card?.enPrintedName??card?.sePrintedName??card?.name??'').replace(/^(?:[•*]|<>|◊)+\s*/,'').toLowerCase();
 function registerCards(cards){
  const implemented=new Set([...(typeof EndorUnitsImplemented==='undefined'?[]:EndorUnitsImplemented),...(typeof EndorEffectsImplemented==='undefined'?[]:EndorEffectsImplemented),...(typeof EndorLocationsImplemented==='undefined'?[]:EndorLocationsImplemented)]);
  const definitions=cards.filter(c=>c.set==='8'&&implemented.has(c.id)&&!PremiereCardRules.entry(c).effects.length).map(card=>({id:card.id,complete:true,effects:[{event:'endorGameText',since:VERSION,summary:card.texts?.explanationDe??card.gametext}]}));
  if(definitions.length)PremiereCardRules.registerExpansion(definitions);
  return implemented;
 }
 return Object.freeze({VERSION,FORMAT,title,registerCards});
})();
if(typeof module!=='undefined')module.exports=EndorRules;
