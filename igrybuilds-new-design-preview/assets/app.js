(function(){
"use strict";
var reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
/* Hero film (homepage): poster first, mobile crop, off-screen pause */
var video=document.getElementById("heroVideo"),poster=document.getElementById("heroPoster");
if(video&&!reduced){
  var mobile=window.matchMedia("(max-width:720px)").matches;
  var base=(document.currentScript?document.currentScript.src:"").replace(/assets\/app\.js.*$/,"");
  window.__BASE__=base;
  if(mobile){video.poster=base+"hero-flow/hero-poster-mobile.jpg";video.src=base+"hero-flow/hero-mobile.mp4";}
  else if(video.canPlayType("video/webm")){video.src=base+"hero-flow/hero.webm";}
  else{video.src=base+"hero-flow/hero.mp4";}
  video.muted=true;video.autoplay=true;video.load();
  video.addEventListener("canplay",function(){if(poster)poster.style.display="none";video.play().catch(function(){});},{once:true});
  new IntersectionObserver(function(e){e.forEach(function(x){if(x.isIntersecting){video.play().catch(function(){});}else{video.pause();}});},{threshold:.15}).observe(video);
}
if(reduced||!window.gsap){
  document.querySelectorAll(".reveal,.line-mask>span").forEach(function(el){el.style.opacity=1;el.style.transform="none";});
  return;
}
gsap.registerPlugin(ScrollTrigger);
if(window.Lenis){
  var lenis=new Lenis({duration:1.15,smoothWheel:true});
  lenis.on("scroll",ScrollTrigger.update);
  gsap.ticker.add(function(t){lenis.raf(t*1000);});
  gsap.ticker.lagSmoothing(0);
}
/* Hero entrance */
gsap.to(".line-mask>span",{y:0,duration:1.05,ease:"expo.out",stagger:.12,delay:.15});
gsap.fromTo(".hero-sub,.hero-row,.hero-meta",{opacity:0,y:16},{opacity:1,y:0,duration:.9,ease:"expo.out",stagger:.1,delay:.65});
gsap.to("#heroMedia",{yPercent:22,scale:1.28,ease:"none",scrollTrigger:{trigger:".hero",start:"top top",end:"bottom top",scrub:true}});
/* Page-hero: glow drifts/scales with scroll, content eases up (slide-out) */
gsap.to(".hero-glow",{yPercent:30,xPercent:-10,scale:1.3,opacity:.85,ease:"none",scrollTrigger:{trigger:".page-hero",start:"top top",end:"bottom top",scrub:true}});
gsap.to(".page-hero .hero-inner",{yPercent:-22,opacity:.1,ease:"none",scrollTrigger:{trigger:".page-hero",start:"top top",end:"bottom top",scrub:true}});
gsap.to(".hero .hero-inner",{yPercent:-12,opacity:.2,ease:"none",scrollTrigger:{trigger:".hero",start:"top top",end:"bottom top",scrub:true}});
/* Scroll progress hairline + nav shrink */
var prog=document.createElement("div");prog.id="scrollProgress";document.body.appendChild(prog);
gsap.to(prog,{scaleX:1,ease:"none",scrollTrigger:{start:0,end:"max",scrub:.3}});
ScrollTrigger.create({start:80,onToggle:function(self){var n=document.querySelector("nav");if(n)n.classList.toggle("scrolled",self.isActive);}});
/* Section reveals — transform/opacity only */
document.querySelectorAll(".reveal").forEach(function(el){
  gsap.to(el,{opacity:1,y:0,duration:1.15,ease:"expo.out",scrollTrigger:{trigger:el,start:"top 92%"}});
});
/* ===== Scroll-driven backgrounds + slide transitions, every section/page =====
   Layers per section: bg-layer (slow) + bg-deep (slower) + bg-orb (fast glow)
   + bg-scrim (contrast) + optional Flow bg-video slot. All scrubbed by scroll;
   nothing animates off-screen (no infinite CSS animations). */
var __b=window.__BASE__||(function(){var sc=document.querySelector('script[src$="assets/app.js"]');return sc?sc.src.replace(/assets\/app\.js.*$/,""):"";})();
var flowBg=window.__FLOW_BG__||{dark:__b+"hero-flow/hero.mp4",light:null,poster:__b+"hero-flow/hero-poster.jpg"}; /* {dark:"path.mp4",light:"path.mp4",poster:"..."} drop-in */
document.querySelectorAll("section, footer, .page-hero").forEach(function(sec,i){
  if(!sec.querySelector(".bg-layer"))return;
  var deep=document.createElement("div");deep.className="bg-deep";deep.setAttribute("aria-hidden","true");
  var orb=document.createElement("div");orb.className="bg-orb";orb.setAttribute("aria-hidden","true");
  var scrim=document.createElement("div");scrim.className="bg-scrim";scrim.setAttribute("aria-hidden","true");
  orb.style.top=(i%2? "-18%":"38%");orb.style.left=(i%2? "58%":"-22%");
  sec.insertBefore(deep,sec.firstChild);sec.insertBefore(orb,sec.firstChild);sec.appendChild(scrim);
  var layer=sec.querySelector(".bg-layer");
  var st={trigger:sec,start:"top bottom",end:"bottom top",scrub:true};
  gsap.fromTo(layer,{yPercent:-20,scale:1.18},{yPercent:20,scale:1.18,ease:"none",scrollTrigger:st});
  gsap.fromTo(deep,{yPercent:-30},{yPercent:30,ease:"none",scrollTrigger:st});
  gsap.fromTo(orb,{yPercent:60,xPercent:i%2?-26:26,opacity:.5,scale:.85},{yPercent:-60,xPercent:i%2?26:-26,opacity:1,scale:1.2,ease:"none",scrollTrigger:st});
  if(sec.classList.contains("bg-dawnflow")||sec.classList.contains("bg-darkwave")){
    gsap.fromTo(layer,{backgroundPosition:"0% 40%"},{backgroundPosition:"100% 60%",ease:"none",scrollTrigger:st});
  }
  if(sec.classList.contains("bg-currents")){
    gsap.fromTo(deep,{xPercent:-3},{xPercent:3,ease:"none",scrollTrigger:st});
  }
  /* Flow clip slot: lazy, poster-first, off-screen pause, scrub scale */
  if(flowBg&&(flowBg.dark||flowBg.light)){
    var dark=sec.classList.contains("bg-darkwave")||sec.classList.contains("proof")||sec.tagName==="FOOTER";
    var src=dark?flowBg.dark:flowBg.light;
    if(src){
      var v=document.createElement("video");v.className="bg-video";v.muted=true;v.loop=true;v.playsInline=true;
      v.preload="none";if(flowBg.poster)v.poster=flowBg.poster;v.dataset.src=src;v.setAttribute("aria-hidden","true");
      sec.insertBefore(v,sec.firstChild);
      gsap.fromTo(v,{scale:1.14,yPercent:-4},{scale:1.04,yPercent:4,ease:"none",scrollTrigger:st});
      new IntersectionObserver(function(es){es.forEach(function(e){
        if(e.isIntersecting){if(!v.src)v.src=v.dataset.src;v.play().catch(function(){});}
        else v.pause();
      });},{rootMargin:"120px"}).observe(sec);
    }
  }
  /* Slide transition: section masks/rises in like next slide, content settles */
  if(sec.tagName==="SECTION"){
    gsap.fromTo(sec,{clipPath:"inset(16% 4% 0% 4% round 36px)"},{clipPath:"inset(0% 0% 0% 0% round 28px)",ease:"none",
      scrollTrigger:{trigger:sec,start:"top bottom",end:"top 52%",scrub:true}});
    var wrap=sec.querySelector(":scope > .wrap");
    if(wrap)gsap.fromTo(wrap,{y:110,opacity:.15},{y:0,opacity:1,ease:"none",
      scrollTrigger:{trigger:sec,start:"top bottom",end:"top 45%",scrub:true}});
  }
});
/* Magnetic CTA (fine pointers only) */
if(window.matchMedia("(pointer:fine)").matches){
  document.querySelectorAll(".cta").forEach(function(el){
    el.addEventListener("pointermove",function(e){var r=el.getBoundingClientRect();
      gsap.to(el,{x:(e.clientX-r.left-r.width/2)*.18,y:(e.clientY-r.top-r.height/2)*.28,duration:.4,ease:"expo.out"});});
    el.addEventListener("pointerleave",function(){gsap.to(el,{x:0,y:0,duration:.6,ease:"elastic.out(1,.5)"});});
  });
}
/* Index rows: stagger in as a group when list enters */
document.querySelectorAll(".index").forEach(function(list){
  gsap.fromTo(list.querySelectorAll(".row"),{opacity:0,y:70,x:-40},
    {opacity:1,y:0,x:0,duration:1,ease:"expo.out",stagger:.09,
     scrollTrigger:{trigger:list,start:"top 85%"}});
});
/* Marquees: constant drift + scroll velocity (all instances) */
document.querySelectorAll(".marquee-track").forEach(function(track){
  var x=0,vel=0,half=track.scrollWidth/2;
  ScrollTrigger.create({onUpdate:function(self){vel=self.getVelocity()/220;}});
  gsap.ticker.add(function(){
    x-=1.7+Math.min(Math.abs(vel),10);vel*=0.92;
    if(-x>=half)x+=half;
    track.style.transform="translateX("+x+"px)";
  });
});
/* Big type scrub: headings/proof/final scale+rise with scroll */
document.querySelectorAll("h2,.proof-big").forEach(function(el){
  gsap.fromTo(el,{y:60,scale:.94},{y:0,scale:1,ease:"none",scrollTrigger:{trigger:el,start:"top bottom",end:"top 55%",scrub:true}});
});
/* Process step numbers: gentle scale-in */
document.querySelectorAll(".step .n").forEach(function(n){
  gsap.fromTo(n,{scale:.6,opacity:0},{scale:1,opacity:1,duration:.7,ease:"back.out(1.6)",
    scrollTrigger:{trigger:n,start:"top 88%"}});
});
})();
