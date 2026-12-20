import {readFileSync} from 'node:fs';
import {harness as baseHarness} from './special-edition-harness.mjs';
export const modules=['rules','session','traits','layout','locations','objectives','epic-event'];
export function harness(){
 const h=baseHarness();
 h.set('endorPayload',JSON.parse(readFileSync(new URL('../../v3/data/endor.json',import.meta.url),'utf8')));
 h.run("catalog.push(...PremiereData.readCatalog(endorPayload,'8'));state.game.cardRulesVersion=37;state.game.playFormat='premiere-a-new-hope-hoth-dagobah-cloud-city-jabbas-palace-special-edition-endor';");
 for(const name of modules)h.run(readFileSync(new URL('../../v3/engine/endor-'+name+'.js',import.meta.url),'utf8'));
 h.run("seCatalog=catalog;EndorRules.registerCards(catalog);const endorSites=ids=>{state.locations=ids.map(card);state.locationOrder=ids.map((_,i)=>i);state.light=ids.map(()=>[]);state.dark=ids.map(()=>[]);state.locationEffects={};state.convertedLocations={};};");return h;
}
