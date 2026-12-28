(function () {
  'use strict';
  const { one, all, calm } = FD;
  const header = document.getElementById('siteHeader');
  const menu = document.getElementById('siteNav');
  const services = {
    'seo': 'SEO Services',
    'google-ads': 'Google Ads',
    'website-development': 'Website Development',
    'social-media-marketing': 'Social Media Marketing',
    'landing-page-development': 'Landing Page Development',
    'digital-strategy': 'Digital Strategy'
  };
  const routeMap = {
    'home': 'index.html',
    'about': 'about/index.html',
    'services': 'services/index.html',
    'services/seo': 'services/seo/index.html',
    'services/google-ads': 'services/google-ads/index.html',
    'services/website-development': 'services/website-development/index.html',
    'services/social-media-marketing': 'services/social-media-marketing/index.html',
    'services/landing-page-development': 'services/landing-page-development/index.html',
    'services/digital-strategy': 'services/digital-strategy/index.html',
    'portfolio': 'portfolio/index.html',
    'portfolio/ecommerce-store': 'portfolio/ecommerce-store/index.html',
    'portfolio/corporate-website': 'portfolio/corporate-website/index.html',
    'portfolio/local-seo-plan': 'portfolio/local-seo-plan/index.html',
    'portfolio/technical-seo-audit': 'portfolio/technical-seo-audit/index.html',
    'portfolio/search-campaign': 'portfolio/search-campaign/index.html',
    'portfolio/performance-max': 'portfolio/performance-max/index.html',
    'portfolio/instagram-strategy': 'portfolio/instagram-strategy/index.html',
    'portfolio/facebook-ads': 'portfolio/facebook-ads/index.html',
    'portfolio/product-landing-page': 'portfolio/product-landing-page/index.html',
    'blog': 'blog/index.html',
    'blog/landing-page-elements': 'blog/landing-page-elements/index.html',
    'blog/seo-audit-priorities': 'blog/seo-audit-priorities/index.html',
    'blog/google-ads-starting-budget': 'blog/google-ads-starting-budget/index.html',
    'blog/website-preparation': 'blog/website-preparation/index.html',
    'blog/weekly-content-plan': 'blog/weekly-content-plan/index.html',
    'blog/google-business-profile-checklist': 'blog/google-business-profile-checklist/index.html',
    'contact': 'contact/index.html',
    'consultation': 'consultation/index.html',
    'privacy': 'privacy/index.html',
    'terms': 'terms/index.html',
    'not-found': '404.html'
  };

  /* Preserve legacy #/... hash URLs by redirecting to the matching page */
  const hash = window.location.hash;
  if (hash && hash.startsWith('#/')) {
    const parts = hash.slice(2).split('?');
    const path = parts[0].replace(/\/+$/, '') || 'home';
    const query = parts[1] ? '?' + parts[1] : '';
    const root = document.body.dataset.root || '';
    const target = routeMap[path] || '404.html';
    window.location.replace(root + target + query);
    return;
  }

  /* Highlight active navigation item and dropdown entry */
  const pageEl = one('.page.is-active');
  const currentRoute = pageEl ? pageEl.dataset.route : '';
  const currentSection = pageEl ? pageEl.dataset.section : '';

  all('[data-nav]').forEach(link => {
    const isCurrent = link.dataset.nav === currentSection;
    link.classList.toggle('active', isCurrent);
    if (isCurrent) link.setAttribute('aria-current', link.dataset.nav === currentRoute ? 'page' : 'true');
    else link.removeAttribute('aria-current');
  });
  all('.mega .dropdown-item').forEach(link => {
    link.classList.toggle('active', link.dataset.route === currentRoute);
  });

  /* Pre-select service on consultation page when ?service=... is present */
  const params = new URLSearchParams(window.location.search);
  const service = services[params.get('service')];
  const select = one('select[name="service"]');
  if (service && select) select.value = service;

  function closeMenu() {
    if (!menu || !menu.classList.contains('show') || !window.bootstrap) return;
    bootstrap.Collapse.getOrCreateInstance(menu, { toggle: false }).hide();
  }

  function goTo(target) {
    if (!target) return;
    const heading = one('h2', target) || target;
    target.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
    heading.setAttribute('tabindex', '-1');
    heading.style.outline = 'none';
    heading.focus({ preventScroll: true });
  }

  document.addEventListener('click', event => {
    const navLink = event.target.closest('#siteNav a.nav-link, #siteNav a.dropdown-item');
    if (navLink || (menu.classList.contains('show') && !header.contains(event.target))) closeMenu();
    const jump = event.target.closest('[data-jump]');
    if (jump) goTo(document.getElementById(jump.dataset.jump));
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.classList.contains('show')) closeMenu();
  });

  window.matchMedia('(min-width: 992px)').addEventListener('change', event => {
    if (event.matches) closeMenu();
  });

  const skip = one('.skip');
  if (skip) {
    skip.addEventListener('click', event => {
      event.preventDefault();
      document.getElementById('main').focus();
    });
  }

  window.addEventListener('scroll', () => {
    header.classList.toggle('is-stuck', window.scrollY > 8);
  }, { passive: true });
  header.classList.toggle('is-stuck', window.scrollY > 8);
})();
