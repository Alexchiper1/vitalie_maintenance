/* Confirm durable Netlify capture without waiting for email delivery. */
(function () {
  'use strict';

  async function sendQuote(endpoint, data, options = {}) {
    const fetchImpl = options.fetchImpl || fetch;
    const response = await fetchImpl(endpoint, {
      method: 'POST',
      // Netlify Forms accepts a standard encoded body including form-name.
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams(data).toString(),
      signal: options.signal
    });
    if (!response.ok) throw new Error('PROVIDER_ERROR');
    // Netlify returns HTML, not JSON. A successful POST acknowledges capture.
    return response;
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
      // Local file previews use the native form POST to the live website.
      // A file:// fetch cannot reliably read Netlify's same-origin response.
      if (typeof window !== 'undefined' && window.location.protocol === 'file:') {
        form.action = 'https://vitaliemaintenance.ie/';
        return;
      }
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
      if (whatsapp) {
        const details = `Hi Vitalie Maintenance, I would like a quote.\nName: ${data.name || ''}\nLocation: ${data.location || ''}\nService: ${form.querySelector('#projectType')?.selectedOptions[0]?.textContent || data.projectType || ''}\nDetails: ${data.message || ''}`;
        whatsapp.href = 'https://wa.me/353857301768?text=' + encodeURIComponent(details);
      }

      const controller = new AbortController();
      const slowTimer = setTimeout(() => {
        status.textContent = 'Your request is taking longer than usual. Please keep this page open while it sends, or contact the team below.';
        alternatives.hidden = false;
      }, options.slowAfterMs ?? 5000);
      const timeoutTimer = setTimeout(() => controller.abort(), options.timeoutMs ?? 15000);
      let confirmed = false;
      try {
        await sendQuote(endpoint, data, { fetchImpl: options.fetchImpl, signal: controller.signal });
        confirmed = true;
        status.dataset.state = 'success';
        status.textContent = 'Your request has been submitted. Opening the confirmation page…';
        button.textContent = 'Request submitted';
        if (typeof document !== 'undefined') document.dispatchEvent(new Event('vml:quote-confirmed'));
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
