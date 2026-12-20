'use strict';
const endorSecurityBase={generation:forceFromLocations,damage:battleDamagePreview};
forceFromLocations=function(side,...args){const result=endorSecurityBase.generation(side,...args);if(endorEnabled())for(const e of seActiveEffects('Dark:2202',side)){result.count++;(result.endorSources??=[]).push(V3DrainTrace.term('generation',1,e.card,'Security Precautions: Force-Generation +1',e.site));}return result;};
function endorApplyDamagePolicies(result){
 if(!endorEnabled()||!battleSession||!result)return;
 for(const side of PremiereGame.sides){const source=seActiveEffects('Dark:2202',side)[0];if(!source)continue;
  const probe=PremiereGame.sides.some(owner=>seObjective(owner)?.probes?.some(p=>p.site===battleSession.site&&p.side===side));if(!probe)continue;
  const field=side.toLowerCase()+'Damage',before=result[field];if(!before)continue;result[field]=0;v3ResultChange(result,side,'damage',before,0,'Security Precautions: kein Battle Damage am System mit eigener Probe-Karte',[V3Battle.row(-before,source.card,'Security Precautions')]);
 }
}
battleDamagePreview=function(...args){const fixed=!!(battleSession?.damage||battleSession?.powerResult),result=endorSecurityBase.damage(...args);if(!fixed)endorApplyDamagePolicies(result);return result;};
function endorHiddenBaseProbed(prober,owner,slot){
 if(!endorEnabled())return;const amount=Math.max(0,15-state.locations.filter(isSystem).length);
 if(!amount)return;for(const e of seActiveEffects('Dark:2202',prober)){const source=e.card;(state.hothDeferred??=[]).push(()=>dagoLoss(owner,amount,source.name));}
}
