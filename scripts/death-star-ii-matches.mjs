import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {writeFileSync,readFileSync,mkdirSync,readdirSync} from 'node:fs';
import {Worker,isMainThread,parentPort} from 'node:worker_threads';
import {harness} from '../tests/support/death-star-ii-harness.mjs';
import {playBotMatch} from '../tests/support/v3-bot-match.mjs';
if(isMainThread&&!process.argv.includes('--check'))mkdirSync(new URL('../dist/',import.meta.url),{recursive:true});
const payload=JSON.parse(readFileSync(new URL('../v3/data/death-star-ii-decks.json',import.meta.url),'utf8'));
const reportPath=new URL('../docs/death-star-ii-matches.json',import.meta.url);
const sourceFiles=['v3/engine/','v3/data/'].flatMap(dir=>readdirSync(new URL('../'+dir,import.meta.url)).filter(n=>/\.(?:js|json)$/.test(n)).map(n=>dir+n)).concat(['tests/support/v3-bot-match.mjs','tests/support/death-star-ii-harness.mjs','scripts/death-star-ii-matches.mjs']).sort();
function fingerprint(){return createHash('sha256').update(sourceFiles.map(p=>p+':'+createHash('sha256').update(readFileSync(new URL('../'+p,import.meta.url),'utf8').replaceAll('\r\n','\n')).digest('hex')).join('\n')).digest('hex');}
if(isMainThread&&process.argv.includes('--check')){const report=JSON.parse(readFileSync(reportPath,'utf8'));assert.equal(report.sourceFingerprint,fingerprint());assert.equal(report.matches.length,8);assert.ok(report.matches.every(m=>m.winner&&m.cards===120));assert.equal(new Set(report.matches.map(m=>m.light)).size,8);assert.equal(new Set(report.matches.map(m=>m.dark)).size,8);console.log('8 vollständige DeathStarII-Partien mit allen 16 Decks und aktueller Quell-Prüfsumme bestätigt.');}
else if(!isMainThread){
 const h=harness(),run=h.run.bind(h);h.run=(code,...args)=>run(code.replace('stats.steps%250','stats.steps%50'),...args);h.set('enDecks',payload);
 const rows=JSON.parse(h.run("JSON.stringify((()=>{const sides=enDecks.formats[DeathStarIIRules.FORMAT],decks=PremiereData.readThemedDecks({schema:1,decks:sides},catalog,{format:DeathStarIIRules.FORMAT,cardRulesVersion:38});return Object.fromEntries(PremiereGame.sides.map(side=>[side,decks[side.toLowerCase()].map(e=>({format:DeathStarIIRules.FORMAT,id:e.deck.theme.id,deck:e.deck}))]));})())"));
 parentPort.on('message',job=>{
  try{const pair={Light:rows.Light[job.index],Dark:rows.Dark[(job.index+3)%8]},match=playBotMatch(h,pair,{seed:2713+job.index,player:job.index%2?'Dark':'Light',style:['balanced','defensive','offensive'][job.index%3],rulesVersion:38,timeout:1200000,onProgress:progress=>parentPort.postMessage({progress})});parentPort.postMessage({index:job.index,match});}
  catch(e){parentPort.postMessage({index:job.index,error:e.stack});}
 });
}else{
 const sourceFingerprint=fingerprint(),workers=[],results=[],progress={},jobs=Array.from({length:8},(_,index)=>({index}));
 try{
  await Promise.all(Array.from({length:2},()=>new Promise((resolve,reject)=>{
   const worker=new Worker(new URL(import.meta.url));workers.push(worker);
   const next=()=>{const job=jobs.shift();if(job)worker.postMessage(job);else resolve();};
   worker.on('error',reject);worker.on('message',message=>{if(message.progress){progress[message.progress.seed]=message.progress;writeFileSync(new URL('../dist/death-star-ii-match-progress.json',import.meta.url),JSON.stringify({results,progress},null,2));return;}if(message.error){reject(Error(message.error));return;}results.push(message);writeFileSync(new URL('../dist/death-star-ii-match-progress.json',import.meta.url),JSON.stringify({results,progress},null,2));next();});next();
  })));
  writeFileSync(new URL('../dist/death-star-ii-matches.json',import.meta.url),JSON.stringify(results,null,2));
  if(results.some(r=>!r.match.winner||r.match.cards!==120))throw Error('At least one DeathStarII match did not finish normally');
  assert.equal(fingerprint(),sourceFingerprint,'Quellen während des Testspiels geändert');
  writeFileSync(reportPath,JSON.stringify({schema:1,sourceFingerprint,method:'Acht vollständige Partien mit allen 16 Themendecks, wechselnden Spielerseiten, drei Bot-Stilen und Prüfung von 120 physischen Karten vor jeder Aktion.',matches:results.sort((a,b)=>a.index-b.index).map(r=>r.match)},null,2)+'\n');
  console.log('8 vollständige DeathStarII-Partien, 16 Decks, jeweils 120 Karten.');
 }finally{await Promise.all(workers.map(w=>w.terminate()));}
}
