import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './support/endor-harness.mjs';
const table=['Light:74','Light:211','Light:507','Light:1216','Light:1317','Dark:106','Dark:208','Dark:241','Dark:588','Dark:836','Dark:1256','Dark:1258','Dark:1905','Dark:2193'];
test('Battle Plan and Battle Order make own battles free and charge a single three-Force drain cost until site and system are occupied',()=>{
 const h=harness();h.run("endorSites(['Light:843','Light:852']);state.light[1]=[card('Light:848')];state.force=pile('Light',20);state.activeSide='Light';state.phase=1;state.tableEffects=[{card:card('Light:211'),target:'Light'},{card:card('Dark:208'),target:'Dark'}];globalThis.plan=drainPlan('Light',1);");assert.equal(h.run('plan.cost'),3);assert.equal(h.run('battleInitiationCost(1)'),0);
 h.run("state.activeSide='Dark';");assert.equal(h.run('battleInitiationCost(1)'),0);
 h.run("state.activeSide='Light';state.light[0]=[card('Light:2904')];");assert.equal(h.run("drainPlan('Light',1).cost"),0);
 h.run('state.light[0]=[];state.force=pile("Light",2);');assert.equal(h.run("drainPlan('Light',1)"),null);
});
test('Aim High charges the full initiated retrieval amount even when fewer cards can be retrieved',()=>{
 const h=harness();h.run("endorSites(['Light:852']);state.tableEffects=[{card:card('Light:74'),target:'Light'}];state.botLost=pile('Dark',3);state.botUsed=[];state.botForce=pile('Dark',9);globalThis.result=null;PremiereGame.retrieveForce(state,'Dark',9,cards=>{result=cards.length;});");assert.equal(h.run('state.botLost.length'),3);assert.equal(h.run('result'),null);h.run('seFlushRetrieval();');assert.ok(h.run("state.pendingCardView.choices.some(c=>c.args[0]==='pay')"));h.run("state.pendingCardView.choose(state.pendingCardView.choices.find(c=>c.args[0]==='pay'));");assert.equal(h.run('result'),3);assert.equal(h.run('state.botLost.length'),0);assert.equal(h.run('state.botForce.length'),0);assert.equal(h.run('state.botUsed.length'),12);
});
test('Aim High lets the opponent cancel retrieval without payment or card movement',()=>{
 const h=harness();h.run("endorSites(['Light:852']);state.tableEffects=[{card:card('Light:74'),target:'Light'}];state.botLost=pile('Dark',3);state.botUsed=[];state.botForce=pile('Dark',3);globalThis.done=false;PremiereGame.retrieveForce(state,'Dark',3,()=>{done=true;});seFlushRetrieval();");assert.ok(h.run('state.pendingCardView'));h.run("state.pendingCardView.choose(state.pendingCardView.choices.find(c=>c.args[0]==='cancel'));");assert.equal(h.run('done'),true);assert.equal(h.run('state.botLost.length'),3);assert.equal(h.run('state.botForce.length'),3);assert.equal(h.run('state.botUsed.length'),0);
});
test('Fourteen table Effects have canonical legal deployment and canceled deployment goes to Lost',()=>{
 const h=harness();h.run("endorSites(['Light:852']);state.phase=2;");
 for(const id of table){h.set('id',id);h.run("globalThis.side=id.split(':')[0];state.activeSide=side;seOwn(side).hand.splice(0,Infinity,card(id));globalThis.source=seOwn(side).hand[0];globalThis.offer=hothEffectOptions(side).find(o=>o.card===source);");assert.ok(h.run('offer'),id);h.run("seOwn(side).hand.splice(0);settleHothEffect({...offer,side,kind:'effect'});");assert.equal(h.run('state.tableEffects.some(e=>e.card===source)'),true,id);}
 h.run("globalThis.canceled=card('Light:74');settleHothEffect({card:canceled,side:'Light',cancelled:true});");assert.equal(h.run('state.lost.includes(canceled)'),true);assert.equal(h.run('state.tableEffects.some(e=>e.card===canceled)'),false);
});
test('All thirteen remaining Effects offer their verified host, site or system deployment and keep the physical card',()=>{
 const h=harness();h.run("endorSites(['Light:843','Dark:383','Light:852','Dark:853','Light:858','Dark:861']);state.light[2]=[card('Light:396'),card('Light:1025'),card('Light:644'),card('Light:904')];state.dark[2]=[card('Dark:496'),card('Dark:242')];for(const slot of [3,4,5])state.dark[slot]=[card('Dark:242')];globalThis.chewie=state.light[2][0];chewie.attachments=[card('Light:2512')];state.tableEffects=[{card:chewie.attachments[0],host:chewie,target:'Light'}];state.phase=2;");
 for(const id of ['Light:573','Light:1224','Light:2512','Light:2819','Dark:124','Dark:423','Dark:803','Dark:885','Dark:1830','Dark:1901','Dark:2081','Dark:2202','Dark:2793']){
  h.set('id',id);h.run("globalThis.side=id.split(':')[0];if(id==='Light:2512'){chewie.attachments=[];state.tableEffects=state.tableEffects.filter(e=>e.card.id!=='Light:2512');}state.activeSide=side;seOwn(side).force.splice(0,Infinity,...pile(side,20));seOwn(side).hand.splice(0,Infinity,card(id));globalThis.source=seOwn(side).hand[0];globalThis.offer=hothEffectOptions(side).find(o=>o.card===source);");assert.ok(h.run('offer'),id);h.run("seOwn(side).hand.splice(0);settleHothEffect({...offer,side,kind:'effect'});");assert.equal(h.run('seTable().some(e=>e.card===source)'),true,id);
 }
});
test('Effects reject missing prerequisites, Endor Shield is outside this pool, and older formats expose no Endor Effect offers',()=>{
 const h=harness();h.run("endorSites(['Light:852']);state.activeSide='Light';state.phase=2;state.hand=[card('Light:573'),card('Light:2819')];");assert.equal(h.run("hothEffectOptions('Light').filter(o=>o.card.set==='8').length"),0);
 h.run("state.activeSide='Dark';state.botHand=[card('Dark:803'),card('Dark:885'),card('Dark:2081')];");assert.equal(h.run("hothEffectOptions('Dark').filter(o=>o.card.set==='8').length"),0);assert.equal(h.run("catalog.some(c=>seName(c,'Endor Shield'))"),false);
 h.run("state.botHand=[card('Dark:208')];state.game.cardRulesVersion=36;state.game.playFormat=SpecialEditionRules.FORMAT;");assert.equal(h.run("hothEffectOptions('Dark').some(o=>o.card.set==='8')"),false);
});

test('Aim High and Secret Plans cannot be paid with only the smaller available Lost Pile amount',()=>{
 for(const [side,id]of [['Dark','Light:74'],['Light','Dark:2196']]){
  const h=harness();h.set('f',{side,id});h.run("endorSites(['Light:852']);state.tableEffects=[{card:card(f.id),target:PremiereGame.otherSide(f.side)}];seOwn(f.side).lost.splice(0,Infinity,...pile(f.side,3));seOwn(f.side).force.splice(0,Infinity,...pile(f.side,8));globalThis.done=false;PremiereGame.retrieveForce(state,f.side,9,()=>{done=true;});seFlushRetrieval();");assert.equal(h.run("state.pendingCardView.choices.some(c=>c.args[0]==='pay')"),false,id);assert.equal(h.run('done'),false,id);h.run("state.pendingCardView.choose(state.pendingCardView.choices.find(c=>c.args[0]==='cancel'));");assert.equal(h.run('done'),true,id);assert.equal(h.run('seOwn(f.side).lost.length'),3,id);assert.equal(h.run('seOwn(f.side).force.length'),8,id);
 }
});
