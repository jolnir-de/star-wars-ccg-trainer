// Read-only advice over the exact scalar projection used by PremiereBot.
// Unknown destiny uses the bot's common 0..6 prior, never the actual deck.
const V3Advisor=(()=>{
 const phases=['Aktivieren','Kontrolle','Ausspielen','Kampf','Bewegung','Nachziehen'];
 const passKinds=new Set(['advance','passResponse','passWeapons','passDamage','skipDestiny','passSpyMovement','skipSeekerMove','battleReview']);
 const round=n=>Math.round(n*10)/10;
 function battle(view,action,points){
  const s=view.sites[action.site],known=s&&s.ownKnown&&s.rivalKnown&&Number.isFinite(s.ownPower)&&Number.isFinite(s.rivalPower);
  if(!known)return {verdict:'Verzichten',tone:'caution',reason:'Die sichtbaren Informationen reichen für eine belastbare Kampfeinschätzung nicht aus.',uncertainty:'Verdeckte oder unbekannte Werte werden nicht geschätzt.',site:action.site};
  const own=s.ownPower+3*s.ownDraws,rival=s.rivalPower+3*s.rivalDraws;
  const downside=Math.max(0,s.rivalPower+3*s.rivalDraws-s.ownPower),positive=points>0;
  const reinforce=!positive&&s.ownForfeit>0&&s.margin>-6;
  return {site:action.site,verdict:positive?'Angreifen':reinforce?'Erst verstärken':'Verzichten',tone:positive?'favorable':'caution',
   reason:positive?'Der geschätzte Vorteil rechtfertigt nach der gemeinsamen Bot-Bewertung die Kosten.':reinforce?'Der Vorteil reicht für einen Angriff noch nicht. Diesen Kampf jetzt auslassen und in einer späteren Ausspiel- oder Bewegungsphase verstärken.':'Sichtbares Verlustrisiko oder Force-Kosten überwiegen den erwarteten Nutzen.',
   ownPower:s.ownPower,rivalPower:s.rivalPower,ownAbility:s.ownAbility,rivalAbility:s.rivalAbility,ownDraws:s.ownDraws,rivalDraws:s.rivalDraws,
   ownWeapons:s.ownWeapons??Number(s.readyWeapons),rivalWeapons:s.rivalWeapons??0,ownForfeit:s.ownForfeit,rivalForfeit:s.rivalForfeit,
   ownImmunity:s.ownImmunity??[],rivalImmunity:s.rivalImmunity??[],ownAttritionPrevented:!!s.ownAttritionPrevented,rivalAttritionPrevented:!!s.rivalAttritionPrevented,expectedOwn:round(own),expectedRival:round(rival),downside:round(downside),cost:action.cost,
   control:s.controlled?'Du kontrollierst den Ort bereits.':s.rival?'Nach dem Kampf erhältst du Kontrolle nur, wenn deine Presence bleibt und die gegnerische Presence verschwindet.':'Eigene Presence muss für anschließende Kontrolle erhalten bleiben.',
   uncertainty:'Heuristik, keine Sieggarantie: Ø 3 je unbekannter Destiny-Ziehung (Modell 0–6), unabhängig vom Deck. Bezahlbare Schussangebote berücksichtigen die Startkosten, sind aber Alternativen und keine garantierten Treffer. Antworten, Destiny-Modifikatoren und weitere Kartenkombinationen können den Ausgang ändern.',
  };
 }
 function reason(view,a,bot,points){
  if(!passKinds.has(a.kind)&&points<=0){
   if(a.unpowered&&!a.crewFollowUp)return 'Der Träger bleibt ohne einsatzfähige Besatzung; es fehlt ein legaler bezahlbarer Besatzungsschritt.';
   if(a.unpowersCarrier)return 'Dieser Ausstieg würde den einsatzfähigen Träger unbemannt zurücklassen.';
   if(a.leavesControl)return 'Die Bewegung gibt eigene Kontrolle auf; der erwartete Nutzen am Ziel gleicht das nicht aus.';
   if(a.cost>=view.force&&a.cost>0)return 'Diese Aktion bindet das gesamte verfügbare Force-Budget; für Aufbau, Antworten oder Nachziehen bleibt nichts zurück.';
   return 'Kosten und sichtbares Risiko überwiegen derzeit den Nutzen. Die Aktion bleibt regelgerecht möglich, ist strategisch aber schwächer als Zurückhalten.';
  }
  if(passKinds.has(a.kind)){
   if(a.kind==='skipDestiny')return 'Auf die freiwillige Destiny-Ziehung verzichten; mögliche Auswirkungen vor dem Bestätigen prüfen.';
   if(a.kind==='battleReview')return 'Lies zuerst das festgestellte Ergebnis und die Verluste; anschließend kannst du den Kampf abschließen.';
   return 'Wenn du keine weitere Aktion spielen möchtest: Force und Stellung erhalten. Passen gibt die Priorität beziehungsweise die Phase weiter; offene Pflichtverluste müssen vorher bezahlt werden.';
  }
  if(a.kind==='activate')return a.amount+' Force aktivieren und dadurch das verfügbare Budget für Aufbau und Antworten erhöhen. Aktivierte Karten stehen vorerst nicht als Reserve-Destiny bereit.';
  if(a.kind==='destiny')return 'Die legal angebotene Battle Destiny kann Power und Attrition verbessern. Ihr noch unbekannter Wert wird nicht vorausgelesen.';
  if(a.kind==='battleForceLoss'||a.kind==='loseForce')return 'Den offenen Force-Verlust aus der gewählten zulässigen Quelle begleichen; Handkartenwert und verbleibende Life Force werden berücksichtigt.';
  return bot.explain(view,a)||(points>0?'Diese legale Aktion erhält in der gemeinsamen Bot-Bewertung einen positiven Nutzen. Kosten, Ziel und mögliche Antworten vor der Bestätigung prüfen.':'Diese legale Aktion hat derzeit keinen klaren Vorteil gegenüber Passen oder Force zurückhalten.');
 }
 function assess(view,actions,bot){
  const ranked=actions.map(a=>{let points=bot.score(view,a);if(Number.isNaN(points))points=-Infinity;const combat=a.kind==='battle'?battle(view,a,points):null;return {index:a.index,kind:a.kind,site:a.site,score:points,reason:combat?.reason??reason(view,a,bot,points),battle:combat};}).sort((a,b)=>b.score-a.score||a.index-b.index);
  const optional=ranked.filter(r=>!passKinds.has(r.kind)),safePass=ranked.find(r=>passKinds.has(r.kind));
  const top=optional.find(r=>r.score>0),required=view.required;
  const recommendation=top??safePass??(required?ranked.find(r=>Number.isFinite(r.score)):null)??null;
  const alternative=ranked.find(r=>r!==recommendation&&(r.score>0||passKinds.has(r.kind)))??null;
  const weak=optional.filter(r=>r!==recommendation&&r!==alternative&&r.score<=0).at(-1)??null;
  const holdReason=bot.explainPass(view,actions,view.phase)||(
   view.phase===5&&view.savingForCost>view.force?'Force für eine bekannte Ausspielkombination sparen.':
   view.force<2?'Das knappe Force-Budget für notwendige Antworten oder die nächste Phase zurückhalten.':
   'Die Stellung und Force für spätere Aktionen erhalten; derzeit ist keine zusätzliche Aktion klar vorteilhaft.');
  return {phase:phases[view.phase]??'Entscheidung',side:view.side,force:view.force,required:!!required,window:view.window??null,
   recommendation,alternative,unfavorable:weak,holdReason,ranked,battles:ranked.filter(r=>r.battle).map(r=>({...r.battle,index:r.index})),
   caveat:'Empfehlung aus deiner zulässigen Spielersicht. Keine gegnerische Hand und keine unbekannte Deckreihenfolge; die Bewertung ist eine Orientierung, kein Beweis des besten Zuges.'};
 }
 function createCache(){let previous=null;return {get(position,revision,side,key,build){if(previous&&previous.position===position&&previous.revision===revision&&previous.side===side&&previous.key===key)return previous.value;const value=build();previous={position,revision,side,key,value};return value;},clear(){previous=null;}};}
 return {assess,battle,createCache};
})();
if(typeof module!=='undefined')module.exports=V3Advisor;

// Adapter for the engine-owned projection. No cards or live state escape to the evaluator.
function v3AdvisorFacts(view,actions,offers,entries,known){
 const own=view.side,rival=view.rival;view.advisorVersion=1;
 view.required=!!(view.debt||view.window||state.pendingCardView||state.pendingReserveSearch||state.pendingCustody?.length||state.game.timing.pending||state.automatedPending||battleSession);
 for(const [slot,s]of view.sites.entries()){
  if(!s)continue;
  const visible=PremiereGame.sides.every(side=>PremiereLocations.entries(state,side).filter(e=>e.slot===slot&&!e.unavailable&&PremiereUnits.active(e.card)).every(e=>known.has(e.card.instanceId)));
  const opening=visible&&offers.some(a=>a.kind==='battle'&&a.args[0]===slot)?battleOpeningPreview(own,slot):null;
  const totals=visible?battleTotals(slot,battleSession?.site===slot?battleSession.initiator:own):null;
  for(const [prefix,side]of [['own',own],['rival',rival]]){
   const key=side.toLowerCase(),members=visible?battleParticipantsAt(side,slot).filter(c=>known.has(c.instanceId)):[];
   const forfeits=members.map(c=>cardForfeitValueAt(c,side,slot));
   s[prefix+'Ability']=totals?.[key+'Ability']??null;
   s[prefix+'Forfeit']=visible&&forfeits.every(Number.isFinite)?forfeits.reduce((n,f)=>n+f,0):null;
   s[prefix+'Immunity']=members.map(c=>{const p=battleAttritionProtection(side,c,slot,members);return {name:c.name,threshold:Number.isFinite(p.below)?p.below:'alle',atThree:!!p.atThree};}).filter(p=>p.threshold==='alle'||p.threshold>0||p.atThree);
   s[prefix+'AttritionPrevented']=visible&&attritionPrevented(side,slot);
   s[prefix+'Weapons']=opening?.sides[side]?.weapons.length??0;
  }
  if(!visible){s.ownKnown=false;s.rivalKnown=false;s.ownPower=null;s.rivalPower=null;s.ownDraws=0;s.rivalDraws=0;s.margin=0;s.rivalImmune=false;}
  s.name=state.locations[slot]?.name??'Location';
 }
}
