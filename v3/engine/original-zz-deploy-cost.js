'use strict';
// Keep this guard after the expansion providers. Explicit replacement costs and
// separate entrance fees survive; ordinary increases and reductions do not.
const origUnmodifiedDeployBase={crew:crewDeployCost,jawa:jawaDeployPayment,term:V3CostTrace.term,set:V3CostTrace.set};
let origUnmodifiedDeployContext=null;
V3CostTrace.term=function(value,source,label='',site){const x=origUnmodifiedDeployContext;if(x){if(/Eintrittsgebühr/.test(label)){x.separate+=value;return origUnmodifiedDeployBase.term(value,source,label,site);}if(/Gedruckte Deploy-Grundkosten|Brainiac: aktuelle Handgröße|Jawa: eigener Kostenanteil|Standort ersetzt Jawa-Kosten|Grundkosten entfallen|Kostenfreie Sonderausspielung/.test(label)){x.value=value;return origUnmodifiedDeployBase.term(value,source,label,site);}return 0;}return origUnmodifiedDeployBase.term(value,source,label,site);};
V3CostTrace.set=function(value,source,label,site){if(origUnmodifiedDeployContext){origUnmodifiedDeployContext.value=value;origUnmodifiedDeployContext.separate=0;}return origUnmodifiedDeployBase.set(value,source,label,site);};
function origUnmodifiedDeploy(c,run){if(typeof origDeployCostModificationPrevented!=='function'||!origDeployCostModificationPrevented(c))return run();const old=origUnmodifiedDeployContext,x={card:c,value:null,separate:0};origUnmodifiedDeployContext=x;try{const n=run();return n===null||!Number.isFinite(n)||x.value===null?n:Math.max(0,x.value+x.separate);}finally{origUnmodifiedDeployContext=old;}}
crewDeployCost=function(c,...args){return origUnmodifiedDeploy(c,()=>origUnmodifiedDeployBase.crew(c,...args));};
jawaDeployPayment=function(c,...args){if(typeof origDeployCostModificationPrevented!=='function'||!origDeployCostModificationPrevented(c))return origUnmodifiedDeployBase.jawa(c,...args);const old=origUnmodifiedDeployContext;origUnmodifiedDeployContext={card:c,value:null,separate:0};try{return origUnmodifiedDeployBase.jawa(c,...args);}finally{origUnmodifiedDeployContext=old;}};
