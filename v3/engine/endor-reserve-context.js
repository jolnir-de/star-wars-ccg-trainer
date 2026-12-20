'use strict';
const endorReserveContextBase={offers:jpDeployOptions,deploy:ccAsDeployment,cost:craftDeployCost};
function endorInReserveContext(source,mode,run){
 const prior=state.endorReserveContext,oldSource=state.endorReserveSource;state.endorReserveContext=mode;state.endorReserveSource=source;
 try{return run();}finally{if(prior===undefined)delete state.endorReserveContext;else state.endorReserveContext=prior;if(oldSource===undefined)delete state.endorReserveSource;else state.endorReserveSource=oldSource;}
}
jpDeployOptions=function(side,source,...args){
 if(!endorEnabled()||source?.set!=='8')return endorReserveContextBase.offers(side,source,...args);
 return endorInReserveContext(source,'quote',()=>endorReserveContextBase.offers(side,source,...args)).map(offer=>({...offer,resolve:actor=>endorInReserveContext(source,'execute',()=>offer.resolve(actor))}));
};
ccAsDeployment=function(side,run){
 if(!endorEnabled()||!state.endorReserveContext)return endorReserveContextBase.deploy(side,run);
 const battle=battleSession,windows=state.game.responses,execute=state.endorReserveContext==='execute';battleSession=null;
 try{return endorReserveContextBase.deploy(side,run);}finally{battleSession=battle;if(!execute)state.game.responses=windows;else if(battle)refreshBattleParticipants();}
};
craftDeployCost=function(card,loc,side,pilot=null,...args){const cost=endorReserveContextBase.cost(card,loc,side,pilot,...args);return cost!==null&&endorEnabled()&&state.jpFreeDeploy===card?costSet(0,state.endorReserveSource??card,'Erlaubtes kostenloses Sonderdeploy des Fahrzeugs / Schiffs',state.locations.indexOf(loc))+costPilot(pilot,side,loc,card):cost;};
