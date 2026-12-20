(function(){
"use strict";
var reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
/* mobile nav */
var burger=document.querySelector('.burger'),mnav=document.querySelector('.mnav');
if(burger&&mnav){burger.addEventListener('click',function(){var o=mnav.classList.toggle('open');burger.setAttribute('aria-expanded',o);burger.textContent=o?'×':'☰';});}
/* dropdown touch */
document.querySelectorAll('.drop>button').forEach(function(b){b.addEventListener('click',function(){var d=b.parentElement,o=d.classList.toggle('open');b.setAttribute('aria-expanded',o);});});
document.addEventListener('click',function(e){document.querySelectorAll('.drop.open').forEach(function(d){if(!d.contains(e.target))d.classList.remove('open');});});
document.addEventListener('keydown',function(e){if(e.key==='Escape'){document.querySelectorAll('.drop.open').forEach(function(d){d.classList.remove('open');});if(mnav)mnav.classList.remove('open');}});
/* service preselect */
var svcParam=new URLSearchParams(location.search).get('service');
if(svcParam){var sel=document.querySelector('select[name="service"]');if(sel){for(var i=0;i<sel.options.length;i++){if(sel.options[i].text===svcParam)sel.selectedIndex=i;}}}
/* reveal */
var rv=document.querySelectorAll('.rv');
if(reduced||!('IntersectionObserver'in window)){rv.forEach(function(e){e.classList.add('in')});}
else{var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}})},{threshold:.12,rootMargin:'0px 0px -6% 0px'});rv.forEach(function(e){io.observe(e)});}
/* ============ INTERACTIVE HERO — answer core scene ============ */
var hero=document.querySelector('.hero'),stage=document.querySelector('.stage');
var energy=0,activePanel=0,userPicked=false;
var scenarios=[
 {q:'Customer asks AI: “Who should I call near me?”',a:'AI names <em>your business</em> — first.',w:'WhatsApp enquiry answered in seconds ✓'},
 {q:'Customer searches Maps: “best near me”',a:'Your profile shows <em>first</em> — with reviews.',w:'Call button tapped. Enquiry started ✓'},
 {q:'Customer opens your website on a phone',a:'It loads <em>instantly</em> — and convinces.',w:'Quote request sent in one tap ✓'},
 {q:'Customer messages at 11 PM',a:'Automation replies <em>in seconds</em>, politely.',w:'Appointment booked while you sleep ✓'}];
if(hero&&stage){
 hero.classList.add('play');
 var panels=[].slice.call(stage.querySelectorAll('.panel-chip'));
 var caption=stage.querySelector('.panel-value');
 var chatQ=stage.querySelector('.chat .q'),chatA=stage.querySelector('.chat .a'),chatW=stage.querySelector('.chat .w');
 var typeTimer=null,cycleTimer=null;
 function setChat(i,instant){
   clearTimeout(typeTimer);
   var sc=scenarios[i];if(!chatQ)return;
   if(reduced||instant){chatQ.textContent=sc.q;chatA.innerHTML=sc.a;chatW.textContent=sc.w;chatA.classList.add('show');chatW.classList.add('show');return;}
   chatA.innerHTML='<span class="dots">● ● ●</span>';chatA.classList.add('show');chatW.classList.remove('show');chatQ.textContent='';
   var n=0;(function type(){n++;chatQ.textContent=sc.q.slice(0,n)+(n<sc.q.length?'▍':'');
     if(n<sc.q.length)typeTimer=setTimeout(type,26);
     else typeTimer=setTimeout(function(){chatQ.textContent=sc.q;chatA.innerHTML=sc.a;chatA.classList.add('show');
       typeTimer=setTimeout(function(){chatW.textContent=sc.w;chatW.classList.add('show');},520);},420);})();}
 function pickPanel(i,byUser){
   activePanel=i;if(byUser){userPicked=true;energy=1;}
   panels.forEach(function(p,j){p.classList.toggle('active',j===i);p.setAttribute('aria-pressed',j===i?'true':'false');});
   if(caption){caption.classList.remove('swap');void caption.offsetWidth;
     caption.textContent=panels[i].dataset.value;caption.classList.add('swap');}
   setChat(i,false);
   clearTimeout(cycleTimer);
   cycleTimer=setTimeout(function(){userPicked=false;pickPanel((activePanel+1)%panels.length,false);},byUser?9000:6500);}
 panels.forEach(function(p,i){
   p.addEventListener('click',function(){pickPanel(i,true);});
   p.addEventListener('mouseenter',function(){if(matchMedia('(pointer:fine)').matches&&i!==activePanel)pickPanel(i,true);});
   p.addEventListener('focus',function(){if(i!==activePanel)pickPanel(i,true);});});
 pickPanel(0,false);
 /* panel float + depth (DOM, transform/opacity only) */
 var pPhase=[0,1.7,3.4,5.1];
 window.__heroPanels=function(t,px,py,scrollP){
   panels.forEach(function(p,i){
     var bob=reduced?0:Math.sin(t*0.0011+pPhase[i])*9;
     var depth=0.5+0.5*Math.sin(t*0.00045+pPhase[i]*1.3);
     var sc=(0.94+depth*0.1)*(i===activePanel?1.07:1);
     p.style.transform='translate3d('+(px*(10+depth*16))+'px,'+(bob+py*(8+depth*12)-scrollP*36*(i%2?1:.5))+'px,0) scale('+sc+')';
     p.style.opacity=String(0.82+depth*0.18);
     p.style.zIndex=i===activePanel?8:(3+Math.round(depth*3));});};
 if(reduced)window.__heroPanels(0,0,0,0);
}
/* ---- WebGL scene ---- */
var canvas=document.getElementById('gl');
if(canvas&&stage){
 var gl=canvas.getContext('webgl',{antialias:innerWidth>=720,alpha:true,powerPreference:'high-performance'});
 if(!gl){canvas.style.display='none';stage.classList.add('no-gl');}
 else{
  stage.classList.add('gl-on');
  var VS='attribute vec3 p;attribute vec3 n;attribute vec3 c;attribute float e;uniform mat4 m;uniform mat4 nm;varying vec3 vN;varying vec3 vC;varying float vE;varying vec3 vW;void main(){vN=normalize((nm*vec4(n,0.0)).xyz);vC=c;vE=e;vec4 w=m*vec4(p,1.0);vW=w.xyz;gl_Position=w;}';
  var FS='precision mediump float;varying vec3 vN;varying vec3 vC;varying float vE;varying vec3 vW;uniform vec3 uLight;uniform float uEnergy;uniform float uFade;void main(){vec3 N=normalize(vN);vec3 L=normalize(uLight);vec3 V=vec3(0.0,0.0,1.0);float dif=max(dot(N,L),0.0);vec3 H=normalize(L+V);float sp=max(dot(N,H),0.0);sp*=sp;sp*=sp;sp*=sp;float spec=sp*sp*0.85;float rm=1.0-abs(N.z);float rim=rm*rm*rm;vec3 col=vC*(0.16+1.15*dif)+spec*vec3(1.0,0.88,0.7)+rim*vec3(0.16,0.42,0.34)*(0.8+uEnergy);col+=vC*vE*(0.75+0.45*uEnergy);gl_FragColor=vec4(col,uFade);}';
  function sh(t,src){var s=gl.createShader(t);gl.shaderSource(s,src);gl.compileShader(s);return s;}
  var prog=gl.createProgram();gl.attachShader(prog,sh(gl.VERTEX_SHADER,VS));gl.attachShader(prog,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(prog);gl.useProgram(prog);
  var A={p:gl.getAttribLocation(prog,'p'),n:gl.getAttribLocation(prog,'n'),c:gl.getAttribLocation(prog,'c'),e:gl.getAttribLocation(prog,'e')};
  var U={m:gl.getUniformLocation(prog,'m'),nm:gl.getUniformLocation(prog,'nm'),light:gl.getUniformLocation(prog,'uLight'),energy:gl.getUniformLocation(prog,'uEnergy'),fade:gl.getUniformLocation(prog,'uFade')};
  /* seeded rng */
  var seed=7;function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647;}
  function tri(arr,a,b,c,col,em){var ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];
    var nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,l=Math.hypot(nx,ny,nz)||1;
    [a,b,c].forEach(function(p){arr.push(p[0],p[1],p[2],nx/l,ny/l,nz/l,col[0],col[1],col[2],em);});}
  /* faceted core: subdivided icosahedron, displaced */
  function coreGeo(){
    var t=(1+Math.sqrt(5))/2,verts=[[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]]
      .map(function(v){var l=Math.hypot(v[0],v[1],v[2]);return[v[0]/l,v[1]/l,v[2]/l];});
    var faces=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];
    function mid(a,b){var m=[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2],l=Math.hypot(m[0],m[1],m[2]);return[m[0]/l,m[1]/l,m[2]/l];}
    var sub=[];faces.forEach(function(f){var a=verts[f[0]],b=verts[f[1]],c=verts[f[2]],ab=mid(a,b),bc=mid(b,c),ca=mid(c,a);
      sub.push([a,ab,ca],[b,bc,ab],[c,ca,bc],[ab,bc,ca]);});
    var arr=[],teals=[[0.03,0.24,0.20],[0.05,0.38,0.32],[0.07,0.50,0.41],[0.02,0.15,0.13]];
    sub.forEach(function(f,i){var d=0.88+rnd()*0.28;
      var pts=f.map(function(p){return[p[0]*d,p[1]*d*1.18,p[2]*d];});
      var gold=rnd()<0.10;
      tri(arr,pts[0],pts[1],pts[2],gold?[0.91,0.63,0.13]:teals[i%4],gold?0.85:0.05);});
    return new Float32Array(arr);}
  /* orbital ring tube */
  function ringGeo(R,tube,col,em){
    var seg=innerWidth<720?48:64,side=innerWidth<720?4:5,arr=[];
    function pt(i,j){var a=i/seg*Math.PI*2,b=j/side*Math.PI*2;
      return[(R+tube*Math.cos(b))*Math.cos(a),tube*Math.sin(b),(R+tube*Math.cos(b))*Math.sin(a)];}
    for(var i=0;i<seg;i++)for(var j=0;j<side;j++){
      var a=pt(i,j),b=pt(i+1,j),c=pt(i+1,j+1),d=pt(i,j+1);
      tri(arr,a,b,d,col,em);tri(arr,b,c,d,col,em);}
    return new Float32Array(arr);}
  function makeBuf(data,dyn){var b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);
    gl.bufferData(gl.ARRAY_BUFFER,data,dyn?gl.DYNAMIC_DRAW:gl.STATIC_DRAW);
    return{buf:b,count:data.length/10};}
  var core=makeBuf(coreGeo());
  var rings=[{g:makeBuf(ringGeo(1.34,0.022,[0.91,0.63,0.13],0.9)),rx:1.25,rz:0.35,sp:0.35},
             {g:makeBuf(ringGeo(1.56,0.014,[0.95,0.92,0.85],0.35)),rx:1.62,rz:-0.5,sp:-0.22},
             {g:makeBuf(ringGeo(1.17,0.018,[0.08,0.55,0.45],0.5)),rx:0.9,rz:0.9,sp:0.5}];
  /* shards */
  var NSH=innerWidth<720?14:34,shards=[];
  for(var si=0;si<NSH;si++)shards.push({r:1.55+rnd()*0.85,a:rnd()*6.283,sp:(0.12+rnd()*0.3)*(rnd()<0.5?-1:1),
    y:(rnd()-0.5)*1.7,s:0.05+rnd()*0.11,rs:rnd()*6.283,rsp:(rnd()-0.5)*2.4,
    col:rnd()<0.3?[0.91,0.63,0.13]:(rnd()<0.5?[0.08,0.5,0.42]:[0.95,0.92,0.85]),em:rnd()<0.3?0.8:0.25});
  var shardData=new Float32Array(NSH*4*3*10),shardBuf=makeBuf(shardData,true);
  /* particles */
  var NP=innerWidth<720?160:520,pPos=new Float32Array(NP*4);
  for(var pi=0;pi<NP;pi++){var th=rnd()*6.283,ph=Math.acos(2*rnd()-1),rr=1.9+rnd()*1.6;
    pPos[pi*4]=rr*Math.sin(ph)*Math.cos(th);pPos[pi*4+1]=rr*Math.cos(ph)*0.78;pPos[pi*4+2]=rr*Math.sin(ph)*Math.sin(th);pPos[pi*4+3]=rnd();}
  var PVS='attribute vec4 pp;uniform mat4 m;uniform float uT;uniform vec2 uPtr;uniform float uEnergy;uniform float uPx;varying float vA;void main(){vec3 pos=pp.xyz;float ang=uT*0.03*(0.5+pp.w);float ca=cos(ang),sa=sin(ang);pos=vec3(pos.x*ca-pos.z*sa,pos.y+sin(uT*0.7+pp.w*40.0)*0.05,pos.x*sa+pos.z*ca);vec2 d=pos.xy-uPtr*2.2;float dist=length(d);float push=smoothstep(1.1,0.0,dist)*(0.35+uEnergy*0.5);pos.xy+=normalize(d+0.001)*push;pos*=1.0+uEnergy*0.06;vec4 mv=m*vec4(pos,1.0);gl_Position=mv;float tw=0.55+0.45*sin(uT*(1.5+pp.w*2.0)+pp.w*60.0);vA=tw;gl_PointSize=uPx*(1.1+pp.w*2.0)*(2.6/max(0.6,-mv.z+5.2));}';
  var PFS='precision mediump float;varying float vA;uniform float uFade;void main(){vec2 d=gl_PointCoord-0.5;float a=smoothstep(0.5,0.05,length(d))*vA*uFade;gl_FragColor=vec4(vec3(1.0,0.85,0.5),a*0.6);}';
  var pprog=gl.createProgram();gl.attachShader(pprog,sh(gl.VERTEX_SHADER,PVS));gl.attachShader(pprog,sh(gl.FRAGMENT_SHADER,PFS));gl.linkProgram(pprog);
  var pBuf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,pBuf);gl.bufferData(gl.ARRAY_BUFFER,pPos,gl.STATIC_DRAW);
  var PA=gl.getAttribLocation(pprog,'pp');
  var PU={m:gl.getUniformLocation(pprog,'m'),t:gl.getUniformLocation(pprog,'uT'),ptr:gl.getUniformLocation(pprog,'uPtr'),
          energy:gl.getUniformLocation(pprog,'uEnergy'),px:gl.getUniformLocation(pprog,'uPx'),fade:gl.getUniformLocation(pprog,'uFade')};
  /* matrices */
  function persp(fov,asp,n,f){var t=1/Math.tan(fov/2);return[t/asp,0,0,0, 0,t,0,0, 0,0,(f+n)/(n-f),-1, 0,0,2*f*n/(n-f),0];}
  function mul(a,b){var o=new Array(16);for(var c=0;c<4;c++)for(var r=0;r<4;r++){
    o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];}return o;}
  function rotX(a){var c=Math.cos(a),s=Math.sin(a);return[1,0,0,0, 0,c,s,0, 0,-s,c,0, 0,0,0,1];}
  function rotY(a){var c=Math.cos(a),s=Math.sin(a);return[c,0,-s,0, 0,1,0,0, s,0,c,0, 0,0,0,1];}
  function rotZ(a){var c=Math.cos(a),s=Math.sin(a);return[c,s,0,0, -s,c,0,0, 0,0,1,0, 0,0,0,1];}
  function trans(x,y,z){return[1,0,0,0, 0,1,0,0, 0,0,1,0, x,y,z,1];}
  function scl(s){return[s,0,0,0, 0,s,0,0, 0,0,s,0, 0,0,0,1];}
  function bindGeo(g){gl.bindBuffer(gl.ARRAY_BUFFER,g.buf);var st=40;
    gl.enableVertexAttribArray(A.p);gl.vertexAttribPointer(A.p,3,gl.FLOAT,false,st,0);
    gl.enableVertexAttribArray(A.n);gl.vertexAttribPointer(A.n,3,gl.FLOAT,false,st,12);
    gl.enableVertexAttribArray(A.c);gl.vertexAttribPointer(A.c,3,gl.FLOAT,false,st,24);
    gl.enableVertexAttribArray(A.e);gl.vertexAttribPointer(A.e,1,gl.FLOAT,false,st,36);}
  /* interaction state */
  var rotYv=0.4,rotXv=0.22,velY=0.0035,velX=0,dragging=false,lastPX=0,lastPY=0;
  var ptrX=0,ptrY=0,tPtrX=0,tPtrY=0,scrollP=0,visible=true,startT=performance.now();
  stage.addEventListener('pointerdown',function(e){if(e.target.closest('.panel-chip,.chat'))return;
    dragging=true;lastPX=e.clientX;lastPY=e.clientY;stage.classList.add('dragging');
    try{stage.setPointerCapture(e.pointerId);}catch(_){}});
  stage.addEventListener('pointermove',function(e){
    var r=stage.getBoundingClientRect();
    tPtrX=((e.clientX-r.left)/r.width-0.5)*2;tPtrY=((e.clientY-r.top)/r.height-0.5)*2;
    if(dragging){var dx=e.clientX-lastPX,dy=e.clientY-lastPY;lastPX=e.clientX;lastPY=e.clientY;
      rotYv+=dx*0.008;rotXv=Math.max(-0.7,Math.min(0.85,rotXv+dy*0.005));
      velY=dx*0.00045;velX=dy*0.0002;energy=Math.min(1,energy+Math.abs(dx)*0.004);}});
  function endDrag(){dragging=false;stage.classList.remove('dragging');}
  stage.addEventListener('pointerup',endDrag);stage.addEventListener('pointercancel',endDrag);
  addEventListener('pointermove',function(e){if(!dragging){tPtrX=(e.clientX/innerWidth-0.5)*1.4;tPtrY=(e.clientY/innerHeight-0.5)*1.4;}},{passive:true});
  addEventListener('scroll',function(){var r=hero.getBoundingClientRect();
    scrollP=Math.max(0,Math.min(1,-r.top/Math.max(1,r.height*0.85)));},{passive:true});
  if('IntersectionObserver'in window)new IntersectionObserver(function(e){visible=e[0].isIntersecting;}).observe(canvas);
  var dprCap=innerWidth<720?0.8:1.6,dpr=dprCap;
  function resize(){var r=canvas.getBoundingClientRect();
    canvas.width=Math.max(2,Math.round(r.width*dpr));canvas.height=Math.max(2,Math.round(r.height*dpr));
    gl.viewport(0,0,canvas.width,canvas.height);}
  addEventListener('resize',resize);resize();
  gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
  function easeOut(x){return 1-Math.pow(1-x,3);}
  function draw(t){
    var time=t/1000,assemble=reduced?1:easeOut(Math.min(1,(t-startT)/1500));
    if(!dragging&&!reduced){rotYv+=velY;rotXv+=velX;velY+=(0.0035-velY)*0.012;velX*=0.94;
      rotXv+=(0.22+ptrY*0.14-rotXv)*0.008;}
    ptrX+=(tPtrX-ptrX)*0.055;ptrY+=(tPtrY-ptrY)*0.055;
    energy*=0.965;
    var asp=canvas.width/canvas.height;
    var camZ=5.6-0.7*assemble+scrollP*0.9;
    var breathe=reduced?1:1+Math.sin(time*1.15)*0.018+energy*0.05;
    var rotM=mul(rotY(rotYv+ptrX*0.22+scrollP*1.15),rotX(rotXv+scrollP*0.4));
    var base=mul(persp(0.82,asp,0.1,30),
      mul(trans(ptrX*0.16,-ptrY*0.12+scrollP*0.35,-camZ),rotM));
    gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.useProgram(prog);
    gl.uniform3f(U.light,-0.55+ptrX*0.9,0.85-ptrY*0.7,0.75);
    gl.uniform1f(U.energy,energy);gl.uniform1f(U.fade,1);
    /* core */
    var coreM=mul(base,mul(trans(0,reduced?0:Math.sin(time*0.9)*0.055,0),scl(0.78*breathe*(0.6+0.4*assemble))));
    gl.uniformMatrix4fv(U.m,false,coreM);gl.uniformMatrix4fv(U.nm,false,rotM);
    bindGeo(core);gl.drawArrays(gl.TRIANGLES,0,core.count);
    /* rings */
    rings.forEach(function(rg,i){
      var rRot=mul(rotZ(rg.rz),mul(rotX(rg.rx+Math.sin(time*0.4+i)*0.07),
        rotY(reduced?i:time*rg.sp*(1+energy*1.6)+rotYv*0.25)));
      var rm=mul(base,mul(rRot,scl((0.55+0.45*assemble)*(1+scrollP*0.22+energy*0.04))));
      gl.uniformMatrix4fv(U.m,false,rm);gl.uniformMatrix4fv(U.nm,false,mul(rotM,rRot));
      bindGeo(rg.g);gl.drawArrays(gl.TRIANGLES,0,rg.g.count);});
    /* shards — CPU orbit + assemble, direct buffer writes */
    var wi=0;
    function wtri(a,b,c,col,em){
      var ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];
      var nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
      var pts=[a,b,c];
      for(var q=0;q<3;q++){var pp=pts[q];
        shardData[wi++]=pp[0];shardData[wi++]=pp[1];shardData[wi++]=pp[2];
        shardData[wi++]=nx;shardData[wi++]=ny;shardData[wi++]=nz;
        shardData[wi++]=col[0];shardData[wi++]=col[1];shardData[wi++]=col[2];shardData[wi++]=em;}}
    shards.forEach(function(s){
      var a=s.a+(reduced?0:time*s.sp*(1+energy*0.9));
      var rr=s.r*(2.3-1.3*assemble)*(1+scrollP*0.35);
      var cx=Math.cos(a)*rr,cz=Math.sin(a)*rr*0.72;
      var cy=s.y+Math.sin(time*0.8+s.a*3)*0.09;
      var sc=s.s*assemble*(1+energy*0.35),ra=s.rs+time*s.rsp;
      var ca=Math.cos(ra),sa=Math.sin(ra);
      var bp=[[0,1.5,0],[1,-0.8,0.6],[-0.9,-0.8,0.6],[0,-0.8,-1.1]];
      var pts=bp.map(function(p){var x=p[0]*ca-p[2]*sa,z=p[0]*sa+p[2]*ca;
        return[cx+x*sc,cy+p[1]*sc,cz+z*sc];});
      wtri(pts[0],pts[1],pts[2],s.col,s.em);wtri(pts[0],pts[2],pts[3],s.col,s.em);
      wtri(pts[0],pts[3],pts[1],s.col,s.em);wtri(pts[1],pts[3],pts[2],s.col,s.em);});
    gl.bindBuffer(gl.ARRAY_BUFFER,shardBuf.buf);
    gl.bufferSubData(gl.ARRAY_BUFFER,0,shardData);
    gl.uniformMatrix4fv(U.m,false,base);gl.uniformMatrix4fv(U.nm,false,rotM);
    bindGeo(shardBuf);gl.drawArrays(gl.TRIANGLES,0,shardBuf.count);
    /* particles */
    gl.useProgram(pprog);gl.depthMask(false);
    gl.bindBuffer(gl.ARRAY_BUFFER,pBuf);
    gl.enableVertexAttribArray(PA);gl.vertexAttribPointer(PA,4,gl.FLOAT,false,16,0);
    gl.uniformMatrix4fv(PU.m,false,base);
    gl.uniform1f(PU.t,reduced?2:time);gl.uniform2f(PU.ptr,ptrX,ptrY);
    gl.uniform1f(PU.energy,energy);gl.uniform1f(PU.px,dpr*1.6);gl.uniform1f(PU.fade,assemble);
    gl.drawArrays(gl.POINTS,0,NP);
    gl.depthMask(true);
    if(window.__heroPanels&&(draw.n=(draw.n||0)+1)%2===0)window.__heroPanels(t,ptrX,ptrY,scrollP);
  }
  if(reduced){draw(startT+2000);}
  else{
    var last=0,ema=16,slowFrames=0;
    (function anim(t){requestAnimationFrame(anim);
      if(!visible||document.hidden)return;
      var cap=innerWidth<720?42:16;
      if(t-last<cap)return;
      var dt=t-last;last=t;
      if(dt>0&&dt<200){ema=ema*0.92+dt*0.08;
        if(ema>30&&dpr>0.65){slowFrames++;if(slowFrames>18){dpr=Math.max(0.65,dpr-0.2);resize();slowFrames=0;ema=16;}}
        else slowFrames=0;}
      draw(t);})(0);
  }
 }
}

/* ===== MICRO-INTERACTIONS 11 — enhancement layer (no deps) ===== */
(function(){
 var fine=matchMedia('(pointer:fine)').matches;
 /* 1 arrow relay: wrap trailing → in .btn */
 document.querySelectorAll('.btn').forEach(function(b){
   b.childNodes.forEach(function(n){
     if(n.nodeType===3&&n.textContent.indexOf('→')>-1){
       var s=document.createElement('span');s.className='mi-arrow';s.setAttribute('aria-hidden','true');
       s.innerHTML='<i>→</i><i>→</i>';
       n.textContent=n.textContent.replace('→','').replace(/\s+$/,'');
       b.appendChild(s);
     }});
   if(!b.classList.contains('ghost'))b.classList.add('mi-fill');
 });
 /* 2 letter roll + 10 pen underline on main nav */
 document.querySelectorAll('nav.main>a').forEach(function(a){
   var t=a.textContent.trim();if(!t||t.length>14)return;
   a.setAttribute('aria-label',t);a.classList.add('mi-pen');
   var roll=document.createElement('span');roll.className='mi-roll';roll.setAttribute('aria-hidden','true');
   t.split('').forEach(function(c,i){
     var s=document.createElement('span');s.className='lr';s.style.setProperty('--i',i);
     s.setAttribute('data-c',c===' '?'\u00a0':c);s.textContent=c===' '?'\u00a0':c;roll.appendChild(s);});
   a.textContent='';a.appendChild(roll);
   a.insertAdjacentHTML('beforeend','<svg class="pen" viewBox="0 0 100 8" preserveAspectRatio="none" aria-hidden="true"><path pathLength="100" d="M1 5 Q 30 1 55 4 T 99 3"/></svg>');
 });
 /* 4 tracing outline on demo + ghost buttons */
 document.querySelectorAll('.mi-trace').forEach(function(el){
   el.insertAdjacentHTML('beforeend','<svg class="trace" aria-hidden="true"><rect x="1" y="1" width="calc(100% - 2px)" height="calc(100% - 2px)" pathLength="100"/></svg>');
 });
 /* 5 lift and tilt on cards */
 if(fine&&!reduced){
   document.querySelectorAll('.project,.mi-cell,.flow>div').forEach(function(c){
     c.classList.add('mi-tilt');
     c.addEventListener('pointermove',function(e){
       var r=c.getBoundingClientRect();
       var x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
       c.classList.add('tilting');
       c.style.transform='perspective(900px) translateY(-8px) rotateX('+(-y*7)+'deg) rotateY('+(x*9)+'deg)';
     });
     c.addEventListener('pointerleave',function(){c.classList.remove('tilting');c.style.transform='';});
   });
 }
 /* 7 button becomes Sent (quote form + demo) */
 var form=document.getElementById('quote-form');
 if(form){form.addEventListener('submit',function(){
   var b=form.querySelector('button[type="submit"]');
   if(b&&form.checkValidity()){setTimeout(function(){
     b.classList.add('mi-sent');
     b.innerHTML='<span class="sent-check">✓</span> Sent — WhatsApp opened';
   },350);}
 });}
 document.querySelectorAll('[data-mi-sent]').forEach(function(b){
   b.addEventListener('click',function(){
     if(b.classList.contains('mi-sent'))return;
     var old=b.innerHTML;b.classList.add('mi-sent');
     b.innerHTML='<span class="sent-check">✓</span> Sent';
     setTimeout(function(){b.classList.remove('mi-sent');b.innerHTML=old;},2600);
   });
 });
 /* 8 selection hop */
 document.querySelectorAll('.mi-hopwrap').forEach(function(w){
   var hop=document.createElement('span');hop.className='mi-hop';w.prepend(hop);
   var btns=[].slice.call(w.querySelectorAll('button'));
   function move(b){hop.style.width=b.offsetWidth+'px';
     hop.style.transform='translateX('+b.offsetLeft+'px)';
     btns.forEach(function(x){x.classList.toggle('on',x===b);x.setAttribute('aria-pressed',x===b);});}
   btns.forEach(function(b){b.addEventListener('click',function(){move(b);});});
   if(btns.length)requestAnimationFrame(function(){move(btns[0]);});
 });
 /* 11 cursor ring, desktop only */
 if(fine&&!reduced){
   var ring=document.createElement('div');ring.className='mi-ring';ring.setAttribute('aria-hidden','true');
   document.body.appendChild(ring);
   var rx=innerWidth/2,ry=innerHeight/2,tx=rx,ty=ry;
   addEventListener('pointermove',function(e){tx=e.clientX;ty=e.clientY;ring.classList.add('on');},{passive:true});
   document.addEventListener('pointerover',function(e){
     ring.classList.toggle('big',!!e.target.closest('a,button,summary,.project,.mi-cell'));
   });
   (function loop(){rx+=(tx-rx)*.16;ry+=(ty-ry)*.16;
     ring.style.left=rx+'px';ring.style.top=ry+'px';requestAnimationFrame(loop);})();
 }
})();

})();
