const m=document.getElementById('menu');
document.getElementById('menuBtn')?.addEventListener('click',()=>m.classList.add('open'));
document.getElementById('menuClose')?.addEventListener('click',()=>m.classList.remove('open'));
if(!matchMedia('(prefers-reduced-motion: reduce)').matches && window.gsap){
 gsap.registerPlugin(ScrollTrigger);
 if(window.Lenis){const lenis=new Lenis({lerp:.09});lenis.on('scroll',ScrollTrigger.update);gsap.ticker.add(t=>lenis.raf(t*1000));gsap.ticker.lagSmoothing(0);}
 gsap.from('.hero-in > *',{y:60,opacity:0,duration:1,stagger:.12,ease:'power3.out'});
 document.querySelectorAll('.parallax').forEach(img=>gsap.fromTo(img,{yPercent:-8,scale:1.12},{yPercent:8,scale:1.12,ease:'none',scrollTrigger:{trigger:img.closest('section'),start:'top bottom',end:'bottom top',scrub:true}}));
 document.querySelectorAll('.reveal').forEach(el=>gsap.from(el,{y:70,opacity:0,duration:.95,ease:'power3.out',scrollTrigger:{trigger:el,start:'top 88%'}}));
}
// React Bits: SplitText + BlurText + ScrollVelocity marquee + SpotlightCard + TiltedCard + ScrollStack + CountUp
document.querySelectorAll('h1').forEach(h=>{h.classList.add('split');
 const walk=n=>{[...n.childNodes].forEach(c=>{if(c.nodeType===3){const f=document.createDocumentFragment();c.textContent.split(' ').forEach((w,wi,arr)=>{const word=document.createElement('span');word.className='word';[...w].forEach(ch=>{const s=document.createElement('span');s.className='char';s.textContent=ch;word.appendChild(s)});f.appendChild(word);if(wi<arr.length-1)f.appendChild(document.createTextNode(' '))});c.replaceWith(f)}else if(c.nodeName!=='BR')walk(c)})};walk(h);});
if(window.gsap && !matchMedia('(prefers-reduced-motion: reduce)').matches){
 gsap.from('h1 .char',{y:90,rotateX:-90,opacity:0,filter:'blur(10px)',duration:.9,stagger:.025,ease:'back.out(1.6)',transformPerspective:800});
 document.querySelectorAll('h2').forEach(h=>gsap.from(h,{y:60,rotateX:38,opacity:0,filter:'blur(8px)',transformPerspective:900,transformOrigin:'50% 100%',duration:1,ease:'power3.out',scrollTrigger:{trigger:h,start:'top 88%'}}));
 document.querySelectorAll('.sec,.proof,.final,.dark').forEach(s=>gsap.from(s,{rotateX:7,y:60,transformPerspective:1200,transformOrigin:'50% 0',ease:'none',scrollTrigger:{trigger:s,start:'top bottom',end:'top 55%',scrub:.6}}));
 document.querySelectorAll('.alt .card').forEach((c,i)=>gsap.fromTo(c,{scale:.92,rotateX:10,y:50},{scale:1,rotateX:0,y:0,transformPerspective:1000,ease:'power2.out',scrollTrigger:{trigger:c,start:'top 92%',end:'top 55%',scrub:.5}}));
 document.querySelectorAll('.proofgrid b').forEach(b=>{const m=b.textContent.match(/[\d.]+/);if(!m)return;const end=parseFloat(m[0]),pre=b.textContent.slice(0,m.index),suf=b.textContent.slice(m.index+m[0].length),dec=m[0].includes('.')?1:0,obj={v:0};
  gsap.to(obj,{v:end,duration:1.4,ease:'power2.out',scrollTrigger:{trigger:b,start:'top 90%'},onUpdate:()=>b.textContent=pre+obj.v.toFixed(dec)+suf});});
}
document.querySelectorAll('.svc,.card').forEach(el=>{
 el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
  el.style.setProperty('--mx',(x*100)+'%');el.style.setProperty('--my',(y*100)+'%');
  if(window.gsap)gsap.to(el,{rotateY:(x-.5)*14,rotateX:(.5-y)*14,transformPerspective:900,duration:.45,ease:'power2.out'});});
 el.addEventListener('pointerleave',()=>{if(window.gsap)gsap.to(el,{rotateX:0,rotateY:0,duration:.7,ease:'elastic.out(1,.5)'});});
});
// word-safe split fix
