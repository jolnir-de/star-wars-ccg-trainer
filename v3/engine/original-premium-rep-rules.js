'use strict';
const OriginalPremiumRepRules=(()=>{
 const speciesNames=['askajian','abyssin','advosze','aqualish','balosar','barabel','baragwin','bith','bothan','cerean','chadra-fan','chagrian','chevin','clawdite','defel','devaronian','dug','duros','elom','ewok','gamorrean','geonosian','gotal','gran','gungan',"h'nemthe",'human','hutt','ishi tib','ithorian','jawa','kel dor','kitonak','klatooinian','kubaz','lutrillian','mon calamari','morseerian','neimoidian','nikto','noghri',"pa'lowick",'quarren','rodian','rybet','saurin','shistavanen','skrilling','snivvian','sullustan','talz','togruta','toong','toydarian','trandoshan','tusken raider',"twi'lek",'ugnaught','weequay','whiphid','wookiee','yarkora','yuzzum','zabrak'];
 const norm=s=>String(s??'').toLowerCase().replaceAll('’',"'");
 const species=c=>{const f=c?.rawFront??c?.front??c,traits=(c?.characteristics??f?.characteristics??[]).map(norm);return speciesNames.find(s=>traits.includes(s))??null;};
 const speciesLore=c=>{const f=c?.rawFront??c?.front??c,s=species(c);return s&&new RegExp('(?:^|[^a-z])'+s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'s?(?:$|[^a-z])','i').test(norm(c?.lore??f?.lore))?s:null;};
 const candidate=c=>{const f=c?.rawFront??c?.front??c;return (c?.type??f?.type)==='Character'&&String(c?.subType??f?.subType).split('/').includes('Alien')&&(c?.uniquenessLimit===1||f?.uniqueness==='*'||f?.uniqueness==='•')&&!!speciesLore(c);};
 return Object.freeze({speciesNames,species,speciesLore,candidate});
})();
if(typeof module!=='undefined')module.exports=OriginalPremiumRepRules;
