/* Deep14 integration adapter: wires the deep13 stub (analytics.js) into real pages.
   LOCAL PRACTICE ONLY: in-memory log, no network, no cookies, no storage, no PII.
   External file, no inline code => strict CSP script-src 'self' compatible.
   Why not stub attach()? Its submit handler uses native checkValidity(), which
   disagrees with app.js custom validation (e.g. Indian-mobile rule): it would
   fire quote_whatsapp_click on an invalid phone. This adapter registers AFTER
   app.js (defer order) and reads only the outcome (success/error summary),
   never field values. quote_whatsapp_click fires on the actual #wa-link click
   (the handoff), not on submit. */
(function (global) {
  'use strict';

  var SERVICE_BY_LABEL = {
    'AI Consultant': 'ai-consultant', 'Web Development': 'web-development',
    'Automation': 'automation', 'Ranking / Organic Growth': 'ranking',
    'Wedding Invitation': 'wedding-invitation',
    'WhatsApp Automation': 'whatsapp-automation'
    /* 'Something else' deliberately unmapped: omit prop, never guess */
  };
  var FIELD_BY_ID = { 'f-name': 'name', 'f-phone': 'phone', 'f-service': 'service', 'f-msg': 'message' };

  /* Pure helpers (node-tested). Each returns only enum/pattern-safe props. */
  function pageviewProps(canonicalHref, referrer, search, ownHost, validate) {
    var props = {};
    try { props.path = new URL(canonicalHref).pathname; } catch (e) { return null; }
    if (referrer) {
      try {
        var host = new URL(referrer).hostname;
        if (host && host !== ownHost) props.referrer_host = host; // host only, external only
      } catch (e) { /* unparseable referrer: omit, never log raw */ }
    }
    /* Pre-filter UTMs one by one: one bad value must not kill the pageview
       (stub rejects whole event on any non-enum prop). Whitelist keys only. */
    var q = new URLSearchParams(search || '');
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'].forEach(function (k) {
      var v = q.get(k);
      if (v && validate('pageview', { path: props.path, [k]: v }).ok) props[k] = v;
    });
    return validate('pageview', props).ok ? props : null;
  }
  function scrollReached(scrollY, innerH, docH) {
    return docH > innerH && (scrollY + innerH) / docH >= 0.75;
  }
  function errorProps(firstErrorHref, fieldIsEmpty) {
    var id = (firstErrorHref || '').replace(/^#/, '');
    if (!FIELD_BY_ID[id]) return null; // honeypot/generic summary: no event (bot, not a user error)
    return { field_id: FIELD_BY_ID[id], error_code: fieldIsEmpty ? 'required' : 'invalid' };
  }

  var api = { pageviewProps: pageviewProps, scrollReached: scrollReached,
              errorProps: errorProps, SERVICE_BY_LABEL: SERVICE_BY_LABEL };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }

  /* Browser wiring. Respect DNT/GPC even for this local stub: practice the gate. */
  if (global.navigator && (global.navigator.doNotTrack === '1' ||
      global.navigator.globalPrivacyControl === true)) return;
  var A = global.PracticeAnalytics;
  if (!A) return;
  global.__practiceLog = []; // practice only: remove/gate before any real deploy
  var logger = A.createLogger(global.__practiceLog);
  var doc = global.document;

  var canonical = doc.querySelector('link[rel="canonical"]');
  var pv = pageviewProps(canonical && canonical.href, doc.referrer,
                         global.location.search, global.location.hostname, A.validateEvent);
  if (pv) logger.track('pageview', pv);

  /* Delegated clicks for data-event elements (cta/outbound/tel/email/whatsapp/guide). */
  doc.addEventListener('click', function (e) {
    var el = e.target && e.target.closest ? e.target.closest('[data-event]') : null;
    if (el) {
      var ev = A.eventFromDataset(el.dataset);
      if (ev) logger.track(ev.name, ev.props); // fire-and-forget: never delay navigation
      return;
    }
    if (e.target && e.target.closest && e.target.closest('#wa-link')) {
      var sel = doc.getElementById('f-service');
      var service = sel && SERVICE_BY_LABEL[sel.value];
      logger.track('quote_whatsapp_click', service ? { service: service } : {});
    }
  });

  var form = doc.querySelector('[data-quote-form]');
  if (form) {
    var started = false;
    form.addEventListener('focusin', function () {
      if (!started) { started = true; logger.track('quote_form_start', {}); }
    });
    /* Runs after app.js handler (defer/script order): outcome only. */
    form.addEventListener('submit', function () {
      var summary = doc.getElementById('error-summary');
      if (!summary || summary.hidden) return; // valid (or honeypot handled below)
      var first = summary.querySelector('a[href^="#f-"]');
      if (!first) return; // generic/honeypot summary: no user-error event
      var field = doc.getElementById(first.getAttribute('href').slice(1));
      var props = errorProps(first.getAttribute('href'), !field || !field.value.trim());
      if (props) logger.track('quote_form_error', props);
    });
  }

  /* Real scroll_75 (deep13 was button-simulated): passive, once, scroll-only
     so short pages that fit the viewport do not auto-fire. */
  var scrolled = false;
  global.addEventListener('scroll', function () {
    if (scrolled) return;
    var docH = doc.documentElement.scrollHeight;
    if (scrollReached(global.scrollY, global.innerHeight, docH)) {
      scrolled = true;
      if (pv) logger.track('scroll_75', { path: pv.path });
    }
  }, { passive: true });
})(typeof window !== 'undefined' ? window : globalThis);
