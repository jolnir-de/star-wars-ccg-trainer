import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './support/endor-harness.mjs';

function compact(value,protectedTarget=false){
 const h=harness();h.set('f',{value,protectedTarget});h.run("endorSites(['Light:852']);state.phase=3;state.activeSide='Dark';state.light[0]=[card('Light:848'),...(f.protectedTarget?[card('Light:537')]:[])];state.light[0][0].weapons=[card('Light:42')];state.dark[0]=[card('Dark:242')];state.dark[0][0].weapons=[card('Dark:2181')];globalThis.target=state.light[0][0],host=state.dark[0][0],hostPower=host.power+cardPowerModifier(host,'Dark',0);state.hand=[];state.botHand=[card('Dark:510')];state.botDeck=[...(f.value===null?[]:[{...card('Dark:242'),destiny:f.value}]),{...card('Dark:242'),destiny:6}];battleSession={site:0,lightCard:null,darkCard:null,segmented:true,segment:'weapons',weaponTurn:'Dark',participants:{Light:state.light[0].slice(),Dark:state.dark[0].slice()},lightLoss:[],darkLoss:[],hitUnits:{Light:[],Dark:[]}};globalThis.shot=baseBattleWeaponOptions('Dark').find(s=>s.target===target),finished=0;shootWeapon('Dark',shot,()=>finished++);globalThis.frame=PremiereGame.responseWindow(state.game),offer=ccInterruptOptions('Dark',frame).find(o=>o.mode.endsWith(':compactFirepower'));");return h;
}
function play(h){h.run("if(frame.priority!=='Dark')resolveResponsePass(frame.priority);globalThis.played=announceHothInterrupt('Dark',offer,frame);for(let n=0;n<12&&PremiereGame.responseWindow(state.game);n++)resolveResponsePass(PremiereGame.responseWindow(state.game).priority);");assert.equal(h.run('played'),true);}

test('Compact Firepower targets the fired-at card, handles fractional gaps and failed draws, and never resets the firing warrior',()=>{
 for(const [value,blocked,zero]of [[0,false,false],[1.5,true,false],[3.5,false,false],[4,false,true],[null,false,false]]){
  const h=compact(value);assert.ok(h.run('offer'),String(value));assert.equal(h.run('offer.target===target'),true);play(h);
  assert.equal(h.run("!PremiereUnits.canUseWeapon(state,target,target.weapons[0])"),blocked,String(value));
  assert.equal(h.run("target.power+cardPowerModifier(target,'Light',0)"),zero?0:2,String(value));
  assert.equal(h.run("cardForfeitValueAt(target,'Light',0)"),zero?0:3,String(value));
  assert.equal(h.run("host.power+cardPowerModifier(host,'Dark',0)"),h.run('hostPower'));
  assert.equal(h.run('finished'),1);
  h.run('state.game.timing.battle++;state.game.timing.turn++;');
  assert.equal(h.run("target.power+cardPowerModifier(target,'Light',0)"),2);
  assert.equal(h.run('PremiereUnits.canUseWeapon(state,target,target.weapons[0])'),true);
 }
});

test('Compact Firepower zero forfeit obeys Delevar while its power reset still applies',()=>{
 const h=compact(4,true);assert.ok(h.run('offer'));play(h);
 assert.equal(h.run("cardForfeitValueAt(target,'Light',0)"),3);
 assert.equal(h.run("target.power+cardPowerModifier(target,'Light',0)"),0);
});

test('Wounded Warrior responds to an actual weapon hit, preserves real ability and removes only its battle-destiny contribution',()=>{
 for(const aboard of [false,true]){
  const h=harness();h.set('aboard',aboard);h.run("endorSites(['Light:852']);state.phase=3;state.activeSide='Dark';globalThis.bike=card('Light:2328'),target=card('Light:1593'),passenger=card('Light:848');bike.occupants=[{role:'pilot',card:target},{role:'passenger',card:passenger}];state.light[0]=aboard?[bike]:[target];state.dark[0]=[card('Dark:242')];state.dark[0][0].weapons=[card('Dark:2181')];state.hand=[];state.botHand=[card('Dark:2830')];state.botDeck=[{...card('Dark:242'),destiny:6}];battleSession={site:0,lightCard:null,darkCard:null,segmented:true,segment:'weapons',weaponTurn:'Dark',participants:{Light:[],Dark:[]},lightLoss:[],darkLoss:[],hitUnits:{Light:[],Dark:[]}};refreshBattleParticipants();globalThis.shot=baseBattleWeaponOptions('Dark').find(s=>s.target===target);shootWeapon('Dark',shot,()=>{});openQueuedRuleResponse();globalThis.frame=PremiereGame.responseWindow(state.game),offer=ccInterruptOptions('Dark',frame).find(o=>o.mode.endsWith(':woundedWarrior'));");
  assert.ok(h.run('offer'));play(h);
  assert.equal(h.run('cardAbility(target)'),4);assert.equal(h.run('battleAbilityAt(target,0)'),0);
  assert.equal(h.run("target.power+cardPowerModifier(target,'Light',0)"),0);
  if(aboard){assert.equal(h.run('craftStats(bike,0).ability'),4);assert.equal(h.run('battleTotals(0).lightAbility'),1);}
  h.run('state.game.timing.turn++;');
  assert.equal(h.run('battleTotals(0).lightAbility'),aboard?5:4);
 }
});

test('Wounded Warrior does not respond before the hit or to a lightsaber hit',()=>{
 const h=harness();h.run("endorSites(['Light:852']);state.botHand=[card('Dark:2830')];state.light[0]=[card('Light:848')];globalThis.target=state.light[0][0],saber=card(catalog.find(c=>c.side==='Dark'&&c.type==='Weapon'&&/lightsaber/i.test(c.name)).id);");
 for(const [kind,lightsaber]of [['cloudCityWouldHit',false],['cloudCityHit',true]]){h.set('f',{kind,lightsaber});assert.equal(h.run("ccInterruptOptions('Dark',{kind:f.kind,side:'Dark',site:0,target,shot:{target,weapon:f.lightsaber?saber:card('Dark:2181')}}).some(o=>o.mode.endsWith(':woundedWarrior'))"),false);}
});

test('Dont Move uses inclusive printed destiny ranges, with real capture and no rounding across fractional gaps',()=>{
 for(const [value,power,captured]of [[2,3,false],[2.5,3,false],[3.5,0,false],[4.5,3,false],[5,3,true]]){
  const h=harness();h.set('value',value);h.run("endorSites(['Light:852']);state.phase=3;state.activeSide='Light';state.light[0]=[card('Light:1593')];state.dark[0]=[card('Dark:242'),card('Dark:242')];for(const c of state.dark[0])c.weapons=[card('Dark:2181')];globalThis.target=state.light[0][0];state.hand=[];state.botHand=[card('Dark:6259')];state.botDeck=[{...card('Dark:242'),destiny:value}];initiateBattleFor('Light',0);globalThis.frame=PremiereGame.responseWindow(state.game),offer=ccInterruptOptions('Dark',frame).find(o=>o.mode.endsWith(':dontMove'));");
  assert.ok(h.run('offer'),String(value));play(h);
  assert.equal(h.run('!!target.captured'),captured,String(value));
  if(captured)assert.equal(h.run('state.pendingCustody.some(p=>p.card===target)'),true);
  else{assert.equal(h.run("target.power+cardPowerModifier(target,'Light',0)"),power,String(value));assert.equal(h.run('battleAbilityAt(target,0)'),4);}
 }
});

test('Dont Move counts armed participating crew but excludes armed troopers at another site',()=>{
 for(const crew of [false,true]){
  const h=harness();h.set('crew',crew);h.run("endorSites(['Light:852','Dark:861']);state.phase=3;state.activeSide='Light';state.light[0]=[card('Light:1593')];state.dark[0]=[card('Dark:2495')];globalThis.troopers=[card('Dark:242'),card('Dark:242')];for(const c of troopers)c.weapons=[card('Dark:2181')];if(crew)state.dark[0][0].occupants=troopers.map(card=>({role:'passenger',card}));else state.dark[1]=troopers;state.hand=[];state.botHand=[card('Dark:6259')];initiateBattleFor('Light',0);globalThis.w=PremiereGame.responseWindow(state.game)??{kind:'battle',side:'Light',site:0};");
  assert.equal(h.run("ccInterruptOptions('Dark',w).some(o=>o.mode.endsWith(':dontMove'))"),crew);
 }
});
