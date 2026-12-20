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
/* chip parallax */
var chips=document.querySelectorAll('[data-depth]');
if(chips.length&&!reduced&&matchMedia('(pointer:fine)').matches){var tx=0,ty=0,cx=0,cy=0;
addEventListener('pointermove',function(e){tx=(e.clientX/innerWidth-.5);ty=(e.clientY/innerHeight-.5);},{passive:true});
(function loop(){cx+=(tx-cx)*.06;cy+=(ty-cy)*.06;chips.forEach(function(c){var d=+c.dataset.depth;c.style.transform='translate3d('+(cx*d)+'px,'+(cy*d)+'px,0)';});requestAnimationFrame(loop);})();}
/* work filter + insights search */
document.querySelectorAll('[data-filter]').forEach(function(btn){btn.addEventListener('click',function(){
document.querySelectorAll('[data-filter]').forEach(function(b){b.classList.remove('dark')});btn.classList.add('dark');
var f=btn.dataset.filter;document.querySelectorAll('[data-kind]').forEach(function(card){card.style.display=(f==='all'||card.dataset.kind===f)?'':'none';});});});
var search=document.querySelector('#post-search');
if(search){search.addEventListener('input',function(){var q=search.value.toLowerCase();document.querySelectorAll('[data-title]').forEach(function(c){c.style.display=c.dataset.title.toLowerCase().includes(q)?'':'none';});});}
/* quote form -> WhatsApp compose (static-site honest route) */
var form=document.querySelector('form.quote');
if(form){form.addEventListener('submit',function(ev){ev.preventDefault();var ok=true;
form.querySelectorAll('[required],input[type="email"]').forEach(function(f){var err=f.parentElement.querySelector('.err');var v=f.value.trim();var bad=(f.hasAttribute('required')&&!v)||(v&&f.type==='email'&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v))||(v&&f.type==='tel'&&v.replace(/\D/g,'').length<10);
if(err)err.classList.toggle('show',bad);if(bad){ok=false;if(!form.dataset.focused){f.focus();form.dataset.focused='1';}}});delete form.dataset.focused;
if(!ok)return;
var g=function(n){var e=form.querySelector('[name="'+n+'"]');return e?e.value.trim():'';};
var msg='Hello IGRYbuilds, I want a quote.\nName: '+g('name')+'\nBusiness: '+g('business')+'\nService: '+g('service')+'\nCity: '+g('city')+'\nPhone: '+g('phone')+'\nEmail: '+g('email')+'\nProject: '+g('details');
var note=form.querySelector('.form-note');if(note)note.textContent='Opening WhatsApp with your enquiry filled in — press send there to deliver it. Nothing is booked until we reply.';
var link='https://wa.me/917014257991?text='+encodeURIComponent(msg);var fb=form.querySelector('.wa-fallback');if(fb){fb.href=link;fb.style.display='inline-block';}window.open(link,'_blank','noopener');});}
/* faceted crystal WebGL */
var canvas=document.getElementById('gl');
if(!canvas)return;
var gl=canvas.getContext('webgl',{antialias:true,alpha:true});
if(!gl){canvas.style.display='none';return;}
var vs='attribute vec3 p;attribute vec3 n;attribute float s;uniform mat4 m;varying vec3 vN;varying float vS;void main(){vN=mat3(m[0].xyz,m[1].xyz,m[2].xyz)*n;vS=s;gl_Position=m*vec4(p,1.0);}';
var fs='precision mediump float;varying vec3 vN;varying float vS;void main(){vec3 N=normalize(vN);vec3 L=normalize(vec3(-.5,.8,.6));float d=max(dot(N,L),0.0);vec3 teal=vec3(.05,.23,.20);vec3 lite=vec3(.08,.42,.36);vec3 gold=vec3(.91,.63,.13);vec3 col=mix(teal,lite,d);if(vS>0.5)col=mix(gold*.55,gold,d);float rim=pow(1.0-abs(N.z),2.0);col+=rim*vec3(.10,.16,.13);gl_FragColor=vec4(col,1.0);}';
function sh(t,src){var s=gl.createShader(t);gl.shaderSource(s,src);gl.compileShader(s);return s;}
var prog=gl.createProgram();gl.attachShader(prog,sh(gl.VERTEX_SHADER,vs));gl.attachShader(prog,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(prog);gl.useProgram(prog);
/* elongated hexagonal crystal: rings of vertices, flat-shaded facets */
var rings=[[0,1.55,0,0],[.62,.95,0,6],[.86,.25,0,6],[.72,-.55,0,6],[0,-1.6,0,0]];
var verts=[];
function ringPts(r){var pts=[];if(r[3]===0)return[[r[0],r[1],r[2]]];for(var i=0;i<r[3];i++){var a=i/r[3]*Math.PI*2+0.26;pts.push([Math.cos(a)*r[0],r[1],Math.sin(a)*r[0]]);}return pts;}
var R=rings.map(ringPts);
function tri(a,b,c,gold){var ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];
var nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
[a,b,c].forEach(function(p){verts.push(p[0],p[1],p[2],nx,ny,nz,gold?1:0);});}
for(var i=0;i<R.length-1;i++){var A=R[i],B=R[i+1];
if(A.length===1){for(var j=0;j<B.length;j++)tri(A[0],B[(j+1)%B.length],B[j],j===2);}
else if(B.length===1){for(var j2=0;j2<A.length;j2++)tri(A[j2],A[(j2+1)%A.length],B[0],j2===4);}
else{for(var k=0;k<A.length;k++){var k2=(k+1)%A.length;tri(A[k],B[k2],B[k],k===2);tri(A[k],A[k2],B[k2],k===2);}}}
var buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(verts),gl.STATIC_DRAW);
var stride=28,lp=gl.getAttribLocation(prog,'p'),ln=gl.getAttribLocation(prog,'n'),ls=gl.getAttribLocation(prog,'s');
gl.enableVertexAttribArray(lp);gl.vertexAttribPointer(lp,3,gl.FLOAT,false,stride,0);
gl.enableVertexAttribArray(ln);gl.vertexAttribPointer(ln,3,gl.FLOAT,false,stride,12);
gl.enableVertexAttribArray(ls);gl.vertexAttribPointer(ls,1,gl.FLOAT,false,stride,24);
var um=gl.getUniformLocation(prog,'m');
gl.enable(gl.DEPTH_TEST);
var mouseX=0,mouseY=0,scrollP=0,visible=true;
addEventListener('pointermove',function(e){mouseX=e.clientX/innerWidth-.5;mouseY=e.clientY/innerHeight-.5;},{passive:true});
addEventListener('scroll',function(){scrollP=Math.min(scrollY/900,1);},{passive:true});
if('IntersectionObserver'in window)new IntersectionObserver(function(e){visible=e[0].isIntersecting;}).observe(canvas);
function resize(){var r=canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,innerWidth<720?1.25:1.75);
canvas.width=Math.max(2,r.width*dpr);canvas.height=Math.max(2,r.height*dpr);gl.viewport(0,0,canvas.width,canvas.height);}
addEventListener('resize',resize);resize();
function frame(t){
var ry=t*0.00022+mouseX*0.7+scrollP*1.4,rx=0.18+mouseY*0.35+scrollP*0.5;
var cy=Math.cos(ry),sy=Math.sin(ry),cx=Math.cos(rx),sx=Math.sin(rx);
var asp=canvas.width/canvas.height,sc=0.62;
var m=[cy*sc/asp,sx*sy*sc,-cx*sy,0, 0,cx*sc,sx,0, sy*sc/asp,-sx*cy*sc,cx*cy,0, 0,Math.sin(t*0.0006)*0.045,0,1];
gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
gl.uniformMatrix4fv(um,false,m);gl.drawArrays(gl.TRIANGLES,0,verts.length/7);}
if(reduced){frame(1200);}
else{var last=0;(function anim(t){requestAnimationFrame(anim);if(!visible||t-last<33)return;last=t;frame(t);})(0);}
})();
