import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './support/endor-harness.mjs';
test('A starship site is not related to the system its host orbits, so Early Warning Network cannot react to that space battle',()=>{
 const h=harness();h.run("endorSites(['Dark:842','Dark:907']);state.dark[0]=[card(catalog.find(c=>c.type==='Starship'&&seName(c,'Executor')).id)];state.locations[1].hostInstanceId=state.dark[0][0].instanceId;state.dark[1]=[card('Dark:242')];state.locationEffects={1:[{card:card('Dark:803'),site:1,target:'Dark'}]};state.botDeck=[card(catalog.find(c=>c.side==='Dark'&&PremiereUnits.fighter(c)&&c.uniquenessLimit!==1&&c.characteristics.includes('Imperial (starship)')).id)];battleSession={site:0,participants:{Light:[],Dark:state.dark[0].slice()}};globalThis.w={kind:'battle',side:'Light',site:0};");assert.equal(h.run("endorResponses.flatMap(p=>p('Dark',w)).some(o=>o.endorWarning)"),false);assert.equal(h.run('endorRelatedSystem(1)'),-1);
});
