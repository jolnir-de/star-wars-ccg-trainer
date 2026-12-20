'use strict';
function endorBeforeDestinyCard(side,kind,draw,substitute){
 if(!endorEnabled()||!battleSession||!['battle','weapon'].includes(kind)){draw();return;}
 const entries=endorBattleEntries(side),effect=seActiveEffects('Light:573',side).find(e=>!seUsed(e.card,'endorCountMeIn','battle')&&entries.some(p=>p.card===e.host)&&ccPersona(e.host,'Leia'));
 if(!effect||!entries.some(e=>ccPersona(e.card,'Han'))||!entries.some(e=>ccPersona(e.card,'Chewie'))||!Number.isFinite(effect.host.ability)){draw();return;}
 seChoose(side,effect.card,'CountMeIn',[{args:['draw'],label:'Regulär eine Destiny-Karte ziehen'},{args:['ability'],label:'Count Me In: Leias Ability-Zahl '+effect.host.ability+' einsetzen'}],choice=>{
  if(choice.args[0]!=='ability'){draw();return;}
  seMark(effect.card,'endorCountMeIn','battle');const replacement={card:effect.host,value:effect.host.ability,cancelled:false,substituted:true,endorCountMeIn:true};
  V3Battle.drawStart(replacement,0);replacement.v3Receipt.rows=[V3Battle.row(replacement.value,effect.card,'Count Me In: Leias Ability-Zahl anstelle einer Destiny-Karte')];substitute(replacement);
 },{botChoice:offers=>offers.find(o=>o.args[0]==='ability')??offers[0]});
}
