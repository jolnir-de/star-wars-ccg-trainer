import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {resolve,join,relative,isAbsolute} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {SOURCE,REVISION,INPUT_HASHES,verifyInput,sourceFor} from './prepare-special-edition.mjs';
import data from '../v3/engine/premiere-data.js';
export {verifyInput};
const root=fileURLToPath(new URL('../',import.meta.url));
const json=async path=>JSON.parse(await readFile(path,'utf8'));
const serialize=value=>JSON.stringify(value,null,2)+'\n';

export function buildEndorSnapshot(inputs,collector){
 const records=['Light','Dark'].flatMap(side=>inputs[side+'.json'].cards.filter(c=>String(c.set)==='8').map(c=>{
  assert.equal(c.side,side);assert.equal(c.legacy,false);assert.ok(c.printings?.some(p=>String(p.set)==='8'));
  const source=sourceFor({id:side+':'+c.id,name:c.front.title,side,type:c.front.type,gempId:c.gempId,rawSource:c});
  return {id:source.id,sourceId:c.id,side,set:'8',gempId:c.gempId,rawFront:c.front,...(c.back?{rawBack:c.back}:{}),...(c.personas?{personas:c.personas}:{}),sourceRulings:c.rulings??[],sourceHash:source.sourceHash};
 }));
 const snapshot={schema:2,source:SOURCE,revision:REVISION,edition:'8',cards:records};
 checkEndorSnapshot(snapshot,collector);return snapshot;
}
export function checkEndorSnapshot(snapshot,collector){
 assert.equal(snapshot.schema,2);assert.equal(snapshot.source,SOURCE);assert.equal(snapshot.revision,REVISION);assert.equal(snapshot.edition,'8');
 assert.equal(collector.edition,'endor');assert.equal(collector.revision,REVISION);
 assert.equal(snapshot.cards.length,180);assert.equal(new Set(snapshot.cards.map(c=>c.id)).size,180);assert.equal(new Set(snapshot.cards.map(c=>c.gempId)).size,180);
 assert.equal(collector.cards.length,180);const byId=new Map(collector.cards.map(c=>[c.id,c]));
 for(const side of ['Light','Dark'])assert.equal(snapshot.cards.filter(c=>c.side===side).length,90);
 for(const c of snapshot.cards){const known=byId.get(c.id);assert.ok(known,c.id);assert.equal(c.id,c.side+':'+c.sourceId);assert.equal(c.set,'8');assert.equal(c.rawFront.title,known.name);assert.equal(c.rawFront.type,known.type);assert.equal(c.gempId,known.catalogId);assert.equal(c.rawFront.imageUrl,known.image);assert.equal(c.rawBack?.imageUrl??null,known.backImage);assert.match(c.sourceHash,/^[a-f0-9]{64}$/);assert.equal(c.printText,undefined);
  assert.equal(c.sourceHash,sourceFor({id:c.id,name:c.rawFront.title,side:c.side,type:c.rawFront.type,gempId:c.gempId,rawSource:{front:c.rawFront,back:c.rawBack,rulings:c.sourceRulings??[]}}).sourceHash,c.id+': abweichende öffentliche Quelle');}
 const objectives=snapshot.cards.filter(c=>c.rawFront.type==='Objective');assert.equal(objectives.length,2);
 for(const c of objectives){assert.equal(c.rawFront.destiny,'0');assert.equal(c.rawBack.destiny,'7');assert.ok(c.rawBack.gametext);}
 if(snapshot.cards.some(c=>c.explanationDe!=null))for(const c of snapshot.cards){assert.ok(typeof c.explanationDe==='string'&&c.explanationDe.trim(),'Erklärung fehlt '+c.id);if(c.rawBack)for(const face of ['front','back'])assert.ok(typeof c.faceExplanationsDe?.[face]==='string'&&c.faceExplanationsDe[face].trim(),'Objective-Seite fehlt '+c.id);}
 data.readCatalog(snapshot,'8');
 return {cards:180,bySide:{Light:90,Dark:90},objectives:2,faces:182};
}
export async function loadEndorInputs(cache=join(root,'dist/endor-inputs')){
 const result={};for(const name of Object.keys(INPUT_HASHES)){
  let bytes;try{bytes=await readFile(join(cache,name));}catch(e){if(e.code!=='ENOENT')throw e;const response=await fetch(`https://raw.githubusercontent.com/${SOURCE}/${REVISION}/${name}`,{signal:AbortSignal.timeout(45000)});assert.ok(response.ok,name+': HTTP '+response.status);bytes=Buffer.from(await response.arrayBuffer());verifyInput(name,bytes);await mkdir(cache,{recursive:true});await writeFile(join(cache,name),bytes,{flag:'wx'});}
  result[name]=verifyInput(name,bytes);
 }return result;
}
export function endorTranslationJobs(snapshot){
 return {schema:1,edition:'endor',source:snapshot.source,revision:snapshot.revision,items:snapshot.cards.map(c=>({id:c.id,sourceHash:c.sourceHash,name:c.rawFront.title,side:c.side,gempId:c.gempId,gametext:c.rawFront.gametext,rulings:c.sourceRulings,...(c.rawBack?{objective:true,backGametext:c.rawBack.gametext}:{}),image:c.rawFront.imageUrl,...(c.rawBack?{backImage:c.rawBack.imageUrl}:{})}))};
}
export function validateEndorTranslationResult(snapshot,result,{reviewed=false}={}){
 assert.equal(result.schema,1);assert.equal(result.edition,'endor');assert.equal(result.status,reviewed?'text_review_complete_with_executable_rule_hold':'unreviewed');
 if(reviewed){assert.equal(result.independentTextReview,true);assert.equal(result.independentEngineApproval,false);assert.match(result.sourceResultSha256,/^[a-f0-9]{64}$/);assert.ok(result.completedAt);}
 assert.ok(Array.isArray(result.items));assert.equal(result.items.length,snapshot.cards.length,'180 Erklärungen erforderlich');const known=new Map(snapshot.cards.map(c=>[c.id,c])),seen=new Set();let faces=0;
 for(const item of result.items){const source=known.get(item.id);assert.ok(source,'Unbekannte Karte '+item.id);assert.ok(!seen.has(item.id),'Doppelte Karte '+item.id);seen.add(item.id);assert.equal(item.sourceHash,source.sourceHash,'Falsche Quellbindung '+item.id);assert.ok(typeof item.explanationDe==='string'&&item.explanationDe.trim(),'Erklärung fehlt '+item.id);assert.ok(!Object.hasOwn(item,'printText'),'Keine Drucktranskriptionen übernehmen');
  if(reviewed)assert.ok(['independently_reviewed_text','reviewed_literal_rule_unresolved'].includes(item.status),'Ungeprüfter Text '+item.id);
  if(source.rawBack)for(const face of ['front','back']){assert.ok(typeof item.faces?.[face]==='string'&&item.faces[face].trim(),'Objective-Seite fehlt '+item.id);faces++;}
 }
 return {items:seen.size,objectiveFaces:faces,reviewed,ruleHolds:result.ruleHolds??[]};
}
export function applyEndorExplanations(snapshot,review){
 validateEndorTranslationResult(snapshot,review,{reviewed:true});const byId=new Map(review.items.map(item=>[item.id,item]));
 return {...snapshot,cards:snapshot.cards.map(card=>{const item=byId.get(card.id);return {...card,explanationDe:item.explanationDe,...(card.rawBack?{faceExplanationsDe:{...item.faces}}:{}),explanationReview:{status:item.status,reviewedAt:review.completedAt,sourceResultSha256:review.sourceResultSha256}};})};
}
export function applyEndorSourceCorrections(snapshot,report){
 assert.equal(report.schema,1);assert.equal(report.sourceRevision,REVISION);assert.equal(report.independentImageReview,true);const known=new Map(snapshot.cards.map(c=>[c.id,c])),seen=new Set();assert.equal(report.corrections.length,2);
 const updates=new Map(report.corrections.map(c=>{const original=known.get(c.id);assert.ok(original&&!seen.has(c.id),'Unbekannte oder doppelte Korrektur '+c.id);seen.add(c.id);assert.equal(c.sourceHash,original.sourceHash,'Falsche Quellbindung '+c.id);assert.equal(c.rawTextSha256,createHash('sha256').update(original.rawFront.gametext).digest('hex'),'Abweichender Rohtext '+c.id);assert.ok(original.rawFront.gametext.includes(c.rawPhrase));assert.equal(c.activeText,original.rawFront.gametext.replace(c.rawPhrase,c.confirmedPhrase));return [c.id,c];}));
 const updated={...snapshot,cards:snapshot.cards.map(card=>{const correction=updates.get(card.id);return !correction?card:{...card,activeText:correction.activeText,sourceCorrection:{kind:'public-card-image-clarification',sourceHash:card.sourceHash,sourceUrl:correction.sourceUrl,imageSha256:correction.imageSha256,note:correction.note}};})};data.readCatalog(updated,'8');return updated;
}
export function endorRuleSources(snapshot){
 const normalized=new Map(data.readCatalog(snapshot,'8').map(c=>[c.id,c]));return snapshot.cards.map(c=>{const card=normalized.get(c.id);return {id:c.id,sourceHash:c.sourceHash,sources:[...(card.objectiveFaces?Object.entries(card.objectiveFaces).map(([key,face])=>({key,text:face.gametext})):[{key:'front',text:card.gametext}]),...c.sourceRulings.map((text,i)=>({key:'ruling:'+i,text}))]};});
}
export function validateEndorRuleAudit(snapshot,audit,{requireComplete=true}={}){
 assert.equal(audit.schema,1);assert.equal(audit.edition,'endor');assert.equal(audit.sourceRevision,snapshot.revision);assert.equal(audit.cards.length,snapshot.cards.length,'180 Audit-Datensätze erforderlich');const known=new Map(endorRuleSources(snapshot).map(c=>[c.id,c])),seen=new Set();let verified=0,blocked=0;
 const evidence=(paths,kind,id)=>{assert.ok(Array.isArray(paths));for(const path of paths){assert.match(path,kind==='module'?/^v3\/engine\/[\w-]+\.js$/:/^tests\/[\w-]+\.test\.mjs$/,'Ungültiger Nachweispfad '+id);assert.ok(existsSync(join(root,path)),'Nachweis fehlt '+path);}if(requireComplete)assert.ok(paths.length,'Kein Nachweis '+id);};
 for(const card of audit.cards){const source=known.get(card.id);assert.ok(source&&!seen.has(card.id),'Unbekannte oder doppelte Audit-ID '+card.id);seen.add(card.id);assert.equal(card.sourceHash,source.sourceHash,'Falsche Quellbindung '+card.id);assert.ok(['verified','pending-audit','source-blocked'].includes(card.status));if(card.status==='verified')verified++;if(card.status==='source-blocked')blocked++;
  if(requireComplete)assert.equal(card.status,'verified',card.id+' nicht freigegeben');evidence(card.modules,'module',card.id);evidence(card.tests,'test',card.id);assert.ok(Array.isArray(card.clauses)&&card.clauses.length,'Klauseln fehlen '+card.id);
  const keys=new Set();for(const clause of card.clauses){assert.ok(clause.key&&!keys.has(clause.key),'Doppelte Klausel '+card.id);keys.add(clause.key);assert.ok(source.sources.some(s=>s.key===clause.sourceKey),'Unbekannter Quellabschnitt '+card.id);assert.ok(typeof clause.text==='string'&&clause.text.trim());if(requireComplete){assert.equal(clause.status,'verified',card.id+' Klausel nicht freigegeben');evidence(clause.modules,'module',card.id);evidence(clause.tests,'test',card.id);}}
  for(const section of source.sources)assert.equal(card.clauses.filter(c=>c.sourceKey===section.key).map(c=>c.text).join(' ').replace(/\s+/g,' ').trim(),section.text.replace(/\s+/g,' ').trim(),'Unvollständige Klauselabdeckung '+card.id+' '+section.key);
 }
 if(requireComplete)assert.equal((audit.ruleHolds??[]).length,0,'Quellenfälle nicht freigegeben');return {cards:seen.size,verified,sourceBlocked:blocked,pending:seen.size-verified-blocked,complete:verified===seen.size&&!audit.ruleHolds?.length,releaseApproval:false};
}
async function main(args){
 const action=args[0],cacheAt=args.indexOf('--input-cache');assert.ok(['--build','--check','--verify-source','--export-jolnir','--validate-jolnir','--apply-reviewed','--apply-corrections','--audit-status','--check-rule-audit'].includes(action),'Aufruf: --build | --check | --verify-source [--input-cache VERZEICHNIS] | --export-jolnir VERZEICHNIS | --validate-jolnir DATEI | --apply-reviewed DATEI | --apply-corrections DATEI | --audit-status | --check-rule-audit');
 const collector=await json(join(root,'data/collector-endor.json')),file=join(root,'v3/data/endor.json');
 if(['--audit-status','--check-rule-audit'].includes(action)){assert.equal(args.length,1);const snapshot=await json(file);checkEndorSnapshot(snapshot,collector);console.log(serialize(validateEndorRuleAudit(snapshot,await json(join(root,'docs/endor-rule-audit.json')),{requireComplete:action==='--check-rule-audit'})));return;}
 if(['--export-jolnir','--validate-jolnir','--apply-reviewed','--apply-corrections'].includes(action)){
  assert.equal(args.length,2);const snapshot=await json(file);checkEndorSnapshot(snapshot,collector);
  if(action==='--export-jolnir'){const output=resolve(args[1]),rel=relative(root,output);assert.ok(rel.startsWith('..')||isAbsolute(rel),'Übergabe muss außerhalb des Repositorys liegen');await mkdir(output);await writeFile(join(output,'translation-jobs.json'),serialize(endorTranslationJobs(snapshot)),{flag:'wx'});await writeFile(join(output,'result-template.json'),serialize({schema:1,edition:'endor',status:'unreviewed',items:[]}),{flag:'wx'});console.log(output);return;}
  const result=await json(resolve(args[1]));if(action==='--validate-jolnir'){console.log(serialize(validateEndorTranslationResult(snapshot,result)));return;}
  const updated=action==='--apply-corrections'?applyEndorSourceCorrections(snapshot,result):applyEndorExplanations(snapshot,result);checkEndorSnapshot(updated,collector);await writeFile(file,serialize(updated));console.log(serialize({items:updated.cards.length,ruleHolds:result.ruleHolds??result.openCases?.map(c=>c.id),releaseApproval:false}));return;
 }
 if(action==='--check'){console.log(serialize({...checkEndorSnapshot(await json(file),collector),releaseApproval:false}));return;}
 const snapshot=buildEndorSnapshot(await loadEndorInputs(cacheAt>=0?resolve(args[cacheAt+1]):undefined),collector);
 if(action==='--build'){await writeFile(file,serialize(snapshot),{flag:'wx'});}
 else {const saved=await json(file);checkEndorSnapshot(saved,collector);assert.deepEqual(saved.cards.map(c=>({id:c.id,gempId:c.gempId,rawFront:c.rawFront,rawBack:c.rawBack,sourceHash:c.sourceHash})),snapshot.cards.map(c=>({id:c.id,gempId:c.gempId,rawFront:c.rawFront,rawBack:c.rawBack,sourceHash:c.sourceHash})));}
 console.log(serialize({...checkEndorSnapshot(snapshot,collector),sha256:createHash('sha256').update(serialize(snapshot)).digest('hex')}));
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url)main(process.argv.slice(2)).catch(e=>{console.error(e);process.exitCode=1;});
