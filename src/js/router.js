import { t, translatePage } from './i18n/i18n.js';

export function startRouter(routes) {
  const mounted = new Set();
  function render() {
    const path = location.hash.slice(1) || (location.pathname === '/admin' ? '/admin' : '/overview');
    const normalized = path === '/' ? '/overview' : path;
    if (location.hostname.endsWith('.github.io') && ['/admin', '/search'].includes(normalized)) {
      location.replace('https://hiimori-cargo.auroravole512.chatgpt.site/#' + normalized);
      return;
    }
    const route = Object.hasOwn(routes, normalized) ? routes[normalized] : routes['*'];
    document.querySelectorAll('.page-section').forEach((view) => {
      view.hidden = view.id !== route.view;
    });
    if (!mounted.has(route)) {
      route.mount();
      mounted.add(route);
    }
    document.querySelectorAll('.navbar-menu a[href^="#/"]').forEach((anchor) => {
      const active = anchor.hash === '#' + normalized;
      anchor.classList.toggle('is-active', active);
      if (active) anchor.setAttribute('aria-current', 'page');
      else anchor.removeAttribute('aria-current');
    });
    document.getElementById('logout').style.display = normalized === '/admin' ? '' : 'none';
    document.title = t(route.title) + ' — ' + t('Хийморь');
    translatePage();
  }
  window.addEventListener('hashchange', render);
  window.addEventListener('languagechange', render);
  render();
}

