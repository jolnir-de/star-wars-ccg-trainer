import {readFileSync} from 'node:fs';
import {harness as baseHarness} from './v3-drain-harness.mjs';
export const modules=['rules','session','traits','layout','objectives','objective-abilities','objective-training','objective-probing','weapons','operatives','craft','squadrons','characters','character-actions','devices','locations','location-actions','effects','effect-modifiers','destiny','storage','creatures','reacts','interrupts','battle-interrupts','retrieval','interrupt-actions','battle-actions','character-support','character-combinations','effect-abilities','death-star','immediate','effect-events','location-support','craft-support','character-clauses','interrupt-support','effect-policies'];
export function harness(){
 const h=baseHarness([],true),read=p=>readFileSync(new URL('../../'+p,import.meta.url),'utf8');
 h.set('sePayload',JSON.parse(read('v3/data/special-edition.json')));
 h.run("catalog.push(...PremiereData.readCatalog(sePayload,'7'));state.game.cardRulesVersion=36;state.game.playFormat='premiere-a-new-hope-hoth-dagobah-cloud-city-jabbas-palace-special-edition';");
 for(const name of modules)h.run(read('v3/engine/special-edition-'+name+'.js'));
 h.run('seCatalog=catalog;SpecialEditionRules.registerCards(catalog);');return h;
}
