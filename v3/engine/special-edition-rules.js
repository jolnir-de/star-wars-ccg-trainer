'use strict';
const SpecialEditionRules=(()=>{
 const VERSION=36,FORMAT='premiere-a-new-hope-hoth-dagobah-cloud-city-jabbas-palace-special-edition';
 const title=card=>String(card?.sePrintedName??card?.name??'').replace(/^(?:[•*]|<>|◊)+\s*/,'').toLowerCase();
 const generic=card=>card?.type==='Location'&&card.subType==='Site'&&!!card.genericLimit;
 const operative=card=>card?.type==='Character'&&/ operative$/.test(title(card));
 const matchingPlanet=card=>operative(card)?title(card).replace(/ operative$/,''):null;
 const objective=card=>card?.type==='Objective';
 const spaceport=card=>generic(card)&&/^spaceport /.test(title(card));
 function registerCards(cards){const definitions=cards.filter(c=>c.set==='7'&&!PremiereCardRules.entry(c).effects.length).map(card=>({id:card.id,complete:true,effects:[{event:card.id==='Light:655'?'mobileSystem':'seGameText',since:VERSION,summary:card.texts?.explanationDe??card.gametext}]}));if(definitions.length)PremiereCardRules.registerExpansion(definitions);}
 return Object.freeze({VERSION,FORMAT,registerCards,title,generic,operative,matchingPlanet,objective,spaceport});
})();
if(typeof module!=='undefined')module.exports=SpecialEditionRules;
