import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile,mkdir,writeFile,access} from 'node:fs/promises';
import {resolve,relative,isAbsolute,join} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';

export const SOURCE='swccgpc/swccg-card-json';
export const REVISION='65cd150d20634447a5499d763ac324436158c7a8';
export const INPUT_HASHES=Object.freeze({
 'Light.json':'bff27dcde1cad712c6fce6f3fddc17d062bf25ade60a2720ccc5977adcb38c32',
 'Dark.json':'e153c31cf67846e4536581e59c4975dc6e9d7cc6abf5a4bc6170bedae3163539'
});
const root=fileURLToPath(new URL('../',import.meta.url));
const folder=join(root,'preparations/special-edition');
const serialize=o=>JSON.stringify(o,null,2)+'\n';
const sha=s=>createHash('sha256').update(s).digest('hex');
const json=async path=>JSON.parse(await readFile(path,'utf8'));
export function verifyInput(name,bytes){assert.equal(sha(bytes),INPUT_HASHES[name],name+': ungeprüfte Quelldatei');return JSON.parse(bytes.toString('utf8'));}
async function inputs(){
 const cache=join(root,'dist/special-edition-inputs');await mkdir(cache,{recursive:true});
 return Object.fromEntries(await Promise.all(Object.keys(INPUT_HASHES).map(async name=>{
  const file=join(cache,name);let bytes;
  try{bytes=await readFile(file);}catch(e){if(e.code!=='ENOENT')throw e;const r=await fetch(`https://raw.githubusercontent.com/${SOURCE}/${REVISION}/${name}`,{signal:AbortSignal.timeout(45000)});assert.ok(r.ok,name+': HTTP '+r.status);bytes=Buffer.from(await r.arrayBuffer());verifyInput(name,bytes);await writeFile(file,bytes,{flag:'wx'});}
  return [name,verifyInput(name,bytes)];
 })));
}
export function ruleTags(card){
 const tags=new Set([card.type.toLowerCase()]),text=card.rawSource.front.gametext??'',name=card.name;
 if(card.type==='Objective')tags.add('objective-setup-and-flip');
 if(card.type==='Location'&&/^(?:<>|◊)/.test(name))tags.add('generic-location');
 if(/spaceport/i.test(name))tags.add('spaceport-adjacency');
 if(card.rawSource.front.subType==='Squadron')tags.add('squadron');
 if(/Operative$/.test(name))tags.add('operative');
 if(card.type==='Starship'&&/\bin\b/i.test(name))tags.add('named-permanent-pilot');
 if(/Force drain/i.test(text))tags.add('force-drain-sources');
 if(/captive|captur|freez|frozen/i.test(text))tags.add('captives');
 if(/destiny|forfeit|attrition/i.test(text))tags.add('battle-math');
 if(/react|just |during opponent/i.test(text))tags.add('timing-and-responses');
 return [...tags];
}
export function sourceFor(card){
 const objective=card.type==='Objective',titles=card.name.split(' / ');
 const face=(f,key)=>({title:objective?(titles[key==='front'?0:1]??f.title):f.title,destiny:f.destiny??null,gametext:f.gametext??'',image:f.imageUrl??null,lore:f.lore??null,attributes:Object.fromEntries(Object.entries(f).filter(([k])=>!['title','gametext','imageUrl','lore'].includes(k)))});
 const source={id:card.id,name:card.name,side:card.side,type:card.type,gempId:card.gempId,
  textScope:objective&&card.rawSource.front.gametext===card.rawSource.back?.gametext?'combined-objective-faces':'per-face',
  faces:{front:face(card.rawSource.front,'front'),...(card.rawSource.back?{back:face(card.rawSource.back,'back')}: {})},rulings:card.rawSource.rulings??[]};
 return {...source,sourceHash:sha(serialize(source))};
}
export function buildPreparation(raw,collector){
 const cards=['Light','Dark'].flatMap(side=>raw[side+'.json'].cards.filter(c=>String(c.set)==='7').map(c=>{
  assert.equal(c.side,side);assert.equal(c.legacy,false);assert.ok(c.printings?.some(p=>String(p.set)==='7'));
  return {id:side+':'+c.id,sourceId:c.id,side,set:'7',gempId:c.gempId,name:c.front.title,type:c.front.type,rawSource:c};
 }));
 return artifacts(cards,collector);
}
function artifacts(cards,collector){
 assert.equal(cards.length,324);assert.equal(new Set(cards.map(c=>c.id)).size,324);
 assert.equal(collector.revision,REVISION);assert.equal(collector.edition,'special-edition');
 const byId=new Map(collector.cards.map(c=>[c.id,c]));assert.equal(byId.size,324);
 for(const side of ['Light','Dark'])assert.equal(cards.filter(c=>c.side===side).length,162);
 for(const c of cards){const r=c.rawSource,known=byId.get(c.id);assert.ok(known,c.id);assert.equal(c.id,c.side+':'+r.id);assert.equal(c.side,r.side);assert.equal(String(r.set),'7');assert.equal(r.legacy,false);assert.equal(c.name,r.front.title);assert.equal(c.name,known.name);assert.equal(c.type,r.front.type);assert.equal(c.gempId,r.gempId);assert.equal(c.gempId,known.catalogId);assert.equal(r.front.imageUrl,known.image);assert.equal(r.back?.imageUrl??null,known.backImage);assert.ok(!JSON.stringify(r).includes('"printText"'));}
 const objectives=cards.filter(c=>c.type==='Objective');assert.equal(objectives.length,10);
 for(const c of objectives){assert.equal(c.rawSource.front.destiny,'0');assert.equal(c.rawSource.back.destiny,'7');assert.ok(c.rawSource.back.gametext);}
 const snapshot={schema:1,source:SOURCE,revision:REVISION,edition:'special-edition',set:'7',status:'preparation-only',playable:false,cards};
 const jobs={schema:1,edition:'special-edition',revision:REVISION,status:'awaiting-translation',items:cards.map(sourceFor)};
 const review={schema:1,edition:'special-edition',status:'not-implemented',cards:cards.map(c=>({id:c.id,name:c.name,type:c.type,status:'not-reviewed',tags:ruleTags(c),tests:[]}))};
 const files={'cards.json':snapshot,'translation-jobs.json':jobs,'rule-review.json':review};
 const manifest={schema:1,edition:'special-edition',source:SOURCE,revision:REVISION,inputHashes:INPUT_HASHES,preparedAt:'2026-12-08',playable:false,
  physicalCards:324,bySide:{Light:162,Dark:162},objectives:10,faces:334,translationJobs:324,
  candidateFormat:'premiere-a-new-hope-hoth-dagobah-cloud-city-jabbas-palace-special-edition',candidateSets:['1','2','3','4','5','6','7'],candidatePoolSize:1512,
  files:Object.fromEntries(Object.entries(files).map(([name,value])=>[name,sha(serialize(value))]))};
 return {...files,'manifest.json':manifest};
}
export async function checkPreparation(){
 const collector=await json(join(root,'data/collector-special-edition.json')),snapshot=await json(join(folder,'cards.json'));
 assert.equal(snapshot.source,SOURCE);assert.equal(snapshot.revision,REVISION);assert.equal(snapshot.playable,false);assert.equal(snapshot.status,'preparation-only');
 const expected=artifacts(snapshot.cards,collector);
 for(const[name,value]of Object.entries(expected))assert.deepEqual(await json(join(folder,name)),value,name+': veraltete Vorbereitung');
 return expected;
}
export function validateTranslationResult(jobs,result){
 assert.equal(result.schema,1);assert.equal(result.edition,'special-edition');assert.equal(result.status,'unreviewed');assert.ok(Array.isArray(result.items));
 const known=new Map(jobs.items.map(c=>[c.id,c])),seen=new Set();
 for(const r of result.items){const src=known.get(r.id);assert.ok(src,'Unbekannte Karte '+r.id);assert.ok(!seen.has(r.id),'Doppelte Karte '+r.id);seen.add(r.id);assert.equal(r.sourceHash,src.sourceHash,'Falsche Quellbindung '+r.id);assert.ok(typeof r.explanationDe==='string'&&r.explanationDe.trim(),'Erklärung fehlt '+r.id);if(src.type==='Objective')for(const face of ['front','back'])assert.ok(typeof r.faces?.[face]==='string'&&r.faces[face].trim(),'Objective-Seite fehlt '+r.id);assert.ok(!Object.hasOwn(r,'printText'),'Keine Drucktranskriptionen übernehmen');}
 return {accepted:seen.size,remaining:jobs.items.length-seen.size,readyForIndependentReview:true};
}
export async function exportJolnir(output){
 const target=resolve(output),within=relative(root,target);
 assert.ok(isAbsolute(within)||within==='..'||within.startsWith('..\\')||within.startsWith('../'),'JOLNIR-Arbeitsdaten müssen außerhalb des Repositorys liegen');
 const prepared=await checkPreparation();await mkdir(target,{recursive:true});
 const files={'source-manifest.json':prepared['manifest.json'],'translation-jobs.json':prepared['translation-jobs.json'],
  'glossary.json':{schema:1,terms:{'Force drain':'Force Drain','deploy':'ausspielen / Deploy','retrieve':'Force zurückholen','may':'darf (freiwillig)','must':'muss (verpflichtend)','Objective':'Objective / Zielkarte','flip':'auf die andere Seite drehen','control':'Kontrolle','presence':'Presence','Forfeit':'Forfeit-Wert','attrition':'Attrition'},rules:['Kartennamen und IDs nicht übersetzen.','Zahlen, Vergleiche, Zeitfenster und Kosten exakt erhalten.','Gametext ist öffentliches PC-Referenzmaterial, kein geprüfter Originaldruck.','Bei combined-objective-faces enthält jedes Quellfeld beide Seiten; nicht als reinen Seitentext behandeln.','Keine vorhandenen Premiere-Prüfdateien öffnen.']},
  'result-template.json':{schema:1,edition:'special-edition',status:'unreviewed',items:[]}};
 for(let i=0;i<prepared['translation-jobs.json'].items.length;i+=25)files['batch-'+String(i/25+1).padStart(3,'0')+'.json']={schema:1,edition:'special-edition',items:prepared['translation-jobs.json'].items.slice(i,i+25)};
 const hashes={};for(const[name,value]of Object.entries(files)){const text=serialize(value),file=join(target,name);try{await access(file);assert.equal(await readFile(file,'utf8'),text,'Vorhandene Übergabedatei erhalten: '+name);}catch(e){if(e.code!=='ENOENT')throw e;await writeFile(file,text,{flag:'wx'});}hashes[name]=sha(text);}
 const handoff={schema:1,edition:'special-edition',jobs:324,batches:13,objectives:10,faces:334,files:hashes};
 const file=join(target,'handoff-manifest.json');try{assert.deepEqual(await json(file),handoff);}catch(e){if(e.code!=='ENOENT')throw e;await writeFile(file,serialize(handoff),{flag:'wx'});}
 return {target,jobs:324,batches:13,objectives:10,faces:334};
}
async function main(args){
 if(args[0]==='--validate-jolnir'&&args.length===2){console.log(serialize(validateTranslationResult((await checkPreparation())['translation-jobs.json'],await json(resolve(args[1])))));return;}
 if(args[0]==='--export-jolnir'&&args.length===2){console.log(serialize(await exportJolnir(args[1])));return;}
 assert.ok(args.length===1&&['--build','--check','--verify-source'].includes(args[0]),'Aufruf: --build | --check | --verify-source | --export-jolnir VERZEICHNIS | --validate-jolnir DATEI');
 if(args[0]==='--check')await checkPreparation();
 else {const built=buildPreparation(await inputs(),await json(join(root,'data/collector-special-edition.json')));if(args[0]==='--build'){await mkdir(folder,{recursive:true});for(const[name,value]of Object.entries(built))await writeFile(join(folder,name),serialize(value));}else for(const[name,value]of Object.entries(built))assert.deepEqual(await json(join(folder,name)),value,name+': abweichende öffentliche Quelle');}
 console.log('Special Edition: 324 Karten, 162 je Seite, 10 Objectives, 334 Gesichter; vorbereitet, nicht spielbar freigegeben.');
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url)main(process.argv.slice(2)).catch(e=>{console.error(e);process.exitCode=1;});
