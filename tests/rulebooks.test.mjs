import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,mkdtemp,rm} from 'node:fs/promises';
import {join,resolve,sep,posix} from 'node:path';
import {tmpdir} from 'node:os';
import {buildWeb} from '../scripts/build-web.mjs';
import {rulebooks,rulebookPages,renderRulebookPage} from '../scripts/rulebooks.mjs';
import {rulebookLessons,lessonText} from '../scripts/rulebook-lessons.mjs';

test('Rulebook archive has distinct German reading pages and original source links at the bottom',()=>{
 assert.equal(rulebooks.length,21);assert.equal(new Set(rulebooks.map(book=>book.id)).size,21);
 const index=renderRulebookPage('regelbuecher/index.html');
 assert.match(index,/keine vollständigen Übersetzungen/);
 for(const book of rulebooks){
  assert.match(book.id,/^[a-z0-9-]+$/);assert.match(book.source,/^https:\/\/res\.starwarsccg\.org\/rules\/[a-zA-Z0-9_-]+\.pdf$/);
  const path='regelbuecher/'+book.id+'.html',html=renderRulebookPage(path);
  assert.ok(rulebookPages.includes(path));assert.ok(index.includes('href="'+book.id+'.html"'));
  assert.match(html,/<html lang="de">/);assert.match(html,/Ausführliche Regelerklärung · eigene Darstellung/);
  assert.ok(html.indexOf('id="quelle"')>html.lastIndexOf('class="rulebook-chapter"'));
  assert.ok(rulebookLessons[book.id].length>=5,'Detailed chapters for '+book.id);
  assert.ok(lessonText(book.id).split(/\s+/).length>=400,'Substantial explanation rather than a short abstract: '+book.id);
  assert.ok(html.includes('Praxisbeispiel'),'A worked example for '+book.id);
  assert.ok(html.includes('href="'+book.source+'" target="_blank" rel="noopener noreferrer"'));
  assert.equal((html.match(/<h1>/g)??[]).length,1);assert.doesNotMatch(html,/<script|<iframe|<embed|fetch\(/);
  const words=[book.lead,...book.sections.flat()].join(' ').split(/\s+/).length;
  assert.ok(words<200,'Concise own overview, not a substitute for '+book.id);
 }
 assert.ok(lessonText('regelbuch-1998').split(/\s+/).length>=2000,'Core handbook explains a full turn with worked examples');
 assert.throws(()=>renderRulebookPage('regelbuecher/../v3.html'),/Unknown/);
});

test('Public artifact has one current game, a retired-entry redirect, complete static readers and no legacy gameplay downloads',async()=>{
 const output=await mkdtemp(join(tmpdir(),'swccg-rulebooks-'));
 try{
  const release=await buildWeb(output),paths=new Set(release.files.map(file=>file.path));
  assert.deepEqual(Object.keys(release.variants),['v3']);assert.equal(release.version,release.variants.v3.version);
  assert.equal(release.variants.v3.status,'current');assert.ok(![...paths].some(path=>path.startsWith('engine/')));
  const config=await readFile(join(output,'.htaccess'),'utf8');
  const retiredRedirect=config.split('\n').find(line=>line.trim().startsWith('RewriteRule ^v2\\.html$'));
  assert.ok(retiredRedirect,'Retired bookmarks have an HTTP redirect');
  assert.equal(retiredRedirect.trim().split(/\s+/)[2],'/v3.html','Apache must use a web-root path, not infer a URL from the filesystem directory');
  assert.ok(![...paths].some(path=>/^data\/(premiere|a-new-hope|hoth|dagobah|cloud-city|jabbas-palace|play-format-decks)[.-]/.test(path)));
  const redirect=await readFile(join(output,'v2.html'),'utf8');assert.match(redirect,/http-equiv="refresh" content="0;url=v3.html"/);assert.doesNotMatch(redirect,/<script|engine\/|data\//);
  for(const file of release.files.filter(file=>file.kind==='page'&&file.path!=='v2.html')){
   const html=await readFile(join(output,file.path),'utf8');assert.doesNotMatch(html,/href="(?:\.\.\/)?v2.html"/);
   for(const [,url]of html.replace(/<script>[\s\S]*?<\/script>/g,'').matchAll(/(?:src|href)="([^"]+)"/g)){
    if(/^(?:https?:|#)/.test(url))continue;
    let target=posix.normalize(posix.join(posix.dirname(file.path),url.split(/[?#]/)[0]));
    if(url.endsWith('/')||url.includes('/#'))target=posix.join(target,'index.html');
    assert.ok(paths.has(target),file.path+' references missing '+target);
   }
  }
  for(const page of rulebookPages)assert.ok(paths.has(page));
  assert.equal([...paths].some(path=>path.endsWith('.pdf')),false,'Originals remain linked at their source');
  const home=await readFile(join(output,'index.html'),'utf8');assert.match(home,/class="cockpit-console"/);assert.match(home,/class="galaxy-map"/);assert.match(home,/href="regelbuecher\/"/);assert.doesNotMatch(home,/versionen|Spielversion|V2 spielen|V3 testen|Millennium Falcon · Hauptkonsole|Beim Spielstart springst du in den Hyperraum\./);
  assert.match(home,/class="brand-logo" src="assets\/swccg-logo\.[a-f0-9]{12}\.svg"/);
  const game=await readFile(join(output,'v3.html'),'utf8');assert.doesNotMatch(game,/rulebooks\..*\.css|regelbuecher\/.+\.html/);assert.match(game,/href="regelbuecher\/" target="_blank"/);
 }finally{const path=resolve(output);assert.ok(path.startsWith(resolve(tmpdir())+sep)&&path.includes('swccg-rulebooks-'));await rm(path,{recursive:true});}
});
