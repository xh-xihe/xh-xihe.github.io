// The same-origin snapshot contains an account slug and region codes only.
(() => {
  'use strict';
  const entry = document.querySelector('.va-open');
  const snapshot = fetch('assets/atlas/regions.json', {cache:'no-cache'})
    .then(r => r.ok ? r.json() : null)
    .catch(() => null);
  let openAtlas;
  entry.hidden = false;
  entry.onclick = async () => {
    if (entry.getAttribute('aria-busy') === 'true') return;
    entry.setAttribute('aria-busy', 'true');
    try {
      if (!openAtlas) {
        const [atlas, data] = await Promise.all([import('./globe.js'), snapshot]);
        openAtlas = await atlas.init(Array.isArray(data?.regions) ? data.regions : []);
      }
      openAtlas();
    } catch {
      const status = document.getElementById('toast');
      status.textContent = document.documentElement.lang === 'zh' ?
        '地图暂时无法加载，请重试。' : 'The globe could not load. Please try again.';
      status.classList.add('show');
      setTimeout(() => status.classList.remove('show'), 3500);
    } finally {
      entry.removeAttribute('aria-busy');
    }
  };

  // No tracker in local previews, frames or mirrors. Honor browser privacy signals.
  if (location.origin !== 'https://xh-xihe.github.io' || window.top !== window ||
      navigator.webdriver || navigator.doNotTrack === '1' || navigator.globalPrivacyControl) return;

  function eventFor(link) {
    const url = new URL(link.href);
    if (url.origin === location.origin && url.pathname === '/cv.pdf') return 'profile/CV';
    if (url.hostname === 'scholar.google.com' && url.searchParams.get('user') === 'kPv8AKkAAAAJ')
      return 'profile/Google-Scholar';
    if (url.hostname === 'github.com' && /^\/xh-xihe\/?$/.test(url.pathname)) return 'profile/GitHub';
    const paper = link.closest('.pub');
    const slug = paper?.querySelector('.pub-fig')?.dataset.preview;
    if (!slug || !/^[a-z0-9-]+$/.test(slug)) return;
    if (url.hostname === 'github.com') return 'code/' + slug;
    if (url.origin === location.origin && url.pathname.startsWith('/upshot/'))
      return (url.hash ? 'demo/' : 'project/') + slug;
    return 'paper/' + slug;
  }

  // GoatCounter's /count pixel accepts a fixed path or event. Only the
  // referring origin is sent. Never pass page searches, fragments or link URLs.
  function record(path, title) {
    snapshot.then(data => {
      if (!data || typeof data.site !== 'string' || !/^[a-z0-9][a-z0-9-]{0,61}$/.test(data.site)) return;
      const params = new URLSearchParams({p:path, t:title || path});
      if (path !== '/') params.set('e','1');
      else if (/^https?:\/\//.test(document.referrer)) params.set('r', new URL(document.referrer).origin);
      fetch('https://' + data.site + '.goatcounter.com/count?' + params, {
        method:'GET', mode:'no-cors', credentials:'omit', cache:'no-store',
        referrerPolicy:'no-referrer', keepalive:true, redirect:'error'
      }).catch(() => {});
    });
  }
  function click(e) {
    if (!e.isTrusted || e.button > 1 || e.defaultPrevented) return;
    const link = e.target.closest('a[href]');
    const event = link && eventFor(link);
    if (!event) return;
    const title = link.closest('.pub')?.querySelector('.pub-title')?.textContent.trim();
    record(event, title ? event.split('/')[0] + ' · ' + title : event);
  }
  function start() {
    record('/', 'Xi He');
    document.addEventListener('click',click);
    document.addEventListener('auxclick',click);
  }
  if (document.prerendering) document.addEventListener('prerenderingchange',start,{once:true});
  else start();
})();
