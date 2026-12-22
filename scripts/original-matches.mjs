import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {writeFileSync,readFileSync,mkdirSync,readdirSync} from 'node:fs';
import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads';
import {harness} from '../tests/support/original-harness.mjs';
import {playBotMatch} from '../tests/support/v3-bot-match.mjs';
if(isMainThread&&!process.argv.includes('--check'))mkdirSync(new URL('../dist/',import.meta.url),{recursive:true});
const payload=JSON.parse(readFileSync(new URL('../v3/data/original-decks.json',import.meta.url),'utf8'));
const debug=process.argv.includes('--debug')||!!workerData?.debug;
const only=process.argv.find(a=>a.startsWith('--only='));if(only&&!debug)throw Error('--only ist nur mit --debug erlaubt');
const indices=only?[...new Set(only.slice(7).split(',').map(Number))]:Array.from({length:8},(_,i)=>i);if(!indices.length||indices.some(i=>!Number.isInteger(i)||i<0||i>7))throw Error('Ungültige Paarung für --only');
const debugStem='original-match-debug'+(only?'-'+indices.join('-'):'');
const reportPath=new URL(debug?'../dist/'+debugStem+'-report.json':'../docs/original-matches.json',import.meta.url);
const progressPath=new URL(debug?'../dist/'+debugStem+'-progress.json':'../dist/original-match-progress.json',import.meta.url);
const resultsPath=new URL(debug?'../dist/'+debugStem+'-results.json':'../dist/original-matches.json',import.meta.url);
const sourceFiles=['v3/engine/','v3/data/'].flatMap(dir=>readdirSync(new URL('../'+dir,import.meta.url)).filter(n=>/\.(?:js|json)$/.test(n)).map(n=>dir+n)).concat(['tests/support/v3-bot-match.mjs','tests/support/original-harness.mjs','scripts/original-matches.mjs']).sort();
function fingerprint(){return createHash('sha256').update(sourceFiles.map(p=>p+':'+createHash('sha256').update(readFileSync(new URL('../'+p,import.meta.url),'utf8').replaceAll('\r\n','\n')).digest('hex')).join('\n')).digest('hex');}
function captureUnfinishedState(h){return h.run("JSON.stringify({state,battleSession,setupDecks,initialIds:globalThis.originalMatchInitialIds,currentIds:globalThis.originalMatchInventoryIds},(_key,value)=>value instanceof Map?{__originalSnapshotType:'Map',entries:[...value]}:value instanceof Set?{__originalSnapshotType:'Set',values:[...value]}:value)");}
function saveUnfinishedState(message){if(!message.unfinishedSnapshot)return;const name=(debug?debugStem+'-unfinished-state-':'original-match-unfinished-state-')+message.index+'.json';writeFileSync(new URL('../dist/'+name,import.meta.url),message.unfinishedSnapshot);message.unfinishedSnapshot=name;console.log('Originalpaarung '+message.index+' ohne Sieger: Zustand in dist/'+name+' gesichert.');}
if(isMainThread&&process.argv.includes('--check')){const report=JSON.parse(readFileSync(reportPath,'utf8'));if(!debug)assert.equal(report.sourceFingerprint,fingerprint());const expected=debug?(report.expectedMatches??8):8;assert.equal(report.matches.length,expected);assert.ok(report.matches.every(m=>m.winner&&m.cards>=120&&m.cards<=142));assert.equal(new Set(report.matches.map(m=>m.light)).size,expected);assert.equal(new Set(report.matches.map(m=>m.dark)).size,expected);console.log(debug?expected+' vollständige Original-Debugpartien bestätigt; kein offizieller Abschlussbericht.':'8 vollständige Original-Partien mit allen 16 Decks und aktueller Quell-Prüfsumme bestätigt.');}
else if(!isMainThread){
 const h=harness(),run=h.run.bind(h);h.run=(code,...args)=>run(code.replace('stats.steps%250',debug?'stats.steps%10':'stats.steps%50').replaceAll('const ids=inventory();','const ids=inventory();globalThis.originalMatchInitialIds??=ids.slice();globalThis.originalMatchInventoryIds=ids.slice();').replace('qaMatchTick({seed:q.seed,steps:stats.steps,phase:state.phase,turn:state.turn});',"qaMatchTick({seed:q.seed,steps:stats.steps,phase:state.phase,turn:state.turn,life:{Light:PremiereGame.lifeForce(state,'Light'),Dark:PremiereGame.lifeForce(state,'Dark')},pending:state.pendingCardView?.mode,response:PremiereGame.responseWindow(state.game)?.kind,battles:stats.battles,drains:stats.drains,deploys:stats.deploys});"),...args);h.set('originalDecks',payload);
 const rows=JSON.parse(h.run("JSON.stringify((()=>{const sides=originalDecks.formats[OriginalRules.FORMAT],decks=PremiereData.readThemedDecks({schema:1,decks:sides},catalog,{format:OriginalRules.FORMAT,cardRulesVersion:40});return Object.fromEntries(PremiereGame.sides.map(side=>[side,decks[side.toLowerCase()].map(e=>({format:OriginalRules.FORMAT,id:e.deck.theme.id,deck:e.deck}))]));})())"));
 parentPort.on('message',job=>{
  try{h.run('globalThis.originalMatchInitialIds=null;globalThis.originalMatchInventoryIds=[];');const pair={Light:rows.Light[job.index],Dark:rows.Dark[(job.index+3)%8]},match=playBotMatch(h,pair,{seed:4013+job.index,player:job.index%2?'Dark':'Light',style:['balanced','defensive','offensive'][job.index%3],rulesVersion:40,timeout:1200000,onProgress:progress=>parentPort.postMessage({index:job.index,progress})});parentPort.postMessage({index:job.index,match,...(!match.winner?{unfinishedSnapshot:captureUnfinishedState(h)}:{})});}
  catch(e){let snapshot=null,summary=null;if(debug){try{summary=JSON.parse(h.run("JSON.stringify({turn:state?.turn,phase:state?.phase,activeSide:state?.activeSide,steps:state?.game?.actions?.length,pending:state?.pendingCardView?.mode,response:PremiereGame.responseWindow(state?.game)?.kind,lastActions:state?.game?.actions?.slice(-10)})"));}catch{}try{snapshot=h.run('JSON.stringify({state,battleSession,setupDecks,initialIds:globalThis.originalMatchInitialIds,currentIds:globalThis.originalMatchInventoryIds})');}catch{}}parentPort.postMessage({index:job.index,error:e.stack,summary,snapshot});}
 });
}else{
 const startedAt=new Date().toISOString(),sourceFingerprint=fingerprint(),workers=[],results=[],progress={},jobs=indices.map(index=>({index}));
 if(debug)console.log('Original Debuglauf gestartet '+startedAt+'; '+indices.length+' Paarungen, bis zu 2 Worker, nur dist-Ausgaben.');
 try{
  await Promise.all(Array.from({length:Math.min(2,indices.length)},()=>new Promise((resolve,reject)=>{
   const worker=new Worker(new URL(import.meta.url),{workerData:{debug}});workers.push(worker);
   const next=()=>{const job=jobs.shift();if(job)worker.postMessage(job);else resolve();};
   worker.on('error',reject);worker.on('message',message=>{saveUnfinishedState(message);if(message.progress){progress[message.progress.seed]={index:message.index,...message.progress};writeFileSync(progressPath,JSON.stringify({debug,startedAt,results,progress},null,2));console.log((debug?'Debugpaarung ':'Originalpaarung ')+message.index+' Fortschritt: '+JSON.stringify(message.progress));return;}if(message.error){if(!debug){reject(Error(message.error));return;}if(message.snapshot){const name=debugStem+'-state-'+message.index+'.json';writeFileSync(new URL('../dist/'+name,import.meta.url),message.snapshot);message.snapshot=name;}console.log('Debugpaarung '+message.index+': '+message.error.split('\n')[0]+' '+JSON.stringify(message.summary));}else console.log((debug?'Debugpaarung ':'Originalpaarung ')+message.index+' beendet: '+JSON.stringify(message.match));results.push(message);writeFileSync(progressPath,JSON.stringify({debug,startedAt,results,progress},null,2));next();});next();
  })));
  writeFileSync(resultsPath,JSON.stringify(results,null,2));
  if(debug){const endFingerprint=fingerprint(),matches=results.filter(r=>r.match).sort((a,b)=>a.index-b.index).map(r=>r.match),errors=results.filter(r=>r.error),unfinished=matches.filter(m=>!m.winner||m.cards<120||m.cards>142);writeFileSync(reportPath,JSON.stringify({schema:1,debug:true,expectedMatches:indices.length,startedAt,finishedAt:new Date().toISOString(),sourceFingerprint,endFingerprint,sourceChanged:endFingerprint!==sourceFingerprint,matches,errors},null,2)+'\n');console.log('Original Debuglauf: '+matches.filter(m=>m.winner).length+'/'+indices.length+' beendet, '+errors.length+' Fehler, '+unfinished.length+' unvollständige Partien; kein offizieller Report.');if(errors.length||unfinished.length)process.exitCode=1;}
  else{
  if(results.some(r=>!r.match.winner||(r.match.cards<120||r.match.cards>142)))throw Error('Original match did not finish normally: '+JSON.stringify(results.filter(r=>!r.match?.winner||r.match.cards<120||r.match.cards>142)));
  assert.equal(fingerprint(),sourceFingerprint,'Quellen während des Testspiels geändert');
  writeFileSync(reportPath,JSON.stringify({schema:1,sourceFingerprint,method:'Acht vollständige Partien mit allen 16 Themendecks, wechselnden Spielerseiten, drei Bot-Stilen und Prüfung von 120 Karten zuzüglich regelgerechter Zusatzkarten vor jeder Aktion.',matches:results.sort((a,b)=>a.index-b.index).map(r=>r.match)},null,2)+'\n');
  console.log('8 vollständige Original-Partien, 16 Decks, 120 Karten plus Zusatzstapel.');
  }
 }finally{await Promise.all(workers.map(w=>w.terminate()));}
}
