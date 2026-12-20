import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {deckPool} from './support/v3-deck-pool.mjs';
import {harness} from '../tests/support/special-edition-harness.mjs';
import {playBotMatch} from '../tests/support/v3-bot-match.mjs';
const {rows}=deckPool(),h=harness(),matches=[];
for(const [index,format]of ['premiere','premiere-a-new-hope-hoth-dagobah-cloud-city-jabbas-palace'].entries())for(const player of ['Light','Dark']){
 const choose=side=>rows.filter(r=>r.format===format&&r.side===side)[index+1];
 const match=playBotMatch(h,{Light:choose('Light'),Dark:choose('Dark')},{seed:7103+index*17+Number(player==='Dark'),player,rulesVersion:35,botVersion:5,playerVersion:5,timeout:1200000,onProgress:p=>console.log(JSON.stringify({running:p}))});
 assert.ok(match.winner);assert.equal(match.cards,120);matches.push({...match,botVersion:5,playerVersion:5});console.log(JSON.stringify(match));
}
writeFileSync(new URL('../docs/v3-advisor-matches.json',import.meta.url),JSON.stringify({schema:1,method:'Vier vollständige Partien, beide Seiten mit Strategie 5 und 120 Karten nach jeder Aktion; zwei Premiere- und zwei JP-Pool-Partien.',matches},null,2)+'\n');
