import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './support/endor-harness.mjs';

test('Delevar blocks negative forfeit terms while preserving positive terms, with a matching explanation total',()=>{
 const h=harness();h.run("endorSites(['Light:852']);state.light[0]=[card('Light:537'),card('Light:904'),card('Light:2492')];globalThis.c=state.light[0][1];globalThis.normal=cardForfeitValueAt(c,'Light',0);c.battleForfeitModifier=-3;");
 assert.equal(h.run("cardForfeitValueAt(c,'Light',0)"),h.run('normal'));
 assert.equal(h.run("V3Forfeit.quote(c,'Light',0).value"),h.run('normal'));
 h.run('state.light[0][0].gameTextCancelled=true;');assert.equal(h.run("cardForfeitValueAt(c,'Light',0)"),h.run('normal-3'));
});

test('Delevar protects the actual battle forfeit from weapon resets but does not stop a higher replacement value',()=>{
 const h=harness();h.run("endorSites(['Light:852']);state.light[0]=[card('Light:537'),card('Light:848')];globalThis.c=state.light[0][1];battleSession={site:0,participants:{Light:state.light[0].slice(),Dark:[]},zeroForfeit:[c]};");
 assert.equal(h.run("battleForfeitValue(c,'Light')"),h.run('c.forfeit'));
 h.run('battleSession.droidHitForfeits=new Map([[c,10]]);');assert.equal(h.run("battleForfeitValue(c,'Light')"),10);
});

test('Delevar at Echo Med Lab protects characters at other Hoth sites, not unrelated Endor sites',()=>{
 const h=harness();h.run("globalThis.lab=catalog.find(c=>seName(c,'Hoth: Echo Med Lab'));globalThis.ice=catalog.find(c=>isSite(c)&&sitePlanet(c)==='hoth'&&/ice plains/i.test(c.name));endorSites([lab.id,ice.id,'Light:852']);state.light[0]=[card('Light:537')];state.light[1]=[card('Light:848')];state.light[2]=[card('Light:848')];state.light[1][0].battleForfeitModifier=-2;state.light[2][0].battleForfeitModifier=-2;");
 assert.equal(h.run("cardForfeitValueAt(state.light[1][0],'Light',1)"),h.run('state.light[1][0].forfeit'));
 assert.equal(h.run("cardForfeitValueAt(state.light[2][0],'Light',2)"),h.run('state.light[2][0].forfeit-2'));
});
