'use strict';
const DeathStarIIRules=(()=>{
 const VERSION=38,FORMAT='premiere-a-new-hope-hoth-dagobah-cloud-city-jabbas-palace-special-edition-endor-death-star-ii';
 const title=c=>String(c?.ds2PrintedName??c?.enPrintedName??c?.sePrintedName??c?.name??'').replace(/^(?:[•*]|<>|◊)+\s*/,'').toLowerCase();
 function registerCards(cards){for(const card of cards)if(card.id==='Dark:832'&&card.set==='9'){card.ds2PrintedSubType??=card.subType;card.subType='Imperial';}const ids=new Set([...(typeof DS2CharactersImplemented==='undefined'?[]:DS2CharactersImplemented),...(typeof DS2FleetImplemented==='undefined'?[]:DS2FleetImplemented),...(typeof DS2EffectsImplemented==='undefined'?[]:DS2EffectsImplemented),...(typeof DS2SpecialsImplemented==='undefined'?[]:DS2SpecialsImplemented)]);const definitions=cards.filter(c=>c.set==='9'&&ids.has(c.id)&&!PremiereCardRules.entry(c).effects.length).map(c=>({id:c.id,complete:true,effects:[{event:'deathStarIIGameText',since:VERSION,summary:c.texts?.explanationDe??c.gametext}]}));if(definitions.length)PremiereCardRules.registerExpansion(definitions);return ids;}
 return Object.freeze({VERSION,FORMAT,title,registerCards});
})();
if(typeof module!=='undefined')module.exports=DeathStarIIRules;
