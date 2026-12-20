import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './support/endor-harness.mjs';

test('Endor Starting Interrupts retain the original converted start, deploy one related battleground and return to Reserve',()=>{
 for(const [side,id]of [['Light','Light:381'],['Dark','Dark:480']]){
  const h=harness();h.set('f',{side,id});h.run("endorSites([f.side==='Light'?'Dark:853':'Light:854','Light:389']);globalThis.original=card(f.side==='Light'?'Light:854':'Dark:853');state.endorStartingLocations={[f.side]:{kind:'Location',id:original.id,name:original.name,subType:'Site',locationTags:original.locationTags}};globalThis.source=card(f.id),related=card(f.side==='Light'?'Light:852':'Dark:851'),hut=card('Light:855');seOwn(f.side).deck.splice(0,Infinity,related,hut,card('Light:389'));seOwn(f.side).lost.push(source);globalThis.finished=0;");
  assert.equal(h.run('seStartingInterrupt(source,f.side)'),true);
  h.run('globalThis.beforeQuote=JSON.stringify(state);seStartingInterrupt(source,f.side);');
  assert.equal(h.run('JSON.stringify(state)===beforeQuote'),true);
  h.run('seStartingEffects(f.side,source,()=>finished++);');
  assert.equal(h.run('state.pendingCardView.choices.some(c=>c.card===related)'),true);
  assert.equal(h.run('state.pendingCardView.choices.some(c=>c.card===hut)'),false);
  h.run('state.pendingCardView.choose(state.pendingCardView.choices.find(c=>c.card===related));');
  assert.equal(h.run('state.locations.includes(related)'),true);
  assert.equal(h.run('seOwn(f.side).deck.includes(source)&&!seOwn(f.side).lost.includes(source)'),true);
  assert.equal(h.run('finished'),1);
  h.run("seState().objectives[f.side]={card:card('Dark:6281'),outOfPlay:true};");
  assert.equal(h.run('seStartingInterrupt(source,f.side)'),false);
 }
});

test('Choosing the two-site Starting alternative permits only two distinct related diamond battlegrounds',()=>{
 const h=harness();h.run("endorSites(['Light:843','Light:389']);state.endorStartingLocations={Light:{kind:'Location',id:'Light:843',name:card('Light:843').name,subType:'System',locationTags:[]}};globalThis.source=card('Light:381'),forest=card('Light:975'),farm=card('Light:928'),backDoor=card('Light:852');state.deck=[forest,farm,backDoor];state.lost=[source];globalThis.finished=0;seStartingEffects('Light',source,()=>finished++);");
 assert.ok(h.run('state.pendingCardView'));
 h.run('state.pendingCardView.choose(state.pendingCardView.choices.find(c=>c.card===forest));');
 assert.equal(h.run('state.pendingCardView.choices.some(c=>c.card===backDoor)'),false);
 assert.equal(h.run('state.pendingCardView.choices.some(c=>c.card===farm)'),true);
 h.run('state.pendingCardView.choose(state.pendingCardView.choices.find(c=>c.card===farm));');
 assert.equal(h.run('finished'),1);
 assert.equal(h.run("[forest,farm].every(c=>state.locations.includes(c)&&sitePlanet(c)==='endor')"),true);
 assert.equal(h.run('state.locations.includes(backDoor)'),false);
 assert.equal(h.run('state.deck.includes(source)'),true);
 assert.equal(h.run("!!state.dagobahLocationsDeployed?.Light"),false);
});

test('The actual starting sequence captures the chosen original location before setup discards its temporary state',()=>{
 const h=harness();h.run("globalThis.darkStart=card('Dark:558');globalThis.decks={light:{cards:[card('Light:843'),card('Light:381'),card('Light:852'),...pile('Light',57)],startingIndices:[0]},dark:{cards:[card(darkStart.id),...pile('Dark',59)],startingIndices:[0]}};start(81712,false,false,decks,37,4,'Dark','balanced',EndorRules.FORMAT);resolveStartingChoice('Light',0);resolveStartingChoice('Dark',0);finishSetup();");
 assert.equal(h.run('state.endorStartingLocations?.Light?.id'),'Light:843');
 h.run("state.pendingCardView.choose(state.pendingCardView.choices.find(c=>c.card?.id==='Light:381'));state.pendingCardView.choose(state.pendingCardView.choices.find(c=>c.card?.id==='Light:852'));");
 assert.equal(h.run('state.hand.length'),8);assert.equal(h.run('state.botHand.length'),8);
 assert.equal(h.run("state.lost.some(c=>c.id==='Light:381')"),false);
 assert.equal(h.run('!!state.jpStarting'),false);
 assert.equal(h.run("(()=>{const seen=new Set(),ids=new Map();let duplicate=false;function visit(value){if(!value||typeof value!=='object'||seen.has(value))return;seen.add(value);if(value.type&&value.instanceId){if(ids.has(value.instanceId)&&ids.get(value.instanceId)!==value)duplicate=true;ids.set(value.instanceId,value);}for(const [key,item]of Object.entries(value))if(key!=='game')visit(item);}visit(state);return !duplicate&&ids.size===120;})()"),true);
});

test('A Starting site may convert the corresponding opposing battleground, while the old format cannot offer these Interrupts',()=>{
 const h=harness();h.run("endorSites(['Light:843','Dark:851']);state.endorStartingLocations={Light:{kind:'Location',id:'Light:843',name:card('Light:843').name,subType:'System',locationTags:[]}};globalThis.source=card('Light:381'),replacement=card('Light:852'),previous=state.locations[1];state.deck=[replacement];state.lost=[source];globalThis.finished=0;seStartingEffects('Light',source,()=>finished++);");
 assert.ok(h.run('state.pendingCardView?.choices.some(c=>c.card===replacement)'));
 h.run('state.pendingCardView.choose(state.pendingCardView.choices.find(c=>c.card===replacement));');
 assert.equal(h.run('state.locations[1]===replacement'),true);
 assert.equal(h.run('state.convertedLocations[1].includes(previous)'),true);
 assert.equal(h.run('finished'),1);
 h.run("state.game.cardRulesVersion=36;state.game.playFormat=SpecialEditionRules.FORMAT;");
 assert.equal(h.run("seStartingInterrupt(card('Light:381'),'Light')"),false);
});
