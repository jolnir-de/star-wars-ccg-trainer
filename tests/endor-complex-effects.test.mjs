import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './support/endor-harness.mjs';
const json=(h,x)=>JSON.parse(h.run('JSON.stringify('+x+')'));
function board(h,ids){h.set('siteIds',ids);h.run("state.locations=siteIds.map(card);state.locationOrder=state.locations.map((_,i)=>i);state.light=siteIds.map(()=>[]);state.dark=siteIds.map(()=>[]);state.locationEffects={};state.locationWeapons={};state.tableEffects=[];state.se={objectives:{},history:[],turnEffects:[]};state.activeSide='Dark';state.phase=2;");}
test('Aratech changes only bikes piloted by biker scouts and offers an actual free follow',()=>{
 const h=harness();board(h,['Dark:383','Dark:861','Dark:856']);h.run("state.locationEffects[0]=[{card:card('Dark:124'),site:0,target:'Dark'}];globalThis.bike=card('Dark:2327');state.dark[1].push(bike);globalThis.before=craftStats(bike,1,true).power;bike.occupants=[{card:card('Dark:242'),role:'pilot'}];globalThis.scoutPower=craftStats(bike,1,true).power;");
 assert.ok(h.run('scoutPower>before'));
 assert.ok(h.run("cardForfeitValueAt(bike,'Dark',1)>bike.forfeit"));
 assert.ok(h.run("enResponses.flatMap(p=>p('Dark',{kind:'hothMoved',side:'Light',card:card('Light:2052'),from:1,site:2})).some(o=>o.mode==='cc:en:aratechFollow'&&o.cost===0)"));
});
test('Establish Secret Base deployment and +3 drain follow controlled sites and enemy system control returns it to Used',()=>{
 const h=harness();board(h,['Dark:842','Dark:861','Dark:856','Dark:850']);h.run("for(const i of [1,2,3])state.dark[i].push(card('Dark:242'));globalThis.base=card('Dark:885');state.botHand=[base];");
 assert.ok(h.run("enEffectDeployOptions('Dark').some(o=>o.card===base&&o.site===0)"));
 h.run("settleHothEffect({side:'Dark',card:base,site:0});state.dark[0].push(card(catalog.find(c=>c.type==='Starship'&&c.side==='Dark'&&permanentPilotAbility(c)!==null).id));state.phase=1;");
 assert.ok(h.run("forceDrainEffects('Dark',0).trace.some(r=>r.source?.id==='Dark:885'&&r.amount===3)"));
 h.run("state.dark[0]=[];state.light[0].push(card('Light:332'));for(const p of enContinuousProviders)p();");
 assert.ok(h.run("enOwn('Dark').used.some(c=>c.id==='Dark:885')"));
});
test('Ominous Rumors selection is limited by occupied Endor sites and Dyer prevents cancellation',()=>{
 const h=harness();board(h,['Dark:842','Dark:861','Light:389','Dark:383']);h.run("state.locationEffects[0]=[{card:card('Dark:1830'),site:0,target:'Dark'}];state.dark[1].push(card('Dark:473'));state.phase=1;globalThis.offer=enProviders.flatMap(p=>p('Dark')).find(o=>o.mode==='cc:en:rumorSystems');offer.resolve('Dark');");
 assert.ok(h.run('!!state.pendingCardView'));
 h.run("globalThis.a=legalActions(state,'Dark').find(a=>a.kind==='finishCardInformation'&&a.args.includes(2));performAction(a);");
 assert.deepEqual(json(h,'state.locationEffects[0][0].enRumorSites'),[2]);
 assert.equal(h.run("hothCancelEffect(state.locationEffects[0][0])"),false);
 assert.equal(h.run("enEffects('Dark:1830').length"),1);
});
test('Security Precautions generates Force without adding icons and penalizes an actual hidden-base probe',()=>{
 const h=harness();board(h,['Dark:842','Light:389']);h.run("globalThis.before=forceFromLocations('Dark').count;state.locationEffects[0]=[{card:card('Dark:2202'),site:0,target:'Dark'}];");
 assert.equal(h.run("forceFromLocations('Dark').count-before"),1);
 h.run("seState().objectives.Light={card:card('Light:5576'),flipped:true,secretPlanet:'chandrila',probes:[{side:'Dark',site:1,card:card('Dark:1264')}]};seObjectiveOut('Light','geheime Basis sondiert');");
 assert.ok(h.run('state.hothDeferred.length>0'));h.run('state.hothDeferred.shift()();');
 assert.equal(h.run('state.pendingForceLoss?.remaining??state.pendingForceLoss?.amount'),13);
});
test('Wokling adds a Light icon with an Ewok and moves as a character',()=>{
 const h=harness();board(h,['Dark:861','Dark:856']);h.run("state.activeSide='Light';state.phase=4;state.light[0].push(card('Light:902'));state.locationEffects[0]=[{card:card('Light:2819'),site:0,target:'Light'}];");
 assert.equal(h.run("PremiereLocations.icons(state,0,'Light')"),2);
 h.run("enProviders.flatMap(p=>p('Light')).find(o=>o.mode==='cc:en:woklingMove'&&o.site===1).resolve('Light');");
 assert.equal(h.run("enEffects('Light:2819')[0].site"),1);
 assert.equal(h.run("PremiereLocations.icons(state,0,'Light')"),1);
});
test('Count Me In replaces a real battle destiny without consuming a Reserve card',()=>{
 const h=harness();board(h,['Dark:861']);h.run("globalThis.leia=card(catalog.find(c=>c.type==='Character'&&ccPersona(c,'Leia')).id);globalThis.han=card(catalog.find(c=>c.type==='Character'&&ccPersona(c,'Han')).id);globalThis.chewie=card(catalog.find(c=>c.type==='Character'&&ccPersona(c,'Chewie')).id);state.light[0].push(leia,han,chewie);state.locationEffects={};state.tableEffects=[{card:card('Light:573'),host:leia,target:'Light'}];battleSession={site:0,initiator:'Light',participants:{Light:[leia,han,chewie],Dark:[]},segmented:false};globalThis.before=state.deck.length;globalThis.drawn=null;drawDestinySeries('Light','battle',1,0,d=>drawn=d);");
 assert.ok(h.run('!!state.pendingCardView'));
 h.run("performAction(legalActions(state,'Light').find(a=>a.kind==='finishCardInformation'&&a.args.includes('ability')));");
 assert.equal(h.run('state.deck.length'),h.run('before'));
 assert.equal(h.run('drawn[0].value'),h.run('cardAbility(leia)'));
 assert.equal(h.run('drawn[0].enSubstituted'),true);
});
test('Careful Planning deploys two related generic battlegrounds and returns the Starting Interrupt to Reserve',()=>{
 const h=harness();board(h,['Light:843']);h.run("state.activeSide='Light';globalThis.source=card('Light:381');globalThis.generics=[...new Map(catalog.filter(c=>c.side==='Light'&&SpecialEditionRules.generic(c)&&c.icons.light>0&&c.icons.dark>0).map(c=>[c.id,c])).values()].slice(0,2).map(c=>card(c.id));state.deck.splice(0,state.deck.length,...generics);state.lost.push(source);globalThis.finished=false;seStartingEffects('Light',source,()=>finished=true);globalThis.steps=0;while(state.pendingCardView&&++steps<8){const choice=state.pendingCardView.choices.find(c=>c.card);if(!choice)break;const action=legalActions(state,'Light').find(a=>a.kind==='finishCardInformation'&&a.args.includes(choice.card.instanceId));if(!action)throw Error('Missing starting-site option');performAction(action);}");
 assert.equal(h.run('finished'),true);
 assert.equal(h.run("state.locations.filter(c=>isSite(c)&&sitePlanet(c)==='endor').length"),2);
 assert.ok(h.run('state.deck.includes(source)&&!state.lost.includes(source)'));
 h.run("seState().objectives.Light={card:card('Light:5838'),flipped:false};");
 assert.equal(h.run("seStartingInterrupt(card('Light:381'),'Light')"),false);
});
test('Early Warning Network offers only non-unique Imperial ships at its occupied related system',()=>{
 const h=harness();board(h,['Dark:853','Dark:842']);h.run("state.locationEffects[0]=[{card:card('Dark:803'),site:0,target:'Dark'}];state.dark[0].push(card('Dark:242'));globalThis.ships=catalog.filter(c=>c.side==='Dark'&&c.type==='Starship'&&c.uniquenessLimit!==1&&/imperial/i.test(c.subType+' '+(c.characteristics??[]).join(' '))).slice(0,2).map(c=>card(c.id));state.botDeck.push(...ships);");
 assert.ok(h.run("enResponses.flatMap(p=>p('Dark',{kind:'battle',site:1,side:'Light'})).some(o=>o.mode==='cc:en:earlyWarning')"));
 assert.equal(h.run("enResponses.flatMap(p=>p('Dark',{kind:'battle',site:0,side:'Light'})).filter(o=>o.mode==='cc:en:earlyWarning').length"),0);
});
