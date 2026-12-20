/* Local diagnostics only: no telemetry, persisted measurements or rule-state writes. */
const V3Performance=(()=>{
 const clock=()=>globalThis.performance?.now?.()??Date.now();
 const origin=clock(),samples=new Map();let paintPending=false,epoch=0;
 function record(name,ms){
  if(!Number.isFinite(ms)||ms<0)return;
  let metric=samples.get(name);if(!metric){metric={count:0,total:0,max:0,recent:[]};samples.set(name,metric);}
  metric.count++;metric.total+=ms;metric.max=Math.max(metric.max,ms);metric.recent.push(ms);if(metric.recent.length>60)metric.recent.shift();
 }
 function measure(name,run){if(replayingGame)return run();const start=clock();try{return run();}finally{record(name,clock()-start);}}
 function paint(start){
  if(paintPending||typeof requestAnimationFrame!=='function')return;
  paintPending=true;const generation=epoch;
  requestAnimationFrame(()=>{if(generation!==epoch)return;paintPending=false;record('Nächster Browser-Frame nach Aktion',clock()-start);});
 }
 function snapshot(){
  const metrics=[...samples].map(([name,s])=>{const sorted=s.recent.slice().sort((a,b)=>a-b);return {name,count:s.count,meanMs:s.total/s.count,maxMs:s.max,p95RecentMs:sorted[Math.max(0,Math.ceil(sorted.length*.95)-1)]};});
  const entries=globalThis.performance?.getEntriesByType?.('resource')??[];
  const resources=entries.filter(e=>{try{return new URL(e.name,location.href).origin===location.origin;}catch{return false;}}).map(e=>({path:new URL(e.name,location.href).pathname,durationMs:e.duration,transferBytes:e.transferSize??0}));
  return {schema:1,scope:'Nur dieser Browser-Tab; letzte 60 Messungen für p95. Externe Kartenbilder separat. Frame = nächster rAF, keine garantierte vollständig gezeichnete Seite.',metrics,resources};
 }
 function reset(){epoch++;paintPending=false;samples.clear();}
 function ready(){record('V3 startbereit ab Diagnosemodul',clock()-origin);const nav=globalThis.performance?.getEntriesByType?.('navigation')?.[0];if(nav)record('V3 startbereit ab Navigation',clock()-nav.startTime);}
 function open(){
  if(typeof document.querySelectorAll!=='function'||!document.body)return false;
  const data=snapshot(),number=n=>Number(n).toFixed(1)+' ms';
  el('performanceBody').innerHTML='<p>'+escapeHTML(data.scope)+'</p><p>Die Messung bleibt lokal und wird weder übertragen noch in den Spielstand geschrieben. Rechenzeit umfasst lokale Ausführung; Browser, Gerät, Cache und Netz beeinflussen die Werte. Ein Frame-Termin ist keine Bildaufbau-Garantie.</p><div class="advisor-table-wrap"><table><caption>Gemessene Laufzeiten</caption><thead><tr><th>Messung</th><th>Anzahl</th><th>Ø</th><th>p95 zuletzt</th><th>Maximum</th></tr></thead><tbody>'+data.metrics.map(m=>'<tr><th>'+escapeHTML(m.name)+'</th><td>'+m.count+'</td><td>'+number(m.meanMs)+'</td><td>'+number(m.p95RecentMs)+'</td><td>'+number(m.maxMs)+'</td></tr>').join('')+'</tbody></table></div><p>Bot-/Kandidatenbewertung misst den gemeinsamen choose-Aufruf von Bot und Prognose. Das ist keine Messung des vollständigen Bot-Zugs. Noch nicht ausgeführte Vorgänge haben keine Werte.</p><details><summary>Lokal geladene Ressourcen ('+data.resources.length+')</summary><ul>'+data.resources.map(r=>'<li>'+escapeHTML(r.path)+' · '+number(r.durationMs)+' · '+r.transferBytes+' übertragene Bytes</li>').join('')+'</ul></details>';
  el('performanceDialog').showModal();return true;
 }
 const choose=PremiereBot.choose;
 PremiereBot.choose=function(...args){return measure('Bot-/Kandidatenbewertung',()=>choose.apply(this,args));};
 return {clock,record,measure,paint,snapshot,reset,ready,open};
})();
