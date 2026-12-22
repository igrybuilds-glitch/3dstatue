(function(){
"use strict";
var reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
/* Hero film (homepage): poster first, mobile crop, off-screen pause */
var video=document.getElementById("heroVideo"),poster=document.getElementById("heroPoster");
if(video&&!reduced){
  var mobile=window.matchMedia("(max-width:720px)").matches;
  if(mobile){video.poster="hero-flow/hero-poster-mobile.jpg";video.src="hero-flow/hero-mobile.mp4";}
  else if(video.canPlayType("video/webm")){video.src="hero-flow/hero.webm";}
  else{video.src="hero-flow/hero.mp4";}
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
gsap.to("#heroMedia",{yPercent:10,scale:1.06,ease:"none",scrollTrigger:{trigger:".hero",start:"top top",end:"bottom top",scrub:true}});
/* Page-hero glow parallax scrub */
gsap.to(".hero-glow",{yPercent:14,ease:"none",scrollTrigger:{trigger:".page-hero",start:"top top",end:"bottom top",scrub:true}});
/* Section reveals — transform/opacity only */
document.querySelectorAll(".reveal").forEach(function(el){
  gsap.to(el,{opacity:1,y:0,duration:.9,ease:"expo.out",scrollTrigger:{trigger:el,start:"top 88%"}});
});
/* Animated background parallax: every section's bg-layer drifts slower than scroll */
document.querySelectorAll("section .bg-layer, footer .bg-layer").forEach(function(layer){
  gsap.fromTo(layer,{yPercent:-6},{yPercent:6,ease:"none",
    scrollTrigger:{trigger:layer.parentElement,start:"top bottom",end:"bottom top",scrub:true}});
});
/* Index rows: stagger in as a group when list enters */
document.querySelectorAll(".index").forEach(function(list){
  gsap.fromTo(list.querySelectorAll(".row"),{opacity:0,y:22},
    {opacity:1,y:0,duration:.8,ease:"expo.out",stagger:.05,
     scrollTrigger:{trigger:list,start:"top 85%"}});
});
/* Marquees: constant drift + scroll velocity (all instances) */
document.querySelectorAll(".marquee-track").forEach(function(track){
  var x=0,vel=0,half=track.scrollWidth/2;
  ScrollTrigger.create({onUpdate:function(self){vel=self.getVelocity()/220;}});
  gsap.ticker.add(function(){
    x-=0.6+Math.min(Math.abs(vel),6);vel*=0.92;
    if(-x>=half)x+=half;
    track.style.transform="translateX("+x+"px)";
  });
});
/* Process step numbers: gentle scale-in */
document.querySelectorAll(".step .n").forEach(function(n){
  gsap.fromTo(n,{scale:.6,opacity:0},{scale:1,opacity:1,duration:.7,ease:"back.out(1.6)",
    scrollTrigger:{trigger:n,start:"top 88%"}});
});
})();
