// Deep4 practice prototype — vanilla IO reveals + sticky CTA after hero.
// No library: transform/opacity only, reduced-motion gets final state via CSS.
(function () {
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var reveals = document.querySelectorAll('.reveal');
  if (reduced || !('IntersectionObserver' in window)) {
    reveals.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      var batch = entries.filter(function (e) { return e.isIntersecting; });
      batch.forEach(function (e, i) {
        e.target.style.setProperty('--i', i); // capped stagger in CSS
        e.target.classList.add('in'); io.unobserve(e.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  }
  var hero = document.querySelector('.hero');
  var bar = document.querySelector('.sticky-cta');
  if (bar && document.body.getAttribute('data-dock') === 'c') {
    // Deep20 dock Variant C (content pages): show only after 50% scroll
    // depth, hide when the final CTA section is on screen - one CTA at
    // a time, never over the footer. CSS hides the dock >=1101px.
    var finalVisible = false;
    var ticking = false;
    var updateDock = function () {
      ticking = false;
      var max = document.documentElement.scrollHeight - innerHeight;
      var depth = max > 0 ? scrollY / max : 1;
      bar.classList.toggle('show', depth >= 0.5 && !finalVisible);
    };
    addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(updateDock); }
    }, { passive: true });
    addEventListener('resize', updateDock);
    var fin = document.querySelector('.final');
    if (fin && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        finalVisible = entries[0].isIntersecting;
        updateDock();
      }, { threshold: 0.15 }).observe(fin);
    }
    updateDock();
  } else if (hero && bar && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      bar.classList.toggle('show', !entries[0].isIntersecting);
    }, { threshold: 0.12 }).observe(hero);
  }
  // Ambient disc/sculpt pause offscreen (battery + raster budget).
  var ambient = document.querySelectorAll('.disc,.sculpt');
  if (ambient.length && 'IntersectionObserver' in window) {
    var aio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        e.target.classList.toggle('ambient-paused', !e.isIntersecting);
      });
    }, { threshold: 0 });
    ambient.forEach(function (el) { aio.observe(el); });
  }
})();

/* Deep6 (d6): ranking place tabs + AI decision verdict. No library. */
(function () {
  var place = document.querySelector('[data-d6-place]');
  document.querySelectorAll('[data-d6-set-place]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      document.querySelectorAll('[data-d6-set-place]').forEach(function (b) {
        b.classList.toggle('is-on', b === btn);
        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
      });
      if (place) place.textContent = btn.getAttribute('data-d6-set-place');
    });
  });
  var out = document.querySelector('[data-d6-verdict]');
  var checks = document.querySelectorAll('[data-d6-check]');
  if (out && checks.length) {
    checks.forEach(function (btn) {
      btn.addEventListener('click', function () {
        btn.setAttribute('aria-pressed', btn.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
        var on = {};
        checks.forEach(function (b) { on[b.getAttribute('data-d6-check')] = b.getAttribute('aria-pressed') === 'true'; });
        var score = (on.process ? 1 : 0) + (on.answers ? 1 : 0) + (on.hours ? 1 : 0);
        if (!score && !on.sensitive) out.textContent = 'Tap the checkpoints — your first verdict appears here.';
        else if (on.sensitive && score < 3) out.textContent = 'Verdict: keep human first. Automate only the first reply and booking; complaints and negotiation stay with your team.';
        else if (score === 3) out.textContent = 'Verdict: automate now. Repeatable questions, documented answers, after-hours demand — WhatsApp automation or an AI receptionist pays first.';
        else if (score === 2) out.textContent = 'Verdict: prepare, then automate. One gap to close first — the call names it and scopes the smallest useful build.';
        else out.textContent = 'Verdict: diagnose before tools. One signal is not a system yet; the leak map decides what, if anything, to build.';
      });
    });
  }
})();

/* Deep7 quote form */
if(document.getElementById('quote-form')){
const WHATSAPP_NUMBER='916375676371'; // local practice, confirm public number before prod
// --- form ---
const form = document.getElementById("quote-form");
const summary = document.getElementById("error-summary");
const success = document.getElementById("success");
const live = document.getElementById("live");
const msg = document.getElementById("f-msg");
msg.addEventListener("input", () =>
  document.getElementById("msg-count").textContent = msg.value.length);

// Normalise an Indian mobile: strip spaces/dashes, drop +91 / 91 / 0 prefix.
// Returns 10 digits or null.
function normalisePhone(raw) {
  let d = raw.replace(/[\s\-()]/g, "");
  if (d.startsWith("+91")) d = d.slice(3);
  else if (/^91\d{10}$/.test(d)) d = d.slice(2);
  else if (/^0\d{10}$/.test(d)) d = d.slice(1);
  return /^[6-9]\d{9}$/.test(d) ? d : null;
}

const FIELDS = [
  { id: "f-name", err: "e-name", test: v => v.trim().length >= 2,
    message: "Enter your name (at least 2 characters)." },
  { id: "f-phone", err: "e-phone", test: v => normalisePhone(v) !== null,
    message: "Enter a valid 10-digit Indian mobile number." },
  { id: "f-service", err: "e-service", test: v => v !== "",
    message: "Choose what you need." },
  { id: "f-msg", err: "e-msg", test: v => v.length <= 1000,
    message: "Keep the message under 1000 characters." },
];

function setError(field, message) {
  const input = document.getElementById(field.id);
  const err = document.getElementById(field.err);
  if (message) {
    err.textContent = message; err.hidden = false;
    input.setAttribute("aria-invalid", "true");
  } else {
    err.textContent = ""; err.hidden = true;
    input.removeAttribute("aria-invalid");
  }
}
// Clear a field's error as soon as it becomes valid (not on every keystroke).
for (const f of FIELDS) {
  const input = document.getElementById(f.id);
  input.addEventListener("input", () => { if (f.test(input.value)) setError(f, null); });
  input.addEventListener("change", () => { if (f.test(input.value)) setError(f, null); });
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  success.hidden = true;

  // Honeypot filled = bot. Stop silently-ish: generic error, no link built.
  if (form.elements.company_website.value.trim() !== "") {
    summary.querySelector("ul").innerHTML = "<li>Something went wrong. Please try WhatsApp directly.</li>";
    summary.hidden = false; summary.focus();
    live.textContent = "Submission blocked.";
    return;
  }

  const errors = [];
  for (const f of FIELDS) {
    const input = document.getElementById(f.id);
    const ok = f.test(input.value);
    setError(f, ok ? null : f.message);
    if (!ok) errors.push({ ...f, label: document.querySelector(`label[for="${f.id}"]`).textContent.trim() });
  }
  if (errors.length) {
    summary.querySelector("ul").innerHTML = errors
      .map(x => `<li><a href="#${x.id}">${x.label}: ${x.message}</a></li>`).join("");
    summary.hidden = false;
    summary.focus(); // move focus to the summary, links jump to fields
    live.textContent = `${errors.length} field${errors.length > 1 ? "s" : ""} need attention.`;
    return;
  }
  summary.hidden = true;

  const name = document.getElementById("f-name").value.trim();
  const phone = normalisePhone(document.getElementById("f-phone").value);
  const service = document.getElementById("f-service").value;
  const message = msg.value.trim();
  const text = [
    "Hello IGRYbuilds, I want a quote.",
    `Name: ${name}`,
    `Phone: +91 ${phone}`,
    `Service: ${service}`,
    message ? `Message: ${message}` : null,
  ].filter(Boolean).join("\n");

  document.getElementById("success-text").textContent = text;
  document.getElementById("wa-link").href =
    `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
  success.hidden = false;
  success.focus();
  live.textContent = "Enquiry ready. Open WhatsApp to send it — nothing has been sent yet.";
});

document.getElementById("copy-btn").addEventListener("click", async () => {
  const state = document.getElementById("copy-state");
  try {
    await navigator.clipboard.writeText(document.getElementById("success-text").textContent);
    state.textContent = "Copied.";
  } catch {
    state.textContent = "Copy failed — select the text above and copy it manually.";
  }
});

}
