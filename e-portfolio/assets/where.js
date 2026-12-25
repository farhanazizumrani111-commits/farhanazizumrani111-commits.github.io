/* "You are here": the name of the part that is on the screen and a line that shows how far the reader is.
   On a laptop there is also a circuit on the left: a spark runs along the line from part to part while the reader scrolls. */
(() => {
  const PARTS = [['#top', 'Welcome'], ['#work', 'My work'], ['#skills', 'What I can do'], ['#about', 'About me'], ['#internship', 'Internship'], ['#fyp', 'Final year project'], ['#gdp', 'Group project'], ['#more', 'More projects'], ['#visit', 'Beyond the classroom', 'Beyond class'], ['#outcomes', 'Programme outcomes', 'Outcomes'], ['#swot', 'SWOT'], ['#next', 'My next steps', 'Next steps'], ['#cv', 'Curriculum vitae', 'CV'], ['#contact', 'Contact']].map(([s, n, k = n]) => ({ s, n, k, e: document.querySelector(s) })).filter(p => p.e);
  const nav = document.getElementById('nav'), N = PARTS.length; if (!nav || N < 3) return;
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, H = 44, HALF = 176, ROLL = 280, soft = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
  const chip = document.createElement('div'); chip.className = 'where'; chip.innerHTML = '<small>You are here</small><b></b><i></i>'; nav.querySelector('.logo').after(chip);
  const line = document.createElement('div'); line.className = 'readline'; line.setAttribute('aria-hidden', 'true'); nav.append(line);
  const rail = document.createElement('div'); rail.className = 'circuit'; rail.setAttribute('role', 'navigation'); rail.setAttribute('aria-label', 'Parts of this page'); 
  /* the line goes left and right like a track on a circuit board, with one solder point for each part */
  const X = i => i % 2 ? 38 : 20, path = PARTS.map((_, i) => i ? `L${X(i - 1)} ${(i - .67) * H}L${X(i)} ${(i - .33) * H}L${X(i)} ${i * H}` : `M${X(0)} 0`).join(''), track = `<svg width="70" height="${N * H}"><path d="${path}"/>${PARTS.map((_, i) => `<circle cx="${X(i)}" cy="${i * H}" r="5"/>`).join('')}</svg>`;
  const along = p => { const i = Math.min(N - 2, Math.max(0, Math.floor(p))), k = Math.min(1, Math.max(0, (p - i - .33) / .34)); return X(i) + (X(i + 1) - X(i)) * k; };
  rail.innerHTML = `<div class="all" aria-hidden="true">${track}</div><div class="lit" aria-hidden="true">${track}</div><div class="grip" title="Click a name, or hold and drag"></div><i class="spark"></i>` + PARTS.map(p => `<a href="${p.s}">${p.k}</a>`).join(''); document.body.append(rail);
  const lines = [...rail.querySelectorAll('svg')], spark = rail.querySelector('.spark'); let names = [...rail.querySelectorAll('a')], other = null; const name = chip.querySelector('b'), num = chip.querySelector('i'); let tops = [], dark = [], at = -1, busy = false, pos = 0, speed = 0, goal = 0, run = false, last = 0, gap = 0, drag = null;
  const measure = () => { const y = e => e.getBoundingClientRect(); tops = PARTS.map(p => p.s === '#top' ? 0 : y(p.e).top + scrollY); dark = [...document.querySelectorAll('.story')].map(e => [y(e).top + scrollY + 70, y(e).bottom + scrollY - 70]); };
  /* put the line, the spark and every name in the right place */
  const night = y => dark.some(([t, b]) => y > t && y < b);
  const turn = () => {
    const mid = innerHeight / 2 + 30 + scrollY; if (other) { other.turn(pos); other.host.classList.toggle('dk', night(mid)); names.forEach(a => a.classList.toggle('dk', night(mid + a._y))); return; } lines.forEach(l => { l.style.transform = `translateY(${(HALF - pos * H).toFixed(1)}px)`; }); spark.style.transform = `translate(${along(pos + gap).toFixed(1)}px,${(gap * H).toFixed(1)}px)`; rail.classList.toggle('dk', night(mid));
    names.forEach((a, i) => {
      const d = i - pos, far = Math.abs(d), near = Math.max(0, 1 - Math.abs(d - gap)), o = Math.max(1.08 - far * .26, near); if (o < .04) { a.style.visibility = 'hidden'; return; }
      a.style.visibility = 'visible'; a.style.opacity = Math.min(1, o).toFixed(3); a.style.transform = `translate(${(X(i) + 18 + 4 * near).toFixed(1)}px,${(d * H).toFixed(1)}px) scale(${(.93 + .13 * near).toFixed(3)})`; a.classList.toggle('dk', night(mid + d * H));
    });
  };
  /* a light spring, so the spark runs and settles */
  const roll = n => { if (drag && drag.on) { run = false; return; } let left = Math.min(.25, Math.max(.001, (n - last) / 1000)); last = n; while (left > 0) { const dt = Math.min(.016, left); left -= dt; speed += ((goal - pos) * 130 - speed * 19) * dt; pos += speed * dt; gap *= Math.exp(-dt * 11); } if (Math.abs(goal - pos) < .002 && Math.abs(speed) < .01 && Math.abs(gap) < .004) { pos = goal; speed = gap = 0; run = false; } turn(); if (run) requestAnimationFrame(roll); };
  const show = () => {
    busy = false; const y = scrollY + innerHeight * .42, end = document.documentElement.scrollHeight - innerHeight, last1 = scrollY > end - 6; line.style.transform = `scaleX(${Math.min(1, scrollY / Math.max(1, end)).toFixed(4)})`;
    if (!drag) { goal = last1 ? N - 1 : tops.reduce((s, t, j) => j ? s + soft((y - t) / ROLL + .5) : s, 0); if (calm) { pos = goal; gap = 0; turn(); } else if (!run && (Math.abs(goal - pos) > .002 || gap)) { run = true; last = performance.now(); requestAnimationFrame(roll); } else if (!run) turn(); }
    let i = 0; while (i + 1 < N && tops[i + 1] <= y) i++; if (last1) i = N - 1; if (i === at) return;
    at = i; names.forEach((d, k) => { d.classList.toggle('r-now', k === i); if (k === i) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); });
    chip.classList.toggle('on', i > 0); name.classList.remove('in'); void name.offsetWidth; name.textContent = PARTS[i].n; name.classList.add('in'); num.textContent = `${i} of ${N - 1}`;
  };
  /* hold and drag: the light follows the mouse, the page moves with it, and it stops at the nearest part */
  const clamp = v => Math.min(N - 1, Math.max(0, v)), mid0 = () => rail.getBoundingClientRect().top;
  const pageTo = v => { const i = Math.min(N - 2, Math.floor(v)), end = document.documentElement.scrollHeight - innerHeight, b = i + 1 === N - 1 ? Math.min(end, tops[i + 1]) : tops[i + 1]; scrollTo({ top: Math.min(end, tops[i] + (b - tops[i]) * (v - i)), behavior: 'instant' }); };
  const pull = n => { if (!drag || !drag.on) return; const dt = Math.min(.05, (n - drag.n) / 1000), off = drag.y - mid0(), edge = 118; drag.n = n;
    if (Math.abs(off) > edge) pos = clamp(pos + Math.sign(off) * Math.min(5, (Math.abs(off) - edge) / 16) * dt);   /* near the end of the menu the names roll on */
    const want = clamp(pos + Math.max(-HALF + 16, Math.min(HALF - 16, off)) / H), was = drag.p; drag.p += (want - drag.p) * (1 - Math.exp(-dt * 26)); if (dt > .001) drag.v += ((drag.p - was) / dt - drag.v) * .3; gap = drag.p - pos;
    if (Math.abs(drag.p - was) > .0004) pageTo(drag.p); turn(); requestAnimationFrame(pull); };
  let block = false; const drop = () => { if (!drag) return; const d = drag; drag = null; rail.classList.remove('hold'); if (!d.on) return; block = true; setTimeout(() => { block = false; }, 60); speed = 0; const to = Math.round(clamp(d.p + Math.max(-2.4, Math.min(2.4, d.v * .16)))); setTimeout(() => { block = false; names[to].click(); show(); }, 0); };
  rail.addEventListener('pointerdown', e => { if (other || e.button) return; drag = { y0: e.clientY, y: e.clientY, id: e.pointerId, on: false }; });
  rail.addEventListener('dragstart', e => e.preventDefault());
  addEventListener('pointermove', e => { if (!drag || e.pointerId !== drag.id) return; drag.y = e.clientY; if (!drag.on && Math.abs(e.clientY - drag.y0) > 5) { measure(); run = false; drag.on = true; drag.p = pos + gap; drag.v = 0; drag.n = performance.now(); rail.classList.add('hold'); try { rail.setPointerCapture(drag.id); } catch (x) { /* fine */ } requestAnimationFrame(pull); } });
  addEventListener('pointerup', drop); addEventListener('pointercancel', drop); addEventListener('blur', drop);
  rail.addEventListener('click', e => { if (block) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  /* only on my own laptop: ?menu=4 tries another design from the "style samples" folder */
  const want = location.protocol === 'file:' ? +new URLSearchParams(location.search).get('menu') : 0;
  if (want) { const s = document.createElement('script'); s.src = '../style%20samples/menu-styles.js'; s.onload = () => { const n = Math.min(MenuStyles.LIST.length, want) - 1, host = document.createElement('div'); rail.replaceWith(host); other = MenuStyles.start(n, host, PARTS); other.host = host; host.classList.add('site'); host.setAttribute('role', 'navigation'); names = other.A; at = -1; turn(); show(); MenuStyles.bar(n); }; document.body.append(s); }
  addEventListener('scroll', () => { if (!busy) { busy = true; requestAnimationFrame(show); } }, { passive: true }); addEventListener('resize', () => { measure(); show(); });
  new ResizeObserver(() => { measure(); show(); }).observe(document.querySelector('main')); measure(); show();
})();
