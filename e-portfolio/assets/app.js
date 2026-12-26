/* E-Portfolio of Farhan Aziz Umrani */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  document.documentElement.classList.add('js');

  /* soft light that follows the pointer on glass */
  document.addEventListener('pointermove', e => { const c = e.target.closest && e.target.closest('.g,.b'); if (!c) return; const r = c.getBoundingClientRect(); c.style.setProperty('--x', e.clientX - r.left + 'px'); c.style.setProperty('--y', e.clientY - r.top + 'px'); }, { passive: true });

  /* menu */
  const nav = $('#nav'), veil = $('.veil'), menu = $('#menu'), burger = $('.burger');
  const open = v => { menu.classList.toggle('show', v); burger.setAttribute('aria-expanded', v); };
  burger.onclick = () => open(!menu.classList.contains('show')); addEventListener('pointerdown', e => { if (menu.classList.contains('show') && !nav.contains(e.target)) open(false); }, { passive: true }); menu.onclick = e => e.target.closest('a') && open(false); addEventListener('keydown', e => e.key === 'Escape' && (open(false), free(false)));
  const scroll = () => { nav.classList.toggle('on', scrollY > 30); veil.style.setProperty('--v', Math.min(.5, scrollY / innerHeight * .5)); }; addEventListener('scroll', scroll, { passive: true }); scroll();

  /* reveal, count up, active link */
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const count = b => { const end = +b.dataset.n, d = b.dataset.d ? +b.dataset.d : (String(b.dataset.n).split('.')[1] || '').length, show = v => { b.textContent = (b.dataset.c ? Math.round(v).toLocaleString('en-US') : v.toFixed(d)) + (b.dataset.s || ''); }; if (calm) return show(end); const t0 = performance.now(), f = n => { const k = Math.min(1, Math.max(0, (n - t0) / 1600)); show(end * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); };
  const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('on'); seen.unobserve(e.target); if (e.target.matches('.rv')) $$('[data-n]', e.target).forEach(count); } }), { threshold: .12 }); $$('.rv,.t').forEach(x => seen.observe(x));
  const part = { work: 'work', internship: 'work', fyp: 'work', fypmore: 'work', gdp: 'work', gdpmore: 'work', more: 'work', visit: 'about', next: 'swot' };
  const links = $$('#menu a'), spy = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) links.forEach(a => a.classList.toggle('cur', a.hash === '#' + (part[e.target.id] || e.target.id))); }), { rootMargin: '-45% 0px -50% 0px' }); $$('main > section[id]').forEach(s => spy.observe(s));

  /* copy my email with one click */
  $$('[data-copy]').forEach(b => { b.onclick = async () => { const t = b.dataset.copy; let ok = true; try { await navigator.clipboard.writeText(t); } catch (e) { const i = document.createElement('textarea'); i.value = t; i.style.position = 'fixed'; i.style.opacity = 0; document.body.append(i); i.select(); ok = document.execCommand('copy'); i.remove(); } if (!ok) { const r = document.createRange(); r.selectNodeContents(b.previousElementSibling); getSelection().removeAllRanges(); getSelection().addRange(r); } b.textContent = ok ? 'Copied' : 'Press Ctrl + C'; setTimeout(() => { b.textContent = 'Copy'; }, 2200); }; });

  /* 3D stages */
  const frame = $('#hub'), toHub = m => { try { frame.contentWindow.postMessage(m, '*'); } catch (e) { /* not loaded yet */ } };
  /* tablets and phones held upright: the 3D stays free on top, the text comes from below */
  const low = matchMedia('(max-width:1199px) and (orientation:portrait)');
  let hubReady = false, hubOn = false, hubView = 'spin', netOn = true, boat = null;
  const boatC = $('#boat');
  const stage = {
    hub: { set(v, el) { hubView = v; const n = el.dataset.net !== 'off'; if (!hubReady) return; toHub({ t: 'view', n: v }); if (n !== netOn) { netOn = n; toHub({ t: 'net', on: n }); } }, play(v) { hubOn = v; if (v && !frame.src) frame.src = 'hub/index.html?embed&v=8'; if (hubReady) toHub({ t: 'play', on: v }); }, drag(x, y) { toHub({ t: 'drag', x, y }); }, zoom(k) { toHub({ t: 'zoom', k }); } },
    boat: { set(v) { boat && boat.set(v); }, play(v) { if (v && !boat && window.Boat) { boat = window.Boat(boatC); if (boat) { boat.split(low.matches); boat.side(-1); } else $('#gdp').classList.add('flat'); } boat && boat.play(v); }, drag(x, y) { boat && boat.drag(x, y); }, zoom(k) { boat && boat.zoom(k); } }
  };
  addEventListener('message', e => { if (e.data && e.data.hub === 'ready') { hubReady = true; frame.classList.add('ok'); frame.closest('.stage').classList.add('live'); $('#hubload').classList.add('off'); toHub({ t: 'split', on: low.matches }); toHub({ t: 'view', n: hubView }); toHub({ t: 'play', on: hubOn }); if (!netOn) toHub({ t: 'net', on: false }); } });
  /* start loading the hub a little early, pause everything that is not on screen */
  const near = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && !frame.src) frame.src = 'hub/index.html?embed&v=8'; }), { rootMargin: '3600px 0px' }); near.observe($('#fyp'));
  /* prepare the boat before it is needed, in a quiet moment, so that scrolling stays smooth */
  const early = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting || boat || !window.Boat) return; early.disconnect(); (window.requestIdleCallback || (f => setTimeout(f, 300)))(() => { if (boat) return; boat = window.Boat(boatC); if (boat) { boat.split(low.matches); boat.side(-1); boat.play(false); boat.warm && boat.warm(); } else $('#gdp').classList.add('flat'); }, { timeout: 1500 }); }), { rootMargin: '2200px 0px' }); early.observe($('#gdp'));
  $$('.story').forEach(s => { const st = stage[s.dataset.stage];
    new IntersectionObserver(es => es.forEach(e => st.play(e.isIntersecting)), { rootMargin: '80px 0px' }).observe(s);
    const box = $('.stage', s); new IntersectionObserver(es => es.forEach(e => { window.FlowOn = !(e.intersectionRatio > .98); }), { threshold: [0, .5, .98, 1] }).observe(box);
    let act = null; const watch = () => { act && act.disconnect(); act = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; $$('.step', s).forEach(x => x.classList.toggle('on', x === e.target)); st.set(e.target.dataset.view, e.target); if (!e.target.dataset.done) { e.target.dataset.done = 1; $$('[data-n]', e.target).forEach(count); } }), { rootMargin: low.matches ? '-68% 0px -16% 0px' : '-38% 0px -38% 0px' }); $$('.step', s).forEach(x => act.observe(x)); }; watch(); low.addEventListener('change', watch); });
  low.addEventListener('change', () => { toHub({ t: 'split', on: low.matches }); boat && boat.split(low.matches); });
  $$('.grab').forEach(g => { let p = null; const st = stage[g.dataset.for]; g.addEventListener('pointerdown', e => { p = [e.clientX, e.clientY]; g.setPointerCapture(e.pointerId); }); g.addEventListener('pointermove', e => { if (!p) return; st.drag(e.clientX - p[0], e.pointerType === 'touch' ? 0 : e.clientY - p[1]); p = [e.clientX, e.clientY]; }); ['pointerup', 'pointercancel'].forEach(n => g.addEventListener(n, () => { p = null; })); g.addEventListener('wheel', e => { if (e.ctrlKey) { e.preventDefault(); st.zoom(e.deltaY > 0 ? 1.08 : .93); } }, { passive: false }); });
  /* a short guide shows how to use the 3D the first time it is on the screen */
  const guides = { hub: Guide($('#fyp'), { name: 'farm', drag: x => stage.hub.drag(x, 0) }), boat: Guide($('#gdp'), { name: 'boat', drag: x => stage.boat.drag(x, 0) }) };
  $$('.story').forEach(s => { const n = s.dataset.stage; let see = false; new IntersectionObserver(es => { see = es[0].intersectionRatio > .92; if (es[0].intersectionRatio < .6) guides[n].end(); }, { threshold: [0, .3, .6, .92, 1] }).observe($('.stage', s)); const t = setInterval(() => { if (see && !document.hidden && !document.body.classList.contains('free') && (n === 'hub' ? hubReady : boat)) { clearInterval(t); setTimeout(() => see && guides[n].first(), 900); } }, 400); });
  $$('[data-z]').forEach(b => { b.onclick = () => stage[b.dataset.z].zoom(+b.dataset.k); });

  /* move freely: full control of the hub */
  const fb = $('#free'); function free(v) { if (document.body.classList.contains('free') === v || (v && !hubReady)) return; if (v && !low.matches) scrollTo({ top: $('#fyp').offsetTop + innerHeight * .4, behavior: 'instant' }); document.body.classList.toggle('free', v); guides.hub.end(); fb.textContent = v ? 'Back to the page' : 'Move freely'; toHub({ t: 'free', on: v }); }
  fb.onclick = () => free(!document.body.classList.contains('free'));
})();

/* keep the address short and easy to copy: no "?v=4" and no "#skills" at the end */
(() => {
  if (!/^https?:$/.test(location.protocol)) return;
  const tidy = () => { if (location.search || location.hash || /index\.html$/.test(location.pathname)) history.replaceState(history.state, '', location.pathname.replace(/index\.html$/, '')); };
  /* a link to one part: the page above can still change while it loads, so hold the place until the reader moves */
  const stay = t => {
    const put = () => t.scrollIntoView({ behavior: 'instant', block: 'start' }), watch = new ResizeObserver(put), end = () => { watch.disconnect(); ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(n => removeEventListener(n, end)); };
    put(); watch.observe(document.querySelector('main')); ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(n => addEventListener(n, end, { passive: true })); setTimeout(end, 6000);
  };
  const first = () => { const t = location.hash.length > 1 && document.getElementById(location.hash.slice(1)); if (t) stay(t); setTimeout(tidy, 300); };
  if (document.readyState === 'complete') first(); else addEventListener('load', first);
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const t = document.getElementById(a.getAttribute('href').slice(1)); if (!t) return;
    e.preventDefault(); t.scrollIntoView({ block: 'start' }); if (!t.hasAttribute('tabindex')) t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true });
  });
})();

/* two photos on top of each other: the button brings the one at the back to the front */
(() => {
  document.querySelectorAll('.deck').forEach(d => {
    const box = d.querySelector('.cards'), all = [...d.querySelectorAll('.card')], cap = d.querySelector('.under p'), btn = d.querySelector('.swap'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches; let top = 0, busy = false, x0 = null, moved = false;
    const BACK = 'translate(26px,-14px) rotate(4.5deg) scale(.965)', set = () => { all.forEach((c, i) => { const f = i === top; c.classList.toggle('front', f); c.classList.toggle('back', !f); c.tabIndex = f ? 0 : -1; c.setAttribute('aria-hidden', !f); }); cap.textContent = all[top].dataset.cap; d.classList.toggle('odd', top === 1); };
    const swap = (dir = -1) => {
      if (busy) return; const was = all[top], next = all[1 - top]; top = 1 - top; if (calm || !was.animate) return set(); busy = true;
      const T = { duration: 760, easing: 'cubic-bezier(.45,.05,.25,1)' }, w = dir * 64; was.style.zIndex = 3; next.style.zIndex = 2;
      was.animate([{ transform: 'none' }, { transform: `translate(${w}%,3%) rotate(${dir * 10}deg) scale(.97)`, offset: .46 }, { transform: BACK }], T); setTimeout(() => { was.style.zIndex = next.style.zIndex = ''; busy = false; }, 780);
      next.animate([{ transform: BACK }, { transform: 'translate(12px,-6px) rotate(2deg) scale(.98)', offset: .4 }, { transform: 'none' }], T); setTimeout(() => { was.style.zIndex = 1; }, 760 * .46); set();
    };
    btn.onclick = () => swap(); all.forEach((c, i) => c.addEventListener('click', e => { if (moved) { e.preventDefault(); moved = false; } else if (i !== top) { e.preventDefault(); swap(); } }));
    box.addEventListener('dragstart', e => e.preventDefault()); box.addEventListener('pointerdown', e => { x0 = e.clientX; moved = false; }); addEventListener('pointerup', e => { if (x0 === null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 45) { moved = true; setTimeout(() => { moved = false; }, 80); swap(Math.sign(dx)); } }); addEventListener('pointercancel', () => { x0 = null; });
    set();
  });
})();

/* a reader can jump to any part with the side menu, so all pictures load quietly after the start */
{ const all = () => setTimeout(() => document.querySelectorAll('img[loading=lazy]').forEach(i => { i.loading = 'eager'; }), 1200); if (document.readyState === 'complete') all(); else addEventListener('load', all); }
