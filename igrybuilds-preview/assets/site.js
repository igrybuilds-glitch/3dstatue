/* IGRYbuilds v6 — lightweight canvas signature (no 546KB WebGL: phone smoothness wins).
   Discipline: transform/opacity motion, DPR cap 1.75, paused off-screen, reduced-motion off. */
(function(){
"use strict";
document.documentElement.classList.add("js");
var reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
var finePointer=window.matchMedia("(pointer: fine)").matches;

/* particle field: enquiry dots drifting toward connection — hero + CTA band */
function particles(canvas,opts){
 if(!canvas||reduced)return;
 var ctx=canvas.getContext("2d");if(!ctx)return;
 var W=0,H=0,pts=[],raf=0,running=false,mx=-999,my=-999;
 var DPR=Math.min(window.devicePixelRatio||1,1.75);
 function resize(){
  var r=canvas.parentElement.getBoundingClientRect();
  W=r.width;H=r.height;canvas.width=W*DPR;canvas.height=H*DPR;ctx.setTransform(DPR,0,0,DPR,0,0);
  var n=Math.min(opts.max,Math.max(18,Math.floor(W*H/26000)));
  pts=[];for(var i=0;i<n;i++)pts.push({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*.35,vy:(Math.random()-.5)*.35,r:1.4+Math.random()*2.2});
 }
 function frame(){
  if(!running)return;
  ctx.clearRect(0,0,W,H);
  for(var i=0;i<pts.length;i++){var p=pts[i];
   var dx=mx-p.x,dy=my-p.y,d2=dx*dx+dy*dy;
   if(d2<14400){p.vx+=dx/d2*2.2;p.vy+=dy/d2*2.2;}
   p.vx*=.985;p.vy*=.985;p.x+=p.vx;p.y+=p.vy;
   if(p.x<0)p.x=W;if(p.x>W)p.x=0;if(p.y<0)p.y=H;if(p.y>H)p.y=0;
   ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,6.283);ctx.fillStyle=opts.dot;ctx.fill();
   for(var j=i+1;j<pts.length;j++){var q=pts[j],ddx=p.x-q.x,ddy=p.y-q.y,dd=ddx*ddx+ddy*ddy;
    if(dd<11000){ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);
     ctx.strokeStyle=opts.line;ctx.globalAlpha=1-dd/11000;ctx.lineWidth=1;ctx.stroke();ctx.globalAlpha=1;}}
  }
  raf=requestAnimationFrame(frame);
 }
 function start(){if(!running){running=true;raf=requestAnimationFrame(frame);}}
 function stop(){running=false;cancelAnimationFrame(raf);}
 resize();window.addEventListener("resize",resize,{passive:true});
 if(finePointer){canvas.parentElement.addEventListener("pointermove",function(e){
  var r=canvas.getBoundingClientRect();mx=e.clientX-r.left;my=e.clientY-r.top;},{passive:true});
  canvas.parentElement.addEventListener("pointerleave",function(){mx=-999;my=-999;});}
 new IntersectionObserver(function(es){es.forEach(function(e){e.isIntersecting?start():stop();});}).observe(canvas);
 document.addEventListener("visibilitychange",function(){document.hidden?stop():start();});
}
particles(document.getElementById("heroCanvas"),{max:64,dot:"rgba(16,19,24,.38)",line:"rgba(16,19,24,.18)"});
particles(document.getElementById("ctaCanvas"),{max:56,dot:"rgba(244,244,240,.75)",line:"rgba(244,244,240,.32)"});

/* lazy 3D signature: idle + capable device only, screenshot is the poster */
(function(){var c=document.getElementById("hero3d");if(!c||reduced)return;
 if(navigator.connection&&navigator.connection.saveData)return;
 if((navigator.hardwareConcurrency||4)<4)return;
 function load(){var s=document.createElement("script");s.src="/assets/vendor/hero3d-v6.min.js";s.defer=true;document.body.appendChild(s);}
 if("requestIdleCallback" in window)requestIdleCallback(load,{timeout:2500});else setTimeout(load,900);
})();
/* before/after slider (drag, tap, keyboard via range) */
document.querySelectorAll(".ba").forEach(function(ba){
 var input=ba.querySelector("input[type=range]");if(!input)return;
 function set(){ba.style.setProperty("--split",input.value+"%");}
 input.addEventListener("input",set);set();
});

/* exploded layers on scroll into view */
var layers=document.querySelector(".layers");
if(layers&&!reduced){
 new IntersectionObserver(function(es,ob){es.forEach(function(e){
  if(e.isIntersecting){layers.classList.add("exploded");ob.disconnect();}});},{threshold:.35}).observe(layers);
}else if(layers){layers.classList.add("exploded");}

/* magnetic elastic CTA (desktop pointer only; tap = normal button) */
if(finePointer&&!reduced){
 document.querySelectorAll(".magnetic").forEach(function(el){
  el.addEventListener("pointermove",function(e){
   var r=el.getBoundingClientRect();
   var x=(e.clientX-r.left-r.width/2)*.28,y=(e.clientY-r.top-r.height/2)*.38;
   el.style.transform="translate("+x+"px,"+y+"px) scale(1.04)";
  });
  el.addEventListener("pointerleave",function(){el.style.transform="";});
 });
}

/* reveals: GSAP ScrollTrigger if present, else IntersectionObserver */
var revealEls=document.querySelectorAll(".reveal");
if(reduced||!revealEls.length){revealEls.forEach(function(el){el.classList.add("in");});}
else if(window.gsap&&window.ScrollTrigger){
 gsap.registerPlugin(ScrollTrigger);
 revealEls.forEach(function(el){
  gsap.to(el,{opacity:1,y:0,duration:.65,ease:"power3.out",
   scrollTrigger:{trigger:el,start:"top 88%",once:true},
   onStart:function(){el.classList.add("in");}});
 });
}else{
 var io=new IntersectionObserver(function(es){es.forEach(function(e){
  if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target);}});},{threshold:.12});
 revealEls.forEach(function(el){io.observe(el);});
}

/* Lenis smooth scroll — desktop fine-pointer only, never touch */
if(finePointer&&!reduced&&window.Lenis){
 var lenis=new Lenis({duration:1.05,smoothWheel:true});
 function rafL(t){lenis.raf(t);requestAnimationFrame(rafL);}
 requestAnimationFrame(rafL);
 if(window.ScrollTrigger)lenis.on("scroll",ScrollTrigger.update);
}

/* quote form -> WhatsApp with prefilled text (no mailto dead-end) */
var form=document.querySelector("form.quote");
if(form){form.addEventListener("submit",function(e){e.preventDefault();
 var d=new FormData(form);
 var text="Hi Manmohan, I want a quote from IGRYbuilds.\nName: "+(d.get("name")||"")+
  "\nBusiness: "+(d.get("business")||"")+"\nCity: "+(d.get("city")||"")+
  "\nNeed: "+(d.get("pillar")||"")+"\nBiggest leak: "+(d.get("leak")||"")+
  "\nPreferred call time: "+(d.get("time")||"");
 window.open("https://wa.me/916375676371?text="+encodeURIComponent(text),"_blank");
});}
})();
/* v6 reel effects: parallax tilt, particle M, ascii wave, liquid morph, accordion tap */
(function(){
"use strict";
var reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
var fine=window.matchMedia("(pointer: fine)").matches;
/* 9: 3D parallax depth hero */
var hv=document.querySelector(".hero-visual"),pf=document.querySelector(".phone-frame");
if(hv&&pf&&fine&&!reduced){
 hv.addEventListener("pointermove",function(e){var r=hv.getBoundingClientRect();
  var x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
  pf.style.transform="rotateY("+(x*10)+"deg) rotateX("+(-y*8)+"deg) translateZ(0)";});
 hv.addEventListener("pointerleave",function(){pf.style.transform="";});
}
/* 7: accordion tap on touch */
document.querySelectorAll(".acc-panel").forEach(function(p){
 p.addEventListener("click",function(e){
  if(window.innerWidth<900&&!p.classList.contains("open")){
   document.querySelectorAll(".acc-panel.open").forEach(function(o){o.classList.remove("open")});
   p.classList.add("open");}});});
/* 3: liquid divider morph (visible only) */
var lp=document.getElementById("liquidPath");
if(lp&&!reduced){var lt=0,lrun=false;
 function lframe(){if(!lrun)return;lt+=.035;
  var a=Math.sin(lt)*16,b=Math.cos(lt*.8)*16;
  lp.setAttribute("d","M0,"+(30+a)+" C200,"+(55+b)+" 400,"+(5-a)+" 600,"+(30+b)+" C800,"+(55-a)+" 1000,"+(5+b)+" 1200,"+(30-a)+" L1200,60 L0,60 Z");
  requestAnimationFrame(lframe);}
 new IntersectionObserver(function(es){lrun=es[0].isIntersecting;if(lrun)requestAnimationFrame(lframe);}).observe(lp);}
/* 6: particle portrait — points form "M" for Manmohan */
var pm=document.getElementById("particleM");
if(pm&&!reduced){var ctx=pm.getContext("2d"),W=pm.width,H=pm.height,pts=[],mx=-999,my=-999,run=false;
 var off=document.createElement("canvas");off.width=W;off.height=H;var octx=off.getContext("2d");
 octx.font="800 190px Jakarta, sans-serif";octx.fillStyle="#fff";octx.fillText("M",18,175);
 var data=octx.getImageData(0,0,W,H).data;
 for(var y=0;y<H;y+=5)for(var x=0;x<W;x+=5)if(data[(y*W+x)*4+3]>120)
  pts.push({hx:x,hy:y,x:x+(Math.random()-.5)*60,y:y+(Math.random()-.5)*60,vx:0,vy:0});
 pm.addEventListener("pointermove",function(e){var r=pm.getBoundingClientRect();
  mx=(e.clientX-r.left)/r.width*W;my=(e.clientY-r.top)/r.height*H;});
 pm.addEventListener("pointerleave",function(){mx=-999;my=-999;});
 function pframe(){if(!run)return;ctx.clearRect(0,0,W,H);ctx.fillStyle="#F4F4F0";
  pts.forEach(function(p){var dx=p.x-mx,dy=p.y-my,d2=dx*dx+dy*dy;
   if(d2<5200){p.vx+=dx/d2*26;p.vy+=dy/d2*26;}
   p.vx+=(p.hx-p.x)*.045;p.vy+=(p.hy-p.y)*.045;p.vx*=.86;p.vy*=.86;p.x+=p.vx;p.y+=p.vy;
   ctx.fillRect(p.x,p.y,2.4,2.4);});
  requestAnimationFrame(pframe);}
 new IntersectionObserver(function(es){run=es[0].isIntersecting;if(run)requestAnimationFrame(pframe);}).observe(pm);}
/* 8: ASCII animation (AI pages) */
document.querySelectorAll(".ascii-canvas").forEach(function(cv){
 var ctx=cv.getContext("2d"),chars=" .:-=+*#%@",run=false,t=0;
 function aframe(){if(!run)return;t+=.045;ctx.fillStyle="#0D0F13";ctx.fillRect(0,0,cv.width,cv.height);
  ctx.font="13px monospace";ctx.fillStyle="#C9CEDA";
  for(var y=0;y<22;y++)for(var x=0;x<72;x++){
   var v=Math.sin(x*.16+t)+Math.cos(y*.34-t*1.3)+Math.sin((x+y)*.09+t*.6);
   var ci=Math.max(0,Math.min(chars.length-1,Math.floor((v+3)/6*chars.length)));
   ctx.fillText(chars[ci],x*9,y*14+14);}
  requestAnimationFrame(aframe);}
 if(reduced){run=true;aframe();run=false;return;}
 new IntersectionObserver(function(es){run=es[0].isIntersecting;if(run)requestAnimationFrame(aframe);}).observe(cv);});
})();
/* chapter progress (KAGE mechanics, light identity) */
(function(){var links=document.querySelectorAll(".chapters a");if(!links.length)return;
 var map={};links.forEach(function(a){map[a.getAttribute("href").slice(1)]=a;});
 var io=new IntersectionObserver(function(es){es.forEach(function(e){
  if(e.isIntersecting){links.forEach(function(a){a.classList.remove("active")});
   if(map[e.target.id])map[e.target.id].classList.add("active");}});},{rootMargin:"-40% 0px -50% 0px"});
 Object.keys(map).forEach(function(id){var el=document.getElementById(id);if(el)io.observe(el);});
})();
/* touchable surface ripple + scroll transition scrub */
(function(){var reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 var ba=document.querySelector(".ba");
 if(ba&&!reduced){var img=ba.querySelector(".after img");
  ba.addEventListener("pointermove",function(e){var r=ba.getBoundingClientRect();
   var x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
   if(img)img.style.transform="scale(1.06) translate("+(-x*14)+"px,"+(-y*10)+"px) skewX("+(x*2.2)+"deg)";});
  ba.addEventListener("pointerdown",function(e){var r=ba.getBoundingClientRect();
   var d=document.createElement("span");d.className="ripple";
   d.style.left=(e.clientX-r.left)+"px";d.style.top=(e.clientY-r.top)+"px";
   d.style.width=d.style.height="90px";ba.appendChild(d);
   setTimeout(function(){d.remove()},850);});
  ba.addEventListener("pointerleave",function(){if(img)img.style.transform="";});}
 if(window.gsap&&window.ScrollTrigger&&!reduced){
  gsap.fromTo(".proof-sec .ba",{scale:.94,opacity:.65},{scale:1,opacity:1,ease:"none",
   scrollTrigger:{trigger:".proof-sec",start:"top 85%",end:"top 30%",scrub:true}});
  gsap.fromTo(".founder",{y:44,opacity:.5},{y:0,opacity:1,ease:"none",
   scrollTrigger:{trigger:".founder",start:"top 92%",end:"top 45%",scrub:true}});
 }
})();
/* media showcase entrance + subtle hero parallax */
(function(){var reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 if(reduced||!window.gsap||!window.ScrollTrigger)return;
 gsap.utils.toArray(".case-visual,.ba,.phone-frame").forEach(function(el){
  gsap.fromTo(el,{clipPath:"inset(6% 4% 6% 4% round 24px)",opacity:.75},
   {clipPath:"inset(0% 0% 0% 0% round 18px)",opacity:1,ease:"none",
    scrollTrigger:{trigger:el,start:"top 92%",end:"top 45%",scrub:true}});});
 gsap.to(".hero-visual",{y:-26,ease:"none",
  scrollTrigger:{trigger:".hero",start:"top top",end:"bottom top",scrub:true}});
})();
