const test = require('node:test');
const assert = require('node:assert/strict');
const { sendQuote, initQuoteForm } = require('../Js/quote-form.js');

const success = () => ({ ok: true, json: async () => ({ success: 'true', message: 'Form submitted successfully' }) });
const originalFormData = global.FormData;
test.after(() => { global.FormData = originalFormData; });
global.FormData = class {
  constructor(form) { this.form = form; }
  entries() { return Object.entries(this.form.fields)[Symbol.iterator](); }
};

function fixture(fetchImpl, timings = {}) {
  const status = { hidden: true, textContent: '', dataset: {}, focus() { this.focused = true; } };
  const alternatives = { hidden: true };
  const whatsapp = { href: '' };
  const button = { disabled: false, textContent: 'Request Quote' };
  const controls = { '#quote-status': status, '#quote-alternatives': alternatives, '#quote-whatsapp': whatsapp, 'button[type="submit"]': button, '#projectType': { selectedOptions: [{ textContent: 'Tiling' }] } };
  const form = {
    dataset: { ajaxAction: 'https://formsubmit.co/ajax/test@example.com', successUrl: '/thankyou.html' },
    fields: { name: 'Local test only', location: 'Dublin', projectType: 'tiling', message: 'A test of the quote form.', _honey: '', _next: 'https://example.com/thankyou.html' },
    attrs: {}, valid: true,
    reportValidity() { return this.valid; },
    setAttribute(key,value) { this.attrs[key] = value; },
    querySelector(selector) { return controls[selector]; },
    addEventListener(type,handler) { if(type === 'submit') this.submit = handler; }
  };
  const navigations = [];
  initQuoteForm(form, { fetchImpl, navigate: url => navigations.push(url), ...timings });
  return { form, status, alternatives, whatsapp, button, navigations, submit: () => form.submit({ preventDefault() {} }) };
}

test('sends entered details and the honeypot, then navigates only after acknowledgement', async () => {
  let request;
  const f = fixture(async (endpoint,options) => { request = { endpoint, options }; return success(); });
  await f.submit();
  const payload = Object.fromEntries(new URLSearchParams(request.options.body));
  assert.equal(payload.message, f.form.fields.message);
  assert.equal(payload._honey, '');
  assert(!('_next' in payload));
  assert.equal(request.options.method, 'POST');
  assert.equal(request.options.headers['Content-Type'], 'application/x-www-form-urlencoded');
  assert.deepEqual(f.navigations, ['/thankyou.html']);
  assert.equal(f.status.dataset.state, 'success');
});

test('blocks duplicate clicks while a request is in flight', async () => {
  let resolveRequest, calls = 0;
  const f = fixture(() => { calls++; return new Promise(resolve => { resolveRequest = resolve; }); });
  const pending = f.submit();
  assert.equal(f.button.disabled, true);
  assert.equal(f.status.dataset.state, 'sending');
  await f.submit();
  assert.equal(calls, 1);
  assert.deepEqual(f.navigations, []);
  resolveRequest(success());
  await pending;
  assert.equal(f.navigations.length, 1);
});

test('slow responses show direct-contact alternatives without declaring failure', async () => {
  let resolveRequest;
  const f = fixture(() => new Promise(resolve => { resolveRequest = resolve; }), { slowAfterMs: 5, timeoutMs: 1000 });
  const pending = f.submit();
  await new Promise(resolve => setTimeout(resolve, 20));
  assert.equal(f.alternatives.hidden, false);
  assert.equal(f.status.dataset.state, 'sending');
  assert.equal(f.button.disabled, true);
  assert.match(decodeURIComponent(f.whatsapp.href), /Location: Dublin/);
  resolveRequest(success());
  await pending;
  assert.equal(f.status.dataset.state, 'success');
});

test('timeout preserves details and reports uncertain delivery rather than false success', async () => {
  const f = fixture((endpoint,options) => new Promise((resolve,reject) => {
    options.signal.addEventListener('abort', () => reject(new Error('Aborted')), { once: true });
  }), { slowAfterMs: 5, timeoutMs: 15 });
  await f.submit();
  assert.deepEqual(f.navigations, []);
  assert.equal(f.status.dataset.state, 'error');
  assert.match(f.status.textContent, /may have been received/);
  assert.equal(f.form.fields.message, 'A test of the quote form.');
  assert.equal(f.button.disabled, false);
  assert.equal(f.alternatives.hidden, false);
  assert.equal(f.status.focused, true);
});

test('HTTP error, invalid JSON, unconfirmed response and activation never show success', async () => {
  for (const response of [
    { ok: false },
    { ok: true, json: async () => { throw new Error('Invalid JSON'); } },
    { ok: true, json: async () => ({ success: false }) },
    { ok: true, json: async () => ({ success: 'true', message: 'Please activate your form.' }) }
  ]) {
    const f = fixture(async () => response);
    await f.submit();
    assert.deepEqual(f.navigations, []);
    assert.equal(f.status.dataset.state, 'error');
    assert.equal(f.button.disabled, false);
  }
});

test('invalid required fields do not send a request', async () => {
  let calls = 0;
  const f = fixture(async () => { calls++; return success(); });
  f.form.valid = false;
  await f.submit();
  assert.equal(calls, 0);
  assert.equal(f.button.disabled, false);
});

test('accepts boolean success and passes an abort signal to the provider', async () => {
  const controller = new AbortController();
  let sentSignal;
  await sendQuote('https://formsubmit.co/ajax/test@example.com', {}, {
    signal: controller.signal,
    fetchImpl: async (endpoint,options) => { sentSignal = options.signal; return { ok: true, json: async () => ({ success: true }) }; }
  });
  assert.equal(sentSignal, controller.signal);
});
