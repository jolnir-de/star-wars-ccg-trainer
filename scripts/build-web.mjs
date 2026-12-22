import {originalModules,originalDataFiles} from './original-modules.mjs';
import {readFile, writeFile, mkdir, readdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {gzipSync} from 'node:zlib';
import {resolve, dirname, relative, sep} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';

import {rulebookPages,renderRulebookPage} from './rulebooks.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
export const webPages = ['index.html', 'v2.html', 'v3.html', 'editionen.html', 'anleitungen/index.html',
  'anleitungen/schnellstart.html', 'anleitungen/spielzug.html', 'anleitungen/kampf.html',
  'anleitungen/a-new-hope.html','anleitungen/hoth.html','anleitungen/dagobah.html','anleitungen/cloud-city.html','anleitungen/jabbas-palace.html',...rulebookPages];
const cloudCityModules=['rules','card-rules','session','space','sabacc','captives','devices','freezing','locations','weather-vane','units','weapons','effects','abilities','reacts','interrupts','battle','duels','storage','timing','layout','support','captive-battle','reactions','answers','information','drains','nabrun','limits','bot'].map(name=>`engine/cloud-city-${name}.js`);
const jabbasPalaceModules=["rules","card-rules","session","layout","units","abilities","locations","creatures","weapons","devices","effects","sabacc","interrupts","battle","captives","storage","support","reacts","vehicles","timing","combinations","answers","droids","numbers","attacks","personas","choices","mindscan","bot"].map(name=>`engine/jabbas-palace-${name}.js`);
const specialEditionModules=["v3/engine/special-edition-rules.js","v3/engine/special-edition-session.js","v3/engine/special-edition-traits.js","v3/engine/special-edition-layout.js","v3/engine/special-edition-objectives.js","v3/engine/special-edition-objective-abilities.js","v3/engine/special-edition-objective-training.js","v3/engine/special-edition-objective-probing.js","v3/engine/special-edition-weapons.js","v3/engine/special-edition-operatives.js","v3/engine/special-edition-craft.js","v3/engine/special-edition-squadrons.js","v3/engine/special-edition-characters.js","v3/engine/special-edition-character-actions.js","v3/engine/special-edition-devices.js","v3/engine/special-edition-locations.js","v3/engine/special-edition-location-actions.js","v3/engine/special-edition-effects.js","v3/engine/special-edition-effect-modifiers.js","v3/engine/special-edition-destiny.js","v3/engine/special-edition-storage.js","v3/engine/special-edition-creatures.js","v3/engine/special-edition-reacts.js","v3/engine/special-edition-interrupts.js","v3/engine/special-edition-battle-interrupts.js","v3/engine/special-edition-retrieval.js","v3/engine/special-edition-interrupt-actions.js","v3/engine/special-edition-battle-actions.js","v3/engine/special-edition-character-support.js","v3/engine/special-edition-character-combinations.js","v3/engine/special-edition-effect-abilities.js","v3/engine/special-edition-death-star.js","v3/engine/special-edition-immediate.js","v3/engine/special-edition-effect-events.js","v3/engine/special-edition-location-support.js","v3/engine/special-edition-craft-support.js","v3/engine/special-edition-character-clauses.js","v3/engine/special-edition-interrupt-support.js","v3/engine/special-edition-effect-policies.js"];
const endorModules=['rules','session','units','unit-clauses','training','effects','locations','objectives','epic','effect-interrupts','effect-support','effect-reactions','complex-effects','reacts','extra-interrupts','unit-final'].map(name=>'v3/engine/endor-'+name+'.js');
// Deliberate allowlist: never collect arbitrary JSON, local reports, credentials or the checkout.
export const v2SourceAssets = ['assets/favicon.svg', 'assets/site.css', 'assets/home-covers.css', 'assets/edition-banners.css', 'assets/faction-card-backs.svg', 'assets/starter-covers.css', 'assets/playfield-views.css', 'assets/playfield-views.js', ...['data', 'game', 'battle', 'units', 'locations',
  'weapons', 'card-rules', 'bot', 'learning', 'session'].map(name => `engine/premiere-${name}.js`),
  ...['rules','card-rules','session','interrupts','creatures','mines','timing'].map(name=>`engine/hoth-${name}.js`),
  ...['rules','card-rules','session','jedi','space','creatures','units','effects','weapons','locations','interrupts','timing','abilities','passives'].map(name=>`engine/dagobah-${name}.js`),
  ...cloudCityModules,...jabbasPalaceModules,
  ...['premiere', 'a-new-hope', 'hoth','dagobah','cloud-city','jabbas-palace', 'premiere-starter-decks', 'premiere-themed-decks',
    'premiere-supplemental-cards', 'premiere-card-notes', 'play-format-decks','hoth-decks','dagobah-decks','cloud-city-decks','jabbas-palace-decks','deck-overview'].map(name => `data/${name}.json`)];
const homepageAssets = ['assets/swccg-logo.svg', 'assets/brand.css', 'assets/home-flights.css', 'assets/home-flights.js', 'assets/falcon-cockpit.css', 'assets/falcon-cockpit.js', 'assets/falcon-cockpit.webp'];
const digest = body => createHash('sha256').update(body).digest('hex');
const deathStarIIModules=["v3/engine/death-star-ii-rules.js","v3/engine/death-star-ii-session.js","v3/engine/death-star-ii-characters.js","v3/engine/death-star-ii-fleet.js","v3/engine/death-star-ii-locations.js","v3/engine/death-star-ii-orders.js","v3/engine/death-star-ii-objectives.js","v3/engine/death-star-ii-epic.js","v3/engine/death-star-ii-training.js","v3/engine/death-star-ii-effects.js"];
const enhancedModules=['rules','session','units','cloud-objectives','palace-objectives'].map(name=>'v3/engine/enhanced-'+name+'.js');
export const v3SourceAssets=v2SourceAssets.filter(path=>/^(engine|data)\//.test(path)||path==='assets/playfield-views.js').map(path=>'v3/'+path).concat(['v3/assets/deck-selection.css','v3/assets/deck-library.js','v3/assets/deck-editor.js','v3/assets/deck-editor.css','v3/assets/session-storage.js','v3/assets/study.js','v3/assets/performance.js','v3/assets/courses.js','v3/assets/study.css','v3/engine/phase-advisor.js','v3/assets/phase-advisor.js','v3/assets/phase-advisor.css','v3/assets/compact-action-model.js','v3/assets/compact-actions.js','v3/assets/compact-actions.css','v3/engine/drain-explanation.js','v3/engine/combat-explanation.js','v3/engine/cost-explanation.js','v3/engine/battle-experience.js','v3/assets/combat-explanation.js','v3/assets/combat-explanation.css','v3/assets/cost-explanation.css','v3/assets/cost-explanation.js','v3/assets/battle-experience.js','v3/assets/battle-experience.css','v3/assets/drain-explanation.css','v3/assets/drain-explanation.js',...specialEditionModules,'v3/data/special-edition.json','v3/data/special-edition-decks.json',...endorModules,'v3/data/endor.json','v3/data/endor-decks.json',...deathStarIIModules,'v3/data/death-star-ii.json','v3/data/death-star-ii-decks.json',...originalModules,...originalDataFiles,'v3/data/original-decks.json','v3/assets/original-actions.js',...enhancedModules,'v3/data/enhanced-premiere.json','v3/data/enhanced-cloud-city.json','v3/data/enhanced-jabbas-palace.json','v3/data/enhanced-decks.json']);
const bundles=[{files:originalModules,prefix:'v3/engine/original-all'},{files:enhancedModules,prefix:'v3/engine/enhanced-all'},{files:cloudCityModules,prefix:'engine/cloud-city-all'},{files:jabbasPalaceModules,prefix:'engine/jabbas-palace-all'},
  {files:cloudCityModules.map(path=>'v3/'+path),prefix:'v3/engine/cloud-city-all'},
  {files:specialEditionModules,prefix:'v3/engine/special-edition-all'},
  {files:endorModules,prefix:'v3/engine/endor-all'},
  {files:deathStarIIModules,prefix:'v3/engine/death-star-ii-all'},
  {files:jabbasPalaceModules.map(path=>'v3/'+path),prefix:'v3/engine/jabbas-palace-all'}];

export async function buildWeb(output, {legacyV2 = false} = {}) {
  output = resolve(output);
  if (output === root || !relative(root, output) || output === dirname(root)) {
    throw new Error('Das Ausgabeziel darf nicht das Repository oder dessen Elternverzeichnis sein.');
  }
  await mkdir(output, {recursive: true});
  if ((await readdir(output)).length) throw new Error('Das Ausgabeziel muss leer sein. Neues Release-Verzeichnis verwenden.');
  const files = [];
  const mapping = new Map();
  const editions = JSON.parse(await readFile(resolve(root, 'data/editions.json'), 'utf8'));
  const collectorFiles = editions.editions.filter(e => e.cardsUrl).map(e => {
    if (!/^[a-z0-9-]+$/.test(e.id) || e.cardsUrl !== `data/collector-${e.id}.json`) throw new Error('Ungültiger Sammlerpfad.');
    return e.cardsUrl;
  });
  async function emit(path, body, kind) {
    const target = resolve(output, path);
    if (!target.startsWith(output + sep)) throw new Error('Ungültiger Release-Pfad.');
    await mkdir(dirname(target), {recursive: true});
    await writeFile(target, body);
    files.push({path, kind, bytes: Buffer.byteLength(body), gzipBytes: gzipSync(body).length, sha256: digest(body)});
  }
  const bannerFiles = editions.editions.map(e => {
    if (!/^[a-z0-9-]+$/.test(e.id)) throw new Error('Ungültige Banner-Edition.');
    return `assets/edition-banners/${e.id}.svg`;
  });
  for (const source of [...bannerFiles, 'assets/edition-banners.js', ...v2SourceAssets.filter(path=>legacyV2||path.startsWith('assets/')&&path!=='assets/playfield-views.js'), ...v3SourceAssets, ...homepageAssets, 'assets/rulebooks.css', 'assets/trainer-links.css', ...collectorFiles, 'data/editions.json', 'assets/collectors.css', 'assets/collectors.js']) {
    // One optional request instead of thirty serial script requests. All original
    // URLs map to this bundle; the existing script loader deduplicates the URL.
    const bundle=bundles.find(group=>group.files.includes(source));
    if(bundle){
      if(mapping.has(source))continue;
      const body=(await Promise.all(bundle.files.map(path=>readFile(resolve(root,path),'utf8')))).map(text=>text.replaceAll('\r\n','\n')).join('\n;\n');
      const path=`${bundle.prefix}.${digest(body).slice(0,12)}.js`;
      for(const original of bundle.files)mapping.set(original,path);
      await emit(path,body,'asset');continue;
    }
    let body = source.endsWith('.webp') ? await readFile(resolve(root, source)) : (await readFile(resolve(root, source), 'utf8')).replaceAll('\r\n', '\n');
    if (source.endsWith('.json')) body = JSON.stringify(JSON.parse(body));
    if (source === 'data/editions.json' || source === 'assets/edition-banners.js') for (const [original, hashed] of mapping) body = body.replaceAll(original, hashed);
    const path = source.replace(/\.(js|json|css|svg|webp)$/, `.${digest(body).slice(0, 12)}.$1`);
    mapping.set(source, path);
    await emit(path, body, 'asset');
  }
  for (const page of webPages) {
    let body = (page.startsWith('regelbuecher/') ? renderRulebookPage(page) : page==='v2.html'&&!legacyV2 ? '<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="refresh" content="0;url=v3.html"><link rel="canonical" href="v3.html"><title>Zum Spiel · Star Wars CCG</title></head><body><p><a href="v3.html">Zum aktuellen Spiel →</a></p></body></html>\n' : await readFile(resolve(root, page), 'utf8')).replaceAll('\r\n', '\n');
    // Rewrite the isolated V3 namespace before its shorter V2 suffixes.
    for (const [source, target] of [...mapping].sort((a,b)=>b[0].length-a[0].length)) {
      body = body.replaceAll(source, target);
      // Content hashes replace the development query version.
      body = body.replaceAll(new RegExp(target.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\?v=[\\d.]+', 'g'), target);
    }
    await emit(page, body, 'page');
  }
  for (const path of ['.htaccess', 'data/SWCCGPC-LICENSE.txt']) {
    await emit(path, (await readFile(resolve(root, path), 'utf8')).replaceAll('\r\n', '\n'), 'config');
  }
  const version = (await readFile(resolve(root, 'v2.html'), 'utf8')).match(/const trainerVersion='([^']+)'/)[1];
  const revision = digest(files.map(file => file.path + ':' + file.sha256).join('\n')).slice(0, 16);
  const v3Version=(await readFile(resolve(root,'v3.html'),'utf8')).match(/const trainerVersion='([^']+)'/)[1];
  const manifest = {schema: 1, version:legacyV2?version:v3Version, revision, variants:{...(legacyV2?{v2:{version,entry:'v2.html',status:'stable'}}:{}),v3:{version:v3Version,entry:'v3.html',status:'current'}}, files};
  await writeFile(resolve(output, 'release.json'), JSON.stringify(manifest, null, 2) + '\n');
  return manifest;
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  const args = process.argv.slice(2);
  if (args.length !== 2 || args[0] !== '--output') throw new Error('Aufruf: node scripts/build-web.mjs --output <leeres-verzeichnis>');
  const release = await buildWeb(args[1]);
  console.log(JSON.stringify({version: release.version, revision: release.revision,
    files: release.files.length, bytes: release.files.reduce((n, f) => n + f.bytes, 0),
    gzipBytes: release.files.reduce((n, f) => n + f.gzipBytes, 0)}, null, 2));
}
