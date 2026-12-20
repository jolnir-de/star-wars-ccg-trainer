import {readFileSync,writeFileSync,readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {deckPool} from './support/v3-deck-pool.mjs';
import {measureOpening} from './support/v3-opening-benchmark.mjs';
import {harness} from '../tests/support/v3-drain-harness.mjs';
export const sourceFiles=['premiere-starter-decks','premiere-themed-decks','play-format-decks','hoth-decks','dagobah-decks','cloud-city-decks','jabbas-palace-decks'].map(n=>'v3/data/'+n+'.json').concat(readdirSync(new URL('../v3/engine/',import.meta.url)).filter(n=>n.endsWith('.js')&&!n.startsWith('special-edition-')&&!n.startsWith('endor-')&&!n.startsWith('death-star-ii-')).sort().map(n=>'v3/engine/'+n));
export function deckFingerprint(){return createHash('sha256').update(sourceFiles.map(p=>p+':'+createHash('sha256').update(readFileSync(new URL('../'+p,import.meta.url),'utf8').replaceAll('\r\n','\n')).digest('hex')).join('\n')).digest('hex');}
export function auditOpenings(){
 const {rows}=deckPool(),h=harness([],true),baseline=JSON.parse(readFileSync(new URL('../docs/v3-decks-baseline.json',import.meta.url),'utf8'));
 h.set('qaPool',rows.map(r=>({...r,deck:undefined})));h.run(measureOpening.toString());
 const after=JSON.parse(h.run('JSON.stringify(qaPool.map(r=>({train:measureOpening(r,qaPool),validation:measureOpening(r,qaPool,true,undefined,64)})))'));
 const changes=after.map(({train:r,validation:v})=>{const b=baseline.decks.find(b=>b.format===r.format&&b.side===r.side&&b.id===r.id),old=baseline.validation.find(b=>b.format===r.format&&b.side===r.side&&b.id===r.id);assert.ok(b&&old);return {...r,previousStarting:b.starting,previousEmpty:b.emptyDeployHands,previousCrew:b.crewProblems,validationEmpty:v.emptyDeployHands,previousValidationEmpty:old.emptyDeployHands};});
 return {schema:1,sourceFingerprint:deckFingerprint(),baselineCommit:baseline.commit,method:baseline.method,seedFormula:'1..64 × 7919 für Auswahl; 65..128 × 7919 zur getrennten Prüfung; Start-Tiebreak 0.5',decks:changes.length,samples:changes.length*128,beforeEmpty:baseline.decks.reduce((n,r)=>n+r.emptyDeployHands,0),afterEmpty:after.reduce((n,r)=>n+r.train.emptyDeployHands,0),validationBefore:baseline.validation.reduce((n,r)=>n+r.emptyDeployHands,0),validationAfter:after.reduce((n,r)=>n+r.validation.emptyDeployHands,0),improved:changes.filter(r=>r.emptyDeployHands<r.previousEmpty).length,regressed:changes.filter(r=>r.emptyDeployHands>r.previousEmpty).length,validationRegressed:changes.filter(r=>r.validationEmpty>r.previousValidationEmpty).length,rows:changes};
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){const result=auditOpenings(),path=new URL('../docs/v3-deck-audit.json',import.meta.url);if(process.argv.includes('--check'))assert.deepEqual(JSON.parse(readFileSync(path,'utf8')),result);else writeFileSync(path,JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify({...result,rows:undefined}));}
