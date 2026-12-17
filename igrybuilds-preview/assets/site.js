"use strict";
const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* mobile nav */
const mb = document.querySelector(".menu-btn"), nav = document.querySelector("nav.main");
if (mb && nav) mb.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  mb.setAttribute("aria-expanded", String(open));
});

/* reveals */
const rv = document.querySelectorAll(".rv");
if (RM || !("IntersectionObserver" in window)) rv.forEach(e => e.classList.add("in"));
else {
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }), { threshold: .12, rootMargin: "0px 0px -6% 0px" });
  rv.forEach(e => io.observe(e));
}

/* ---------- The Build: isometric storefront, canvas 2D ---------- */
const NAVY = "#0E1E3A", ACCENT = "#E8A317", INK = "#16233F";
function isoSetup(canvas) {
  const ctx = canvas.getContext("2d");
  let w = 0, h = 0;
  function resize() {
    const r = canvas.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 1.5);
    w = r.width; h = r.height;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize(); addEventListener("resize", resize, { passive: true });
  return { ctx, dim: () => ({ w, h }) };
}
/* one isometric block: grid x,y, size sx,sy, height hz (in units), lift 0..1 */
function block(ctx, ox, oy, u, x, y, sx, sy, hz, lift, fill, base = 0) {
  const px = (gx, gy, gz) => [ox + (gx - gy) * u * .866, oy + (gx + gy) * u * .5 - gz * u];
  const z0 = base + lift * 1.6, z1 = z0 + hz;
  const c = [[x, y], [x + sx, y], [x + sx, y + sy], [x, y + sy]];
  const top = c.map(([gx, gy]) => px(gx, gy, z1));
  const bot = c.map(([gx, gy]) => px(gx, gy, z0));
  const poly = (pts, f) => { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.fillStyle = f; ctx.fill(); ctx.strokeStyle = "rgba(14,30,58,.55)"; ctx.lineWidth = 1; ctx.stroke(); };
  poly([bot[3], bot[2], top[2], top[3]], fill[2]); /* left */
  poly([bot[1], bot[2], top[2], top[1]], fill[1]); /* right */
  poly(top, fill[0]);
  return top;
}
const F = {
  paper: ["#FFFDF8", "#F0EAD9", "#E4DCC6"],
  navy: ["#1B3057", "#12264A", "#0E1E3A"],
  gold: ["#F2B33D", "#E8A317", "#C9880D"],
  stone: ["#EDE7D8", "#DDD4BC", "#CFC4A6"]
};
function drawScene(ctx, w, h, t, par) {
  ctx.clearRect(0, 0, w, h);
  const u = Math.min(w, h) / 12.6;
  const ox = w / 2 + par.x * 14, oy = h * .36 + par.y * 10;
  /* ground grid */
  ctx.strokeStyle = "rgba(14,30,58,.10)"; ctx.lineWidth = 1;
  for (let i = -4; i <= 4; i++) {
    const a = [ox + (i + 4) * u * .866, oy + (i - 4) * u * .5], b = [ox + (i - 4) * u * .866, oy + (i + 4) * u * .5];
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
    const c = [ox + (-4 - i) * u * .866, oy + (-4 + i) * u * .5], d = [ox + (4 - i) * u * .866, oy + (4 + i) * u * .5];
    ctx.beginPath(); ctx.moveTo(c[0], c[1]); ctx.lineTo(d[0], d[1]); ctx.stroke();
  }
  const ease = p => 1 - Math.pow(1 - Math.min(Math.max(p, 0), 1), 3);
  const rise = (start, dur) => ease((t - start) / dur);
  const B = (x, y, sx, sy, hz, start, fill, base = 0) => {
    const p = rise(start, .55);
    if (p <= 0) return;
    block(ctx, ox, oy, u, x, y, sx, sy, hz * p, (1 - p) * .9, fill, base);
  };
  /* base slab, storefront body, roof, sign block, side tower, steps */
  B(-2.6, -1.9, 5.2, 3.8, .28, 0, F.stone);
  B(-2.1, -1.4, 4.2, 2.8, 2.1, .18, F.paper, .28);
  B(-2.3, -1.6, 4.6, 3.2, .34, .55, F.navy, 2.38);
  B(-1.5, 1.4, 3.0, .32, .58, .85, F.gold, 1.82);      /* sign band, front */
  B(1.55, -1.95, 1.0, 1.0, 3.3, .7, F.paper, .28);     /* tower, back corner */
  B(1.45, -2.05, 1.2, 1.2, .3, 1.15, F.gold, 3.58);
  B(-.55, 1.45, 1.1, .8, .22, 1.0, F.stone);           /* steps */
  B(-2.45, 1.1, .55, .55, .8, 1.25, F.gold, .28);      /* planter blocks */
  B(1.95, 1.35, .55, .55, .8, 1.35, F.gold, .28);
  /* windows light up */
  const lit = rise(1.45, .5);
  if (lit > 0) {
    ctx.fillStyle = `rgba(232,163,23,${.25 + .65 * lit})`;
    const win = (gx, gy, gz, gw, gh, side) => {
      const p = (x, y, z) => [ox + (x - y) * u * .866, oy + (x + y) * u * .5 - z * u];
      const a = side === "r" ? p(gx, gy, gz) : p(gx, gy, gz);
      const b = side === "r" ? p(gx, gy + gw, gz) : p(gx + gw, gy, gz);
      const c2 = side === "r" ? p(gx, gy + gw, gz + gh) : p(gx + gw, gy, gz + gh);
      const d = side === "r" ? p(gx, gy, gz + gh) : p(gx, gy, gz + gh);
      ctx.beginPath(); [a, b, c2, d].forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.closePath(); ctx.fill();
    };
    win(2.11, -.9, .95, .8, .95, "r"); win(2.11, .25, .95, .8, .95, "r");
    win(-1.85, 1.41, .95, .85, .8, "l"); win(.75, 1.41, .95, .85, .8, "l");
    /* door */
    ctx.fillStyle = `rgba(14,30,58,${.85 * lit})`;
    win(-.28, 1.41, .28, .56, 1.5, "l");
  }
  /* enquiry pins */
  const pin = (gx, gy, gz, start, label) => {
    const p = rise(start, .45); if (p <= 0) return;
    const bob = RM ? 0 : Math.sin(t * 2 + start * 7) * 3;
    const x = ox + (gx - gy) * u * .866, y = oy + (gx + gy) * u * .5 - gz * u + bob - (1 - p) * 26;
    ctx.globalAlpha = p;
    ctx.beginPath(); ctx.arc(x, y, 13, 0, 7); ctx.fillStyle = NAVY; ctx.fill();
    ctx.beginPath(); ctx.moveTo(x - 5, y + 10); ctx.lineTo(x + 5, y + 10); ctx.lineTo(x, y + 20); ctx.closePath(); ctx.fill();
    ctx.fillStyle = ACCENT; ctx.font = "700 13px 'Inter Tight',sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(label, x, y + .5);
    ctx.globalAlpha = 1;
  };
  pin(-3.1, .2, 3.6, 1.8, "★");
  pin(3.2, 1.4, 4.0, 2.0, "✉");
  pin(-.6, -3.1, 3.8, 2.2, "☎");
}
function heroBuild() {
  const canvas = document.getElementById("build-canvas");
  if (!canvas) return;
  const { ctx, dim } = isoSetup(canvas);
  const stage = canvas.parentElement;
  const par = { x: 0, y: 0 }, target = { x: 0, y: 0 };
  addEventListener("pointermove", e => {
    target.x = (e.clientX / innerWidth - .5) * 2;
    target.y = (e.clientY / innerHeight - .5) * 2;
  }, { passive: true });
  let visible = true, start = null;
  new IntersectionObserver(es => es.forEach(e => visible = e.isIntersecting)).observe(canvas);
  function frame(ts) {
    requestAnimationFrame(frame);
    if (!visible) return;
    if (start === null) start = ts;
    const freeze = new URLSearchParams(location.search).get("t");
    const t = freeze !== null ? parseFloat(freeze) : (RM ? 3 : (ts - start) / 1000);
    par.x += (target.x - par.x) * .05; par.y += (target.y - par.y) * .05;
    const { w, h } = dim();
    drawScene(ctx, w, h, t, RM ? { x: 0, y: 0 } : par);
    if (t > 1.9 && stage && !stage.classList.contains("lit")) stage.classList.add("lit");
  }
  requestAnimationFrame(frame);
}
heroBuild();

/* scroll build sequence: progress drives same scene + step highlight */
function scrollBuild() {
  const canvas = document.getElementById("seq-canvas");
  if (!canvas) return;
  const { ctx, dim } = isoSetup(canvas);
  const steps = [...document.querySelectorAll(".steps li")];
  let ticking = false;
  function update() {
    ticking = false;
    const r = canvas.parentElement.getBoundingClientRect();
    const total = innerHeight + r.height;
    const p = Math.min(Math.max((innerHeight - r.top) / total, 0), 1);
    const t = RM ? 3 : p * 3.1;
    const { w, h } = dim();
    drawScene(ctx, w, h, t, { x: 0, y: 0 });
    const on = Math.min(steps.length, Math.floor(p * steps.length) + 1);
    steps.forEach((s, i) => s.classList.toggle("on", i < on));
  }
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  update();
}
scrollBuild();

/* ---------- quote builder -> WhatsApp (no backend) ---------- */
const q = document.getElementById("quote-form");
if (q) {
  const state = { need: "", biz: "", city: "", name: "", slot: "" };
  q.querySelectorAll(".chips").forEach(group => {
    group.addEventListener("click", e => {
      const chip = e.target.closest(".chip"); if (!chip) return;
      group.querySelectorAll(".chip").forEach(c => c.setAttribute("aria-pressed", "false"));
      chip.setAttribute("aria-pressed", "true");
      state[group.dataset.key] = chip.dataset.val;
    });
  });
  q.addEventListener("submit", e => {
    e.preventDefault();
    const fd = new FormData(q);
    const lines = [
      "Hello IGRYbuilds, I want a quote.",
      state.need ? "I need: " + state.need : "",
      fd.get("biz") ? "Business: " + fd.get("biz") : "",
      fd.get("city") ? "City: " + fd.get("city") : "",
      fd.get("link") ? "Current website/Instagram: " + fd.get("link") : "",
      state.slot ? "Preferred call slot: " + state.slot : "",
      fd.get("name") ? "Name: " + fd.get("name") : ""
    ].filter(Boolean).join("\n");
    location.href = "https://wa.me/916375676371?text=" + encodeURIComponent(lines);
  });
}
