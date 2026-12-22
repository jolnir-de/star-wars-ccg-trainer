import {test} from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './support/original-harness.mjs';

const responders=[
 {name:'Leia',side:'Light',enemy:'Dark',mode:'r3LeiaDrain',setup:"globalThis.source=card('Light:1499');state.light[2].push(source);origOwn('Light').lost.push(card('Light:75'),card('Light:117'));",receipt:"origOwn('Light').lost.length===1&&state.originalR3LeiaDrains.Light===1"},
 {name:'Droidekas',side:'Dark',enemy:'Light',mode:'r3DroidekaDrain',setup:"globalThis.source=card('Dark:2803');globalThis.effect={card:source,target:'Dark',support:[]};state.tableEffects.push(effect);globalThis.droid=card(catalog.find(c=>c.side==='Dark'&&c.type==='Character'&&c.uniquenessLimit!==1&&corDestroyer(c)).id);origOwn('Dark').deck.push(droid);",receipt:"effect.support.length===1&&effect.support[0]===droid&&!origOwn('Dark').deck.includes(droid)"},
 {name:'Ebb',side:'Dark',enemy:'Light',mode:'r3EbbDrain',setup:"globalThis.source=card('Dark:2521');globalThis.maul=card('Dark:1580');maul.originalCombatCards=[source];state.dark[2].push(maul);",receipt:"maul.originalCombatCards.length===0&&origOwn('Dark').lost.filter(c=>c===source).length===1"}
];
function prepare(r,protection){
 const h=harness();
 const planet=protection==='Naboo Objective'?'naboo':protection==='Hoth Surface'?'hoth':'tatooine';
 h.run(`state.locations=Array.from(new Map(catalog.filter(c=>isSite(c)&&sePlanet(c,'${planet}')&&c.icons.light>0&&c.icons.dark>0).map(c=>[c.name,c])).values()).slice(0,3).map(c=>card(c.id));if(state.locations.length!==3)throw Error('Missing sites for ${planet}');state.light=[[],[],[]];state.dark=[[],[],[]];state.locationOrder=[0,1,2];state.tableEffects=[];state.locationEffects={};battleSession=null;state.activeSide='${r.enemy}';state.phase=1;state.activated=true;state.game.playerSide='${r.side}';for(const side of PremiereGame.sides)for(const pile of ['hand','force','used','lost'])origOwn(side)[pile].splice(0);seState().objectives={};${r.setup}`);
 if(protection==='Naboo Objective'&&r.name==='Ebb')h.run("state.locations[2]=card(catalog.find(c=>isSite(c)&&sePlanet(c,'tatooine')).id);");
 h.run(`state.${r.enemy.toLowerCase()}[0].push(card('${r.enemy==='Light'?'Light:1983':'Dark:1580'}'));state.${r.enemy.toLowerCase()}[1].push(card('${r.enemy==='Light'?'Light:1159':'Dark:645'}'));`);
 let enable;
 if(protection==='Underworld / Jabba Influence'){
  h.run(`globalThis.aliens=catalog.filter(c=>c.side==='${r.enemy}'&&c.type==='Character'&&String(c.subType).split('/').includes('Alien'));globalThis.a=card(aliens[0].id);globalThis.b=card(aliens.find(c=>origTitle(c)!==origTitle(a)).id);state.${r.enemy.toLowerCase()}[0].push(a,b);`);
  enable=`state.tableEffects.push({card:card('${r.enemy==='Light'?'Light:2676':'Dark:1194'}'),target:'${r.enemy}'});if(!opDrainProtection('${r.enemy}',0))throw Error('Missing premium protection');`;
 }else if(protection==='Naboo Objective'){
  enable=`seState().objectives.${r.enemy}={card:card('${r.enemy==='Light'?'Light:6014':'Dark:6485'}'),flipped:false};`;
 }else enable="state.tableEffects.push({card:card('Dark:1936'),target:'Dark'});";
 h.run(`PremiereGame.openResponse(state.game,{kind:'drain',side:'${r.enemy}',site:0});globalThis.w=PremiereGame.responseWindow(state.game);globalThis.offers=legalActions(state,'${r.side}').filter(o=>o.mode?.endsWith('${r.mode}'));globalThis.stale=origResponses.flatMap(p=>p('${r.side}',w)).find(o=>o.mode.endsWith('${r.mode}'));`);
 assert.equal(h.run('offers.length'),1,'unprotected window has one physical response');
 h.run(`globalThis.before=JSON.stringify({lost:origOwn('${r.side}').lost.map(c=>c.instanceId),deck:origOwn('${r.side}').deck.map(c=>c.instanceId),support:effectSafe(),combat:typeof maul==='undefined'?[]:maul.originalCombatCards.map(c=>c.instanceId),leia:state.originalR3LeiaDrains??null});function effectSafe(){return typeof effect==='undefined'?[]:effect.support.map(c=>c.instanceId);}${enable}`);
 return h;
}
for(const r of responders)for(const protection of ['Underworld / Jabba Influence','Naboo Objective',...(r.name==='Leia'?['Hoth Surface']:[])])test(`${r.name} avoids ${protection} protected drain, preserves cost, and answers an independent legal drain`,()=>{
 const h=prepare(r,protection);
 assert.equal(h.run('PremiereGame.cancelResponse(state.game,w)'),false,'central cancellation protection is active');
 assert.equal(h.run(`legalActions(state,'${r.side}').filter(o=>o.mode?.endsWith('${r.mode}')).length`),0,'no failed cancellation in native actions');
 assert.equal(h.run(`stale.resolve('${r.side}')`),false,'captured resolver revalidates protection before cost');
 assert.equal(h.run(`JSON.stringify({lost:origOwn('${r.side}').lost.map(c=>c.instanceId),deck:origOwn('${r.side}').deck.map(c=>c.instanceId),support:effectSafe(),combat:typeof maul==='undefined'?[]:maul.originalCombatCards.map(c=>c.instanceId),leia:state.originalR3LeiaDrains??null})===before`),true,'no cost, stacking, shuffle or allowance spent');
 assert.equal(h.run('!!w.cancelled'),false);
 h.run(`state.game.responses.splice(0);${protection==='Hoth Surface'?"state.tableEffects=state.tableEffects.filter(e=>e.card.id!=='Dark:1936');":''}PremiereGame.openResponse(state.game,{kind:'drain',side:'${r.enemy}',site:1});globalThis.legal=legalActions(state,'${r.side}').find(o=>o.mode?.endsWith('${r.mode}'));`);
 assert.equal(h.run('!!legal'),true,'separate legal drain retains the response');
 assert.equal(h.run('performAction(legal,false)'),true);
 assert.equal(h.run('PremiereGame.responseWindow(state.game).cancelled'),true);
 assert.equal(h.run(r.receipt),true,'the legal response pays its physical cost exactly once');
});
