import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './support/endor-harness.mjs';

test('Endor craft have printed crew capacities; gliders require an Ewok driver and Paploo pilots only bikes',()=>{
 const h=harness();
 for(const [id,role,count] of [['Light:404','pilot',2],['Light:899','driver',1],['Light:2328','pilot',1],['Dark:2327','passenger',1],['Light:2655','pilot',2],['Light:2655','passenger',6],['Light:2904','passenger',2],['Dark:1462','passenger',6],['Dark:2495','passenger',8],...['2496','2499','2500','2501'].map(id=>['Dark:'+id,'pilot',1]),...['2497','2498'].map(id=>['Dark:'+id,'pilot',2])]){
  h.set('craftId',id);h.set('role',role);h.set('count',count);h.run("globalThis.craft=card(craftId);globalThis.p=card(role==='driver'?'Light:2808':craft.side==='Dark'?'Dark:242':'Light:1895');if(role==='pilot'&&craftId!=='Light:2328')p=card(craft.side==='Dark'?'Dark:242':'Light:1025');");
  assert.equal(h.run('PremiereUnits.accepts(craft,p,role)'),true,id+' first '+role);
  h.run('craft.occupants=Array.from({length:count},()=>({card:structuredClone(p),role}));');
  assert.equal(h.run('PremiereUnits.accepts(craft,p,role)'),false,id+' full '+role);
 }
 assert.equal(h.run("PremiereUnits.accepts(card('Light:899'),card('Light:1025'),'driver')"),false);
 assert.equal(h.run("PremiereUnits.roles(card('Light:404'),card('Light:1895')).includes('pilot')"),false);
});

test('Tempest Scout 6 plural permanent pilots provide real ability 2, power and mobility',()=>{
 const h=harness();h.run("endorSites(['Light:852']);state.dark[0]=[card('Dark:2502')];");
 assert.equal(h.run('permanentPilotAbility(state.dark[0][0])'),2);
 assert.equal(h.run('craftStats(state.dark[0][0],0).ability'),2);
 assert.equal(h.run('craftStats(state.dark[0][0],0).powered'),true);
});

test('All specialized Endor pilot and driver power bonuses reach actual craft stats without double counting generic text',()=>{
 const h=harness();h.run("endorSites(['Light:852']);");
 for(const [pilot,host,role,bonus] of [['Dark:166','Dark:2496','pilot',2],['Dark:242','Dark:2327','pilot',3],['Dark:496','Dark:2495','pilot',3],['Dark:535','Dark:2327','pilot',3],['Dark:541','Dark:2327','pilot',3],['Dark:541','Light:899','driver',3],['Dark:547','Dark:2327','pilot',3],['Dark:548','Dark:2327','pilot',3],['Dark:1518','Dark:2497','pilot',3],['Dark:1518','Dark:2495','pilot',2],['Dark:1527','Dark:2327','pilot',2],['Dark:1543','Dark:2496','pilot',2],['Dark:1625','Dark:2496','pilot',3],['Dark:2224','Dark:2327','pilot',3],['Dark:2229','Dark:2327','pilot',3],['Dark:2231','Dark:2327','pilot',3],['Light:396','Light:404','pilot',2],['Light:1025','Light:404','pilot',3]]){
  h.set('pilotId',pilot);h.set('hostId',host);h.set('role',role);h.run("globalThis.c=card(hostId);c.occupants=[{role,card:card(pilotId)}];seOwn(c.side).board[0]=[c];");
  assert.equal(h.run('craftStats(c,0).power-c.power'),bonus,pilot+' aboard '+host);
 }
});

test('Speeder Bikes reset their pilots own power and protect vehicle and scouts aboard only when piloted',()=>{
 const h=harness();h.run("endorSites(['Light:852']);state.dark[0]=[card('Dark:2327')];globalThis.bike=state.dark[0][0];bike.occupants=[{role:'pilot',card:card('Dark:242')},{role:'passenger',card:card('Dark:535')}];");
 assert.equal(h.run("bike.occupants[0].card.power+cardPowerModifier(bike.occupants[0].card,'Dark',0)"),0);
 for(const expr of ['bike','bike.occupants[0].card','bike.occupants[1].card'])assert.equal(h.run("battleImmunity('Dark',"+expr+",0,[])"),4,expr);
 h.run('bike.occupants[0].role="passenger";');assert.equal(h.run("battleImmunity('Dark',bike,0,[])"),0);
});

test('Matching pilots supply printed vehicle immunity, and Marquand with Watts improves existing immunity only',()=>{
 const h=harness();h.run("endorSites(['Light:852']);");
 for(const [craft,pilot,limit] of [['Light:404','Light:396',4],['Dark:2497','Dark:1518',4],['Dark:2498','Dark:1625',3]]){
  h.set('craftId',craft);h.set('pilotId',pilot);h.run("globalThis.c=card(craftId);c.occupants=[{role:'pilot',card:card(pilotId)}];seOwn(c.side).board[0]=[c];");
  assert.equal(h.run('battleImmunity(c.side,c,0,[])'),limit,craft);
 }
 h.run("c.occupants.push({role:'passenger',card:card('Dark:1543')});");
 assert.equal(h.run("battleImmunity('Dark',c,0,[])"),5);
 h.run("c=card('Dark:2496');c.occupants=[{role:'pilot',card:card('Dark:1625')},{role:'passenger',card:card('Dark:1543')}];state.dark[0]=[c];");
 assert.equal(h.run("battleImmunity('Dark',c,0,[])"),0);
});

test('Chewies AT-ST deployment restriction and its other-AT-ST penalty include opposing vehicles with canceled text',()=>{
 const h=harness();h.run("endorSites(['Light:852']);state.locations.push(card(catalog.find(c=>isSite(c)&&sitePlanet(c)==='tatooine').id));state.light.push([]);state.dark.push([]);globalThis.c=card('Light:404');");
 assert.equal(h.run("hothDeploymentAllowed(c,state.locations[1],'Light')"),false);
 h.run("state.dark[1]=[card('Dark:2496')];state.dark[1][0].gameTextCancelled=true;");
 assert.equal(h.run("hothDeploymentAllowed(c,state.locations[1],'Light')"),true);
 h.run("state.light[1]=[c];state.dark[1][0].gameTextCancelled=false;");
 assert.equal(h.run('craftStats(state.dark[1][0],1).power'),h.run('state.dark[1][0].power-1'));
});
