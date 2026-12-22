'use strict';
const opDuelFinalBase={duel:ccEpicDuel};
ccEpicDuel=function(frame){if(origEnabled()&&!frame.epic&&seObjective(frame.side)?.card.id===seObjectiveIds.hunt&&!seObjective(frame.side).outOfPlay&&!(ccPersona(frame.vader,'Maul')&&origEffects('Dark:2559',frame.side).length))seObjectiveOut(frame.side,'Nicht-Epic-Duell begonnen');return opDuelFinalBase.duel(frame);};
