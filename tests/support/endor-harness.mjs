import {readFileSync,existsSync} from 'node:fs';
import {harness as baseHarness} from './special-edition-harness.mjs';
export const modules=['rules','session','units','unit-clauses','training','effects','locations','objectives','epic','effect-interrupts','effect-support','effect-reactions','complex-effects','reacts','extra-interrupts','unit-final'];
export function harness(){
 const h=baseHarness(),url=p=>new URL('../../'+p,import.meta.url),read=p=>readFileSync(url(p),'utf8');
 h.set('enPayload',JSON.parse(read('v3/data/endor.json')));
 h.run("catalog.push(...PremiereData.readCatalog(enPayload,'8'));state.game.cardRulesVersion=37;state.game.playFormat='premiere-a-new-hope-hoth-dagobah-cloud-city-jabbas-palace-special-edition-endor';");
 for(const name of modules)if(existsSync(url('v3/engine/endor-'+name+'.js')))h.run(read('v3/engine/endor-'+name+'.js'));
 h.run('enCatalog=catalog;seCatalog=catalog;EndorRules.registerCards(catalog);');return h;
}
