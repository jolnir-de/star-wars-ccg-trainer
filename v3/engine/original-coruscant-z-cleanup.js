'use strict';
function origCoruscantResetCard(c){for(const key of ['corPolitics','corSafe','corTCZeroTurn','corBrainDeadTurn','corBrainDeadSource','corCloakedUntil'])delete c[key];}
origUnitRemovalHooks.push(c=>{origCoruscantResetCard(c);return false;});
