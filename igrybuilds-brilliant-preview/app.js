/* IGRYbuilds — Meet IGRY. Original real-time 3D character, no generated video.
   Libraries: Three.js (character), GSAP+ScrollTrigger (scroll scenes),
   Lenis (smooth scroll), Anime.js (headline), ECharts lazy (chart). */
(function(){
"use strict";
var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
var isTouch = matchMedia('(pointer: coarse)').matches;

/* ---------- smooth scroll (Lenis) ---------- */
var lenis = null;
if (window.Lenis && !reduced) {
  lenis = new Lenis({ duration: 1.15, smoothWheel: true });
  function rafL(t){ lenis.raf(t); requestAnimationFrame(rafL); }
  requestAnimationFrame(rafL);
}
document.querySelectorAll('a[href^="#"]').forEach(function(a){
  a.addEventListener('click', function(e){
    var el = document.querySelector(a.getAttribute('href'));
    if(!el) return; e.preventDefault();
    if(lenis) lenis.scrollTo(el, {offset:-10}); else el.scrollIntoView({behavior: reduced?'auto':'smooth'});
  });
});

/* ---------- nav letter-roll (micro-interaction) ---------- */
document.querySelectorAll('[data-roll]').forEach(function(a){
  var t = a.textContent; a.innerHTML = '<span class="roll">'+t+'<br>'+t+'</span>';
});

/* ---------- headline + reveals (Anime.js) ---------- */
if (window.anime && !reduced) {
  anime({ targets:'.display .line > span', translateY:['110%','0%'], duration:1100,
          delay: anime.stagger(130,{start:150}), easing:'cubicBezier(.22,1,.36,1)' });
  anime({ targets:'.hero .reveal', opacity:[0,1], translateY:[24,0], duration:900,
          delay: anime.stagger(110,{start:550}), easing:'cubicBezier(.22,1,.36,1)' });
} else {
  document.querySelectorAll('.display .line > span').forEach(function(s){s.style.transform='none'});
  document.querySelectorAll('.reveal').forEach(function(s){s.style.opacity=1;s.style.transform='none'});
}

/* ---------- marquee (CSS transform loop) ---------- */
var track = document.getElementById('marqueeTrack');
if (track) {
  track.innerHTML += track.innerHTML;
  var mx = 0;
  (function marquee(){
    if(!reduced){ mx -= 0.55; var half = track.scrollWidth/2; if(-mx >= half) mx = 0;
      track.style.transform = 'translateX('+mx+'px)'; }
    requestAnimationFrame(marquee);
  })();
}

/* ---------- tilt cards (React Bits pattern, vanilla) ---------- */
if (!isTouch && !reduced) document.querySelectorAll('[data-tilt]').forEach(function(card){
  card.addEventListener('pointermove', function(e){
    var r = card.getBoundingClientRect();
    var x = (e.clientX-r.left)/r.width - .5, y = (e.clientY-r.top)/r.height - .5;
    card.style.transform = 'perspective(900px) rotateY('+(x*10)+'deg) rotateX('+(-y*10)+'deg) translateY(-4px)';
  });
  card.addEventListener('pointerleave', function(){ card.style.transform=''; });
});

/* ---------- cursor ring (desktop micro-interaction) ---------- */
var ring = document.getElementById('cursorRing');
if (ring && !isTouch) {
  var rx=innerWidth/2, ry=innerHeight/2, tx=rx, ty=ry;
  addEventListener('pointermove', function(e){ tx=e.clientX; ty=e.clientY; ring.classList.add('on'); }, {passive:true});
  (function ringLoop(){ rx+=(tx-rx)*.16; ry+=(ty-ry)*.16;
    ring.style.left=rx+'px'; ring.style.top=ry+'px'; requestAnimationFrame(ringLoop); })();
}

/* ================================================================
   IGRY — original procedural 3D character (Three.js)
   ================================================================ */
var canvas = document.getElementById('stage');
var speech = document.getElementById('speech');
var speechText = document.getElementById('speechText');
var renderer = null;
try { renderer = new THREE.WebGLRenderer({canvas:canvas, alpha:true, antialias:true}); }
catch(e){ renderer = null; window.__webglError = String(e && e.message || e); }

var SCENES = {
  hero:      { expr:'happy',   prop:'rings',   say:'Hi! Main IGRY hu. Scroll karo, main dikhata hu hum kya banate hain.' },
  web:       { expr:'focused', prop:'browser', say:'Pehle website. Sundar bhi, aur customer laane wali bhi.' },
  automation:{ expr:'wink',    prop:'chat',    say:'Customer message kare, jawab turant. Main sambhal lunga.' },
  ranking:   { expr:'proud',   prop:'bars',    say:'Google ho ya AI — pehla naam aapka. Yahi ranking hai.' },
  ai:        { expr:'wow',     prop:'crown',   say:'AI consultant matlab saaf jawab: kahan lagega, kitna bachayega.' },
  finale:    { expr:'love',    prop:'rings',   say:'Bas 15 minute ki call. Phir quote, bina jhoothe vaade ke.' }
};
var currentScene = 'hero';

function setSpeech(text){
  if(!speech) return;
  speech.classList.remove('show');
  setTimeout(function(){ speechText.textContent = text; speech.classList.add('show'); }, 220);
}
setTimeout(function(){ if(speech){ speechText.textContent = SCENES.hero.say; speech.classList.add('show'); } }, 900);

if (!renderer) {
  document.body.classList.add('no-webgl');
} else {
  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(38, 1, .1, 60);
  camera.position.set(0, .4, 11.5);

  /* lights — studio 3-point + gold rim */
  scene.add(new THREE.HemisphereLight(0xf2ead9, 0x0e3b36, .55));
  var key = new THREE.DirectionalLight(0xfff2dd, 1.12); key.position.set(4,6,6); scene.add(key);
  var rim = new THREE.DirectionalLight(0xe8a020, 1.1); rim.position.set(-6,3,-4); scene.add(rim);
  var fill = new THREE.PointLight(0x2e8f83, .9, 30); fill.position.set(-5,-2,5); scene.add(fill);
  var glow = new THREE.PointLight(0xe8a020, .0, 12); scene.add(glow);

  var MAT = {
    teal:  new THREE.MeshPhysicalMaterial({color:0x0d4f45, roughness:.36, metalness:.05, clearcoat:.9, clearcoatRoughness:.25}),
    tealD: new THREE.MeshPhysicalMaterial({color:0x0e3b36, roughness:.35, metalness:.05, clearcoat:.7, clearcoatRoughness:.3}),
    cream: new THREE.MeshPhysicalMaterial({color:0xf2ead9, roughness:.42, clearcoat:.5, clearcoatRoughness:.4}),
    gold:  new THREE.MeshPhysicalMaterial({color:0xe8a020, roughness:.3, metalness:.55, clearcoat:.6}),
    coral: new THREE.MeshPhysicalMaterial({color:0xff6b4a, roughness:.4, clearcoat:.6}),
    dark:  new THREE.MeshStandardMaterial({color:0x08110f, roughness:.5})
  };
  function mesh(geo, mat, x,y,z){ var m=new THREE.Mesh(geo,mat); m.position.set(x||0,y||0,z||0); return m; }
  function capsule(r, len, mat){
    var g = new THREE.Group();
    g.add(mesh(new THREE.CylinderGeometry(r,r,len,24), mat));
    g.add(mesh(new THREE.SphereGeometry(r,24,18), mat, 0, len/2, 0));
    g.add(mesh(new THREE.SphereGeometry(r,24,18), mat, 0,-len/2, 0));
    return g;
  }

  var igry = new THREE.Group(); scene.add(igry);
  var body = new THREE.Group(); igry.add(body);

  /* body + belly + feet */
  var torso = mesh(new THREE.SphereGeometry(.92, 48, 36), MAT.teal, 0,-1.15,0);
  torso.scale.set(1, 1.08, .88); body.add(torso);
  var belly = mesh(new THREE.SphereGeometry(.5, 40, 30), MAT.cream, 0,-1.34,.52);
  belly.scale.set(.9,1.02,.58); /* belly removed pass4 — read as egg */
  var heart = mesh(new THREE.SphereGeometry(.13, 24, 18),
    new THREE.MeshStandardMaterial({color:0xe8a020, emissive:0xe8a020, emissiveIntensity:.9}), 0,-1.02,1.02);
  body.add(heart);
  [-0.42,0.42].forEach(function(x){
    var foot = mesh(new THREE.SphereGeometry(.34,28,20), MAT.tealD, x,-2.18,.18);
    foot.scale.set(1,.55,1.35); body.add(foot);
  });

  /* scarf */
  var scarf = mesh(new THREE.TorusGeometry(.72,.21,20,48), MAT.gold, 0,-.32,0);
  scarf.rotation.x = Math.PI/2 - .18; body.add(scarf);
  var scarfTail = capsule(.17,.5,MAT.gold); scarfTail.position.set(.58,-.92,.6); scarfTail.scale.setScalar(.85);
  scarfTail.rotation.z = .35; /* tail removed pass4 */

  /* arms */
  function arm(side){
    var g = new THREE.Group(); g.position.set(.88*side,-.78,0);
    var a = capsule(.21,.62,MAT.teal); a.position.y = -.42; g.add(a);
    var hand = mesh(new THREE.SphereGeometry(.27,28,22), MAT.cream, 0,-.88,0); g.add(hand);
    g.rotation.z = .5*side; body.add(g); return g;
  }
  var armL = arm(-1), armR = arm(1);

  /* head */
  var head = new THREE.Group(); head.position.y = .78; body.add(head);
  var skull = mesh(new THREE.SphereGeometry(1.28, 56, 42), MAT.teal);
  skull.scale.set(1.12, .98, .98); head.add(skull);
  /* ears */
  [-1,1].forEach(function(s){
    var ear = capsule(.3,.34,MAT.tealD); ear.position.set(1.42*s,.05,0); ear.rotation.z = Math.PI/2*s; head.add(ear);
    var inner = mesh(new THREE.SphereGeometry(.19,24,18), MAT.gold, 1.58*s,.05,0); inner.scale.set(.5,1,1); head.add(inner);
  });
  /* antenna + orb */
  var stem = mesh(new THREE.CylinderGeometry(.05,.07,.55,14), MAT.tealD, 0,1.42,0); stem.rotation.z=-.12; head.add(stem);
  var orb = mesh(new THREE.SphereGeometry(.2,32,24),
    new THREE.MeshStandardMaterial({color:0xd98a10, emissive:0x9a6208, emissiveIntensity:.7, roughness:.3}), .07,1.8,0);
  head.add(orb);
  /* cheeks */
  [-1,1].forEach(function(s){
    var cheek = mesh(new THREE.SphereGeometry(.21,24,18),
      new THREE.MeshStandardMaterial({color:0xff8a66, roughness:.6, transparent:true, opacity:.7}), .98*s,-.38,.98);
    cheek.scale.set(1,.72,.4); head.add(cheek);
  });

  /* face screen — canvas texture expressions */
  var fc = document.createElement('canvas'); fc.width=640; fc.height=480;
  var fx = fc.getContext('2d');
  var faceTex = new THREE.CanvasTexture(fc);
  var face = new THREE.Mesh(new THREE.PlaneGeometry(1.88,1.41),
    new THREE.MeshBasicMaterial({map:faceTex, transparent:true}));
  face.position.set(0,-.02,1.31); face.rotation.x = -.04; head.add(face);

  var expression = 'happy', blink = 0, lookX = 0, lookY = 0;
  function drawFace(){
    fx.clearRect(0,0,640,480);
    /* screen */
    var r=150, x=45, y=55, w=550, h=370;
    fx.beginPath();
    fx.moveTo(x+r,y); fx.arcTo(x+w,y,x+w,y+h,r); fx.arcTo(x+w,y+h,x,y+h,r);
    fx.arcTo(x,y+h,x,y,r); fx.arcTo(x,y,x+w,y,r); fx.closePath();
    var grad = fx.createLinearGradient(0,y,0,y+h);
    grad.addColorStop(0,'#10241f'); grad.addColorStop(1,'#060f0d');
    fx.fillStyle = grad; fx.fill();
    fx.strokeStyle = 'rgba(232,160,32,.35)'; fx.lineWidth = 4; fx.stroke();

    var ex = lookX*26, ey = lookY*18;
    var eyeY = 215+ey, lx = 225+ex, rx2 = 415+ex;
    fx.fillStyle = '#f7ecd2'; fx.strokeStyle='#f7ecd2';
    fx.shadowColor = 'rgba(245,188,74,.9)'; fx.shadowBlur = 26;
    function eye(cx, kind){
      if (kind==='happyArc' || (blink>0 && kind==='open')){
        fx.lineWidth=17; fx.lineCap='round'; fx.beginPath();
        if (blink>0 && kind==='open'){ fx.moveTo(cx-42,eyeY); fx.lineTo(cx+42,eyeY); }
        else fx.arc(cx, eyeY+16, 44, Math.PI*1.12, Math.PI*1.88);
        fx.stroke(); return;
      }
      if (kind==='wink'){ fx.lineWidth=17; fx.lineCap='round'; fx.beginPath();
        fx.arc(cx, eyeY+10, 42, Math.PI*1.15, Math.PI*1.85); fx.stroke(); return; }
      if (kind==='heart'){
        fx.beginPath();
        fx.moveTo(cx, eyeY+38);
        fx.bezierCurveTo(cx-58, eyeY-6, cx-34, eyeY-52, cx, eyeY-20);
        fx.bezierCurveTo(cx+34, eyeY-52, cx+58, eyeY-6, cx, eyeY+38);
        fx.fillStyle='#ff8a66'; fx.shadowColor='rgba(255,107,74,.9)'; fx.fill();
        fx.fillStyle='#f7ecd2'; fx.shadowColor='rgba(245,188,74,.9)'; return;
      }
      var big = (kind==='wow') ? 1.3 : 1;
      fx.beginPath(); fx.ellipse(cx, eyeY, 34*big, 48*big, 0, 0, Math.PI*2); fx.fill();
      fx.shadowBlur = 0; fx.fillStyle = '#0a1411';
      fx.beginPath(); fx.ellipse(cx+ex*.4, eyeY+4, 15*big, 23*big, 0, 0, Math.PI*2); fx.fill();
      fx.fillStyle = '#fff';
      fx.beginPath(); fx.arc(cx-11, eyeY-17, 9, 0, Math.PI*2); fx.fill();
      fx.beginPath(); fx.arc(cx+13, eyeY+15, 5, 0, Math.PI*2); fx.fill();
      fx.fillStyle = '#f7ecd2'; fx.shadowBlur = 26;
    }
    var kinds = { happy:['open','open'], wow:['wow','wow'], wink:['open','wink'],
                  focused:['open','open'], proud:['happyArc','happyArc'], love:['heart','heart'] };
    var k = kinds[expression] || kinds.happy;
    eye(lx, k[0]); eye(rx2, k[1]);
    /* brows for focused/proud */
    fx.shadowBlur = 0; fx.strokeStyle='#f5bc4a'; fx.lineWidth=13; fx.lineCap='round';
    if (expression==='focused'){
      fx.beginPath(); fx.moveTo(lx-44,eyeY-84); fx.lineTo(lx+40,eyeY-76); fx.stroke();
      fx.beginPath(); fx.moveTo(rx2+44,eyeY-84); fx.lineTo(rx2-40,eyeY-76); fx.stroke();
    }
    /* mouth */
    fx.strokeStyle = '#f7ecd2'; fx.lineWidth = 16; fx.lineCap='round';
    fx.shadowColor='rgba(245,188,74,.7)'; fx.shadowBlur=16;
    var my = 332+ey*.5;
    fx.beginPath();
    if (expression==='wow'){ fx.ellipse(320,my+8,26,34,0,0,Math.PI*2); fx.stroke(); }
    else if (expression==='focused'){ fx.moveTo(282,my+16); fx.quadraticCurveTo(320,my+2,358,my+16); fx.stroke(); }
    else if (expression==='proud'){ fx.arc(320,my-22,58,Math.PI*.18,Math.PI*.82); fx.stroke(); }
    else { fx.arc(320,my-30,66,Math.PI*.15,Math.PI*.85); fx.stroke(); }
    fx.shadowBlur = 0;
    faceTex.needsUpdate = true;
  }
  drawFace();

  /* shadow blob */
  var shadow = mesh(new THREE.CircleGeometry(1.5,40),
    new THREE.MeshBasicMaterial({color:0x000000, transparent:true, opacity:.34}));
  shadow.rotation.x = -Math.PI/2; shadow.position.y = -2.62; igry.add(shadow);

  /* ---------- props ---------- */
  var props = {};
  function propGroup(name){ var g=new THREE.Group(); g.visible=false; g.scale.setScalar(.001); igry.add(g); props[name]=g; return g; }

  var rings = propGroup('rings');
  [[2.6,.028,1.38,.18],[3.05,.022,1.15,-.35]].forEach(function(cfg,i){
    var ring = mesh(new THREE.TorusGeometry(cfg[0],cfg[1],12,90),
      new THREE.MeshStandardMaterial({color: i===1?0xf2ead9:0xe8a020, emissive: i===1?0x554a33:0x8a5c08, roughness:.35, metalness:.5}));
    ring.rotation.set(cfg[2],cfg[3],0); ring.position.set(0,-1.05,-.9); rings.add(ring);
  });

  var browser = propGroup('browser');
  var win = mesh(new THREE.BoxGeometry(2.5,1.8,.12), MAT.cream, 0,.1,-1.5); browser.add(win);
  var winBar = mesh(new THREE.BoxGeometry(2.5,.34,.14), MAT.tealD, 0,.83,-1.5); browser.add(winBar);
  [-1,0,1].forEach(function(i){
    browser.add(mesh(new THREE.SphereGeometry(.09,16,12),
      i===-1?MAT.coral:MAT.gold, -1.02+i*.3,.83,-1.4));
  });
  [[1.9,.34,.28],[1.4,.2,-.12],[1.65,.2,-.48]].forEach(function(b,i){
    browser.add(mesh(new THREE.BoxGeometry(b[0],b[1],.06), i===0?MAT.gold:MAT.teal, -.15,b[2],-1.42));
  });

  var chat = propGroup('chat');
  [[-2.2,1.15,.5,MAT.cream],[2.25,.75,.42,MAT.teal2?MAT.teal:MAT.teal],[-2.35,-.35,.38,MAT.gold],[2.3,-.7,.34,MAT.cream]].forEach(function(b){
    var s = mesh(new THREE.SphereGeometry(b[2],28,22), b[3], b[0],b[1],-.4);
    s.scale.set(1.35,.85,.7); chat.add(s);
    var tail = mesh(new THREE.ConeGeometry(.16,.4,14), b[3], b[0]-.3,b[1]-.42,-.4);
    tail.rotation.z = .7; chat.add(tail);
  });

  var bars = propGroup('bars');
  [.7,1.15,1.7,2.4].forEach(function(h,i){
    var bar = mesh(new THREE.BoxGeometry(.52,h,.52), i===3?MAT.gold:MAT.teal, -1.35+i*.9, -2.35+h/2, -1.1);
    bars.add(bar);
    bars.add(mesh(new THREE.SphereGeometry(.17,20,16),
      new THREE.MeshStandardMaterial({color:0xf5bc4a, emissive:0xe8a020, emissiveIntensity:1}), -1.35+i*.9, -2.2+h, -.75));
  });
  var arrow = mesh(new THREE.ConeGeometry(.3,.85,20), MAT.coral, 1.85,.55,-1.0);
  arrow.rotation.z = -.8; bars.add(arrow);

  var crown = propGroup('crown');
  var band = mesh(new THREE.CylinderGeometry(.95,1.02,.42,36,1,true), MAT.gold, 0,2.35,0); crown.add(band);
  for (var ci=0; ci<5; ci++){
    var a = (ci/5)*Math.PI*2;
    var spike = mesh(new THREE.ConeGeometry(.24,.72,14), MAT.gold, Math.sin(a)*.92, 2.85, Math.cos(a)*.92);
    crown.add(spike);
    crown.add(mesh(new THREE.SphereGeometry(.13,18,14),
      new THREE.MeshStandardMaterial({color:0xff8a66, emissive:0xff6b4a, emissiveIntensity:.8}),
      Math.sin(a)*.92, 3.28, Math.cos(a)*.92));
  }
  crown.rotation.z = .1;

  /* stars */
  var starGeo = new THREE.BufferGeometry(); var starPos = [];
  for (var si=0; si<260; si++){
    starPos.push((Math.random()-.5)*26, (Math.random()-.5)*15, -4-Math.random()*7);
  }
  starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPos,3));
  var stars = new THREE.Points(starGeo, new THREE.PointsMaterial({
    color:0xf5bc4a, size:.055, transparent:true, opacity:.75}));
  scene.add(stars);

  /* confetti burst */
  var confetti = [];
  var confGeo = new THREE.PlaneGeometry(.13,.2);
  var confMats = [0xe8a020,0xf2ead9,0x2e9e6b,0xff6b4a].map(function(c){
    return new THREE.MeshBasicMaterial({color:c, side:THREE.DoubleSide}); });
  function burst(n){
    for (var i=0;i<(n||46);i++){
      var m = new THREE.Mesh(confGeo, confMats[i%4]);
      m.position.copy(igry.position).add(new THREE.Vector3(0,1.6,1.2));
      m.userData.v = new THREE.Vector3((Math.random()-.5)*6.5, 3.4+Math.random()*3.6, (Math.random()-.5)*2.5);
      m.userData.r = new THREE.Vector3(Math.random()*7,Math.random()*7,Math.random()*7);
      m.userData.life = 0;
      scene.add(m); confetti.push(m);
    }
  }

  /* ---------- state / targets ---------- */
  var target = {x:1.6,y:-.15,scale:1,rotY:-.14};
  var waveUntil = 0, jumpT = -1, tapCount = 0;
  function layout(){
    var w = innerWidth, h = innerHeight, mob = w < 860;
    renderer.setPixelRatio(Math.min(devicePixelRatio||1, mob?1.6:1.9));
    renderer.setSize(w,h,false);
    camera.aspect = w/h; camera.updateProjectionMatrix();
    var map = mob ? {
      hero:{x:.95,y:-2.1,scale:.4}, web:{x:1.05,y:-2.15,scale:.35},
      automation:{x:1.05,y:-2.15,scale:.35}, ranking:{x:1.05,y:-2.15,scale:.35},
      ai:{x:1.05,y:-2.15,scale:.35}, finale:{x:1.05,y:-2.15,scale:.37}
    } : {
      hero:{x:1.72,y:-.12,scale:1.02}, web:{x:2.45,y:.42,scale:.74},
      automation:{x:-2.45,y:.42,scale:.74}, ranking:{x:2.45,y:.42,scale:.74},
      ai:{x:-2.45,y:.42,scale:.74}, finale:{x:1.85,y:-.2,scale:.95}
    };
    var t = map[currentScene] || map.hero;
    target.x=t.x; target.y=t.y; target.scale=t.scale;
    target.rotY = t.x > .3 ? -.16 : (t.x < -.3 ? .16 : 0);
  }
  layout(); addEventListener('resize', layout);

  function setScene(name){
    if (!SCENES[name] || name === currentScene && props[SCENES[name].prop].visible) { currentScene=name; }
    currentScene = name;
    var s = SCENES[name];
    expression = s.expr; drawFace(); setSpeech(s.say); layout();
    Object.keys(props).forEach(function(k){
      var g = props[k], on = (k === s.prop);
      if (on) g.visible = true;
      if (window.gsap && !reduced) {
        gsap.to(g.scale, {x:on?1:.001, y:on?1:.001, z:on?1:.001, duration:.85, ease:'back.out(1.6)',
          onComplete:function(){ if(!on) g.visible=false; }});
      } else { g.scale.setScalar(on?1:.001); g.visible = on; }
    });
    glow.intensity = (name==='ai') ? 1.15 : .25;
    glow.position.set(target.x, 2.4, 2.5);
  }

  /* pointer look + tap */
  var px=0, py=0;
  addEventListener('pointermove', function(e){
    px = (e.clientX/innerWidth - .5)*2; py = (e.clientY/innerHeight - .5)*2;
  }, {passive:true});
  canvas.style.pointerEvents = 'auto';
  document.querySelectorAll('main, .nav').forEach(function(el){ el.style.pointerEvents='none'; });
  document.querySelectorAll('a, button, input, select, .tilt-card, .chat-card, .chart-card, label').forEach(function(el){
    el.style.pointerEvents='auto';
  });
  addEventListener('pointerdown', function(e){
    if (e.target.closest && e.target.closest('a,button,input,select,label')) return;
    tapCount++; waveUntil = performance.now()+1600; jumpT = 0;
    var prev = expression; expression = tapCount%3===0 ? 'love' : 'wow'; drawFace();
    burst(38);
    setSpeech(['Arre wah, tap kiya! Main jag gaya.','Ha ha, aur karo! Energy aa gayi.','Bas bas, sharma gaya main. Ab kaam ki baat karein?'][Math.min(tapCount-1,2)]);
    setTimeout(function(){ expression = SCENES[currentScene].expr; drawFace();
      setSpeech(SCENES[currentScene].say); }, 2600);
  }, {passive:true});

  /* scroll scenes */
  if (window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
    if (lenis) lenis.on('scroll', ScrollTrigger.update);
    document.querySelectorAll('[data-scene]').forEach(function(sec){
      ScrollTrigger.create({
        trigger: sec, start:'top 55%', end:'bottom 45%',
        onEnter:function(){ setScene(sec.dataset.scene); },
        onEnterBack:function(){ setScene(sec.dataset.scene); }
      });
      var copy = sec.querySelector('.chapter-copy, .finale-copy');
      if (copy && !reduced) gsap.fromTo(copy, {opacity:0, y:44}, {
        opacity:1, y:0, duration:1, ease:'power3.out',
        scrollTrigger:{trigger:sec, start:'top 72%'} });
      var card = sec.querySelector('.tilt-card, .chat-card, .chart-card');
      if (card && !reduced) gsap.fromTo(card, {opacity:0, y:60, rotate:-1.5}, {
        opacity:1, y:0, rotate:0, duration:1.1, ease:'power3.out',
        scrollTrigger:{trigger:sec, start:'top 68%'} });
    });
  }
  setScene('hero');

  /* blink */
  (function blinkLoop(){
    setTimeout(function(){
      blink = 1; drawFace();
      setTimeout(function(){ blink = 0; drawFace(); blinkLoop(); }, 130);
    }, 2100 + Math.random()*2400);
  })();

  /* render loop with adaptive quality */
  var clock = new THREE.Clock(), slowFrames = 0, dprDropped = false;
  window.__frames = {total:0, dropped:0, worst:0};
  var lastT = performance.now();
  function tick(){
    requestAnimationFrame(tick);
    var now = performance.now(), dtMs = now-lastT; lastT = now;
    window.__frames.total++;
    if (dtMs > 34) window.__frames.dropped++;
    if (dtMs > window.__frames.worst) window.__frames.worst = Math.round(dtMs);
    if (document.hidden) return;
    var dt = Math.min(clock.getDelta(), .05); var t = clock.elapsedTime;

    /* ease to scene target */
    var easeK = 1 - Math.exp(-dt*3.2);
    igry.position.x += (target.x - igry.position.x)*easeK;
    igry.position.y += (target.y - igry.position.y)*easeK;
    var cs = igry.scale.x + (target.scale - igry.scale.x)*easeK;
    igry.scale.setScalar(cs);

    /* life: bob, breathe, sway */
    var bob = reduced ? 0 : Math.sin(t*1.7)*.13;
    var jump = 0, squash = 1;
    if (jumpT >= 0 && !reduced){
      jumpT += .022;
      jump = Math.sin(Math.min(jumpT,1)*Math.PI)*.85;
      squash = 1 - Math.sin(Math.min(jumpT,1)*Math.PI*2)*.07;
      if (jumpT >= 1) jumpT = -1;
    }
    body.position.y = bob + jump;
    body.scale.set(2-squash > 1.07 ? 1.07 : 1+(1-squash)*.6, squash, 1);
    body.rotation.z = reduced ? 0 : Math.sin(t*.9)*.035;
    igry.rotation.y += ((target.rotY + px*.22) - igry.rotation.y)*.05;

    /* head + eyes follow pointer */
    lookX += ((px*.9) - lookX)*.07;
    lookY += ((py*.7) - lookY)*.07;
    head.rotation.y = lookX*.34;
    head.rotation.x = lookY*.2;
    if (Math.abs(lookX) > .02 || Math.abs(lookY) > .02) drawFace();

    /* arms: idle sway + wave */
    var waving = now < waveUntil;
    armR.rotation.z += (((waving ? 2.55 + Math.sin(t*13)*.45 : .5 + Math.sin(t*1.7)*.09)) - armR.rotation.z)*.14;
    armL.rotation.z = -.5 - Math.sin(t*1.7+1)*.09;
    if (currentScene==='ranking') armR.rotation.z = 2.2 + Math.sin(t*3)*.18;
    if (currentScene==='ai'){ armL.rotation.z = -2.3; armR.rotation.z = 2.3 + Math.sin(t*2.4)*.15; }

    /* orb pulse + heart */
    var pulse = 1 + Math.sin(t*3.2)*.14;
    orb.scale.setScalar(pulse);
    heart.scale.setScalar(1 + Math.sin(t*4.4)*.18);
    shadow.scale.setScalar(1 - bob*.55 - jump*.3);
    shadow.material.opacity = .34 - jump*.14;

    /* props motion */
    rings.children.forEach(function(r,i){ r.rotation.z += .0035*(i%2? -1:1); r.rotation.x += .0016; });
    browser.position.y = Math.sin(t*1.3)*.12; browser.rotation.y = Math.sin(t*.7)*.1;
    chat.children.forEach(function(c,i){ c.position.y += Math.sin(t*2+i*1.4)*.0018; });
    bars.rotation.y = Math.sin(t*.8)*.12;
    crown.position.y = Math.sin(t*1.6)*.1; crown.rotation.y += .004;
    stars.rotation.y += .00045;

    /* confetti physics */
    for (var i=confetti.length-1;i>=0;i--){
      var m = confetti[i]; m.userData.life += .016;
      m.userData.v.y -= .11;
      m.position.addScaledVector(m.userData.v, .016);
      m.rotation.x += m.userData.r.x*.016; m.rotation.y += m.userData.r.y*.016;
      if (m.userData.life > 2.4){ scene.remove(m); confetti.splice(i,1); }
    }

    /* adaptive DPR: protect phone smoothness */
    if (!dprDropped && dtMs > 40 && t > 3){ if(++slowFrames > 50){
      renderer.setPixelRatio(1); dprDropped = true; } }

    camera.position.x += ((px*.35) - camera.position.x)*.03;
    camera.lookAt(0,-.1,0);
    renderer.render(scene, camera);
  }
  tick();
  window.__igry = { burst:burst, setScene:setScene };
}

/* ---------- ECharts lazy (toolkit-5) ---------- */
var chartEl = document.getElementById('rankChart');
if (chartEl && 'IntersectionObserver' in window) {
  var io = new IntersectionObserver(function(entries){
    if (!entries[0].isIntersecting) return; io.disconnect();
    var s = document.createElement('script'); s.src = 'vendor/echarts.min.js';
    s.onload = function(){
      var chart = echarts.init(chartEl);
      chart.setOption({
        grid:{left:8,right:14,top:26,bottom:6,containLabel:true},
        xAxis:{type:'category',data:['Month 1','Month 2','Month 3','Month 4','Month 5','Month 6'],
          axisLine:{lineStyle:{color:'rgba(242,234,217,.25)'}},axisLabel:{color:'rgba(242,234,217,.65)',fontSize:11}},
        yAxis:{type:'value',splitLine:{lineStyle:{color:'rgba(242,234,217,.09)'}},
          axisLabel:{color:'rgba(242,234,217,.5)',fontSize:11}},
        series:[{type:'line',smooth:true,symbol:'circle',symbolSize:9,
          data:[12,19,31,47,68,92],
          lineStyle:{width:4,color:'#e8a020'},itemStyle:{color:'#f5bc4a',borderColor:'#0a1411',borderWidth:2},
          areaStyle:{color:{type:'linear',x:0,y:0,x2:0,y2:1,colorStops:[
            {offset:0,color:'rgba(232,160,32,.42)'},{offset:1,color:'rgba(232,160,32,0)'}]}}}]
      });
      addEventListener('resize', function(){ chart.resize(); });
    };
    document.body.appendChild(s);
  }, {rootMargin:'600px'});
  io.observe(chartEl);
}

/* ---------- quote form: button becomes Sent (micro-interaction) ---------- */
var form = document.getElementById('quoteForm');
if (form) form.addEventListener('submit', function(e){
  e.preventDefault();
  var name = form.name.value.trim(), service = form.service.value;
  var btn = document.getElementById('sendBtn'), label = document.getElementById('sendLabel');
  var note = document.getElementById('formNote');
  if (!name){ note.textContent = 'Naam likho, phir bhejte hain.'; form.name.focus(); return; }
  label.textContent = 'Sent ✓'; btn.classList.add('sent');
  note.textContent = 'WhatsApp khul raha hai — message ready hai, bas send dabana hai.';
  if (window.__igry) window.__igry.burst(70);
  var msg = 'Namaste IGRYbuilds, main ' + name + '. Mujhe ' + service + ' chahiye. 15 minute call fix karein?';
  setTimeout(function(){
    window.open('https://wa.me/917014257991?text=' + encodeURIComponent(msg), '_blank');
  }, 650);
});
})();
