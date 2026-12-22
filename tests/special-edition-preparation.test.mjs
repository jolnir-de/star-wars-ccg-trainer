import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,mkdtemp,rm,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {checkPreparation,verifyInput,validateTranslationResult,exportJolnir} from '../scripts/prepare-special-edition.mjs';
import {buildWeb} from '../scripts/build-web.mjs';
const prepared=await checkPreparation(),jobs=prepared['translation-jobs.json'];
const submission=(items=[])=>({schema:1,edition:'special-edition',status:'unreviewed',items});

test('Special Edition preparation retains 324 physical cards and both faces of ten Objectives without release',()=>{
 const m=prepared['manifest.json'];assert.equal(m.physicalCards,324);assert.equal(m.faces,334);assert.equal(m.objectives,10);assert.equal(m.playable,false);assert.equal(m.candidatePoolSize,1512);assert.equal(prepared['rule-review.json'].cards.filter(c=>c.status==='not-reviewed').length,324);
});
test('Objective jobs explicitly retain combined reference text and the two distinct face identities',()=>{
 const objectives=jobs.items.filter(c=>c.type==='Objective');assert.equal(objectives.length,10);for(const j of objectives){assert.equal(j.textScope,'combined-objective-faces');assert.equal(j.faces.front.gametext,j.faces.back.gametext);assert.notEqual(j.faces.front.title,j.faces.back.title);assert.equal(j.faces.front.destiny,'0');assert.equal(j.faces.back.destiny,'7');assert.notEqual(j.faces.front.image,j.faces.back.image);}
});
test('Unverified public downloads and unsupported inputs are rejected',()=>{assert.throws(()=>verifyInput('Light.json',Buffer.from('{}')));assert.throws(()=>verifyInput('unknown.json',Buffer.from('{}')));});
test('Translation results require current source bindings and unique known card IDs',()=>{
 const source=jobs.items.find(c=>c.type!=='Objective'),row={id:source.id,sourceHash:source.sourceHash,explanationDe:'Entwurf zur unabhängigen Prüfung.'};assert.equal(validateTranslationResult(jobs,submission([row])).remaining,323);
 for(const items of [[row,row],[{...row,id:'Light:unknown'}],[{...row,sourceHash:'obsolete'}],[{...row,explanationDe:''}],[{...row,printText:'not allowed'}]])assert.throws(()=>validateTranslationResult(jobs,submission(items)));
 assert.throws(()=>validateTranslationResult(jobs,{...submission([row]),status:'approved'}));
});
test('Both Objective explanations are required and valid drafts remain awaiting independent review',()=>{
 const source=jobs.items.find(c=>c.type==='Objective'),row={id:source.id,sourceHash:source.sourceHash,explanationDe:'Gesamterklärung.'};assert.throws(()=>validateTranslationResult(jobs,submission([row])));const r=validateTranslationResult(jobs,submission([{...row,faces:{front:'Aufbau.',back:'Nach dem Wechsel.'}}]));assert.deepEqual(r,{accepted:1,remaining:323,readyForIndependentReview:true});
});
test('JOLNIR exports remain outside the repository and preserve existing files',async()=>{
 await assert.rejects(exportJolnir(fileURLToPath(new URL('../preparations/special-edition',import.meta.url))));
 const dir=await mkdtemp(join(tmpdir(),'swccg-se-export-'));try{const first=await exportJolnir(dir);assert.equal(first.jobs,324);assert.equal(first.batches,13);await exportJolnir(dir);await writeFile(join(dir,'batch-001.json'),'existing work');await assert.rejects(exportJolnir(dir));assert.equal(await readFile(join(dir,'batch-001.json'),'utf8'),'existing work');}finally{const p=resolve(dir);assert.ok(p.startsWith(resolve(tmpdir())+sep)&&p.includes('swccg-se-export-'));await rm(p,{recursive:true});}
});
test('Preparation and translation jobs stay outside runtime; Special Edition runtime assets are V3-only',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'swccg-se-build-'));try{const release=await buildWeb(dir,{legacyV2:true});assert.ok(!release.files.some(f=>/^(?:engine|data)\/special-edition[.\/-]|^preparations\/|translation-jobs/.test(f.path)));const registry=JSON.parse(await readFile(new URL('../data/editions.json',import.meta.url)));assert.equal(registry.editions.find(e=>e.id==='special-edition').playable,false);for(const entry of ['v2.html','v3.html'])assert.ok(!(await readFile(join(dir,entry),'utf8')).includes('preparations/'));}finally{const p=resolve(dir);assert.ok(p.startsWith(resolve(tmpdir())+sep)&&p.includes('swccg-se-build-'));await rm(p,{recursive:true});}
});
