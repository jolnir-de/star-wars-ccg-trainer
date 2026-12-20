(() => {
  const scene=document.querySelector('.home-flight-scene'), control=document.querySelector('.flight-control'), canvas=scene?.querySelector('canvas');
  if(!canvas||!control)return;
  const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)'), preferenceKey='swccg.home.flightsPaused';
  let paused=false,supported=true,renderer,frameId=0,lastFrame=0,flightTime=7;
  try{paused=localStorage.getItem(preferenceKey)==='true';}catch{}
  // Local 3D meshes, perspective projection and directional lighting. No game dependencies.
  const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255);
  const metal=rgb('#becbd4'),frame=rgb('#748b9b'),dark=rgb('#263d50'),red=rgb('#ac4144'),glass=rgb('#143b52'),solar=rgb('#172d42');
  const sub=(a,b)=>a.map((n,i)=>n-b[i]);
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const unit=a=>{const length=Math.hypot(...a)||1;return a.map(n=>n/length);};
  const average=points=>[0,1,2].map(i=>points.reduce((n,p)=>n+p[i],0)/points.length);
  const mix=(a,b,t)=>a.map((n,i)=>n+(b[i]-n)*t);
  function face(mesh,points,color,center,glow=0){
    let normal=unit(cross(sub(points[1],points[0]),sub(points[2],points[0])));
    const middle=average(points);
    if(normal.reduce((sum,n,i)=>sum+n*(middle[i]-center[i]),0)<0)normal=normal.map(n=>-n);
    for(let i=1;i<points.length-1;i++)for(const p of [points[0],points[i],points[i+1]])mesh.push(...p,...normal,...color,glow);
  }
  function solid(mesh,front,back,color){
    const center=average([...front,...back]);face(mesh,front,color,center);face(mesh,back,color,center);
    front.forEach((p,i)=>{const j=(i+1)%front.length;face(mesh,[p,front[j],back[j],back[i]],color,center);});
  }
  function box(mesh,center,size,color){
    const [x,y,z]=center,[w,h,d]=size.map(n=>n/2),corners=depth=>[[x-w,y-h,depth],[x+w,y-h,depth],[x+w,y+h,depth],[x-w,y+h,depth]];
    solid(mesh,corners(z-d),corners(z+d),color);
  }
  function rod(mesh,start,end,radius,color,sides=10,glow=0){
    const direction=unit(sub(end,start)),u=unit(cross(direction,Math.abs(direction[1])<.9?[0,1,0]:[1,0,0])),v=cross(direction,u);
    const ring=center=>Array.from({length:sides},(_,i)=>center.map((n,j)=>n+radius*(Math.cos(i*2*Math.PI/sides)*u[j]+Math.sin(i*2*Math.PI/sides)*v[j])));
    const a=ring(start),b=ring(end),center=average([start,end]);face(mesh,a,color,center,glow);face(mesh,b,color,center,glow);
    a.forEach((p,i)=>{const j=(i+1)%sides;face(mesh,[p,a[j],b[j],b[i]],color,center,glow);});
  }
  function sphere(mesh,center,radius,color){
    const point=(latitude,longitude)=>[center[0]+radius*Math.sin(latitude)*Math.cos(longitude),center[1]+radius*Math.cos(latitude),center[2]+radius*Math.sin(latitude)*Math.sin(longitude)];
    for(let y=0;y<12;y++)for(let x=0;x<20;x++){
      const a=y*Math.PI/12,b=(y+1)*Math.PI/12,c=x*Math.PI/10,d=(x+1)*Math.PI/10;
      if(y===0)face(mesh,[point(a,c),point(b,c),point(b,d)],color,center);
      else if(y===11)face(mesh,[point(a,c),point(b,d),point(a,d)],color,center);
      else face(mesh,[point(a,c),point(b,c),point(b,d),point(a,d)],color,center);
    }
  }
  function xWing(){
    const mesh=[];
    solid(mesh,[[-.55,-.35,-2.8],[.55,-.35,-2.8],[.55,.35,-2.8],[-.55,.35,-2.8]],[[-.13,-.1,6.4],[.13,-.1,6.4],[.13,.1,6.4],[-.13,.1,6.4]],metal);
    box(mesh,[0,0,-1.7],[1.3,.85,1.7],frame);
    for(const side of [-1,1])for(const opening of [-1,1]){
      const wing=[[side*.45,opening*.23,1.1],[side*4,opening*1.45,.1],[side*4,opening*1.45,-1.55],[side*.45,opening*.23,-2.2]];
      solid(mesh,wing.map(p=>[p[0],p[1]-.055,p[2]]),wing.map(p=>[p[0],p[1]+.055,p[2]]),metal);
      const stripe=[mix(wing[0],wing[1],.72),mix(wing[0],wing[1],.88),mix(wing[3],wing[2],.88),mix(wing[3],wing[2],.72)];
      solid(mesh,stripe.map(p=>[p[0],p[1]-.065,p[2]]),stripe.map(p=>[p[0],p[1]+.065,p[2]]),red);
      const engineX=side*.99,engineY=opening*.47;
      rod(mesh,[engineX,engineY,-3],[engineX,engineY,.25],.32,frame,14);
      rod(mesh,[engineX,engineY,-3.04],[engineX,engineY,-3.01],.24,rgb('#f596cf'),14,1);
      rod(mesh,[engineX,engineY,.24],[engineX,engineY,.45],.26,metal,14);
      rod(mesh,[side*4,opening*1.45,-1.9],[side*4,opening*1.45,2.1],.065,metal,8);
      rod(mesh,[side*4,opening*1.45,2.1],[side*4,opening*1.45,3.8],.032,frame,6);
    }
    solid(mesh,[[-.34,.4,-.15],[.34,.4,-.15],[.29,.89,.05],[-.29,.89,.05]],[[-.23,.29,1.65],[.23,.29,1.65],[.20,.47,1.8],[-.20,.47,1.8]],glass);
    for(const side of [-1,1])rod(mesh,[side*.29,.9,.05],[side*.2,.48,1.8],.035,metal,6);
    rod(mesh,[-.29,.90,.05],[.29,.90,.05],.035,metal,6);
    box(mesh,[.32,.08,3.15],[.045,.16,2.4],red);sphere(mesh,[0,.56,-1.1],.19,metal);box(mesh,[0,.67,-1.04],[.13,.1,.11],rgb('#487caa'));
    return mesh;
  }
  function tieFighter(){
    const mesh=[];sphere(mesh,[0,0,0],.83,frame);rod(mesh,[-1.85,0,0],[1.85,0,0],.16,metal,12);
    rod(mesh,[0,0,.60],[0,0,.79],.62,metal,16);rod(mesh,[0,0,.80],[0,0,.82],.51,glass,8);
    for(let i=0;i<8;i++){const angle=i*Math.PI/4;rod(mesh,[0,0,.84],[.50*Math.cos(angle),.50*Math.sin(angle),.84],.025,frame,6);}
    rod(mesh,[0,0,.85],[0,0,.87],.13,dark,8);
    const outline=[[0,1.95,0],[0,1.15,1.25],[0,-1.15,1.25],[0,-1.95,0],[0,-1.15,-1.25],[0,1.15,-1.25]];
    for(const side of [-1,1]){
      const panel=outline.map(p=>[side*1.85,p[1],p[2]]);
      solid(mesh,panel.map(p=>[p[0]-.055,p[1],p[2]]),panel.map(p=>[p[0]+.055,p[1],p[2]]),solar);
      for(const surface of [-1,1]){
        const x=side*1.85+surface*.065;
        panel.forEach((p,i)=>{const a=[x,p[1],p[2]],next=panel[(i+1)%6],b=[x,next[1],next[2]];rod(mesh,a,b,.065,frame,6);rod(mesh,[x,0,0],a,.035,frame,6);});
        for(let z=-.9;z<=.91;z+=.18)rod(mesh,[x,-1.25,z],[x,1.25,z],.007,rgb('#385167'),4);
      }
    }
    return mesh;
  }
  function createRenderer(){
    const gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false,powerPreference:'low-power'});
    if(!gl)return null;
    const vertex=`attribute vec3 position, normal, color; attribute float glow;
      uniform vec3 rotation, translation; uniform float scale, aspect;
      varying vec3 tint; varying float shine;
      vec3 turn(vec3 p){vec3 c=cos(rotation),s=sin(rotation);p=vec3(p.x,c.x*p.y-s.x*p.z,s.x*p.y+c.x*p.z);p=vec3(c.y*p.x+s.y*p.z,p.y,-s.y*p.x+c.y*p.z);return vec3(c.z*p.x-s.z*p.y,s.z*p.x+c.z*p.y,p.z);}
      void main(){vec3 n=turn(normal),p=turn(position)*scale+translation;vec3 light=normalize(vec3(-.4,.8,1.));float diffuse=max(dot(n,light),0.);float highlight=pow(max(dot(n,normalize(light+vec3(0.,0.,1.))),0.),28.);tint=color*(.3+.7*diffuse)+vec3(.18)*highlight;shine=glow;gl_Position=vec4(2.6*p.x/aspect,2.6*p.y,-1.002*p.z-.2002,-p.z);}`;
    const fragment=`precision mediump float;varying vec3 tint;varying float shine;void main(){gl_FragColor=vec4(mix(tint,vec3(1.,.52,.81),shine),1.);}`;
    function shader(type,source){const result=gl.createShader(type);gl.shaderSource(result,source);gl.compileShader(result);if(!gl.getShaderParameter(result,gl.COMPILE_STATUS)){gl.deleteShader(result);throw Error('Flight shader unavailable');}return result;}
    const program=gl.createProgram(),shaders=[shader(gl.VERTEX_SHADER,vertex),shader(gl.FRAGMENT_SHADER,fragment)];
    shaders.forEach(s=>gl.attachShader(program,s));gl.linkProgram(program);shaders.forEach(s=>gl.deleteShader(s));
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))return null;
    gl.useProgram(program);gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);
    const attributes=[['position',3,0],['normal',3,3],['color',3,6],['glow',1,9]].map(([name,size,offset])=>({location:gl.getAttribLocation(program,name),size,offset}));
    const uniforms=Object.fromEntries(['rotation','translation','scale','aspect'].map(name=>[name,gl.getUniformLocation(program,name)]));
    const meshes=[xWing(),tieFighter()].map(vertices=>{const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW);return{buffer,count:vertices.length/10};});
    function draw(time){
      const ratio=Math.min(devicePixelRatio||1,1.5),width=Math.round(innerWidth*ratio),height=Math.round(innerHeight*ratio);
      if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;}
      gl.viewport(0,0,canvas.width,canvas.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniform1f(uniforms.aspect,canvas.width/canvas.height);
      meshes.forEach((mesh,index)=>{
        const progress=((time+(index?4:9))%34)/28;if(progress>1)return;
        const depth=(index?32:29)-12*Math.sin(progress*Math.PI),margin=index?180:330;
        const x=-margin+(innerWidth+2*margin)*progress,y=innerHeight*((innerWidth<760?.38:.68)-(innerWidth<760?.23:.51)*progress+(index?.055:0)),pixelScale=innerHeight*1.3/depth;
        gl.uniform3f(uniforms.translation,(x-innerWidth/2)/pixelScale,(innerHeight/2-y)/pixelScale,-depth);
        gl.uniform3f(uniforms.rotation,.13+Math.sin(progress*6)*.16,1.06+Math.sin(progress*7)*.30,-.18+Math.sin(progress*6.28)*.30);
        gl.uniform1f(uniforms.scale,(index?.76:.48)*Math.max(.60,Math.min(1,innerWidth/900)));
        gl.bindBuffer(gl.ARRAY_BUFFER,mesh.buffer);attributes.forEach(a=>{gl.enableVertexAttribArray(a.location);gl.vertexAttribPointer(a.location,a.size,gl.FLOAT,false,40,a.offset*4);});
        gl.drawArrays(gl.TRIANGLES,0,mesh.count);
      });
    }
    return{draw};
  }
  function stop(){cancelAnimationFrame(frameId);frameId=0;lastFrame=0;}
  function animate(now){
    if(!frameId)return;
    if(!lastFrame||now-lastFrame>=1000/30){if(lastFrame)flightTime+=Math.min(now-lastFrame,100)/1000;lastFrame=now;renderer.draw(flightTime);}
    frameId=requestAnimationFrame(animate);
  }
  const update=()=>{
    stop();const running=!paused&&!reducedMotion.matches&&!document.hidden;
    if(running&&!renderer&&supported){try{renderer=createRenderer();supported=!!renderer;}catch{supported=false;}}
    scene.dataset.running=String(running&&supported);scene.hidden=!supported;control.hidden=reducedMotion.matches||!supported;
    const label=paused?'Animation fortsetzen':'Animation pausieren';control.setAttribute('aria-label',label);control.title=label;
    control.querySelector('.flight-control-label').textContent=label;control.querySelector('.flight-control-icon').textContent=paused?'▶':'Ⅱ';
    if(renderer&&supported){renderer.draw(flightTime);if(running)frameId=requestAnimationFrame(animate);}
  };
  control.addEventListener('click',()=>{paused=!paused;try{localStorage.setItem(preferenceKey,String(paused));}catch{}update();});
  reducedMotion.addEventListener('change',update);document.addEventListener('visibilitychange',update);
  window.addEventListener('resize',()=>{if(renderer&&supported)renderer.draw(flightTime);});
  window.addEventListener('pagehide',stop);window.addEventListener('pageshow',update);
  canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();supported=false;update();});
  canvas.addEventListener('webglcontextrestored',()=>{renderer=null;supported=true;update();});update();
})();
