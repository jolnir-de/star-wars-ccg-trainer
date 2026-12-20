'use strict';
const endorScoutWarrior=host=>endorScout(host)&&seWarrior(host);
PremiereWeapons.registerExpansion([
 ['Light:42',{deploy:host=>endorScoutWarrior(host)?2:null,cost:0,adjacent:true,targets:['Character','Creature','Vehicle'],onlyPrintedTargets:true}],
 ['Light:256',{deploy:host=>endorScoutWarrior(host)?2:null,cost:1,repeats:true,targets:['Character','Creature','Vehicle'],onlyPrintedTargets:true}],
 ['Light:399',{deploy:host=>ccPersona(host,'Chewie')?0:characterTraits(host).includes('wookiee')?4:null,cost:3,draws:2,targets:['Character','Creature','Vehicle'],onlyPrintedTargets:true}],
 ['Light:896',{deploy:host=>endorEwok(host)?1:null,cost:1,targets:['Character','Creature'],onlyPrintedTargets:true}],
 ['Light:903',{deploy:host=>host.id==='Light:904'?0:endorEwok(host)?2:null,cost:1,effect:'endorSpear',targets:['Character','Creature'],onlyPrintedTargets:true}],
 ['Dark:164',{deploy:host=>endorAtst(host)?1:null,cost:1,repeats:true,bonus:(_target,type)=>['Character','Creature'].includes(type)?1:0,targets:['Character','Creature','Vehicle'],onlyPrintedTargets:true}],
 ['Dark:2181',{deploy:host=>endorBikerScout(host)?0:seWarrior(host)?2:null,cost:1,targets:['Character','Creature'],onlyPrintedTargets:true}],
 ['Dark:2329',{deploy:host=>endorBike(host)?1:host?.type==='Vehicle'&&/swoop/i.test(host.name)?2:null,cost:0,bonus:1,targets:['Character','Creature','Vehicle'],onlyPrintedTargets:true}]
]);
const endorWeaponBase={shot:weaponShot,options:baseBattleWeaponOptions,total:seWeaponTotalRows,gallery:seGalleryTargets,power:cardPowerModifier,craft:craftStats};
weaponShot=function(weapon,host,target,defense){
 const shot=endorWeaponBase.shot(weapon,host,target,defense);if(!shot||!endorEnabled())return shot;
 const owner=seOwner(host),from=seEntry(host)?.slot,to=seEntry(target)?.slot;
 if(weapon.id==='Light:399'&&ccPersona(host,'Chewie')){V3Battle.change(shot,'cost',0,weapon,'Chewie feuert seinen Bowcaster kostenlos');shot.effect='zero';}
 if(weapon.id==='Dark:2181'&&(endorScout(host)||isSpyCharacter(host)))V3Battle.change(shot,'cost',0,weapon,'Spy / Scout feuert Scout Blaster kostenlos');
 if(weapon.id==='Light:896'&&Number.isInteger(from))V3Battle.change(shot,'bonus',shot.bonus+PremiereGame.sides.flatMap(side=>endorPresent(side,from)).filter(c=>c!==host&&endorEwok(c)&&(c.weapons??[]).some(w=>w.id==='Light:896')).length,weapon,'Ewok Bow: andere anwesende Ewoks mit Ewok Bow');
 if(weapon.id==='Light:42'&&Number.isInteger(from)&&Number.isInteger(to)&&adjacentSites(from,to)&&endorAt(owner,from).filter(e=>e.card.type==='Character'||cardAbility(e.card)>0).every(e=>e.card===host))V3Battle.change(shot,'bonus',shot.bonus+2,weapon,'A280: Warrior allein, Ziel an Nachbar-Site');
 if(['Light:256','Dark:164'].includes(weapon.id)&&battleSession?.usedWeapons?.includes(weapon))V3Battle.change(shot,'cost',2,weapon,'Wiederholtes Feuern kostet 2 Force');
 if(host.id==='Dark:825'&&seLive(host)&&/blaster/i.test(weapon.name))V3Battle.change(shot,'cost',Math.max(0,shot.cost-1),host,'Elite Squadron Stormtrooper: Blaster-Feuerkosten −1');
 return shot;
};
seGalleryTargets=function(side,weapon,from,place){const slots=endorWeaponBase.gallery(side,weapon,from,place);if(!endorEnabled()||place!==from)return slots;
 if(weapon.id==='Light:42'||weapon.id==='Dark:164'&&seEntry(weapon)?.carriers[0]?.id==='Dark:2500')return [...new Set([...slots,...state.locations.flatMap((loc,slot)=>isSite(loc)&&adjacentSites(from,slot)?[slot]:[])])];return slots;
};
seWeaponTotalRows=function(side,shot){const rows=endorWeaponBase.total(side,shot);if(!endorEnabled())return rows;
 if(endorEwok(shot.host)&&/\bewok\b/i.test(shot.weapon.name)&&endorSurface(shot.from))for(const e of endorActive(side,'Light:1610').filter(e=>endorSurface(e.slot)))rows.push(V3Battle.row(1,e.card,'Lumat auf Endor: gesamte Ewok-Waffen-Destiny +1'));
 if(shot.host?.id==='Dark:547'&&seLive(shot.host)&&shot.weapon.id==='Dark:2181')rows.push(V3Battle.row(1,shot.host,'Misik: gesamte Scout-Blaster-Waffen-Destiny +1'));
 return rows;
};
cardPowerModifier=function(card,...args){let value=endorWeaponBase.power(card,...args);if(endorEnabled())for(const w of (card.weapons??[]).filter(w=>w.id==='Light:903'&&seLive(w)).slice(0,1))value+=combatTerm(1,w,'Ewok Spear: Power +1');return value;};
craftStats=function(card,slot,...args){const result=endorWeaponBase.craft(card,slot,...args);if(endorEnabled()&&result.powered)for(const w of (card.weapons??[]).filter(w=>w.id==='Dark:2329'&&seLive(w)).slice(0,1))result.power+=combatTerm(2,w,'Speeder Bike Cannon: Fahrzeug Power +2','craftPower');return result;};
