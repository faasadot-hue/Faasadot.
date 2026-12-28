(function () {
  'use strict';
  const planner = document.getElementById('adPlanner');
  if (!planner) return;
  const number = name => Math.max(0, parseFloat(planner.elements[name].value) || 0);
  const indian = value => Math.round(value).toLocaleString('en-IN');
  const current = { enquiries: 0, clicks: 0, cost: 0 };
  const rafIds = {};

  function animateValue(name, target, prefix) {
    const el = FD.one('[data-out="' + name + '"]', planner);
    if (!el) return;
    if (target === null) {
      if (rafIds[name]) cancelAnimationFrame(rafIds[name]);
      current[name] = 0;
      el.textContent = 'Not enough clicks yet';
      return;
    }
    if (FD.calm) {
      current[name] = target;
      el.textContent = (prefix || '') + indian(target);
      return;
    }
    const startVal = current[name];
    const startTime = performance.now();
    const duration = 320;
    if (rafIds[name]) cancelAnimationFrame(rafIds[name]);

    function step(now) {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const val = startVal + (target - startVal) * eased;
      current[name] = val;
      el.textContent = (prefix || '') + indian(val);
      if (t < 1) rafIds[name] = requestAnimationFrame(step);
      else current[name] = target;
    }
    rafIds[name] = requestAnimationFrame(step);
  }

  function syncWaLink(budget, cpc, rate) {
    FD.one('[data-planner-wa]', planner).href = FD.waLink(
      'Hello Faasadot Digital, I used the Google Ads planner on your website.\n\n' +
      '*Monthly budget:* ₹' + indian(budget) + '\n*Cost per click:* ₹' + cpc + '\n*Enquiry rate:* ' + rate + '%\n\n' +
      'Can you tell me if this is realistic for my business?');
  }

  let triggered = false;
  function update() {
    triggered = true;
    const budget = number('adBudget');
    const cpc = number('adCpc');
    const rate = number('adRate');
    const clicks = cpc ? Math.floor(budget / cpc) : 0;
    const enquiries = Math.round(clicks * Math.min(rate, 100) / 100);
    animateValue('enquiries', enquiries, '');
    animateValue('clicks', clicks, '');
    animateValue('cost', enquiries ? Math.round(budget / enquiries) : null, '₹');
    syncWaLink(budget, cpc, rate);
  }

  syncWaLink(number('adBudget'), number('adCpc'), number('adRate'));
  planner.addEventListener('input', update);
  planner.addEventListener('submit', event => event.preventDefault());

  const section = document.getElementById('adPlannerSection');
  if (!FD.calm && section && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      if (!triggered && entries[0].isIntersecting) {
        update();
        io.disconnect();
      }
    }, { threshold: 0.2 });
    io.observe(section);
  } else {
    update();
  }
})();
