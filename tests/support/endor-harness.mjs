import {readFileSync} from 'node:fs';
import {harness as baseHarness} from './special-edition-harness.mjs';
export const modules=['rules','session','traits','layout','locations','objectives','epic-event','characters','character-actions','vehicles','character-battle','weapons','special-weapons','deployment-support','reacts','battle-actions','unit-loss','weapon-combinations','damage','unit-timing','unit-policies','scout-movement','mission-support','unit-abilities','vesden','character-responses','leia-training','rabin','unit-interrupts','unit-values','effects','effects-costs','effects-modifiers','effects-policies','count-me-in','effects-drains','security-precautions','effects-locks','aratech','effects-events','reserve-context','wokling','interrupts','interrupt-turn','interrupt-battle','interrupt-responses','interrupt-battle-more','interrupt-cancellations','interrupt-starting','interrupt-maneuver','interrupt-control','forfeit-protection'];
modules.splice(modules.indexOf('forfeit-protection'),0,'interrupt-deploy','interrupt-combinations','ewok-interrupts','repeat-battles');
export function harness(){
 const h=baseHarness();
 h.set('endorPayload',JSON.parse(readFileSync(new URL('../../v3/data/endor.json',import.meta.url),'utf8')));
 h.run("catalog.push(...PremiereData.readCatalog(endorPayload,'8'));state.game.cardRulesVersion=37;state.game.playFormat='premiere-a-new-hope-hoth-dagobah-cloud-city-jabbas-palace-special-edition-endor';");
 for(const name of modules)h.run(readFileSync(new URL('../../v3/engine/endor-'+name+'.js',import.meta.url),'utf8'));
 h.run("seCatalog=catalog;EndorRules.registerCards(catalog);const endorSites=ids=>{state.locations=ids.map(card);state.locationOrder=ids.map((_,i)=>i);state.light=ids.map(()=>[]);state.dark=ids.map(()=>[]);state.locationEffects={};state.convertedLocations={};};");return h;
}
