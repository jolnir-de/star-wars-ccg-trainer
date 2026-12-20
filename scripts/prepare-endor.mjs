import assert from 'node:assert/strict';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {SOURCE,REVISION,INPUT_HASHES,verifyInput,sourceFor} from './prepare-special-edition.mjs';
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
 return {cards:180,bySide:{Light:90,Dark:90},objectives:2,faces:182};
}
export async function loadEndorInputs(cache=join(root,'dist/endor-inputs')){
 const result={};for(const name of Object.keys(INPUT_HASHES)){
  let bytes;try{bytes=await readFile(join(cache,name));}catch(e){if(e.code!=='ENOENT')throw e;const response=await fetch(`https://raw.githubusercontent.com/${SOURCE}/${REVISION}/${name}`,{signal:AbortSignal.timeout(45000)});assert.ok(response.ok,name+': HTTP '+response.status);bytes=Buffer.from(await response.arrayBuffer());verifyInput(name,bytes);await mkdir(cache,{recursive:true});await writeFile(join(cache,name),bytes,{flag:'wx'});}
  result[name]=verifyInput(name,bytes);
 }return result;
}
async function main(args){
 const action=args[0],cacheAt=args.indexOf('--input-cache');assert.ok(['--build','--check','--verify-source'].includes(action),'Aufruf: --build | --check | --verify-source [--input-cache VERZEICHNIS]');
 const collector=await json(join(root,'data/collector-endor.json')),file=join(root,'v3/data/endor.json');
 if(action==='--check'){console.log(serialize(checkEndorSnapshot(await json(file),collector)));return;}
 const snapshot=buildEndorSnapshot(await loadEndorInputs(cacheAt>=0?resolve(args[cacheAt+1]):undefined),collector);
 if(action==='--build'){await writeFile(file,serialize(snapshot),{flag:'wx'});}
 else {const saved=await json(file);checkEndorSnapshot(saved,collector);assert.deepEqual(saved.cards.map(c=>({id:c.id,gempId:c.gempId,rawFront:c.rawFront,rawBack:c.rawBack,sourceHash:c.sourceHash})),snapshot.cards.map(c=>({id:c.id,gempId:c.gempId,rawFront:c.rawFront,rawBack:c.rawBack,sourceHash:c.sourceHash})));}
 console.log(serialize({...checkEndorSnapshot(snapshot,collector),sha256:createHash('sha256').update(serialize(snapshot)).digest('hex')}));
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url)main(process.argv.slice(2)).catch(e=>{console.error(e);process.exitCode=1;});
