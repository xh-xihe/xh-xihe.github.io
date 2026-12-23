/* ══════════════════════════════════════════════════════════════════════
   Xi He — academic homepage
   Vanilla JS, no dependencies. Everything here degrades gracefully:
   with JS disabled the page is a complete, readable document.

     1  Helpers            5  Publication filter + search
     2  Theme              6  BibTeX export
     3  Language           7  Copy-to-clipboard
     4  Active nav link    8  Year stamp
   ══════════════════════════════════════════════════════════════════════ */

(function () {
  'use strict';

  /* ── 1. Helpers ───────────────────────────────────────────────────── */

  var $  = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var toastEl = $('#toast');
  var toastTimer;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 1700);
  }

  function lang() { return document.documentElement.getAttribute('lang') === 'zh' ? 'zh' : 'en'; }
  function t(en, zh) { return lang() === 'zh' ? zh : en; }

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');


  /* ── 2. Theme — system → light → dark ─────────────────────────────── */

  var THEMES = ['auto', 'light', 'dark'];

  function applyTheme(next) {
    document.documentElement.setAttribute('data-theme', next);
    labelControls();
    try { localStorage.setItem('xihe-theme', next); } catch (e) {}
  }

  function cycleTheme() {
    var cur  = document.documentElement.getAttribute('data-theme') || 'auto';
    var next = THEMES[(THEMES.indexOf(cur) + 1) % THEMES.length];

    if (document.startViewTransition && !reduceMotion.matches) {
      var vt = document.startViewTransition(function () { applyTheme(next); });
      // clicking faster than the 200ms transition aborts the previous one;
      // that rejection is expected and must not surface as an uncaught error
      if (vt) {
        if (vt.ready)    vt.ready.catch(function () {});
        if (vt.finished) vt.finished.catch(function () {});
        if (vt.updateCallbackDone) vt.updateCallbackDone.catch(function () {});
      }
    } else {
      applyTheme(next);
    }
    toast({
      auto:  t('Theme: system', '主题：跟随系统'),
      light: t('Theme: light',  '主题：浅色'),
      dark:  t('Theme: dark',   '主题：深色')
    }[next]);
  }

  function labelControls() {
    var mode = document.documentElement.dataset.theme;
    var modes = {light:t('light','浅色'),dark:t('dark','深色'),auto:t('system','跟随系统')};
    var next = THEMES[(THEMES.indexOf(mode)+1)%THEMES.length];
    var themeLabel = t('Theme: ', '主题：') + modes[mode] + t('. Switch to ', '，切换到') + modes[next];
    $('#theme-toggle').setAttribute('aria-label',themeLabel);
    $('#theme-toggle').title=themeLabel;
    $('#menu-toggle').setAttribute('aria-label', t('Navigation','导航菜单'));
    $('.rail-nav').setAttribute('aria-label',t('Sections','页面章节'));
    $('.filters').setAttribute('aria-label', t('Filter publications by type','按类型筛选论文'));
    $('#pub-search').placeholder=t('Search papers…','搜索论文…');
    $('#pub-search').setAttribute('aria-label', t('Search publications','搜索论文'));
  }
  labelControls();

  var menu = $('#menu-toggle'), nav = $('.rail-nav');
  function showMenu(open) {
    nav.classList.toggle('open',open);
    menu.setAttribute('aria-expanded', String(open));
  }
  menu.addEventListener('click',function(){showMenu(!nav.classList.contains('open'));});
  document.addEventListener('click',function(e){
    if(!e.target.closest('#menu-toggle')) showMenu(false);
  });
  document.addEventListener('keydown',function(e){
    if(e.key==='Escape' && nav.classList.contains('open')) {showMenu(false);menu.focus();}
  });
  menu.addEventListener('keydown',function(e){
    if(e.key==='Tab' && !e.shiftKey && nav.classList.contains('open')) {
      e.preventDefault(); $('a',nav).focus();
    }
  });
  document.addEventListener('focusin',function(e){
    if (!e.target.closest('.bar')) showMenu(false);
  });

  var themeBtn = $('#theme-toggle');
  if (themeBtn) themeBtn.addEventListener('click', cycleTheme);


  /* ── 3. Language ──────────────────────────────────────────────────── */

  function setTitle() {
    document.title = lang() === 'zh' ? 'Xi He — 量子机器学习' : 'Xi He — Quantum Machine Learning';
  }

  function setLang(l) {
    document.documentElement.setAttribute('lang', l);
    try { localStorage.setItem('xihe-lang', l); } catch (e) {}
    setTitle();
    labelControls();
    updateCount();
  }

  // The pre-paint script may have picked zh from navigator.language; localise
  // the title for that case WITHOUT writing a preference the user never chose.
  setTitle();

  var langBtn = $('#lang-toggle');
  if (langBtn) langBtn.addEventListener('click', function () {
    setLang(lang() === 'en' ? 'zh' : 'en');
  });


  /* ── 4. Active nav link ───────────────────────────────────────────── */

  (function activeNav() {
    var links = {};
    $$('.rail-nav a[href^="#"]').forEach(function (a) {
      links[a.getAttribute('href').slice(1)] = a;
    });
    var sections = $$('main section[id]').filter(function (s) { return links[s.id]; });
    if (!sections.length) return;

    var current = null, queued = false;

    function update() {
      queued = false;
      var line = Math.max(100,window.innerHeight * 0.24);   // the reading line
      var id = sections[0].id;

      // the last section whose top has passed the reading line wins
      sections.forEach(function (s) {
        if (s.getBoundingClientRect().top <= line) id = s.id;
      });

      // at the very bottom the last section can never reach the line
      if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 2) {
        id = sections[sections.length - 1].id;
      }

      if (id === current) return;
      if (current && links[current]) {
        links[current].classList.remove('on');
        links[current].removeAttribute('aria-current');
      }
      links[id].classList.add('on');
      links[id].setAttribute('aria-current', 'location');
      current = id;
    }

    function onScroll() {
      if (queued) return;
      queued = true;
      requestAnimationFrame(update);
    }

    if(window.ResizeObserver) new ResizeObserver(onScroll).observe(document.body);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    update();
  })();


  /* ── 5. Publication filter + search ───────────────────────────────── */

  var pubList  = $('#pub-list');
  var pubItems = pubList ? $$('.pub', pubList) : [];
  var searchEl = $('#pub-search');
  var emptyEl  = $('#pub-empty');
  var countEl  = $('#pub-count');
  var filterBtns = $$('.filters button');

  var state = { type: 'all', q: '' };
  var shownCount = pubItems.length;
  var expanded = false, limit = 6, expand = $('#expand-pubs');
  expand.addEventListener('click',function(){
    expanded=true; apply(false);
    var firstNew = $('.pub-title a',pubItems[limit]);
    if(firstNew) firstNew.focus({preventScroll:true});
  });
  $('#see-all').addEventListener('click',function(){
    expanded=true;
    searchEl.value='';
    state={type:'all',q:''};
    filterBtns.forEach(function(b){ b.setAttribute('aria-pressed', String(b.dataset.filter==='all')); });
    apply(false);
  });
  var restoring = false;   // true while re-applying state read back out of the URL

  // Cache each item's searchable text and the elements we may highlight.
  pubItems.forEach(function (li) {
    li._hay = li.textContent.toLowerCase().replace(/\s+/g, ' ');
    li._marks = $$('.pub-title, .pub-authors, .pub-venue, .pub-tldr', li);
    li._marks.forEach(function (el) { el._orig = el.innerHTML; });
  });

  function escapeRe(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

  /* Highlight matches without ever putting the query through innerHTML:
     restore the pristine markup, then split text nodes and wrap them. */
  function highlight(li, q) {
    li._marks.forEach(function (el) {
      if (el.innerHTML !== el._orig) el.innerHTML = el._orig;
      if (!q) return;
      var re = new RegExp(escapeRe(q), 'gi');
      var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
      var nodes = [], n;
      while ((n = walker.nextNode())) nodes.push(n);
      nodes.forEach(function (node) {
        var text = node.nodeValue, m, last = 0;
        re.lastIndex = 0;
        if (!re.test(text)) return;
        re.lastIndex = 0;
        var frag = document.createDocumentFragment();
        while ((m = re.exec(text))) {
          if (m.index > last) frag.appendChild(document.createTextNode(text.slice(last, m.index)));
          var mark = document.createElement('mark');
          mark.textContent = m[0];
          frag.appendChild(mark);
          last = m.index + m[0].length;
          if (m[0].length === 0) re.lastIndex++;   // guard against zero-width loops
        }
        if (last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
        node.parentNode.replaceChild(frag, node);
      });
    });
  }

  function updateCount() {
    if (!countEl) return;
    if (!pubItems.length) return;
    var total = pubItems.length;
    if(!expand.hidden) {
      countEl.textContent = t('Showing '+limit+' of '+total+' publications', '共 '+total+' 条，显示前 '+limit+' 条');
      return;
    }
    countEl.textContent = (shownCount === total)
      ? t(total + ' publications', total + ' 篇')
      : t(shownCount + ' of ' + total + ' publications', total + ' 篇中的 ' + shownCount + ' 篇');
  }

  /* Filtering re-flows the list, so let the rows travel to their new positions
     instead of teleporting. Each visible row gets a transition name only for the
     duration of the swap — leaving them named permanently would make every
     later transition try to animate the entire list. */
  function withTransition(mutate) {
    if (!document.startViewTransition || reduceMotion.matches) { mutate(); return; }
    var named = pubItems.filter(function (li) { return !li.hidden; });
    named.forEach(function (li, i) { li.style.viewTransitionName = 'pub-' + i; });
    function clear() { named.forEach(function (li) { li.style.viewTransitionName = ''; }); }
    var vt = document.startViewTransition(mutate);
    if (vt && vt.finished) vt.finished.then(clear, clear);
    else clear();
  }

  function apply(animate) {
    function render() {
      var q = state.q.trim().toLowerCase();
      var preview = !expanded && !q && state.type==='all' && pubItems.length>limit;
      expand.hidden = !preview;
      shownCount = 0;
      pubItems.forEach(function (li) {
        var okType = state.type === 'all' || li.dataset.type === state.type;
        var okQ    = !q || li._hay.indexOf(q) !== -1;
        var show   = okType && okQ;
        li.hidden = !show;
        li.classList.toggle('truncated',preview && shownCount >= limit);
        if (show) shownCount++;
        highlight(li, show ? q : '');
      });
      if (emptyEl) emptyEl.hidden = shownCount !== 0;
      updateCount();
    }
    if(animate===false) render(); else withTransition(render);
    syncUrl();
  }

  function syncUrl() {
    if (restoring) return;   // never rewrite the history entry we just read
    if (!window.history || !history.replaceState) return;
    var p = new URLSearchParams();
    if (state.type !== 'all') p.set('type', state.type);
    if (state.q.trim())       p.set('q', state.q.trim());
    var qs = p.toString();
    if (location.protocol === 'file:') return;
    history.replaceState(null, '', qs ? '?' + qs + location.hash : location.pathname + location.hash);
  }

  filterBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      state.type = b.dataset.filter;
      filterBtns.forEach(function (x) {
        x.setAttribute('aria-pressed', String(x === b));
      });
      if (state.type === 'all') expanded = true;
      apply();
    });
  });

  if (searchEl) {
    var debounce;
    searchEl.addEventListener('input', function () {
      clearTimeout(debounce);
      debounce = setTimeout(function () { state.q = searchEl.value; apply(); }, 110);
    });
    searchEl.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { searchEl.value = ''; state.q = ''; apply(); searchEl.blur(); }
    });
  }

  // "/" focuses the publication search — the only global key binding.
  document.addEventListener('keydown', function (e) {
    if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return;
    var tag = (e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || e.target.isContentEditable) return;
    if (!searchEl) return;
    e.preventDefault();
    searchEl.focus();
    searchEl.scrollIntoView({ block: 'center', behavior: reduceMotion.matches ? 'auto' : 'smooth' });
  });

  // Read filter state out of the URL and put the controls in that state.
  function readUrl() {
    var p  = new URLSearchParams(location.search);
    var ty = p.get('type') || 'all';
    var q  = p.get('q') || '';
    if (!filterBtns.some(function (b) { return b.dataset.filter === ty; })) ty = 'all';
    state.type = ty;
    filterBtns.forEach(function (x) { x.setAttribute('aria-pressed', String(x.dataset.filter === ty)); });
    state.q = q;
    if (searchEl) searchEl.value = q;
  }

  if (pubItems.length) {
    readUrl();
    apply(false);   // also normalises a hand-typed or stale URL

    // Back/forward moves between history entries; without this the address bar
    // and the visible list drift apart.
    window.addEventListener('popstate', function () {
      restoring = true;
      readUrl();
      apply();
      restoring = false;
    });
  }


  /* ── 6. BibTeX export ─────────────────────────────────────────────── */

  (function bibtex() {
    if (!pubItems.length || !navigator.clipboard) return;

    var STOP = { a:1, an:1, the:1, of:1, for:1, on:1, in:1, and:1, to:1, with:1, via:1, using:1, based:1 };
    var KIND = { journal: 'article', conference: 'inproceedings', preprint: 'misc', patent: 'misc' };

    function clean(s) { return (s || '').replace(/\s+/g, ' ').trim().replace(/[.,;·]+$/, ''); }

    function cite(first, year, title) {
      var last = clean(first).split(/\s+/).pop().toLowerCase().replace(/[^a-z]/g, '') || 'anon';
      var word = 'paper';
      title.toLowerCase().replace(/[^\w\s]/g, ' ').split(/\s+/).some(function (w) {
        if (w.length >= 3 && !STOP[w]) { word = w; return true; }   // skip "co", "a", …
        return false;
      });
      return last + year + word.replace(/[^a-z0-9]/g, '');
    }

    function build(li) {
      var title   = clean($('.pub-title', li).textContent);
      var authors = clean($('.pub-authors', li).textContent).split(/,\s*/).filter(Boolean);
      var venueEl = $('.pub-venue em', li);
      var venue   = clean(venueEl ? venueEl.textContent : '');
      var vtext   = clean(($('.pub-venue', li) || {}).textContent || '');
      var year    = li.dataset.year || '';
      var kind    = KIND[li.dataset.type] || 'misc';
      var links   = $$('.pub-links a', li);

      // volume / issue / pages out of the venue line, which has a fixed shape:
      //   "Journal 22(2), 105 · 2023"   "Phys. Rev. A 102, 062403 · 2020"
      //   "IJCAI-23, pp. 1017–1025 · 2023"
      var volEl = $('.pub-venue strong', li);
      var vol   = volEl ? clean(volEl.textContent) : '';
      var mNum  = vtext.match(/\b\d+\((\d+)\)/);
      var num   = mNum ? mNum[1] : '';
      var pages = '';
      var mPg   = vtext.match(/pp?\.\s*(\d+)\s*[–—-]\s*(\d+)/);
      if (mPg) {
        pages = mPg[1] + '--' + mPg[2];
      } else {
        var mArt = vtext.match(/\b\d+(?:\(\d+\))?,\s*(\d{3,6})\b/);   // article number
        if (mArt) pages = mArt[1];
      }

      // identifiers from the link row
      var doi = '', eprint = '', url = '', patent = '';
      links.forEach(function (a) {
        var h = a.href;
        var d = h.match(/doi\.org\/(10\.[^\s?#]+)/);
        var e = h.match(/arxiv\.org\/abs\/([\w.\/-]+)/i);
        if (d && !doi) doi = d[1];
        if (e && !eprint) eprint = e[1];
        if (!url) url = h;
      });
      if (li.dataset.type === 'patent') {
        var mp = vtext.match(/\b(CN\d+[A-Z]?)\b/);
        if (mp) patent = mp[1];
      }

      var out = ['@' + kind + '{' + (li._citeKey || cite(authors[0] || 'anon', year, title)) + ','];
      // pad short keys for alignment, but never truncate a long one
      function f(k, v) {
        if (!v) return;
        out.push('  ' + k + new Array(Math.max(1, 10 - k.length)).join(' ') + ' = {' + v + '},');
      }

      f('title', title);
      if (authors.length) f('author', authors.join(' and '));
      if (kind === 'article') {
        f('journal', venue);
      } else if (kind === 'inproceedings') {
        f('booktitle', venue);
      } else if (patent) {
        // no standard .bst reads `number` on @misc, so the patent number has
        // to ride inside howpublished or it vanishes from the bibliography
        f('howpublished', (venue ? venue + ' ' : 'Patent ') + patent);
      } else {
        f('howpublished', venue);
      }
      f('volume', vol);
      if (!patent) f('number', num);
      f('pages', pages);
      f('doi', doi);
      if (eprint) { f('eprint', eprint); f('archivePrefix', 'arXiv'); }
      f('url', url);
      out.push('  year      = {' + year + '}');
      out.push('}');
      return out.join('\n');
    }

    // One cite key per paper, assigned once in DOM order. Same author + same
    // year + same first title word used to collide silently (he2020quantum
    // appeared three times); collisions now get the conventional b/c suffix.
    var usedKeys = Object.create(null);
    pubItems.forEach(function (li) {
      var first = clean($('.pub-authors', li).textContent).split(/,\s*/)[0] || 'anon';
      var base  = cite(first, li.dataset.year || '', clean($('.pub-title', li).textContent));
      var n = usedKeys[base] = (usedKeys[base] || 0) + 1;
      li._citeKey = n === 1 ? base : base + String.fromCharCode(96 + n); // b, c, d…
    });

    pubItems.forEach(function (li) {
      var row = $('.pub-links', li);
      if (!row) {                                  // entries with no link row get one
        row = document.createElement('p');
        row.className = 'pub-links';
        $('.pub-body', li).appendChild(row);
      }
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = 'BibTeX';
      btn.setAttribute('aria-label', 'Copy BibTeX citation');
      btn.addEventListener('click', function () {
        navigator.clipboard.writeText(build(li)).then(
          function () { toast(t('BibTeX copied', 'BibTeX 已复制')); },
          function () { toast(t('Copy failed', '复制失败')); }
        );
      });
      row.appendChild(btn);
    });
  })();


  /* ── 7. Copy-to-clipboard (Alt+click an email) ────────────────────── */

  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-copy]');
    if (!el || !navigator.clipboard) return;
    // plain click on a mailto: link still opens the mail client
    if (el.tagName === 'A' && el.getAttribute('href').indexOf('mailto:') === 0 && !e.altKey) return;
    e.preventDefault();
    navigator.clipboard.writeText(el.dataset.copy).then(
      function () { toast(t('Copied ', '已复制 ') + el.dataset.copy); },
      function () { toast(t('Copy failed', '复制失败')); }
    );
  });


  /* ── 8. Year stamp ────────────────────────────────────────────────── */

  var y = String(new Date().getFullYear());
  $$('.yr-now').forEach(function (el) { el.textContent = y; });

})();

/* The portrait and three paper illustrations use static parametric drawings.
   Draw once at the canvas resolution. No frame loop or external assets. */
(function illustrations() {
  'use strict';
  const {PI, sin, cos, exp, hypot} = Math;
  const tau = 2 * PI;
  let g, seed = 137;
  const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  function surface(id, width) {
    const el = document.getElementById(id);
    g = el.getContext('2d');
    g.scale(el.width / width, el.width / width);
  }
  function ramp(gradient, stops) {
    stops.forEach((c,i) => gradient.addColorStop(i / (stops.length - 1),c));
    return gradient;
  }
  function disk(x,y,r,fill) {
    g.fillStyle = fill;
    g.beginPath(); g.arc(x,y,r,0,tau); g.fill();
  }
  function glow(x,y,r,color) {
    disk(x,y,r,ramp(g.createRadialGradient(x,y,0,x,y,r),[color,color.slice(0,7)+'00']));
  }
  function stroke(points,color,width,close=false) {
    g.strokeStyle = color; g.lineWidth = width;
    g.beginPath(); points.forEach(([x,y]) => g.lineTo(x,y));
    if (close) g.closePath();
    g.stroke();
  }
  function background(colors) {
    g.fillStyle = ramp(g.createLinearGradient(0,0,360,170),colors);
    g.fillRect(0,0,360,170);
  }
  function dust(n) {
    for(let i=0;i<n;i++) disk(rnd()*360,rnd()*170,.12+rnd()**5*.7,'rgba(235,247,255,'+(rnd()*.55)+')');
  }
  function portrait() {
    surface('orbit',552);
    g.translate(276,200);
    const ink = ramp(g.createLinearGradient(-215,-80,218,100),
      ['#20add7','#2879ff','#484fee','#6756f9','#389cff']);
    for(let i=-14;i<=14;i++) for(let j=-10;j<=10;j++) {
      const a = 1-hypot(i/15,j/11);
      if(a>0) disk(i*18,j*18,1.05,'rgba(69,137,228,'+(a*.48)+')');
    }
    // Interlaced tilted orbits with varying eccentricity and phase.
    for(let k=0;k<=62;k++) {
      let u=k/62, pts=[];
      const a=-.78+u*1.19, rx=226-35*sin(u*PI)+15*cos(u*tau), ry=90+50*sin(u*PI);
      for(let j=0;j<264;j++) {
        const t=tau*j/264, x=rx*cos(t), y=ry*sin(t)+13*sin(t*3+u*4);
        pts.push([x*cos(a)-y*sin(a),x*sin(a)+y*cos(a)]);
      }
      g.globalAlpha=.28+.32*(cos(u*tau)**2);
      stroke(pts,ink,.78,true);
    }
    g.globalAlpha=1;
    for(const [rx,ry,angle,t,r] of [[254,126,-.37,3.53,5],[218,143,.57,3.09,3.3],[232,151,-.48,5.85,4],[221,124,.48,.34,5.8],[205,155,-.51,2,3.8]]) {
      const x=rx*cos(t)*cos(angle)-ry*sin(t)*sin(angle), y=rx*cos(t)*sin(angle)+ry*sin(t)*cos(angle);
      g.beginPath();g.ellipse(0,0,rx,ry,angle,0,tau);g.strokeStyle='#4d89ee68';g.lineWidth=.85;g.stroke();
      glow(x,y,3*r,'#5689ff55');disk(x,y,r+1.3,'#ffffff');
      disk(x,y,r,ink);
    }
  }
  function lattice() {
    surface('lattice',360);
    background(['#031435','#0b3274','#041239']);
    glow(154,66,180,'#006dffd0');
    const pt=(i,j)=>[180+37*i-28*j,86+12*i+21*j-3*sin(j+i)];
    g.globalCompositeOperation='lighter';
    for(let i=-8;i<=8;i++) for(let j=-8;j<=8;j++) {
      const [x,y]=pt(i,j), r=hypot(i,j);
      if(x<-60||x>420||y<-40||y>210) continue;
      g.globalAlpha=.8*exp(-r*r/36);
      g.beginPath();g.moveTo(x,y);g.lineTo(...pt(i+1,j));g.lineTo(...pt(i+1,j+1));g.lineTo(...pt(i,j+1));g.closePath();
      g.fillStyle=(i+j)%2?'#2865ce25':'#5fc7ef08';g.fill();
      g.strokeStyle='#3999ff85';g.lineWidth=.52;g.stroke();
      const z=24+2*cos(i*j);
      stroke([[x,y],[x,y-z]],'#4a9bff88',.65);
      for(const [p,q] of [[i+1,j],[i,j+1]]){
        let [u,v]=pt(p,q);v-=24+2*cos(p*q);
        stroke([[x,y-z],[u,v]],'#49d4ff86',.8);
      }
    }
    for(let j=-7;j<=7;j++) for(let i=-7;i<=7;i++){
      const [x,y]=pt(i,j), r=hypot(i,j);
      const z=y-24-2*cos(i*j);
      if(x<-24||x>384||y<-10||y>215) continue;
      g.globalAlpha=Math.max(.14,1-r*.136);
      glow(x,y,14,'#0286ff67');
      disk(x,y,1.5,'#8bdffe');
      if(i===0&&j===1) continue;
      glow(x,z,14,'#107efde0');glow(x,z,7,'#258affaa');
      disk(x,z,2.6+rnd()*1.3,'#64deff');
      disk(x-.7,z-.8,1.6,'#fff9fb');
    }
    g.globalAlpha=1;
    const [x,y]=pt(0,1), z=y-26;
    for(let i=1;i<=4;i++){
      g.beginPath();g.ellipse(x,z,12*i,6*i,-.14,0,tau);g.strokeStyle='#ffa568a8';g.lineWidth=.9/i+.25;g.stroke();
    }
    glow(x,z,46,'#ff782d80');glow(x,z,22,'#ff9d38ff');
    g.globalCompositeOperation='source-over';
    disk(x,z,8,ramp(g.createRadialGradient(x-2,z-3,0,x,z,8),['#fffef2','#ffe399','#ff8735']));
    dust(260);
  }
  function pong(){
    surface('pong',360);
    background(['#03262f','#005052','#022634']);
    glow(248,52,138,'#00ceb245');
    for(let x=0;x<=360;x+=12) stroke([[x,0],[x,170]],'#4dfad116',.5);
    for(let y=1;y<=170;y+=12) stroke([[0,y],[360,y]],'#4dfad116',.5);
    g.setLineDash([4,5]);stroke([[180,0],[180,170]],'#adfff6a0',1.4);g.setLineDash([]);
    for(let y of [17,153]) stroke([[0,y],[360,y]],'#a6ffed66',1);
    for(let [x,y] of [[40,108],[320,53]]){
      glow(x,y,50,'#1dffdd44');
      g.shadowColor='#39ffd4';g.shadowBlur=26;
      stroke([[x,y-23],[x,y+23]],'#87fff1',7);
      g.shadowBlur=0;
      stroke([[x-2,y-23],[x-2,y+23]],'#edfffc',1.5);
    }
    const path = [[44,108],[166,24],[316,125]];
    for(let j=0;j<15;j++){
      const pts=[[44,108],[166,24],[316,125+(j-7)*4]];
      stroke(pts,'#90fff428',.75);
    }
    g.setLineDash([3,4]);stroke(path,'#c3ffefbb',1.2);g.setLineDash([]);
    const dot=t=>[44+191*t,24+Math.abs(122-191*t)*.683];
    for(let k=0;k<12;k++){
      const [x,y]=dot(k/12);
      g.globalAlpha=.14+.45*k/12;
      disk(x,y,2.5+k*.33,'#a0ffe5');
    }
    g.globalAlpha=1;
    const [x,y]=dot(1);
    glow(x,y,38,'#ffe6815c');glow(x,y,20,'#ffd455c9');
    disk(x,y,8,'#fff3a3');disk(x-2,y-2,5,'#fffde1');
    for(let j=0;j<95;j++){
      const t=.58+rnd()*.42;
      const [u,v]=dot(t);
      disk(u,v+(rnd()-.5)*32*(1.1-t),rnd(), '#faffc78f');
    }
    dust(110);
  }
  function symmetry(){
    surface('symmetry',360);
    background(['#160c36','#41208b','#180e46']);
    glow(220,65,150,'#983dfc88');dust(490);
    g.translate(180,85);g.rotate(-.32);
    const ink=ramp(g.createLinearGradient(-116,-65,106,65),['#73c8ff','#bdb3ff','#e29cff','#ffbaa1']);
    g.globalCompositeOperation='lighter';
    for(let i=0;i<84;i++){
      const u=i*tau/84, pts=[];
      for(let j=0;j<260;j++){
        const t=tau*j/260, phase=5*t+u;
        const r=90+25*cos(phase)+9*cos(5*t);
        pts.push([r*cos(t),.59*r*sin(t)+30*sin(phase)]);
      }
      g.globalAlpha=.14+.32*(.5+.5*cos(u));stroke(pts,ink,.6,true);
    }
    g.globalAlpha=.7;
    for(let k=0;k<5;k++){
      const t=k*tau/5;let x=123*cos(t),y=73*sin(t);
      glow(x,y,13,'#ff83ffa2');disk(x,y,2.8,'#ffedff');
      stroke([[0,0],[x,y]],'#edacff56',.55);
    }
    g.globalAlpha=1;
  }
  if(!document.getElementById('orbit').getContext('2d'))return;
  portrait(); lattice(); pong(); symmetry();
})();
