(function(){var b=document.querySelector('.menu-btn'),m=document.getElementById('mobileMenu');if(!b||!m)return;var c=m.querySelector('.menu-close');function t(o){m.classList.toggle('open',o);b.setAttribute('aria-expanded',o);document.body.style.overflow=o?'hidden':'';}b.addEventListener('click',function(){t(true)});c.addEventListener('click',function(){t(false)});m.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){t(false)})});})();
(function(){
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced || typeof gsap === 'undefined') {
    document.querySelectorAll('.reveal').forEach(function(el){el.style.opacity=1;});
    return;
  }
  gsap.registerPlugin(ScrollTrigger);
  // smooth scroll
  if (typeof Lenis !== 'undefined') {
    var lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function(t){ lenis.raf(t*1000); });
    gsap.ticker.lagSmoothing(0);
  }
  // straight red progress line
  gsap.to('.margin-progress', { scaleY: 1, ease: 'none',
    scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });
  // hero headline lines rise
  gsap.fromTo('h1 .line > span', { yPercent: 115 }, { yPercent: 0, duration: 1.15, stagger: 0.13, ease: 'power4.out', delay: 0.15 });
  gsap.fromTo('.hero .kicker, .hero-sub, .hero-row', { y: 34, opacity: 0 },
    { y: 0, opacity: 1, duration: 1, stagger: 0.12, ease: 'power3.out', delay: 0.55 });
  // background image parallax (hero + dark + page hero)
  document.querySelectorAll('.hero-bg img, .dark-bg img').forEach(function(img){
    gsap.fromTo(img, { yPercent: -7, scale: 1.08 }, { yPercent: 7, scale: 1.08, ease: 'none',
      scrollTrigger: { trigger: img.closest('section, .hero, .page-hero'), start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  // hero content drifts up + fades as you leave (up/down transition)
  gsap.to('.hero-inner', { y: -90, opacity: 0.15, ease: 'none',
    scrollTrigger: { trigger: '.hero, .page-hero', start: 'top top', end: 'bottom top', scrub: true } });
  // sections slide up over previous
  document.querySelectorAll('main > section').forEach(function(sec){
    gsap.fromTo(sec, { y: 90 }, { y: 0, ease: 'none',
      scrollTrigger: { trigger: sec, start: 'top bottom', end: 'top 55%', scrub: 0.6 } });
  });
  // reveals
  document.querySelectorAll('.reveal').forEach(function(el){
    gsap.fromTo(el, { y: 56, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 88%' } });
  });
  // service rows stagger in from left
  document.querySelectorAll('.rows').forEach(function(rows){
    gsap.fromTo(rows.children, { x: -64, opacity: 0 }, { x: 0, opacity: 1, duration: 0.9, stagger: 0.12, ease: 'power3.out',
      scrollTrigger: { trigger: rows, start: 'top 85%' } });
  });
  // stamp impress
  document.querySelectorAll('.stamp').forEach(function(st){
    gsap.fromTo(st, { scale: 1.9, opacity: 0, rotate: -16 }, { scale: 1, opacity: 1, rotate: -6, duration: 0.55, ease: 'power4.in',
      scrollTrigger: { trigger: st, start: 'top 88%' } });
  });
  // work image slow zoom-out on scroll
  document.querySelectorAll('.work-img img').forEach(function(img){
    gsap.fromTo(img, { scale: 1.28 }, { scale: 1.05, ease: 'none',
      scrollTrigger: { trigger: img, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
})();
