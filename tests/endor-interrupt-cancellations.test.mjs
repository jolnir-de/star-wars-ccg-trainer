import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './support/endor-harness.mjs';
const cases=[
 ['Light:844','Used',true,['Tatooine Occupation','Cloud City Occupation','Rebel Base Occupation']],
 ['Dark:846','Used',true,['Tatooine Celebration','Cloud City Celebration','Coruscant Celebration']],
 ['Light:963','Used',false,['Early Warning Network',"It's An Older Code"]],
 ['Light:2386','Lost',false,['Counter Assault']],
 ['Light:2586','Used',false,['Trooper Charge','Blasted Droid','Trooper Assault','Dark Jedi Presence']],
 ['Light:2905','Lost',false,['Dead Ewok','Imperial Tyranny',"Empire's New Order"]],
 ['Dark:813','Lost',false,['Sound The Attack']],
 ['Dark:1620','Used',true,['Frozen Assets']]
];
for(const [id,pile,immune,names]of cases)test(id+' cancels each available named card in its play window and removes deployed named Effects',()=>{
 const h=harness();h.set('f',{id,pile,immune,names});h.run("endorSites(['Light:852']);globalThis.side=f.id.split(':')[0];seOwn(side).hand.push(card(f.id));");
 for(const name of names){h.set('name',name);h.run("globalThis.template=catalog.find(c=>seName(c,name));");assert.ok(h.run('template'),name+' is in the approved pool');
  h.run("globalThis.target=card(template.id);state.game.responses=[];globalThis.w=PremiereGame.openResponse(state.game,{kind:target.type==='Interrupt'?'interrupt':'tableEffect',side:PremiereGame.otherSide(side),card:target,hothEffect:target.type==='Effect'});globalThis.offer=ccInterruptOptions(side,w).find(o=>o.card.id===f.id);");assert.ok(h.run('offer'),id+' vs '+name);assert.equal(h.run('offer.rule.pile'),pile,id+' vs '+name);assert.equal(h.run('!!(offer.immuneSense||offer.seSenseImmune)'),immune,id+' vs '+name);h.run('offer.jpResolve(w,()=>{});');assert.equal(h.run('w.cancelled'),true,id+' vs '+name);
  if(h.run("target.type==='Effect'")){h.run("state.game.responses=[];state.tableEffects=[{card:target,target:seOwner(target)}];globalThis.offer=ccInterruptOptions(side).find(o=>o.card.id===f.id&&o.target===target);");assert.ok(h.run('offer'),id+' deployed '+name);h.run('offer.jpResolve(null,()=>{});');assert.equal(h.run('seTable().some(e=>e.card===target)'),false,id+' deployed '+name);}
 }
});
test('A named Effect card drawn for destiny is not an Effect being played and cannot be canceled as that action',()=>{
 const h=harness();h.run("endorSites(['Light:852']);state.botHand=[card('Dark:1620')];globalThis.w={kind:'destiny',purpose:'battle',side:'Light',card:card(catalog.find(c=>seName(c,'Frozen Assets')).id),draw:{value:5,cancelled:false}};");assert.equal(h.run("ccInterruptOptions('Dark',w).some(o=>o.card.id==='Dark:1620')"),false);
});
