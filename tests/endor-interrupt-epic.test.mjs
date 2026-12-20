import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './support/endor-harness.mjs';

test('Throw Me Another Charge changes the Epic total once, preserves the individual destiny, and settles to Used',()=>{
 const h=harness();h.run("endorSites(['Light:854','Light:852']);state.activeSide='Light';state.phase=1;state.light[0]=[card('Light:1593')];state.locationEffects[0]=[{card:card('Light:646'),site:0,target:'Light',endorEpic:true}];state.hand=[card('Light:2586')];globalThis.source=state.hand[0];state.deck=[{...card('Light:259'),destiny:6},{...card('Light:259'),destiny:6}];endorProviders.flatMap(p=>p('Light')).find(o=>o.mode==='cc:se:endorEpicAttempt').resolve('Light');globalThis.frame=PremiereGame.responseWindow(state.game),offer=ccInterruptOptions('Light',frame).find(o=>o.mode.endsWith(':epicTotal'));");
 assert.ok(h.run('offer'));
 assert.equal(h.run('frame.draw.value'),6);
 h.run("if(frame.priority!=='Light')resolveResponsePass(frame.priority);announceHothInterrupt('Light',offer,frame);for(let n=0;n<12&&PremiereGame.responseWindow(state.game);n++)resolveResponsePass(PremiereGame.responseWindow(state.game).priority);");
 assert.equal(h.run('frame.draw.value'),6);
 assert.equal(h.run('state.used.includes(source)'),true);
 assert.equal(h.run('state.pendingCardView?.mode'),'hothDagCloudSEEndorEvacuate');
 assert.equal(h.run("seState().history.some(r=>r.message.includes('= 13;'))"),true);
});

test('Throw Me Another Charge cannot modify a battle destiny or the opposing Epic attempt',()=>{
 const h=harness();h.run("endorSites(['Light:854']);state.hand=[card('Light:2586')];state.endorEpic={side:'Light',source:card('Light:646'),site:0,step:'destiny'};");
 for(const [purpose,side]of [['battle','Light'],['endorEpic','Dark']]){
  h.set('f',{purpose,side});assert.equal(h.run("ccInterruptOptions('Light',{kind:'destiny',purpose:f.purpose,side:f.side,draw:{value:6}}).some(o=>o.mode.endsWith(':epicTotal'))"),false);
 }
});
