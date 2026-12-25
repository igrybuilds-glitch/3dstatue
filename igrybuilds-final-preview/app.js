/* IGRYbuilds v31 — one clock: Lenis lerp .10 + GSAP ticker, scrub:true everywhere.
   Har section alag device: curtain / masked lines / kinetic scrub / rows /
   horizontal pin / sticky stack scale / arch clip / chat bubbles / ghost parallax.
   No GSAP = content pura visible, native scroll. Reduced motion = sab still. */
(function(){
"use strict";
var reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
var fine=matchMedia("(hover:hover) and (pointer:fine)").matches;

/* menu (works without GSAP) */
var menu=document.getElementById("menu"),menubtn=document.getElementById("menubtn"),menuclose=document.getElementById("menuclose");
function openMenu(){menubtn.setAttribute("aria-expanded","true");menu.style.visibility="visible";menu.style.clipPath="inset(0 0 0% 0)";menu.style.transition="clip-path .7s cubic-bezier(.16,1,.3,1)";document.body.style.overflow="hidden";
  if(window.gsap&&!reduced)gsap.fromTo("#menu .mlink",{y:70,opacity:0},{y:0,opacity:1,duration:.8,stagger:.06,ease:"expo.out",delay:.15});}
function closeMenu(){menubtn.setAttribute("aria-expanded","false");menu.style.clipPath="inset(0 0 100% 0)";document.body.style.overflow="";setTimeout(function(){menu.style.visibility="hidden"},720);}
if(menubtn)menubtn.addEventListener("click",openMenu);
if(menuclose)menuclose.addEventListener("click",closeMenu);
document.addEventListener("keydown",function(e){if(e.key==="Escape")closeMenu();});

/* quote form -> mailto compose */
var qf=document.getElementById("quoteform");
if(qf)qf.addEventListener("submit",function(e){e.preventDefault();
  var d=new FormData(qf);
  var body="Naam: "+(d.get("name")||"")+"\nBusiness: "+(d.get("business")||"")+"\nCity: "+(d.get("city")||"")+"\nChahiye: "+(d.get("need")||"")+"\n\n"+(d.get("message")||"");
  location.href="mailto:igrybuilds@gmail.com?subject="+encodeURIComponent("Get a Quote — IGRYbuilds")+"&body="+encodeURIComponent(body);});

if(reduced||!window.gsap){var c=document.getElementById("curtain");if(c)c.remove();return;}
gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ignoreMobileResize:true});

/* Lenis — desktop smooth, mobile native momentum (syncTouch off) */
var lenis=null;
if(window.Lenis){lenis=new Lenis({lerp:.10,syncTouch:false});
  lenis.on("scroll",ScrollTrigger.update);
  gsap.ticker.add(function(t){lenis.raf(t*1000);});
  gsap.ticker.lagSmoothing(0);}

/* entry curtain + hero masked lines */
var tl=gsap.timeline({defaults:{ease:"expo.out"}});
tl.to("#curtain",{yPercent:-101,duration:.85,ease:"power4.inOut",delay:.25})
  .from(".hero .line>span",{yPercent:115,duration:1.25,stagger:.11},"-=.45")
  .from(".hero .sculpt",{y:90,rotate:-10,opacity:0,scale:.9,duration:1.4},"-=.95")
  .from(".hero .label,.hero .lead,.hero .cta,.hero .btn,.herofoot",{y:36,opacity:0,duration:.9,stagger:.08},"-=.9")
  .set("#curtain",{display:"none"});

/* progress + chapter label */
gsap.to("#progress",{scaleX:1,ease:"none",scrollTrigger:{scrub:true,start:0,end:"max"}});
var chap=document.getElementById("chapter");
document.querySelectorAll("section[data-chapter]").forEach(function(sec){
  ScrollTrigger.create({trigger:sec,start:"top 55%",end:"bottom 55%",
    onToggle:function(s){if(s.isActive&&chap)chap.textContent=sec.dataset.chapter;}});});

/* generic reveals — variant per element, body text still */
document.querySelectorAll("[data-reveal]").forEach(function(el){
  var v=el.dataset.reveal,from={opacity:0,duration:.95,ease:"expo.out"};
  if(v==="left")from.x=-70;else if(v==="right")from.x=70;
  else if(v==="clip"){from.clipPath="inset(0 0 100% 0)";from.y=40;}
  else if(v==="scale"){from.scale=.88;from.y=50;}
  else if(v==="tilt"){from.rotate=-4;from.y=70;}
  else from.y=56;
  gsap.from(el,Object.assign(from,{scrollTrigger:{trigger:el,start:"top 86%",once:true}}));});

/* masked headline lines outside hero */
document.querySelectorAll("section:not(.hero) .line>span").forEach(function(sp){
  gsap.from(sp,{yPercent:115,duration:1.05,ease:"expo.out",
    scrollTrigger:{trigger:sp,start:"top 88%",once:true}});});

/* parallax layers + ghost drift opposite */
document.querySelectorAll("[data-speed]").forEach(function(el){
  gsap.to(el,{y:function(){return parseFloat(el.dataset.speed)*100;},ease:"none",
    scrollTrigger:{trigger:el.closest("section")||el,start:"top bottom",end:"bottom top",scrub:true}});});
document.querySelectorAll(".ghost").forEach(function(g){
  gsap.fromTo(g,{xPercent:6},{xPercent:-14,ease:"none",
    scrollTrigger:{trigger:g.closest("section"),start:"top bottom",end:"bottom top",scrub:true}});});

/* hero sculpt scroll carry: rotate + drift into next chapter */
var sculpt=document.querySelector(".hero .sculpt");
if(sculpt)gsap.to(sculpt,{y:180,rotate:16,scale:.86,ease:"none",
  scrollTrigger:{trigger:".hero",start:"top top",end:"bottom top",scrub:true}});

/* kinetic statement lines scrub opposite directions */
document.querySelectorAll(".kinetic").forEach(function(k){
  k.querySelectorAll(".kline").forEach(function(line,i){
    gsap.fromTo(line,{xPercent:i%2?7:-7,opacity:.25},{xPercent:0,opacity:1,ease:"none",
      scrollTrigger:{trigger:k,start:"top 92%",end:"top 30%",scrub:true}});});});

/* horizontal journey — pinned scrub (mobile bhi, ek hi pin) */
document.querySelectorAll(".htrack").forEach(function(track){
  var wrap=track.closest("section");
  var dist=function(){return Math.max(0,track.scrollWidth-innerWidth+24);};
  gsap.to(track,{x:function(){return -dist();},ease:"none",
    scrollTrigger:{trigger:wrap,start:"top top",end:function(){return "+="+dist();},
      pin:true,scrub:true,anticipatePin:1,invalidateOnRefresh:true}});});

/* sticky stack: covered card scales + dims */
document.querySelectorAll(".stackcard").forEach(function(card,i,cards){
  if(i===cards.length-1)return;
  gsap.to(card,{scale:.92,opacity:.55,filter:"brightness(.82)",ease:"none",
    scrollTrigger:{trigger:cards[i+1],start:"top bottom",end:"top top+=120",scrub:true}});});

/* arch media clip reveal scrub */
document.querySelectorAll(".arch").forEach(function(a){
  gsap.fromTo(a,{clipPath:"inset(38% 16% 0 16% round 999px 999px 0 0)"},
    {clipPath:"inset(0% 0% 0 0 round 999px 999px 0 0)",ease:"none",
     scrollTrigger:{trigger:a,start:"top 95%",end:"top 35%",scrub:true}});
  var img=a.querySelector("img");
  if(img)gsap.fromTo(img,{y:70,rotate:-7},{y:-24,rotate:5,ease:"none",
    scrollTrigger:{trigger:a,start:"top bottom",end:"bottom top",scrub:true}});});

/* chat bubbles stagger in */
document.querySelectorAll(".chat").forEach(function(chat){
  gsap.from(chat.querySelectorAll(".bubble"),{y:44,opacity:0,scale:.94,duration:.75,stagger:.28,ease:"expo.out",
    scrollTrigger:{trigger:chat,start:"top 78%",once:true}});});

/* search results slide */
document.querySelectorAll(".searchmock .result").forEach(function(r,i){
  gsap.from(r,{x:i%2?60:-60,opacity:0,duration:.85,ease:"expo.out",
    scrollTrigger:{trigger:r,start:"top 90%",once:true}});});

/* marquee infinite, scroll velocity se tez */
document.querySelectorAll(".marquee .track").forEach(function(track){
  track.innerHTML+=track.innerHTML;
  var tween=gsap.to(track,{xPercent:-50,ease:"none",duration:22,repeat:-1});
  ScrollTrigger.create({onUpdate:function(s){var v=Math.min(4,1+Math.abs(s.getVelocity())/900);
    gsap.to(tween,{timeScale:v,duration:.4,overwrite:true});}});});

/* rows: stagger entrance */
document.querySelectorAll(".rows").forEach(function(rows){
  gsap.from(rows.querySelectorAll(".row"),{y:60,opacity:0,duration:.85,stagger:.09,ease:"expo.out",
    scrollTrigger:{trigger:rows,start:"top 86%",once:true}});});

/* row hover preview follows cursor (desktop) */
var preview=document.getElementById("rowpreview");
if(fine&&preview){
  var px=gsap.quickTo(preview,"x",{duration:.45,ease:"power3"}),
      py=gsap.quickTo(preview,"y",{duration:.45,ease:"power3"});
  addEventListener("pointermove",function(e){px(e.clientX-125);py(e.clientY-125);});
  document.querySelectorAll(".row[data-img]").forEach(function(row){
    row.addEventListener("pointerenter",function(){
      preview.querySelector("img").src=row.dataset.img;
      gsap.to(preview,{opacity:1,scale:1,rotate:gsap.utils.random(-8,8),duration:.45,ease:"expo.out"});});
    row.addEventListener("pointerleave",function(){
      gsap.to(preview,{opacity:0,scale:.85,duration:.35,ease:"power2.in"});});});
  /* magnetic buttons + cursor grow */
  document.querySelectorAll(".btn,.cta,.logo").forEach(function(el){
    el.addEventListener("pointermove",function(e){var r=el.getBoundingClientRect();
      gsap.to(el,{x:(e.clientX-r.left-r.width/2)*.18,y:(e.clientY-r.top-r.height/2)*.28,duration:.4,ease:"power3"});});
    el.addEventListener("pointerleave",function(){gsap.to(el,{x:0,y:0,duration:.6,ease:"elastic.out(1,.45)"});});});
  var cur=document.getElementById("cursor");
  if(cur){var cx=gsap.quickTo(cur,"left",{duration:.18,ease:"power3"}),
               cy=gsap.quickTo(cur,"top",{duration:.18,ease:"power3"});
    addEventListener("pointermove",function(e){cx(e.clientX);cy(e.clientY);});
    document.querySelectorAll("a,button,summary").forEach(function(el){
      el.addEventListener("pointerenter",function(){gsap.to(cur,{scale:3.2,opacity:.55,duration:.3});});
      el.addEventListener("pointerleave",function(){gsap.to(cur,{scale:1,opacity:1,duration:.3});});});}
  /* gallery tilt */
  document.querySelectorAll(".gcard").forEach(function(card){
    card.addEventListener("pointermove",function(e){var r=card.getBoundingClientRect();
      gsap.to(card,{rotateY:((e.clientX-r.left)/r.width-.5)*7,rotateX:-((e.clientY-r.top)/r.height-.5)*7,
        transformPerspective:900,duration:.5,ease:"power3"});});
    card.addEventListener("pointerleave",function(){gsap.to(card,{rotateX:0,rotateY:0,duration:.7,ease:"expo.out"});});});
}

/* page transition wipe */
var wipe=document.getElementById("pagewipe");
document.querySelectorAll('a[href$=".html"]').forEach(function(a){
  a.addEventListener("click",function(e){
    if(e.metaKey||e.ctrlKey||a.target==="_blank")return;
    e.preventDefault();var href=a.getAttribute("href");
    if(wipe)wipe.textContent=a.dataset.wipe||"IGRYbuilds";
    gsap.timeline({onComplete:function(){location.href=href;}})
      .set(wipe,{transformOrigin:"bottom"})
      .to(wipe,{scaleY:1,duration:.55,ease:"power4.inOut"});});});
addEventListener("pageshow",function(e){if(e.persisted&&wipe)gsap.set(wipe,{scaleY:0});});

if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){ScrollTrigger.refresh();});
})();
