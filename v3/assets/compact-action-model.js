// UI-only choices. Records contain only engine-owned, currently legal offers.
const V3CompactModel=(()=>{
 const signature=a=>JSON.stringify([a.kind,a.side,a.args]);
 function resolve(records,choice={}){
  const kinds=[...new Map(records.map(r=>[r.kind,{key:r.kind,label:r.kindLabel}])).values()];
  const kind=kinds.some(k=>k.key===choice.kind)?choice.kind:kinds.length===1?kinds[0].key:'';
  const byKind=records.filter(r=>r.kind===kind);
  const targets=[...new Map(byKind.map(r=>[r.target,{key:r.target,label:r.targetLabel}])).values()];
  const target=targets.some(t=>t.key===choice.target)?choice.target:targets.length===1?targets[0].key:'';
  const variants=byKind.filter(r=>r.target===target);
  const item=variants.find(r=>r.key===choice.item)??(variants.length===1?variants[0]:null);
  return {kinds,kind,targets,target,variants,item,ambiguous:variants.length>1&&!item};
 }
 function step(queue,{gameId,epoch,turn,side,phase,blocked,offers}){
  if(queue.gameId!==gameId||queue.side!==side||phase!==4||(queue.epoch!==undefined&&queue.epoch!==epoch)||(queue.turn!==undefined&&queue.turn!==turn))return {status:'stop',reason:'Partie oder Phase hat sich geändert.'};
  if(blocked)return {status:'pause',reason:'Zuerst die offene Regelentscheidung abschließen.'};
  const next=queue.remaining[0];if(!next)return {status:'done'};
  const matches=offers.filter(o=>o.instance===next.instance&&o.to===queue.to&&o.movement===next.movement);
  const offer=matches.find(o=>o.cost===next.cost);
  if(!offer)return {status:'stop',reason:matches.length?'Die Kosten haben sich geändert. Restliche Bewegung neu auswählen.':'Die nächste Karte kann nicht mehr wie geplant bewegt werden.'};
  return {status:'ready',offer};
 }
 return {signature,resolve,step};
})();
if(typeof module!=='undefined')module.exports=V3CompactModel;
