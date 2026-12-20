import test from 'node:test';
import assert from 'node:assert/strict';
import {savedPosition} from './support/v3-save-harness.mjs';
const endor='premiere-a-new-hope-hoth-dagobah-cloud-city-jabbas-palace-special-edition-endor';
const ds2=endor+'-death-star-ii';
for(const [format,id]of [[endor,'Light:396'],[ds2,'Light:58']])test('battle portraits use the full loaded public catalog: '+id,async()=>{
 const h=await savedPosition({name:'portrait '+id,format,rulesVersion:format===ds2?38:37,setup:"locations(['Light:2447']);put('Light',0,'"+id+"');"});
 assert.ok(h.run('findCatalogCard('+JSON.stringify(id)+').image'));
 assert.equal(h.run('v3BattleRefCard({id:'+JSON.stringify(id)+'}).image'),h.run('findCatalogCard('+JSON.stringify(id)+').image'));
 assert.match(h.run('v3BattlePicture({id:'+JSON.stringify(id)+'})'),/<img /);
 assert.match(h.run('v3BattlePicture({id:'+JSON.stringify(id)+'})'),/onerror=/);
});
test('Jedi launcher follows the chosen deck, not simply a Dagobah-enabled format',async()=>{
 const no=await savedPosition({name:'no tests',format:endor,rulesVersion:37,setup:"locations(['Light:2447']);put('Light',0,'Light:396');"});
 assert.equal(no.run("el('jediTrainingControls').hidden"),true);
 const yes=await savedPosition({name:'with tests',format:endor,rulesVersion:37,setup:"locations(['Light:2447']);hand('Light','Light:1071');"});
 assert.equal(yes.run("el('jediTrainingControls').hidden"),false);
 yes.run("const zones=PremiereGame.zones(state,'Light');zones.lost.push(...zones.hand.splice(0));renderJediTraining(legalActions(state,'Light'),'Light');");
 assert.equal(yes.run("el('jediTrainingControls').hidden"),false,'a test still belongs to this deck after leaving the hand');
 const dark=await savedPosition({name:'opposing tests',format:endor,rulesVersion:37,player:'Dark',setup:"locations(['Light:2447']);hand('Light','Light:1071');"});
 assert.equal(dark.run("el('jediTrainingControls').hidden"),true,'opponent deck does not enable an empty optional launcher');
});
const damageSpec={name:'damage guidance',format:'premiere-a-new-hope',botVersion:5,phase:3,player:'Light',active:'Light',setup:"locations(['Light:2447']);put('Light',0,'Light:2052');put('Dark',0,'Dark:634');hand('Light','Light:2052');"};
async function losses(){
 const h=await savedPosition(damageSpec);
 h.run("for(let n=0;n<40&&!(battleSession?.damage?.priority==='Light');n++){const offers=PremiereGame.sides.flatMap(s=>legalActions(state,s)),a=offers.find(a=>['battle','passResponse','passWeapons','skipDestiny','passDamage'].includes(a.kind));if(!a||!dispatchUI(a))throw Error('Missing damage step '+offers.map(a=>a.kind));}");return h;
}
test('damage guidance is read-only, recommends an efficient Forfeit and predicts regular debt reductions',async()=>{
 const h=await losses(),before=h.snapshot(),saved=h.saved();
 const model=JSON.parse(h.run("JSON.stringify(v3DamageGuide(legalActions(state,'Light')))"));
 assert.equal(model.recommended.action.kind,'battleForfeit');assert.equal(model.recommended.action.card.id,'Light:2052');
 const debt=model.debt;assert.ok(debt.damage>=3);
 for(const row of model.rows.filter(r=>r.pile)){
  assert.equal(row.after.damage,debt.damage-1);assert.equal(row.after.attrition,debt.attrition);
  assert.ok(!row.action.card||row.pile==='hand');
 }
 assert.equal(h.snapshot(),before);assert.equal(h.saved(),saved);
 const html=h.run("v3DamageGuideMarkup(legalActions(state,'Light'))");assert.match(html,/Verluste bewusst bezahlen/);assert.match(html,/Vorschlag: Forfeit/);assert.match(html,/Reserve Deck/);assert.match(html,/Force Pile/);assert.match(html,/Used Pile/);assert.match(html,/Handkarte/);
 const recommended=model.recommended;
 assert.equal(h.act({kind:'battleForfeit',side:'Light',args:recommended.action.args}),true);
 assert.equal(h.run("battleSession.damage.debt.Light.damage"),recommended.after.damage);assert.equal(h.run("battleSession.damage.debt.Light.attrition"),recommended.after.attrition);
});
test('hidden pile order does not change damage advice; Force-only debt and mandatory hits stay explicit',async()=>{
 const h=await losses();
 const model=()=>h.run("JSON.stringify(v3DamageGuide(legalActions(state,'Light')))");
 const before=model();h.run("for(const name of ['deck','force','used'])PremiereGame.zones(state,'Light')[name].reverse();");assert.equal(model(),before);
 h.run("battleSession.damage.debt.Light.forceOnly=3;");
 const forced=JSON.parse(model());assert.ok(forced.rows.filter(r=>r.forfeiting).every(r=>r.after.damage>=3));assert.match(h.run("v3DamageGuideMarkup(legalActions(state,'Light'))"),/muss durch Force-Verlust/);
 h.run("battleSession.damage.debt.Light.forceOnly=0;battleSession.damage.debt.Light.hits.push(battleSession.participants.Light[0]);");
 assert.equal(JSON.parse(model()).recommended.action.hit,true);
});
