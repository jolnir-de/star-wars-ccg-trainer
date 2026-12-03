// Executed inside the same V3 VM as the trainer. Fixed-budget benchmark, not a match simulator.
export function measureOpening(row, peers, improved=true,forcedStart,seedOffset=0){
 const side=row.side,defs={schema:1,decks:{Light:side==='Light'?row.definition:peers.find(r=>r.format===row.format&&r.side==='Light').definition,Dark:side==='Dark'?row.definition:peers.find(r=>r.format===row.format&&r.side==='Dark').definition}};
 const decks=PremiereData.readStarterDecks(defs,catalog,{format:row.format}),deck=decks[side.toLowerCase()];
 const preview=PremiereGame.actionState(0,1);preview.cardRulesVersion=35;preview.playFormat=row.format;
 const starts=deck.startingIndices.map(i=>deck.cards[i]);
 const choices=starts.map(c=>({...c,...(improved?{deploySupport:v3StartingSupport(side,deck.cards,c,preview)}:{})}));
 const start=starts[PremiereBot.startingLocation(deck.cards,choices,.5,side,improved?{...deck.botPlan,...(forcedStart?{start:forcedStart}:{})}:null)];
 let emptyDeployHands=0,crewProblems=0,totalReady=0;
 for(let seed=1;seed<=64;seed++){
  const game=PremiereGame.actionState(1,(seed+seedOffset)*7919);Object.assign(game,{cardRulesVersion:35,playFormat:row.format,playerSide:side,botStrategyVersion:3});
  let pile=PremiereGame.copyDeck(deck,side).cards;const loc=pile.splice(pile.findIndex(c=>c.id===start.id),1)[0];pile=PremiereGame.shuffle(pile,game);const hand=pile.splice(-8);
  state=PremiereGame.createState(game,[],[],[loc],[0],side);const zones=PremiereGame.zones(state,side);zones.hand.push(...hand);zones.deck.push(...pile);PremiereGame.moveTop(zones.deck,zones.force,6);state.phase=2;state.activated=true;
  let ready=0;
  for(const card of hand){if(!['Character','Vehicle','Starship'].includes(card.type))continue;
   const price=v3BotQuotedDeployCost(card,loc,side,hand),needsCrew=card.type==='Starship'&&permanentPilotAbility(card)===null&&deployPilotOptions(side,hand.indexOf(card),0).length===0;
   if(needsCrew)crewProblems++;if(price!==null&&!needsCrew)ready++;
  }
  totalReady+=ready;if(!ready)emptyDeployHands++;
 }
 return {format:row.format,side,id:row.id,name:row.name,starting:start.name,cards:deck.cards.length,units:deck.cards.filter(c=>['Character','Vehicle','Starship'].includes(c.type)).length,locations:deck.cards.filter(c=>c.type==='Location').length,emptyDeployHands,samples:64,meanReady:Math.round(totalReady/64*100)/100,crewProblems};
}
