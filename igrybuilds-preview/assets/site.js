(function () {
  'use strict';
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var els = document.querySelectorAll('.reveal');

  // Quote form -> mailto (unchanged behaviour, nothing stored server-side)
  var f = document.querySelector('form.quote');
  if (f) f.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var d = new FormData(f);
    var body = 'Name: ' + d.get('name') + '\nBusiness: ' + d.get('business') + '\nCity: ' + d.get('city') +
      '\nI need: ' + d.get('pillar') + '\nCurrent website / Maps link: ' + d.get('link') +
      '\nBiggest enquiry leak: ' + d.get('leak') + '\nPreferred call time (10 AM-10 PM IST): ' + d.get('time');
    location.href = 'mailto:igrybuilds@gmail.com?subject=' + encodeURIComponent('Get a Quote - 15-minute call') +
      '&body=' + encodeURIComponent(body);
  });

  if (reduced || !window.gsap) {
    els.forEach(function (e) { e.classList.add('in'); });
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  // Lenis smooth scroll on the GSAP ticker: one RAF loop (award-stack rule).
  // Touch devices keep native scroll; Lenis there can fight the thumb.
  var coarse = matchMedia('(pointer: coarse)').matches;
  if (window.Lenis && !coarse) {
    var lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
    gsap.ticker.lagSmoothing(0);
    document.documentElement.classList.add('lenis');
  }

  // Hero entrance: staged, transform/opacity only.
  gsap.fromTo('.hero .rise', { y: 26, opacity: 0 },
    { y: 0, opacity: 1, duration: 0.85, stagger: 0.09, ease: 'power3.out', delay: 0.05, clearProps: 'transform' });

  // Section reveals via IntersectionObserver + CSS transition (cheap).
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.08 });
    els.forEach(function (e) { io.observe(e); });
  } else { els.forEach(function (e) { e.classList.add('in'); }); }

  // Marquee: one looping motion class on the page.
  var track = document.querySelector('.marquee .track');
  if (track) {
    var mq = gsap.to(track, { xPercent: -50, duration: 26, ease: 'none', repeat: -1 });
    ScrollTrigger.create({ trigger: track, start: 'top bottom', end: 'bottom top',
      onToggle: function (self) { self.isActive ? mq.play() : mq.pause(); } });
  }

  // Lazy-load the 3D signature only on the home hero, after first paint.
  var canvas = document.getElementById('orbit3d');
  if (canvas) {
    var load = function () {
      var s = document.createElement('script');
      s.src = canvas.getAttribute('data-src');
      s.defer = true;
      document.body.appendChild(s);
    };
    if ('requestIdleCallback' in window) requestIdleCallback(load, { timeout: 1600 });
    else setTimeout(load, 350);
  }
})();
