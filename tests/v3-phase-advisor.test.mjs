import test from 'node:test';
import assert from 'node:assert/strict';
import advisor from '../v3/engine/phase-advisor.js';
import bot from '../v3/engine/premiere-bot.js';
import {harness} from './support/v3-drain-harness.mjs';
import {savedPosition} from './support/v3-save-harness.mjs';
const a=(kind,index=0,extra={})=>({kind,index,cost:0,site:0,unitPower:2,unitAbility:2,carrierGain:0,locationSupport:0,effectValue:0,bringsPresence:true,amount:2,immediateDraw:0,card:{type:'Character',id:'Light:2052'},...extra});
const view=extra=>({side:'Light',rival:'Dark',phase:3,force:8,life:30,reserveCount:20,style:'balanced',hand:[],advisorVersion:1,
 plan:{keyCards:[],domain:'ground',name:'Aufbau'},sites:[{own:true,rival:true,ownKnown:true,rivalKnown:true,ownPower:9,rivalPower:2,ownAbility:6,rivalAbility:1,ownDraws:1,rivalDraws:0,ownForfeit:8,rivalForfeit:2,ownWeapons:1,rivalWeapons:0,ownImmunity:[],rivalImmunity:[],drain:1,margin:11,readyWeapons:true}],...extra});
test('all six phases offer advice, an alternative, a poor action and a passing explanation',()=>{
 for(const [phase,kind]of ['activate','drain','deploy','battle','move','draw'].entries()){
  const v=view({phase}),good=a(kind,0,{from:0,to:0,cost:kind==='draw'?1:0}),bad=a('deploy',2,{cost:30,unpowered:true}),offers=[good,a('advance',1),bad];
  if(kind==='move'){v.sites[0].rival=false;good.from=1;good.to=0;good.carrierGain=5;}
  const result=advisor.assess(v,offers,bot);
  assert.equal(result.phase,['Aktivieren','Kontrolle','Ausspielen','Kampf','Bewegung','Nachziehen'][phase]);
  assert.equal(result.recommendation.index,0,kind);assert.ok(result.alternative,kind);assert.equal(result.unfavorable.index,2);
  assert.ok(result.holdReason.length>20);assert.ok(result.recommendation.reason.length>20);
 }
});
test('adviser and strategic opponent rank exactly the same public action projection',()=>{
 for(const phase of [0,1,2,3,4,5])for(const force of [1,4,10]){
  const v=view({phase,force}),actions=[a('drain'),a('deploy',1,{cost:5}),a('battle',2,{cost:1})];
  assert.equal(advisor.assess(v,actions,bot).recommendation?.index??null,bot.choose(v,actions));
 }
});
test('battle verdicts distinguish attack, reinforce later and decline; unknowns stay unknown',()=>{
 const v=view(),act=a('battle',0,{cost:1}),judge=()=>advisor.assess(v,[act,a('advance',1)],bot).battles[0];
 assert.equal(judge().verdict,'Angreifen');v.sites[0].ownPower=3;v.sites[0].ownDraws=0;v.sites[0].rivalPower=4;v.sites[0].margin=-1;assert.equal(judge().verdict,'Erst verstärken');
 v.sites[0].ownPower=1;v.sites[0].rivalPower=16;v.sites[0].margin=-15;assert.equal(judge().verdict,'Verzichten');
 v.sites[0].rivalKnown=false;const unknown=judge();assert.equal(unknown.verdict,'Verzichten');assert.equal(unknown.rivalPower,undefined);
});
test('weapons, draws, immunity, Forfeit and Force alter the shared combat assessment',()=>{
 const v=view(),act=a('battle',0,{cost:1}),score=()=>bot.score(v,act),base=score();
 v.sites[0].rivalWeapons=4;assert.ok(score()<base);v.sites[0].rivalWeapons=0;
 v.sites[0].rivalDraws=1;assert.ok(score()<base);v.sites[0].rivalDraws=0;
 v.sites[0].rivalImmunity=[{name:'Vader',threshold:5}];assert.ok(score()<base);v.sites[0].rivalImmunity=[];
 v.sites[0].ownImmunity=[{name:'Obi',threshold:5}];assert.ok(score()>base);v.sites[0].ownImmunity=[];
 const expensive=bot.score({...v,force:1}, {...act,cost:1});assert.ok(expensive<=base);
 v.sites[0].ownDraws=2;v.sites[0].rivalPower=8;v.sites[0].rivalDraws=1;const safe=score();v.sites[0].ownForfeit=0;assert.ok(score()<safe);
});
test('cache reuses an unchanged position, invalidates by revision, side, prompt and game identity',()=>{
 const c=advisor.createCache(),p={},build=()=>({serial:++n});let n=0;
 const first=c.get(p,1,'Light','phase',build);assert.equal(c.get(p,1,'Light','phase',build),first);
 assert.notEqual(c.get(p,2,'Light','phase',build),first);c.get(p,2,'Dark','phase',build);c.get(p,2,'Dark','answer',build);c.get({},2,'Dark','answer',build);assert.equal(n,5);c.clear();c.get(p,2,'Dark','answer',build);assert.equal(n,6);
});
for(const side of ['Light','Dark'])test('advice is read-only and ignores opposing hands, unknown destiny and private storage: '+side,()=>{
 const h=harness([],true);h.run("state.locations=[card('Light:2447')];state.light=[[card('Light:1803')]];state.dark=[[card('Dark:634')]];state.game.botStrategyVersion=5;state.phase=3;state.activeSide='"+side+"';state.game.playerSide='"+side+"';");
 const project=()=>h.run("JSON.stringify((()=>{const p=plannedBotPosition(legalActions(state,'"+side+"'),'"+side+"','balanced',{advisor:true});return {p,advice:V3Advisor.assess(p.view,p.actions,PremiereBot)}})())");
 const snapshot=h.run('JSON.stringify({state,battleSession,quotingForce})'),before=project();
 assert.equal(h.run('JSON.stringify({state,battleSession,quotingForce})'),snapshot);
 h.run("const other=PremiereGame.zones(state,PremiereGame.otherSide('"+side+"'));other.hand=[card('"+(side==='Light'?'Dark:293':'Light:1966')+"')];other.deck.reverse();other.deck=other.deck.map(()=>card('"+(side==='Light'?'Dark:634':'Light:1803')+"'));other.board[0][0].cloudCityStored=[card('Dark:620')];other.board[0][0].salt=[card('Dark:1989')];");
 assert.equal(project(),before);assert.ok(!before.includes('Dark:620'));assert.ok(!before.includes('Dark:1989'));
});
test('real response advice updates, does not choose for the player, and survives save/replay',async()=>{
 const spec={name:'advisor response',format:'premiere-a-new-hope',botVersion:5,phase:1,setup:"locations(['Light:2447']);put('Light',0,'Light:1803');"};
 const h=await savedPosition(spec);const before=h.snapshot();
 assert.ok(h.run('v3AdviceModel(legalActions(state,playerSide())).recommendation'));
 assert.equal(h.snapshot(),before);assert.equal(h.run('v3AdviceModel(legalActions(state,playerSide()))===v3AdviceModel(legalActions(state,playerSide()))'),true);
 assert.ok(h.act({kind:'drain'}));const advice=h.run('JSON.stringify(v3AdviceModel(legalActions(state,playerSide())))');
 assert.match(advice,/window/);assert.notEqual(h.snapshot(),before);
 const reload=await savedPosition(spec,h.saved());assert.equal(reload.run('resumeGameFromUI()'),true);assert.equal(reload.run('currentGame().botStrategyVersion'),5);assert.equal(reload.run('JSON.stringify(v3AdviceModel(legalActions(state,playerSide())))'),advice);
});
test('optional weak actions recommend holding Force; mandatory unknown decisions remain manual',()=>{
 const v=view({phase:2}),weak=a('deploy',0,{cost:50,unpowered:true});const result=advisor.assess(v,[weak,a('advance',1)],bot);
 assert.equal(result.recommendation.kind,'advance');assert.equal(result.unfavorable.index,0);
 const forced=advisor.assess({...v,required:true},[a('unknownChoice')],bot);assert.equal(forced.recommendation,null);assert.equal(forced.required,true);
});

test('real combat advice honors post-initiation shot budgets and exact-three immunity without mutating state',()=>{
 const h=harness([],true);
 h.run("state.locations=[card('Light:2447')];const obi=card('Light:1803');obi.weapons=[card('Light:1813')];obi.attachments=[card('Light:2646')];state.light=[[obi]];state.dark=[[card('Dark:634')]];state.phase=3;state.activeSide='Light';state.game.playerSide='Light';state.game.botStrategyVersion=5;");
 for(const force of [1,8]){
  h.run('state.force=pile("Light",'+force+')');
  const before=h.run('JSON.stringify({state,battleSession,quotingForce})');
  const p=JSON.parse(h.run("JSON.stringify(plannedBotPosition(legalActions(state,'Light'),'Light','balanced',{advisor:true}))"));
  const preview=JSON.parse(h.run("JSON.stringify(battleOpeningPreview('Light',0))"));
  assert.equal(p.view.sites[0].ownWeapons,preview.sides.Light.weapons.length);
  assert.ok(p.view.sites[0].ownImmunity.some(i=>i.atThree),'mask protects against exactly three attrition');
  assert.equal(h.run('JSON.stringify({state,battleSession,quotingForce})'),before);
 }
});

test('an optional action without a known strategic valuation is not labelled a bad move',async()=>{
 const spec={name:'unscored advisor choice',format:'premiere-a-new-hope',botVersion:5,setup:"locations(['Light:2447']);put('Light',0,'Light:1803');"};
 const h=await savedPosition(spec);
 assert.equal(h.run("v3AdviceModel([{kind:'unscoredExpansionChoice',args:[],cost:0}]).unfavorable"),null);
 assert.equal(h.run("v3AdviceModel([{kind:'unscoredExpansionChoice',args:[],cost:0}]).recommendation"),null);
});

test('holding Force is framed as an alternative and does not contradict a recommended attack',async()=>{
 const spec={name:'consistent battle advice',format:'premiere-a-new-hope',botVersion:5,phase:3,setup:"locations(['Light:2447']);put('Light',0,'Light:1803');put('Dark',0,'Dark:2355');"};
 const h=await savedPosition(spec);
 assert.equal(h.run("v3AdviceModel(legalActions(state,playerSide())).recommendation.kind"),'battle');
 const text=h.run("v3AdviceModel(legalActions(state,playerSide())).holdReason");
 assert.match(text,/Alternative/);assert.doesNotMatch(text,/Kein Battle begonnen|rechtfertigt.*nicht|reicht.*nicht/);
});
