'use strict';
// Public Decipher Coruscant rules, not private Premiere verification data.
const OriginalCoruscantRules=(()=>{
 const VERSION=40,FORMAT='premiere-a-new-hope-hoth-dagobah-cloud-city-jabbas-palace-special-edition-endor-death-star-ii-enhanced-original';
 const title=c=>String(c?.name??c?.front?.title??'').replace(/^(?:[•*]|<>|◊)+\s*/,'').toLowerCase();
 const text=c=>String(c?.gametext??c?.front?.gametext??'');
 const agendas=c=>(text(c).match(/\bAgendas?:\s*([^.]*)\./i)?.[1]??'').toLowerCase().split(/,\s*|\s+and\s+/).map(x=>x.trim()).filter(Boolean);
 const matchingAgenda=(a,b)=>agendas(a).some(x=>agendas(b).includes(x));
 const senator=c=>(c?.characteristics??c?.front?.characteristics??[]).some(x=>x.toLowerCase()==='senator');
 const printedPolitics=c=>Number(c?.politics??c?.front?.politics??0)||0;
 const senate=c=>title(c)==='coruscant: galactic senate';
 const majority=(own,opponent)=>own>opponent;
 // A politics value of zero means without politics; missing printed values can
 // still receive additions. A reset overrides all ordinary additions.
 function politics(c,{modifier=0,reset=null}={}){return Math.max(0,Number.isFinite(reset)?reset:printedPolitics(c)+modifier);}
 const presence=c=>(c?.cardIcons??(Array.isArray(c?.icons)?c.icons:null)??c?.front?.icons??[]).includes('Presence');
 const republic=c=>String(c?.subType??c?.front?.subType??'').split('/').map(x=>x.trim()).includes('Republic');
 return Object.freeze({VERSION,FORMAT,title,text,agendas,matchingAgenda,senator,printedPolitics,politics,senate,majority,presence,republic});
})();
if(typeof module!=='undefined')module.exports=OriginalCoruscantRules;
