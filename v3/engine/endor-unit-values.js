'use strict';
const endorFinalUnitPower=cardPowerModifier;
cardPowerModifier=function(card,...args){const value=endorFinalUnitPower(card,...args);if(!endorEnabled())return value;const e=endorCrewEntry(card);return e?.role==='pilot'&&endorBike(e.host)&&seLive(e.host)?V3CombatTrace.reset('modifierPower',-(card.power??0),e.host,'Speeder Bike: Power des Piloten = 0 nach allen Modifikatoren'):value;};
