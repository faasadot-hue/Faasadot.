(function () {
  'use strict';
  const { one, all } = FD;

  /* Accepts 10-digit Indian mobiles, with or without +91, 91 or 0 in front */
  function indianMobile(value) {
    const match = value.replace(/[\s\-().]/g, '').match(/^(?:\+?91|0)?([6-9]\d{9})$/);
    return match ? match[1] : '';
  }

  const rules = {
    fullName: v => v.length >= 2 ? '' : 'Enter your full name.',
    company: v => v.length >= 2 ? '' : 'Enter your company or business name.',
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'Enter an email address in the form name@company.com.',
    phone: v => indianMobile(v) ? '' : 'Enter a 10-digit Indian mobile number starting with 6, 7, 8 or 9.',
    service: v => v ? '' : 'Choose a service, or pick "Not sure yet".',
    website: v => !v || /^(https?:\/\/)?([\w-]+\.)+[a-z]{2,}([\/?#]\S*)?$/i.test(v) ? '' : 'Enter an address like yourbusiness.com, or leave this empty.',
    message: v => v.length >= 10 ? '' : 'Tell us a little more, at least 10 characters.'
  };

  function check(input) {
    const field = input.closest('.field');
    const message = rules[input.name] ? rules[input.name](input.value.trim()) : '';
    const error = one('.field-error', field);
    field.classList.toggle('has-error', Boolean(message));
    input.setAttribute('aria-invalid', String(Boolean(message)));
    if (error) error.textContent = message;
    return !message;
  }

  function buildMessage(form, opening) {
    const value = name => form.elements[name] ? form.elements[name].value.trim() : '';
    const details = [
      ['Name', value('fullName')],
      ['Company', value('company')],
      ['Email', value('email')],
      ['Phone', '+91 ' + indianMobile(value('phone'))],
      ['Service', value('service')],
      ['Budget', value('budget')],
      ['Website', value('website')],
      ['Best time to talk', value('time')]
    ].filter(row => row[1]).map(row => '*' + row[0] + ':* ' + row[1]);
    return [opening, '', details.join('\n'), '', '*Message:*', value('message')].join('\n');
  }

  let template = document.getElementById('form-template');
  if (!template) {
    template = document.createElement('template');
    template.innerHTML = `<form class="form-card" novalidate>
  <div class="row g-3">
    <div class="col-md-6 field">
      <label class="form-label">Full name <span class="req" aria-hidden="true">*</span></label>
      <input class="form-control" type="text" name="fullName" autocomplete="name" required>
      <p class="field-error"></p>
    </div>
    <div class="col-md-6 field">
      <label class="form-label">Company name <span class="req" aria-hidden="true">*</span></label>
      <input class="form-control" type="text" name="company" autocomplete="organization" required>
      <p class="field-error"></p>
    </div>
    <div class="col-md-6 field">
      <label class="form-label">Email address <span class="req" aria-hidden="true">*</span></label>
      <input class="form-control" type="email" name="email" autocomplete="email" placeholder="name@company.com" required>
      <p class="field-error"></p>
    </div>
    <div class="col-md-6 field">
      <label class="form-label">Phone number <span class="req" aria-hidden="true">*</span></label>
      <input class="form-control" type="tel" name="phone" autocomplete="tel" placeholder="10-digit mobile number" required>
      <p class="field-error"></p>
    </div>
    <div class="col-md-6 field">
      <label class="form-label">Interested service <span class="req" aria-hidden="true">*</span></label>
      <select class="form-select" name="service" required>
        <option value="">Choose a service</option>
        <option>SEO Services</option>
        <option>Google Ads</option>
        <option>Website Development</option>
        <option>Social Media Marketing</option>
        <option>Landing Page Development</option>
        <option>Digital Strategy</option>
        <option>Not sure yet</option>
      </select>
      <p class="field-error"></p>
    </div>
    <div class="col-md-6 field">
      <label class="form-label">Estimated budget <small>(optional)</small></label>
      <select class="form-select" name="budget">
        <option value="">Choose a range</option>
        <option>Under ₹25,000</option>
        <option>₹25,000 – ₹50,000</option>
        <option>₹50,000 – ₹1,00,000</option>
        <option>Above ₹1,00,000</option>
      </select>
    </div>
    <div class="col-md-6 field" data-website>
      <label class="form-label">Website <small>(optional)</small></label>
      <input class="form-control" type="text" inputmode="url" name="website" autocomplete="url" placeholder="yourbusiness.com">
      <p class="field-error"></p>
    </div>
    <div class="col-md-6 field" data-only="consultation">
      <label class="form-label">Best time to talk <small>(optional)</small></label>
      <select class="form-select" name="time">
        <option value="">Any time</option>
        <option>Morning</option>
        <option>Afternoon</option>
        <option>Evening</option>
      </select>
    </div>
    <div class="col-12 field">
      <label class="form-label">Message <span class="req" aria-hidden="true">*</span></label>
      <textarea class="form-control" name="message" rows="4" placeholder="What would you like help with?" required></textarea>
      <p class="field-error"></p>
    </div>
    <div class="col-12">
      <button type="submit" class="btn btn-brand w-100"><i class="bi bi-whatsapp" aria-hidden="true"></i>Send Enquiry on WhatsApp</button>
      <p class="form-small">This opens WhatsApp with your details filled in. Nothing is sent until you press Send there.</p>
      <div class="form-status" role="status"></div>
    </div>
  </div>
</form>`;
  }

  all('[data-enquiry-form]').forEach((slot, n) => {
    const form = template.content.firstElementChild.cloneNode(true);
    const isConsultation = slot.dataset.enquiryForm === 'consultation';
    const status = one('.form-status', form);

    if (!isConsultation) {
      all('[data-only="consultation"]', form).forEach(el => el.remove());
      one('[data-website]', form).classList.replace('col-md-6', 'col-12');
    }

    /* Give every copy of the form its own ids so labels and errors are linked */
    all('.field', form).forEach(field => {
      const input = one('input, select, textarea', field);
      const error = one('.field-error', field);
      input.id = 'enquiry-' + n + '-' + input.name;
      one('label', field).htmlFor = input.id;
      if (error) {
        error.id = input.id + '-error';
        input.setAttribute('aria-describedby', error.id);
      }
      const onUpdate = () => { if (field.classList.contains('has-error')) check(input); };
      input.addEventListener('input', onUpdate);
      input.addEventListener('change', onUpdate);
    });

    if (slot.dataset.service) form.elements.service.value = slot.dataset.service;

    form.addEventListener('submit', event => {
      event.preventDefault();
      const invalid = all('[name]', form).filter(input => !check(input));

      if (invalid.length) {
        status.className = 'form-status is-error';
        status.textContent = invalid.length === 1 ? 'One field needs your attention.' : invalid.length + ' fields need your attention.';
        invalid[0].focus();
        return;
      }

      const url = FD.waLink(buildMessage(form, isConsultation
        ? 'Hello Faasadot Digital, I would like to book a free consultation.'
        : 'Hello Faasadot Digital, I have an enquiry from your website.'));
      window.open(url, '_blank', 'noopener');

      /* The visitor still has to press Send, so never say the enquiry was delivered */
      const again = document.createElement('a');
      again.href = url;
      again.target = '_blank';
      again.rel = 'noopener';
      again.textContent = 'Open WhatsApp';
      status.className = 'form-status is-ready';
      status.textContent = 'Your enquiry is written out in WhatsApp. Press Send there to deliver it. If WhatsApp did not open, use this link: ';
      status.appendChild(again);
    });

    slot.appendChild(form);
  });
})();
