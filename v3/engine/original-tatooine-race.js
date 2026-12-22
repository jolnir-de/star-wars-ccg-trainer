'use strict';
// Every physical card lives in one stack. Arrays are ordered bottom to top.
const OriginalTatooineRace=(()=>{
 const bonus={'Dark:220':1,'Dark:795':1,'Dark:2195':3,'Dark:2493':2};
 const create=()=>({started:false,finished:false,pods:[],generic:{Light:[],Dark:[]},drawn:{},blocked:{},tieTotals:[]});
 const stacks=(r,side)=>{const pods=r.pods.filter(p=>p.side===side);return pods.length?pods:[{side,stack:r.generic[side]}];};
 const total=p=>p.stack.reduce((n,d)=>n+(Number.isFinite(d.value)?d.value:0)+(bonus[p.card?.id]??0),0);
 const highest=(r,side)=>Math.max(0,...stacks(r,side).map(total));
 function begin(r){if(r.started)return false;r.started=true;return true;}
 function deploy(r,card,side){if(r.finished||r.pods.some(p=>p.card.id===card.id&&p.side===side))return false;r.pods.push({card,side,stack:[],damaged:false});return true;}
 function damage(p){const changed=!p.damaged;p.damaged=true;return changed;}
 function repair(p){const changed=!!p.damaged;p.damaged=false;return changed;}
 function winner(r){if(!r.started||r.finished)return null;const a=highest(r,'Light'),b=highest(r,'Dark');return a>24&&a>b?'Light':b>24&&b>a?'Dark':null;}
 function cleanup(r,used,lost){for(const p of r.pods){for(const d of p.stack.splice(0))used(d.card.owner??d.card.side??p.side,d.card);lost(p.card.owner??p.card.side??p.side,p.card);}r.pods=[];for(const side of ['Light','Dark'])for(const d of r.generic[side].splice(0))used(d.card.owner??d.card.side??side,d.card);r.finished=true;}
 return Object.freeze({create,stacks,total,highest,begin,deploy,damage,repair,winner,cleanup});
})();
if(typeof module!=='undefined')module.exports=OriginalTatooineRace;
