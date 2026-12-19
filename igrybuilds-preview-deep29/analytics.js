/* Deep13 practice stub logger. Local only: in-memory array.
   No network, no cookies, no storage, no PII. Enum props only.
   Unknown event / unknown prop / non-enum value => event rejected (null), nothing logged. */
(function (global) {
  'use strict';

  var ENUMS = {
    cta_id: ['get_quote', 'whatsapp', 'call'],
    placement: ['hero', 'header', 'sticky', 'footer', 'body', 'form'],
    service: ['web-development', 'automation', 'ranking', 'ai-consultant', 'wedding-invitation', 'whatsapp-automation', 'local-seo', 'geo', 'aeo', 'gmb', 'ai-development', 'business-consultant', 'answers'],
    field_id: ['name', 'phone', 'service', 'city', 'message'],
    error_code: ['required', 'invalid', 'too_short'],
    city: ['churu', 'sikar', 'jaipur', 'ajmer', 'other'],
    guide_id: ['ranking-checklist', 'automation-guide'],
    utm_source: ['instagram', 'whatsapp', 'google', 'gbp', 'qr', 'referral', 'offline'],
    utm_medium: ['social', 'whatsapp', 'email', 'qr', 'referral', 'paid-search', 'paid-social', 'offline']
  };
  var PATTERNS = {
    path: /^\/[a-z0-9/_-]{0,120}$/,                       // path template, no query string
    referrer_host: /^[a-z0-9.-]{1,80}$/,                  // host only, never full URL
    destination_domain: /^[a-z0-9.-]{1,80}$/,
    utm_campaign: /^[a-z0-9-]{1,64}$/,
    utm_content: /^[a-z0-9-]{1,64}$/
  };
  /* Deep12 section 7 = 9 rows; rows 7 and 9 each name two events => 11 event names. */
  var EVENTS = {
    pageview:            { required: ['path'], optional: ['referrer_host', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_content'] },
    cta_click:           { required: ['cta_id', 'placement'], optional: ['service'] },
    whatsapp_click:      { required: ['placement'], optional: ['service'] },
    quote_form_start:    { required: [], optional: ['service'] },
    quote_form_error:    { required: ['field_id', 'error_code'], optional: [] },
    quote_whatsapp_click:{ required: [], optional: ['service', 'city'] },
    tel_click:           { required: ['placement'], optional: [] },
    email_click:         { required: ['placement'], optional: [] },
    outbound_click:      { required: ['destination_domain'], optional: ['placement'] },
    guide_download:      { required: ['guide_id'], optional: ['placement'] },
    scroll_75:           { required: ['path'], optional: [] }
  };

  function validProp(key, value) {
    if (typeof value !== 'string') return false;
    if (ENUMS[key]) return ENUMS[key].indexOf(value) !== -1;
    if (PATTERNS[key]) return PATTERNS[key].test(value) && value.indexOf('..') === -1;
    return false;
  }

  function validateEvent(name, props) {
    var spec = EVENTS[name];
    if (!spec) return { ok: false, reason: 'unknown_event' };
    props = props || {};
    var allowed = spec.required.concat(spec.optional);
    var keys = Object.keys(props);
    for (var i = 0; i < keys.length; i++) {
      if (allowed.indexOf(keys[i]) === -1) return { ok: false, reason: 'unknown_prop:' + keys[i] };
      if (!validProp(keys[i], props[keys[i]])) return { ok: false, reason: 'non_enum:' + keys[i] };
    }
    for (var j = 0; j < spec.required.length; j++) {
      if (!(spec.required[j] in props)) return { ok: false, reason: 'missing:' + spec.required[j] };
    }
    return { ok: true };
  }

  function createLogger(sink) {
    var log = sink || [];
    return {
      log: log,
      track: function (name, props) {
        var v = validateEvent(name, props);
        if (!v.ok) return null;
        var record = Object.freeze({ event: name, props: Object.freeze(Object.assign({}, props)) });
        log.push(record);
        return record;
      }
    };
  }

  /* data-* attributes -> event. Dataset keys arrive camelCased in browsers. */
  var DATASET_MAP = {
    ctaId: 'cta_id', placement: 'placement', service: 'service', fieldId: 'field_id',
    errorCode: 'error_code', city: 'city', guideId: 'guide_id',
    destinationDomain: 'destination_domain', path: 'path'
  };
  function eventFromDataset(dataset) {
    if (!dataset || !dataset.event) return null;
    var props = {};
    Object.keys(DATASET_MAP).forEach(function (k) {
      if (dataset[k] !== undefined) props[DATASET_MAP[k]] = dataset[k];
    });
    return { name: dataset.event, props: props };
  }

  /* Browser wiring: one delegated click handler + focusin + form submit.
     Form values are never read into an event; only field_id + error_code. */
  function attach(root, logger) {
    root.addEventListener('click', function (e) {
      var el = e.target && e.target.closest ? e.target.closest('[data-event]') : null;
      if (!el) return;
      var ev = eventFromDataset(el.dataset);
      if (ev) logger.track(ev.name, ev.props);
    });
    var started = false;
    root.addEventListener('focusin', function (e) {
      var form = e.target && e.target.closest ? e.target.closest('[data-quote-form]') : null;
      if (form && !started) {
        started = true;
        logger.track('quote_form_start', form.dataset.service ? { service: form.dataset.service } : {});
      }
    });
    root.addEventListener('submit', function (e) {
      var form = e.target;
      if (!form.dataset || form.dataset.quoteForm === undefined) return;
      e.preventDefault();
      var fields = form.querySelectorAll('[data-field-id]');
      for (var i = 0; i < fields.length; i++) {
        if (!fields[i].checkValidity()) {
          logger.track('quote_form_error', {
            field_id: fields[i].dataset.fieldId,
            error_code: fields[i].validity && fields[i].validity.valueMissing ? 'required' : 'invalid'
          });
          return;
        }
      }
      var props = {};
      if (form.dataset.service) props.service = form.dataset.service;
      logger.track('quote_whatsapp_click', props); // stub: no navigation, no wa.me URL built
    });
  }

  var api = { ENUMS: ENUMS, EVENTS: EVENTS, validateEvent: validateEvent, createLogger: createLogger, eventFromDataset: eventFromDataset, attach: attach };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  global.PracticeAnalytics = api;
})(typeof window !== 'undefined' ? window : globalThis);
