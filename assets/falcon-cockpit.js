(() => {
  const space=document.querySelector('.hyperjump-space'),canvas=space?.querySelector('canvas'),lock=document.querySelector('.hyperjump-lock');
  const status=document.querySelector('.hyperjump-status'),skip=document.querySelector('.hyperjump-skip');
  if(!canvas||!lock||!status||!skip)return;
  const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)'),duration=1050;
  const gamePaths=new Set(['v2.html','v3.html'].map(path=>new URL(path,document.baseURI).pathname));
  const panels=[...document.querySelectorAll('body>.topbar,body>main,body>.footer')];
  let destination=null,trigger=null,frameId=0,timer=0,started=0,lastDraw=0,context=null,navigating=false;
  let seed=1300;
  const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
  const stars=Array.from({length:210},()=>({angle:random()*Math.PI*2,radius:.035+random()*.83,depth:random(),brightness:.38+random()*.62}));
  function draw(now){
    if(!destination||navigating||document.hidden)return;
    if(lastDraw&&now-lastDraw<1000/30){frameId=requestAnimationFrame(draw);return;}lastDraw=now;
    const progress=Math.min(1,(now-started)/duration),speed=progress*progress;
    const ratio=Math.min(devicePixelRatio||1,1.5),width=Math.round(innerWidth*ratio),height=Math.round(innerHeight*ratio);
    if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;}
    if(context){
      context.clearRect(0,0,width,height);context.fillStyle='#020817';context.fillRect(0,0,width,height);
      const cx=width*.53,cy=height*.42,extent=Math.max(width,height);
      const glow=context.createRadialGradient(cx,cy,0,cx,cy,extent*.65);glow.addColorStop(0,`rgba(97,170,237,${.04+speed*.7})`);glow.addColorStop(.4,`rgba(27,76,151,${speed*.6})`);glow.addColorStop(1,'rgba(2,8,23,0)');context.fillStyle=glow;context.fillRect(0,0,width,height);
      for(const star of stars){
        const depth=.11+((star.depth-progress*(.25+speed*2)+4)%1),radius=star.radius/depth;
        const length=.001+speed*.46;
        const x=Math.cos(star.angle)*extent,y=Math.sin(star.angle)*extent*.72;
        context.beginPath();context.moveTo(cx+x*Math.max(0,radius-length),cy+y*Math.max(0,radius-length));context.lineTo(cx+x*radius,cy+y*radius);
        context.strokeStyle=`rgba(${Math.round(165+progress*85)},${Math.round(204+progress*45)},255,${star.brightness*(.55+progress*.45)})`;context.lineWidth=(.65+speed*2.7)*ratio;context.stroke();
      }
      if(progress>.73){const light=(progress-.73)/.27;context.fillStyle=`rgba(157,210,255,${light*light*.84})`;context.fillRect(0,0,width,height);}
    }
    frameId=requestAnimationFrame(draw);
  }
  function reset(){
    cancelAnimationFrame(frameId);clearTimeout(timer);frameId=0;timer=0;destination=null;navigating=false;lastDraw=0;panels.forEach(panel=>{panel.inert=false;panel.removeAttribute('aria-busy');});
    document.body.classList.remove('is-hyperjumping');document.body.removeAttribute('aria-busy');lock.hidden=true;space.setAttribute('aria-hidden','true');status.textContent='';
  }
  function finish(){
    if(!destination||navigating)return;
    navigating=true;const target=destination;cancelAnimationFrame(frameId);clearTimeout(timer);frameId=0;timer=0;location.assign(target);
  }
  document.addEventListener('click',event=>{
    if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    const anchor=event.target.closest?.('a[href]');
    if(!anchor||anchor.hasAttribute('download')||(anchor.target&&anchor.target!=='_self'))return;
    const url=new URL(anchor.href,location.href);
    if(url.origin!==location.origin||!gamePaths.has(url.pathname))return;
    if(reducedMotion.matches)return;
    event.preventDefault();if(destination||navigating)return;
    destination=url.href;trigger=anchor;started=performance.now();
    try{context=canvas.getContext('2d');}catch{context=null;}
    status.textContent=url.pathname.endsWith('v3.html')?'Sprung zum V3-Trainer …':'Sprung zum V2-Trainer …';
    space.setAttribute('aria-hidden','false');lock.hidden=false;document.body.classList.add('is-hyperjumping');document.querySelector('main').setAttribute('aria-busy','true');
    panels.forEach(panel=>{panel.inert=true;});skip.focus({preventScroll:true});frameId=requestAnimationFrame(draw);timer=setTimeout(finish,duration);
  });
  skip.addEventListener('click',finish);
  document.addEventListener('keydown',event=>{if(destination&&event.key==='Escape'){event.preventDefault();finish();}});
  document.addEventListener('visibilitychange',()=>{cancelAnimationFrame(frameId);frameId=0;if(destination&&!navigating&&!document.hidden)frameId=requestAnimationFrame(draw);});
  reducedMotion.addEventListener('change',()=>{if(destination&&reducedMotion.matches)finish();});
  window.addEventListener('pagehide',reset);
  window.addEventListener('pageshow',event=>{if(event.persisted){reset();trigger?.focus({preventScroll:true});}});
})();
