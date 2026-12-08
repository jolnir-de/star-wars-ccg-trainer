'use strict';
function seDestinyCardRows(side,card,kind){
 if(!seEnabled())return [];const rows=[];
 const enforcement=seActiveEffects('Dark:1850',side)[0];
 if(enforcement&&PremiereUnits.capital(card)&&card.characteristics?.includes('Imperial (starship)'))rows.push(V3Battle.row(1,enforcement.card,'Oppressive Enforcement: Imperial capital starship Destiny +1'));
 const wookiee=seAll(side,'Light:2822')[0];if(wookiee&&seName(card,'Bowcaster'))rows.push(V3Battle.row(3,wookiee.card,'Wookiee: eigene Bowcaster-Destiny +3'));
 const chyler=kind==='battle'&&seAll(side,'Dark:413').find(e=>seCity(e.slot));if(chyler&&seTrait(card,'miner'))rows.push(V3Battle.row(4,chyler.card,'Chyler auf Cloud City: Miner als Battle Destiny +4'));
 return rows;
}
function seAutomaticDestiny(side,kind,draw){
 if(!seEnabled()||draw.seAutomaticApplied||draw.substituted||!Number.isFinite(draw.value))return;
 draw.seAutomaticApplied=true;
 for(const row of seDestinyCardRows(side,draw.card,kind))V3Battle.drawChange(draw,Math.max(0,draw.value+row.value),row.source,row.label);
}
seResponses.push((side,window)=>{
 if(window.kind!=='destiny'||window.side!==side||!['weapon','battle'].includes(window.purpose)||window.draw.cancelled||window.draw.seSubjugation||!seName(window.draw.card,'TIE Bomber'))return [];
 const effect=seActiveEffects('Dark:1912',side)[0];if(!effect)return [];
 return [1,2,3,4,5].map(amount=>seOption(effect.card,'subjugation',[amount],'Planetary Subjugation: Destiny +'+amount,()=>{window.draw.seSubjugation=true;V3Battle.drawChange(window.draw,window.draw.value+amount,effect.card,'Planetary Subjugation: gewählter Bonus');return true;},{seValue:amount}));
});
