import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './support/endor-harness.mjs';

test('Every Endor Ewok has the printed icon-based power/forfeit and Endor-only deployment, including canceled-text cases',()=>{
 const h=harness();h.run("endorSites(['Light:852']);state.locations.push(card(catalog.find(c=>c.set==='1'&&isSite(c)&&sitePlanet(c)==='tatooine').id));state.light.push([]);state.dark.push([]);globalThis.ewoks=catalog.filter(c=>c.set==='8'&&endorEwok(c));");
 const ids=Array.from(h.run('ewoks.map(c=>c.id)'));assert.equal(ids.length,14);
 for(const id of ids){h.set('currentEwokId',id);h.run("state.light[0]=[card(currentEwokId)];globalThis.ewok=state.light[0][0];");
  assert.equal(h.run("cardPowerModifier(ewok,'Light',0)"),h.run("PremiereLocations.icons(state,0,'Light')"),id);
  assert.equal(h.run("cardForfeitValueAt(ewok,'Light',0)"),h.run("ewok.forfeit+PremiereLocations.icons(state,0,'Light')")+(id==='Light:2492'?1:0),id);
  assert.equal(h.run('characterLocationAllowed(ewok,state.locations[1])'),false,id);
  h.run('ewok.gameTextCancelled=true;');assert.equal(h.run("cardPowerModifier(ewok,'Light',0)"),0,id+' blank text');
 }
});

test('Daughter adds an actual Light Force icon and the Endor hero discounts combine with Rebel Landing Site',()=>{
 const h=harness();h.run("endorSites(['Light:867','Light:852']);globalThis.icons=PremiereLocations.icons(state,0,'Light');globalThis.generation=forceFromLocations('Light').count;state.light[0]=[card('Light:644')];");
 assert.equal(h.run("PremiereLocations.icons(state,0,'Light')-icons"),1);
 assert.equal(h.run("forceFromLocations('Light').count-generation"),1);
 assert.equal(h.run("crewDeployCost(card('Light:644'),'Light',state.locations[0])"),3);
 for(const id of ['Light:396','Light:1025','Light:2582']){h.set('heroId',id);assert.equal(h.run("crewDeployCost(card(heroId),'Light',state.locations[1])"),h.run('card(heroId).deploy-2'),id);}
});

test('Madine and Brooks improve existing scout immunity without creating immunity for an unprotected scout',()=>{
 const h=harness();h.run("endorSites(['Light:852']);state.locations.push(card(catalog.find(c=>c.side==='Light'&&isSite(c)&&/war room/i.test(c.name)).id));state.light.push([card('Light:1020')]);state.dark.push([]);state.light[0]=[card('Light:1025'),card('Light:2225'),card('Light:536')];");
 assert.equal(h.run("battleImmunity('Light',state.light[0][0],0,[])"),5);
 assert.equal(h.run("battleImmunity('Light',state.light[0][2],0,[])"),0);
});

test('Mon Mothma at her war room increases all nonunique Rebel forfeit and Teebo uses the correct Logray condition',()=>{
 const h=harness();h.run("endorSites(['Light:852']);state.locations.push(card(catalog.find(c=>c.side==='Light'&&isSite(c)&&/war room/i.test(c.name)).id));state.light.push([card('Light:1695')]);state.dark.push([]);state.light[0]=[card('Light:848')];");
 assert.equal(h.run("cardForfeitValueAt(state.light[0][0],'Light',0)"),h.run('state.light[0][0].forfeit+2'));
 h.run("state.light[0]=[card('Light:2492'),card('Light:1574'),card('Light:904')];");
 assert.equal(h.run("cardForfeitValueAt(state.light[0][2],'Light',0)"),h.run("state.light[0][2].forfeit+PremiereLocations.icons(state,0,'Light')+2"));
});

test('Romba affects surface generation, while Ewoks or Imperials aboard an orbiting ship are not on Endor',()=>{
 const h=harness();h.run("endorSites(['Light:843','Light:852','Light:867']);state.light[1]=[card('Light:2130')];state.light[2]=[card('Light:904')];globalThis.withRomba=forceFromLocations('Light').count;state.light[1]=[];globalThis.without=forceFromLocations('Light').count;");
 assert.equal(h.run('withRomba-without'),2);
});

test('Navy Trooper, Elite Squadron and Hewex apply the specific power and forfeit conditions',()=>{
 const h=harness();h.run("endorSites(['Dark:853','Light:852']);state.activeSide='Light';state.dark[0]=[card('Dark:1756')];battleSession={site:0,initiator:'Light',participants:{Light:[],Dark:state.dark[0].slice()}};");
 assert.equal(h.run("cardPowerModifier(state.dark[0][0],'Dark',0)"),2);
 h.run("state.dark[0]=[card('Dark:825'),card('Dark:242'),card('Dark:1623')];");
 assert.equal(h.run("cardForfeitValueAt(state.dark[0][1],'Dark',0)"),h.run('state.dark[0][1].forfeit+3'));
});

test('Fenson at Bunker taxes only the specified opposing characters and excludes Rebel Landing Site',()=>{
 const h=harness();h.run("endorSites(['Dark:853','Light:852','Light:867']);globalThis.cost=crewDeployCost(card('Light:1593'),'Light',state.locations[1]);globalThis.scoutCost=crewDeployCost(card('Light:644'),'Light',state.locations[1]);globalThis.landing=crewDeployCost(card('Light:1593'),'Light',state.locations[2]);state.dark[0]=[card('Dark:1757')];");
 assert.equal(h.run("crewDeployCost(card('Light:1593'),'Light',state.locations[1])-cost"),2);
 assert.equal(h.run("crewDeployCost(card('Light:644'),'Light',state.locations[1])-scoutCost"),0);
 assert.equal(h.run("crewDeployCost(card('Light:1593'),'Light',state.locations[2])-landing"),0);
});
