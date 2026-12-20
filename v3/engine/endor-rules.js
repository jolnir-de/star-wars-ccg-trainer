'use strict';
const EndorRules=(()=>{
 const VERSION=37,FORMAT='premiere-a-new-hope-hoth-dagobah-cloud-city-jabbas-palace-special-edition-endor';
 const title=card=>String(card?.name??'').replace(/^(?:[•*]|<>|◊)+\s*/,'').toLowerCase();
 // Registration describes the available source; completion is audited per
 // operational clause before the format can be exposed in the release UI.
 function registerCards(cards){const definitions=cards.filter(c=>c.set==='8'&&!PremiereCardRules.entry(c).effects.length).map(card=>({id:card.id,complete:false,effects:[{event:'endorGameText',since:VERSION,summary:card.gametext}]}));if(definitions.length)PremiereCardRules.registerExpansion(definitions);}
 return Object.freeze({VERSION,FORMAT,title,registerCards});
})();
if(typeof module!=='undefined')module.exports=EndorRules;
