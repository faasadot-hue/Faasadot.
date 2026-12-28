window.FD = {
  /* Details taken from the live faasadotdigital.com website */
  site: {
    whatsapp: '918197473097',
    whatsappText: 'Hello Faasadot Digital, I am interested in your digital marketing services. Please share more details.',
    /* Paste full profile URLs here. Empty entries stay hidden in the footer. */
    social: { instagram: '', facebook: '', linkedin: '', youtube: '' }
  },
  one: (selector, root) => (root || document).querySelector(selector),
  all: (selector, root) => Array.from((root || document).querySelectorAll(selector)),
  calm: window.matchMedia('(prefers-reduced-motion: reduce)').matches
};

(function () {
  'use strict';
  const { one, all, site } = FD;

  one('[data-year]').textContent = new Date().getFullYear();

  /* Social icons, only for profiles that have a URL */
  Object.keys(site.social).filter(name => site.social[name]).forEach(name => {
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.href = site.social[name];
    link.target = '_blank';
    link.rel = 'noopener';
    link.setAttribute('aria-label', 'Faasadot Digital on ' + name);
    link.innerHTML = '<i class="bi bi-' + name + '" aria-hidden="true"></i>';
    item.appendChild(link);
    one('[data-social]').appendChild(item);
  });

  /* Contact details list */
  let reach = document.getElementById('reach-template');
  if (!reach) {
    reach = document.createElement('template');
    reach.innerHTML = `<ul class="reach">
  <li><i class="bi bi-whatsapp" aria-hidden="true"></i><div><strong>WhatsApp</strong><a href="https://wa.me/918197473097" target="_blank" rel="noopener" data-wa>Message +91 81974 73097</a></div></li>
  <li><i class="bi bi-telephone" aria-hidden="true"></i><div><strong>Phone</strong><a href="tel:+918197473097">+91 81974 73097</a></div></li>
  <li><i class="bi bi-envelope" aria-hidden="true"></i><div><strong>Email</strong><a href="mailto:faasadot@gmail.com">faasadot@gmail.com</a></div></li>
  <li><i class="bi bi-clock" aria-hidden="true"></i><div><strong>Working hours</strong>Mon – Sat, 9:30 AM – 7:00 PM</div></li>
</ul>`;
  }
  all('[data-reach]').forEach(slot => slot.appendChild(reach.content.cloneNode(true)));

  /* FAQ: turn plain question and answer blocks into Bootstrap accordions */
  all('.faq').forEach((list, n) => {
    list.id = 'faq-' + n;
    list.classList.add('accordion', 'accordion-flush');
    Array.from(list.children).forEach((item, i) => {
      const heading = one('h3', item);
      const answer = one('.faq-a', item);
      const panelId = list.id + '-' + i;
      const isOpen = i === 0;

      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'accordion-button' + (isOpen ? '' : ' collapsed');
      button.dataset.bsToggle = 'collapse';
      button.dataset.bsTarget = '#' + panelId;
      button.setAttribute('aria-expanded', String(isOpen));
      button.setAttribute('aria-controls', panelId);
      button.textContent = heading.textContent;
      heading.textContent = '';
      heading.classList.add('accordion-header');
      heading.appendChild(button);

      const panel = document.createElement('div');
      panel.id = panelId;
      panel.className = 'accordion-collapse collapse' + (isOpen ? ' show' : '');
      panel.dataset.bsParent = '#' + list.id;
      item.classList.add('accordion-item');
      item.appendChild(panel);
      panel.appendChild(answer);
      answer.classList.add('accordion-body');
    });
  });

  /* Portfolio and blog filters */
  const initialCat = new URLSearchParams(window.location.search).get('cat');
  all('[data-filters]').forEach(group => {
    const items = all('[data-cat]', document.getElementById(group.dataset.filters));
    const count = one('[data-filter-count]', group.parentElement);
    const applyFilter = chosen => {
      all('[data-filter]', group).forEach(button => {
        button.classList.toggle('is-on', button === chosen);
        button.setAttribute('aria-pressed', String(button === chosen));
      });
      const wanted = chosen.dataset.filter;
      items.forEach(item => {
        item.hidden = wanted !== 'all' && item.dataset.cat !== wanted;
        if (!item.hidden) {
          all('.reveal:not(.is-visible)', item).forEach(el => el.classList.add('is-visible'));
        }
      });
      if (count) count.textContent = items.filter(item => !item.hidden).length + ' shown';
    };
    group.addEventListener('click', event => {
      const chosen = event.target.closest('[data-filter]');
      if (chosen) applyFilter(chosen);
    });
    if (initialCat) {
      const preset = one('[data-filter="' + CSS.escape(initialCat) + '"]', group);
      if (preset) applyFilter(preset);
    }
  });

  /* Lightweight scroll-reveal for below-the-fold sections & cards */
  if (!FD.calm && 'IntersectionObserver' in window) {
    const targets = all([
      '.sec .head', '.sec .svc', '.sec .work', '.sec .tile', '.sec .post',
      '.sec .mosaic figure', '.sec .points li', '.sec .flow li', '.sec .spec > div',
      '.sec .terms > div', '.sec .notes li', '.sec .checks li', '.sec .plan',
      '.sec .fit', '.sec .versus > div', '.sec .week li', '.sec .road li.stage',
      '.sec .leaf-cta', '.sec .form-card', '.sec .photo', '.sec .faq > div', '.sec .article > *'
    ].join(', ')).filter(el => !el.closest('.hero, .tab-pane, .accordion-collapse, .demo-stage'));

    const viewportLimit = window.innerHeight * 0.94;
    const toObserve = [];
    const siblingCounts = new Map();

    targets.forEach(el => {
      const rect = el.getBoundingClientRect();
      if (rect.height === 0 || rect.top <= viewportLimit) return;
      const parent = el.parentElement;
      const idx = siblingCounts.get(parent) || 0;
      siblingCounts.set(parent, idx + 1);
      el.style.setProperty('--reveal-delay', ((idx % 4) * 55) + 'ms');
      el.classList.add('reveal');
      toObserve.push(el);
    });

    if (toObserve.length) {
      const revealVisible = () => {
        const limit = window.innerHeight + 40;
        for (let i = toObserve.length - 1; i >= 0; i--) {
          const el = toObserve[i];
          if (el.getBoundingClientRect().top <= limit) {
            el.classList.add('is-visible');
            io.unobserve(el);
            toObserve.splice(i, 1);
          }
        }
        if (!toObserve.length) window.removeEventListener('scroll', onScroll);
      };
      let scheduled = false;
      const onScroll = () => {
        if (scheduled) return;
        scheduled = true;
        requestAnimationFrame(() => { scheduled = false; revealVisible(); });
      };
      const io = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting && entry.boundingClientRect.top > window.innerHeight + 40) return;
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        });
      }, { threshold: 0, rootMargin: '0px 0px 40px 0px' });
      toObserve.forEach(el => io.observe(el));
      window.addEventListener('scroll', onScroll, { passive: true });
    }
  }
})();
