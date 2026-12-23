(function(){
"use strict";
var reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
var mobile=window.matchMedia("(max-width:720px)").matches;
var conn=navigator.connection||{};
var posterOnly=reduced||!!conn.saveData||/(^|-)2g$/.test(conn.effectiveType||"");
/* Single-decoder registry: hero + section clips share one arbitrator.
   Only the most-visible clip decodes; all others pause (flutter fix). */
window.__bgVideos=[];
function arbitrateVideos(){
  var best=null;
  window.__bgVideos.forEach(function(r){if(r.ratio>0.12&&(!best||r.ratio>best.ratio))best=r;});
  window.__bgVideos.forEach(function(r){
    if(r===best){if(!r.v.src&&r.v.dataset.src)r.v.src=r.v.dataset.src;r.v.play().catch(function(){});}
    else r.v.pause();
  });
}
document.addEventListener("visibilitychange",function(){
  if(document.hidden){window.__bgVideos.forEach(function(r){r.v.pause();});}
  else arbitrateVideos();
});
var base=(document.currentScript?document.currentScript.src:"").replace(/assets\/app\.js.*$/,"");
if(!base){var _sc=document.querySelector('script[src*="assets/app.js"]');if(_sc)base=_sc.src.replace(/assets\/app\.js.*$/,"");}
window.__BASE__=base;
/* Jolly section clips (23 Dec, v=jolly5): rotating section backgrounds */
var FLOW={
  waves:{dark:1},dawn:{dark:0},rising:{dark:1},corridor:{dark:1}
};
Object.keys(FLOW).forEach(function(k){
  FLOW[k].src=base+"section-flow/"+k+(mobile?"-mobile":"")+".mp4";
  FLOW[k].poster=base+"section-flow/"+k+"-poster"+(mobile?"-mobile":"")+".jpg";
});
var darkRotate=["waves","rising","corridor"],darkIdx=0;
function flowFor(sec){
  if(sec.classList.contains("page-hero"))return "corridor";
  if(sec.classList.contains("proof"))return "waves";
  if(sec.classList.contains("final"))return "rising";
  if(sec.tagName==="FOOTER")return "corridor";
  if(sec.classList.contains("bg-darkwave"))return darkRotate[darkIdx++%darkRotate.length];
  if(sec.classList.contains("bg-dawnflow")||sec.classList.contains("bg-sand"))return "dawn";
  return null;
}
/* Hero film (homepage): poster first, mobile crop, off-screen pause */
var video=document.getElementById("heroVideo"),poster=document.getElementById("heroPoster");
if(video&&!posterOnly){
  if(mobile){video.poster=base+"hero-flow/hero-poster-mobile.jpg";video.src=base+"hero-flow/hero-mobile.mp4";}
  else{video.src=base+"hero-flow/hero.mp4";}
  video.muted=true;video.autoplay=true;video.load();
  video.addEventListener("canplay",function(){if(poster)poster.style.display="none";arbitrateVideos();},{once:true});
  var heroRec={v:video,ratio:0};window.__bgVideos.push(heroRec);
  new IntersectionObserver(function(e){e.forEach(function(x){heroRec.ratio=x.intersectionRatio;});arbitrateVideos();},{threshold:[0,.12,.35,.6,.9]}).observe(video);
}
if(reduced||!window.gsap){
  document.querySelectorAll(".reveal,.line-mask>span").forEach(function(el){el.style.opacity=1;el.style.transform="none";});
  /* reduced-motion: poster-only clip backgrounds, no video decode */
  document.querySelectorAll("section,footer,.page-hero").forEach(function(sec){
    if(!sec.querySelector(".bg-layer"))return;
    var key=flowFor(sec);if(!key)return;
    var d=document.createElement("div");d.className="bg-poster flow-"+key;d.setAttribute("aria-hidden","true");
    d.style.backgroundImage="url("+FLOW[key].poster+")";
    if(FLOW[key].dark&&(sec.classList.contains("final")))sec.classList.add("has-flow-dark");
    sec.insertBefore(d,sec.firstChild);
  });
  return;
}
gsap.registerPlugin(ScrollTrigger);
if(window.Lenis){
  var lenis=new Lenis({lerp:0.10,smoothWheel:true,syncTouch:false});
  lenis.on("scroll",ScrollTrigger.update);
  gsap.ticker.add(function(t){lenis.raf(t*1000);});
  gsap.ticker.lagSmoothing(0);
}
/* Hero entrance */
gsap.to(".line-mask>span",{y:0,duration:1.05,ease:"expo.out",stagger:.12,delay:.15});
gsap.fromTo(".hero-sub,.hero-row,.hero-meta",{opacity:0,y:16},{opacity:1,y:0,duration:.9,ease:"expo.out",stagger:.1,delay:.65});
/* v7 pinned hero film: scroll drives the camera into the dawn */
if(document.querySelector(".hero")){
  var heroTl=gsap.timeline({scrollTrigger:{trigger:".hero",start:"top top",end:"+=115%",scrub:true,pin:true,anticipatePin:1}});
  heroTl.fromTo("#heroMedia",{scale:1,yPercent:0},{scale:1.42,yPercent:9,ease:"none"},0)
        .to(".hero .hero-inner",{yPercent:-34,opacity:0,ease:"none"},0)
        .to(".hero .label",{x:-60,opacity:0,ease:"none"},0);
}
/* Page-hero: glow drifts/scales with scroll, content eases up (slide-out) */
gsap.to(".hero-glow",{yPercent:30,xPercent:-10,scale:1.3,opacity:.85,ease:"none",scrollTrigger:{trigger:".page-hero",start:"top top",end:"bottom top",scrub:true}});
gsap.to(".page-hero .hero-inner",{yPercent:-22,opacity:.1,ease:"none",scrollTrigger:{trigger:".page-hero",start:"top top",end:"bottom top",scrub:true}});
/* hero-inner exit handled by pinned timeline */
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
   + bg-scrim (contrast) + optional Jolly bg-video slot. All scrubbed by scroll;
   nothing animates off-screen (no infinite CSS animations). */
var __b=base;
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
  /* Jolly section clip: rotating mapping, lazy, poster-first, off-screen pause */
  var fkey=flowFor(sec);
  if(fkey){
    var clip=FLOW[fkey];
    if(clip.dark&&sec.classList.contains("final"))sec.classList.add("has-flow-dark");
    if(posterOnly){
      var pd=document.createElement("div");pd.className="bg-poster flow-"+fkey;pd.setAttribute("aria-hidden","true");
      pd.style.backgroundImage="url("+clip.poster+")";sec.insertBefore(pd,sec.firstChild);
      return;
    }
    var v=document.createElement("video");v.className="bg-video flow-"+fkey;v.muted=true;v.loop=true;v.playsInline=true;
    v.preload="none";v.poster=clip.poster;v.dataset.src=clip.src;v.setAttribute("aria-hidden","true");
    sec.insertBefore(v,sec.firstChild);
    gsap.fromTo(v,{scale:1.16,yPercent:-5},{scale:1.05,yPercent:5,ease:"none",scrollTrigger:st});
    (function(vid,secEl){var rec={v:vid,ratio:0};window.__bgVideos.push(rec);
      new IntersectionObserver(function(es){es.forEach(function(e){rec.ratio=e.intersectionRatio;});arbitrateVideos();
      },{rootMargin:"80px",threshold:[0,.12,.35,.6,.9]}).observe(secEl);})(v,sec);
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
/* ===== Stitch pass: registration marks, counters, ledger, FAQ rail, footer wordmark, blog contents ===== */
(function(){
  var COORD="27°13'N 74°37'E";
  document.querySelectorAll(".hero .label,.page-hero .label").forEach(function(l){
    if(l.textContent.indexOf("°")===-1)l.textContent+="  ·  "+COORD+"  ·  REG-IGRY-2026";
  });
  document.querySelectorAll("section").forEach(function(sec,i){
    var head=sec.querySelector(".sec-head");
    if(head&&!head.querySelector(".reg-mark")){
      var r=document.createElement("span");r.className="reg-mark";
      r.textContent="REF "+String(i+1).padStart(2,"0")+" / "+COORD;
      head.appendChild(r);
    }
  });
  document.querySelectorAll(".hero-inner").forEach(function(inner){
    if(inner.querySelector(".hero-foot"))return;
    var f=document.createElement("div");f.className="hero-foot";
    f.innerHTML="<span>Founder-led · Manmohan Sharma · Ratangarh, Churu</span><span class='cue'>Scroll ↓</span>";
    inner.appendChild(f);
  });
  /* proof ledger — exact proof line only, no other client named */
  var proof=document.querySelector(".proof .wrap");
  if(proof&&!proof.querySelector(".ledger")){
    var led=document.createElement("div");led.className="ledger";
    led.innerHTML="<div class='ledger-row'><span class='k'>Client</span><span class='v'>Design Plus, Ajmer</span></div>"+
      "<div class='ledger-row'><span class='k'>Result</span><span class='v'>Our client ranks #1 in Ajmer on multiple keywords.</span></div>"+
      "<div class='ledger-row'><span class='k'>Register</span><span class='v'>"+COORD+" · REG-IGRY-2026</span></div>";
    proof.appendChild(led);
  }
  document.querySelectorAll("details").forEach(function(d,i){
    if(d.querySelector(".qnum"))return;
    var q=document.createElement("span");q.className="qnum";q.textContent="Q"+String(i+1).padStart(2,"0");
    d.insertBefore(q,d.firstChild);
  });
  var foot=document.querySelector("footer .wrap");
  if(foot&&!foot.querySelector(".footer-wordmark")){
    var w=document.createElement("div");w.className="footer-wordmark";w.setAttribute("aria-hidden","true");
    w.innerHTML="IGRY<em>builds</em>";
    var row=document.createElement("div");row.className="foot-row";
    while(foot.firstChild)row.appendChild(foot.firstChild);
    foot.appendChild(w);foot.appendChild(row);
  }
  /* blog article: contents rail from headings */
  if(/\/blog\/[^/]+\//.test(location.pathname)){
    var prose=document.querySelector(".prose");
    if(prose&&!document.querySelector(".contents")){
      var heads=prose.querySelectorAll("h3");
      if(heads.length>1){
        var nav=document.createElement("nav");nav.className="contents";
        var html="<span class='label'>Contents · "+COORD+"</span>";
        heads.forEach(function(h,i){h.id=h.id||("s"+(i+1));html+="<a href='#"+h.id+"'>"+String(i+1).padStart(2,"0")+" — "+h.textContent+"</a>";});
        nav.innerHTML=html;
        prose.parentNode.insertBefore(nav,prose);
      }
    }
  }
})();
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

/* ===== v7 CRAZY hand-crafted layer 23 Dec ===== */
(function(){
"use strict";
var reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if(reduced||!window.gsap||!window.ScrollTrigger)return;
gsap.registerPlugin(ScrollTrigger);
/* opening curtain ceremony */
var curtain=document.createElement("div");curtain.id="curtain";curtain.setAttribute("aria-hidden","true");
curtain.innerHTML="<div class='c-word'><span>IGRY</span><em>builds</em></div><div class='c-reg'>Ratangarh · Churu · 27°13'N 74°37'E</div>";
document.body.appendChild(curtain);
gsap.fromTo("#curtain .c-word span,#curtain .c-word em",{yPercent:115},{yPercent:0,duration:.75,ease:"expo.out",stagger:.08});
gsap.to(curtain,{yPercent:-100,duration:.85,ease:"expo.inOut",delay:.72,onComplete:function(){curtain.remove();}});
/* char-split hero headline (keeps italic gradient word intact per-char) */
document.querySelectorAll(".line-mask>span").forEach(function(line){
  var walk=function(node){
    Array.prototype.slice.call(node.childNodes).forEach(function(n){
      if(n.nodeType===3){
        var frag=document.createDocumentFragment();
        n.textContent.split("").forEach(function(c){
          var s=document.createElement("span");s.className="ch";s.textContent=c===" "?"\u00A0":c;frag.appendChild(s);
        });
        node.replaceChild(frag,n);
      }else if(n.nodeType===1)walk(n);
    });
  };
  walk(line);
});
gsap.fromTo(".hero h1 .ch,.page-hero h1 .ch",{yPercent:118,rotate:4},{yPercent:0,rotate:0,duration:1.15,ease:"expo.out",stagger:.028,delay:.55});
/* word-mask reveal on every h2, scrubbed so scroll itself unveils */
document.querySelectorAll("h2").forEach(function(h){
  if(h.querySelector(".wd"))return;
  var walk=function(node){
    Array.prototype.slice.call(node.childNodes).forEach(function(n){
      if(n.nodeType===3&&n.textContent.trim()){
        var frag=document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(function(w){
          if(!w)return;
          if(/^\s+$/.test(w)){frag.appendChild(document.createTextNode(" "));return;}
          var outer=document.createElement("span");outer.className="wd";
          var inner=document.createElement("span");inner.textContent=w;outer.appendChild(inner);frag.appendChild(outer);
        });
        node.replaceChild(frag,n);
      }else if(n.nodeType===1&&n.tagName!=="BR")walk(n);
    });
  };
  walk(h);
  gsap.fromTo(h.querySelectorAll(".wd>span"),{yPercent:112},{yPercent:0,ease:"none",stagger:.06,
    scrollTrigger:{trigger:h,start:"top 94%",end:"top 58%",scrub:true}});
});
/* ghost outline words drifting opposite the scroll */
var ghosts=["grow.","rank.","automate.","consult.","dawn","ledger","Churu","Rajasthan"];
document.querySelectorAll("section,footer").forEach(function(sec,i){
  if(sec.querySelector(".ghost"))return;
  var g=document.createElement("div");g.className="ghost";g.setAttribute("aria-hidden","true");
  g.textContent=ghosts[i%ghosts.length];
  g.style.top=(i%2? "auto":"-2%");g.style.bottom=(i%2? "-4%":"auto");
  g.style.left=(i%2? "-4%":"34%");
  sec.insertBefore(g,sec.firstChild);
  gsap.fromTo(g,{xPercent:i%2?10:-14},{xPercent:i%2?-14:10,ease:"none",
    scrollTrigger:{trigger:sec,start:"top bottom",end:"bottom top",scrub:true}});
});
/* scroll velocity skew — the page leans into speed, settles at rest */
var skewTargets=document.querySelectorAll(".marquee-track,.index,.steps,.proof-big");
skewTargets.forEach(function(el){el.classList.add("skewable");});
var skewTo=Array.prototype.map.call(skewTargets,function(el){return gsap.quickTo(el,"skewY",{duration:.5,ease:"expo.out"});});
ScrollTrigger.create({onUpdate:function(self){
  var s=gsap.utils.clamp(-3.2,3.2,self.getVelocity()/-420);
  skewTo.forEach(function(fn){fn(s);});
}});
/* proof statement slides in from the margin, scrubbed */
gsap.fromTo(".proof-big",{x:-70},{x:0,ease:"none",scrollTrigger:{trigger:".proof",start:"top 88%",end:"top 38%",scrub:true}});
/* final headline scales up into place like a closing title card */
gsap.fromTo(".final h2",{scale:.82,opacity:.25},{scale:1,opacity:1,ease:"none",
  scrollTrigger:{trigger:".final",start:"top 92%",end:"top 42%",scrub:true}});
/* cursor companion, desktop only */
if(window.matchMedia("(pointer:fine)").matches){
  var dot=document.createElement("div");dot.id="cursorDot";dot.setAttribute("aria-hidden","true");
  document.body.appendChild(dot);
  var dx=gsap.quickTo(dot,"left",{duration:.32,ease:"expo.out"}),dy=gsap.quickTo(dot,"top",{duration:.32,ease:"expo.out"});
  window.addEventListener("pointermove",function(e){dx(e.clientX);dy(e.clientY);},{passive:true});
  document.querySelectorAll("a,summary,.row").forEach(function(el){
    el.addEventListener("pointerenter",function(){dot.classList.add("big");});
    el.addEventListener("pointerleave",function(){dot.classList.remove("big");});
  });
}
})();
