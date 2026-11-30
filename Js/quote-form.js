/* Keep visitors on the page while FormSubmit processes their enquiry. */
(function () {
  'use strict';

  async function sendQuote(endpoint, data, options = {}) {
    const fetchImpl = options.fetchImpl || fetch;
    const response = await fetchImpl(endpoint, {
      method: 'POST',
      // A standard form body avoids an extra cross-origin preflight request.
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
      body: new URLSearchParams(data).toString(),
      signal: options.signal
    });
    if (!response.ok) throw new Error('PROVIDER_ERROR');
    const result = await response.json();
    const needsActivation = /activat|confirm (?:your |the )?email/i.test(result.message || '');
    if (needsActivation || !(result.success === true || result.success === 'true')) {
      throw new Error('SUBMISSION_NOT_CONFIRMED');
    }
    return result;
  }

  function initQuoteForm(form, options = {}) {
    const status = form.querySelector('#quote-status');
    const alternatives = form.querySelector('#quote-alternatives');
    const whatsapp = form.querySelector('#quote-whatsapp');
    const button = form.querySelector('button[type="submit"]');
    const endpoint = form.dataset.ajaxAction;
    if (!status || !alternatives || !button || !endpoint) return;
    let sending = false;
    const originalLabel = button.textContent;
    const navigate = options.navigate || (url => window.location.assign(url));

    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (sending || !form.reportValidity()) return;
      sending = true;
      button.disabled = true;
      button.textContent = 'Sending your request…';
      form.setAttribute('aria-busy', 'true');
      alternatives.hidden = true;
      status.hidden = false;
      status.dataset.state = 'sending';
      status.textContent = 'Sending your quote request. Please keep this page open.';

      const data = Object.fromEntries(new FormData(form).entries());
      // Native form navigation uses _next; the AJAX response is checked before navigating.
      delete data._next;
      if (whatsapp) {
        const details = `Hi Vitalie Maintenance, I would like a quote.\nName: ${data.name || ''}\nLocation: ${data.location || ''}\nService: ${form.querySelector('#projectType')?.selectedOptions[0]?.textContent || data.projectType || ''}\nDetails: ${data.message || ''}`;
        whatsapp.href = 'https://wa.me/353857301768?text=' + encodeURIComponent(details);
      }

      const controller = new AbortController();
      const slowTimer = setTimeout(() => {
        status.textContent = 'Your request is taking longer than usual. Please keep this page open while it sends, or contact the team below.';
        alternatives.hidden = false;
      }, options.slowAfterMs ?? 6000);
      const timeoutTimer = setTimeout(() => controller.abort(), options.timeoutMs ?? 25000);
      let confirmed = false;
      try {
        await sendQuote(endpoint, data, { fetchImpl: options.fetchImpl, signal: controller.signal });
        confirmed = true;
        status.dataset.state = 'success';
        status.textContent = 'Your request has been submitted. Opening the confirmation page…';
        button.textContent = 'Request submitted';
        navigate(form.dataset.successUrl || '/thankyou.html');
      } catch {
        status.dataset.state = 'error';
        status.textContent = 'We couldn’t confirm your submission. Your details are still here, and the request may have been received. Please call or send your details by WhatsApp below before trying again.';
        alternatives.hidden = false;
        status.focus({ preventScroll: true });
      } finally {
        clearTimeout(slowTimer);
        clearTimeout(timeoutTimer);
        form.setAttribute('aria-busy', 'false');
        if (!confirmed) {
          sending = false;
          button.disabled = false;
          button.textContent = originalLabel;
        }
      }
    });
  }

  if (typeof module !== 'undefined' && module.exports) module.exports = { sendQuote, initQuoteForm };
  if (typeof document !== 'undefined') {
    const form = document.getElementById('quote-form');
    if (form && typeof fetch === 'function' && typeof AbortController === 'function') initQuoteForm(form);
  }
})();
