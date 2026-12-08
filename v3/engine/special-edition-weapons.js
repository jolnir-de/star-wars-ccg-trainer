'use strict';
const seWarrior=host=>host?.type==='Character'&&PremiereUnits.hasSkill(host,'warrior');
const seEchoTrooper=host=>host?.type==='Character'&&/echo base trooper/i.test(host.name);
const seWing=(host,pattern)=>host?.type==='Starship'&&pattern.test(host.subType??'');
PremiereWeapons.registerExpansion([
 ...['Light:739','Dark:738'].map(id=>[id,{deploy:host=>seWarrior(host)?host.uniquenessLimit?2:1:null,cost:2,effect:'destroy',targets:['Character','Creature'],onlyPrintedTargets:true}]),
 ['Light:810',{deploy:host=>seEchoTrooper(host)?0:seWarrior(host)?3:null,cost:2,bonus:1,targets:['Character','Creature','Vehicle'],adjacent:true,onlyPrintedTargets:true}],
 ['Light:1474',{deploy:host=>ccPersona(host,'Lando')?0:seWarrior(host)?3:null,cost:1,bonus:1,targets:['Character','Creature','Vehicle'],onlyPrintedTargets:true}],
 ['Light:1502',{deploy:host=>ccPersona(host,'Leia')?0:seWarrior(host)?3:null,cost:1,bonus:1,targets:['Character','Creature','Vehicle'],onlyPrintedTargets:true}],
 ['Dark:770',{deploy:host=>ccPersona(host,'Dr. Evazan')?0:seWarrior(host)?3:null,cost:2,bonus:1,repeats:true,targets:['Character','Creature'],adjacent:true,onlyPrintedTargets:true}],
 ['Dark:935',{deploy:host=>ccPersona(host,'Feltipern Trevagg')?0:PremiereUnits.bountyHunter(host)?2:null,cost:2,effect:'seOptionalCapture',targets:['Character'],onlyPrintedTargets:true}],
 ['Dark:1923',{deploy:host=>host?.type==='Character'&&characterTraits(host).includes('smuggler')?0:seWarrior(host)?2:null,cost:2,bonus:1,effect:'zero',targets:['Character','Creature'],onlyPrintedTargets:true}],
 ['Light:1325',{deploy:host=>host?.type==='Starship'&&(seWing(host,/\bB-wing|\bZ-95|\bYT-1300/i)||ccPersona(host,'Falcon'))?0:null,cost:0,capitalOnly:true,targets:['Starship'],onlyPrintedTargets:true}],
 ['Dark:1324',{deploy:host=>host?.type==='Starship'&&/TIE Bomber|TIE Defender|freighter/i.test(host.subType??'')?0:null,cost:0,capitalOnly:true,targets:['Starship'],onlyPrintedTargets:true}],
 ['Light:2840',{deploy:host=>seWing(host,/\bX-wing/i)?0:null,cost:0,targets:['Starship'],onlyPrintedTargets:true}],
 ['Dark:2246',{deploy:host=>seWing(host,/TIE Avenger|TIE Interceptor|TIE Defender/i)?0:null,cost:0,targets:['Starship'],onlyPrintedTargets:true}]
]);
const seWeaponBase={shot:weaponShot,options:baseBattleWeaponOptions,shoot:shootWeapon,result:applyWeaponResult,response:withShipWeaponResponse,power:cardPowerModifier};
const seVariableCannon=weapon=>['Light:2840','Dark:2246'].includes(weapon?.id);
const seMissile=weapon=>['Light:1325','Dark:1324'].includes(weapon?.id);
weaponShot=function(weapon,host,target,defense){
 let shot=seWeaponBase.shot(weapon,host,target,defense);if(!shot||!seEnabled()||weapon.set!=='7')return shot;
 if(seVariableCannon(weapon)&&!PremiereUnits.fighter(target))return null;
 if(['Light:739','Dark:738'].includes(weapon.id)&&!host.uniquenessLimit)V3Battle.change(shot,'cost',0,weapon,'Nicht einzigartiger Warrior: kostenlos feuern');
 if(weapon.id==='Light:810'&&seEchoTrooper(host))V3Battle.change(shot,'cost',1,weapon,'Echo Base Trooper: Feuern kostet 1 Force');
 if(weapon.id==='Light:1502'&&ccPersona(host,'Leia'))shot.effect='destroy';
 if(weapon.id==='Dark:935'&&seTable().some(e=>e.target===target&&/\bbounty\b/i.test(e.card.subType??'')))V3Battle.change(shot,'bonus',2,weapon,'Ziel einer Bounty: Waffen-Destiny +2');
 if(seMissile(weapon)&&state.seWeaponTargets?.some(t=>t.turn===state.game.timing.turn&&t.target===target.instanceId&&t.weapon!==weapon.instanceId))V3Battle.change(shot,'bonus',3,weapon,'Schon von einer anderen Waffe anvisiert: Waffen-Destiny +3');
 return shot;
};
baseBattleWeaponOptions=function(side,timing='weapons',x=battleSession,budget){
 const options=seWeaponBase.options(side,timing,x,budget);if(!seEnabled())return options;
 budget??=forceBudget(side);
 return options.flatMap(shot=>seVariableCannon(shot.weapon)?Array.from({length:Math.min(3,budget)+1},(_,paid)=>{
  const option={...shot,args:[...shot.args,'seX',paid],v3Terms:structuredClone(shot.v3Terms)};
  V3Battle.change(option,'cost',paid,shot.weapon,'Gewähltes X für Laser Cannon');
  V3Battle.change(option,'bonus',paid,shot.weapon,'Gewähltes X auf Waffen-Destiny');
  option.effect=paid===3?'destroy':'hit';return option;
 }):shot);
};
withShipWeaponResponse=function(frame,done){
 if(!seEnabled()||frame.kind!=='weaponTarget')return seWeaponBase.response(frame,done);
 return seWeaponBase.response(frame,result=>{
  if(!result?.cancelled&&frame.shot.weapon.id==='Light:1474'&&ccPersona(frame.shot.host,'Lando')&&frame.shot.target.type==='Character'){
   frame.shot.target.seLandoBlaster={turn:state.game.timing.turn,source:V3Battle.ref(frame.shot.weapon)};
  }
  done(result);
 });
};
shootWeapon=function(side,shot,done){
 if(!seEnabled())return seWeaponBase.shoot(side,shot,done);
 state.seWeaponTargets=(state.seWeaponTargets??[]).filter(t=>t.turn===state.game.timing.turn);
 state.seWeaponTargets.push({turn:state.game.timing.turn,target:shot.target.instanceId,weapon:shot.weapon.instanceId});
 return seWeaponBase.shoot(side,shot,()=>{
  if(seMissile(shot.weapon)){const at=shot.host.weapons?.indexOf(shot.weapon)??-1;if(at>=0){shot.host.weapons.splice(at,1);seOwn(shot.weapon.owner??side).used.push(shot.weapon);seRecord(shot.weapon,'Intruder Missile nach dem Feuern in die Used Pile gelegt.');}}
  done();
 });
};
applyWeaponResult=function(shot,opponent,slot,...args){
 if(seEnabled()&&shot.effect==='seOptionalCapture'){
  if(opponent!=='Light')return false;
  seChoose(PremiereGame.otherSide(opponent),shot.weapon,'CaptureChoice',[{args:['capture'],label:shot.target.name+' gefangen nehmen'},{args:['leave'],label:'Nicht gefangen nehmen'}],choice=>{if(choice.args[0]==='capture')captureCharacter(shot.target,slot);});
  return true;
 }
 return seWeaponBase.result(shot,opponent,slot,...args);
};
cardPowerModifier=function(card,...args){
 let value=seWeaponBase.power(card,...args);
 if(seEnabled()&&card.seLandoBlaster?.turn===state.game.timing.turn)value+=combatTerm(-2,card.seLandoBlaster.source,'Von Lando anvisiert: Power −2 bis Zugende');
 return value;
};
