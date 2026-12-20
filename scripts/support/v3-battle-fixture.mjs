// Arrange only the initial 120 real card instances; actions and replay handlers remain unchanged.
export async function installFixture(page,spec){await page.evaluate(spec=>{
 const previous=finishSetup;finishSetup=function(){const result=previous();if(!result)return result;
 const game=state.game,pool=[...state.locations.filter(Boolean),...PremiereGame.sides.flatMap(side=>{const z=PremiereGame.zones(state,side);return [...z.deck,...z.hand,...z.force,...z.used,...z.lost];})];
 if(pool.length!==120)throw Error('Expected 120 real instances');state=PremiereGame.createState(game,pool.filter(c=>c.owner==='Light'),pool.filter(c=>c.owner==='Dark'),[],[],spec.active);
 for(const side of PremiereGame.sides){const z=PremiereGame.zones(state,side);z.deck.push(...z.hand.splice(0));}
 const take=id=>{for(const side of PremiereGame.sides)for(const name of ['deck','hand','force','used','lost']){const pile=PremiereGame.zones(state,side)[name],i=pile.findIndex(c=>c.id===id);if(i>=0)return pile.splice(i,1)[0];}throw Error('Missing '+id);};
 const locations=ids=>{state.locations=ids.map(take);state.light=ids.map(()=>[]);state.dark=ids.map(()=>[]);state.locationOrder=initialLocationOrder(state.locations);};
 const put=(side,slot,id)=>{const card=take(id);PremiereGame.zones(state,side).board[slot].push(card);return card;};
 const hand=(side,...ids)=>PremiereGame.zones(state,side).hand.push(...ids.map(take));
 const topRequests=[],top=(side,...ids)=>topRequests.push([side,ids]);
 state.phase=spec.phase;state.activated=true;state.botTurn=null;eval(spec.setup);
 for(const side of PremiereGame.sides)PremiereGame.moveTop(PremiereGame.zones(state,side).deck,PremiereGame.zones(state,side).force,8);for(const [side,ids] of topRequests)PremiereGame.zones(state,side).deck.push(...ids.reverse().map(take));return result;
 };el('autoBot').checked=false;el('autoBotBattle').checked=false;el('autoBotDamage').checked=false;
},spec);}
