/* "You are here": the name of the part that is on the screen and a line that shows how far the reader is.
   On a laptop there is also a circuit on the left: a spark runs along the line from part to part while the reader scrolls. */
(() => {
  const PARTS = [['#top', 'Welcome'], ['#work', 'My work'], ['#skills', 'What I can do'], ['#about', 'About me'], ['#internship', 'Internship'], ['#fyp', 'Final year project'], ['#gdp', 'Group project'], ['#more', 'More projects'], ['#visit', 'Beyond the classroom'], ['#outcomes', 'Programme outcomes', 'Outcomes'], ['#swot', 'SWOT'], ['#next', 'My next steps', 'Next steps'], ['#cv', 'Curriculum vitae', 'CV'], ['#contact', 'Contact']].map(([s, n, k = n]) => ({ s, n, k, e: document.querySelector(s) })).filter(p => p.e);
  const nav = document.getElementById('nav'), N = PARTS.length; if (!nav || N < 3) return;
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, H = 44, HALF = 176, ROLL = 280, soft = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
  const chip = document.createElement('div'); chip.className = 'where'; chip.innerHTML = '<small>You are here</small><b></b><i></i>'; nav.querySelector('.logo').after(chip);
  const line = document.createElement('div'); line.className = 'readline'; line.setAttribute('aria-hidden', 'true'); nav.append(line);
  const rail = document.createElement('div'); rail.className = 'circuit'; rail.setAttribute('role', 'navigation'); rail.setAttribute('aria-label', 'Parts of this page'); 
  /* the line goes left and right like a track on a circuit board, with one solder point for each part */
  const X = i => i % 2 ? 38 : 20, path = PARTS.map((_, i) => i ? `L${X(i - 1)} ${(i - .67) * H}L${X(i)} ${(i - .33) * H}L${X(i)} ${i * H}` : `M${X(0)} 0`).join(''), track = `<svg width="70" height="${N * H}"><path d="${path}"/>${PARTS.map((_, i) => `<circle cx="${X(i)}" cy="${i * H}" r="5"/>`).join('')}</svg>`;
  const along = p => { const i = Math.min(N - 2, Math.max(0, Math.floor(p))), k = Math.min(1, Math.max(0, (p - i - .33) / .34)); return X(i) + (X(i + 1) - X(i)) * k; };
  rail.innerHTML = `<div class="all" aria-hidden="true">${track}</div><div class="lit" aria-hidden="true">${track}</div><i class="spark"></i>` + PARTS.map(p => `<a href="${p.s}">${p.k}</a>`).join(''); document.body.append(rail);
  const lines = [...rail.querySelectorAll('svg')], spark = rail.querySelector('.spark'); let names = [...rail.querySelectorAll('a')], other = null; const name = chip.querySelector('b'), num = chip.querySelector('i'); let tops = [], dark = [], at = -1, busy = false, pos = 0, speed = 0, goal = 0, run = false, last = 0;
  const measure = () => { const y = e => e.getBoundingClientRect(); tops = PARTS.map(p => p.s === '#top' ? 0 : y(p.e).top + scrollY); dark = [...document.querySelectorAll('.story')].map(e => [y(e).top + scrollY + 70, y(e).bottom + scrollY - 70]); };
  /* put the line, the spark and every name in the right place */
  const night = y => dark.some(([t, b]) => y > t && y < b);
  const turn = () => {
    const mid = innerHeight / 2 + 30 + scrollY; if (other) { other.turn(pos); other.host.classList.toggle('dk', night(mid)); names.forEach(a => a.classList.toggle('dk', night(mid + a._y))); return; } lines.forEach(l => { l.style.transform = `translateY(${(HALF - pos * H).toFixed(1)}px)`; }); spark.style.transform = `translateX(${along(pos).toFixed(1)}px)`; rail.classList.toggle('dk', night(mid));
    names.forEach((a, i) => {
      const d = i - pos, far = Math.abs(d), near = Math.max(0, 1 - far), o = 1.08 - far * .26; if (o < .04) { a.style.visibility = 'hidden'; return; }
      a.style.visibility = 'visible'; a.style.opacity = Math.min(1, o).toFixed(3); a.style.transform = `translate(${(X(i) + 18 + 4 * near).toFixed(1)}px,${(d * H).toFixed(1)}px) scale(${(.93 + .13 * near).toFixed(3)})`; a.classList.toggle('dk', night(mid + d * H));
    });
  };
  /* a light spring, so the spark runs and settles */
  const roll = n => { let left = Math.min(.25, Math.max(.001, (n - last) / 1000)); last = n; while (left > 0) { const dt = Math.min(.016, left); left -= dt; speed += ((goal - pos) * 130 - speed * 19) * dt; pos += speed * dt; } if (Math.abs(goal - pos) < .002 && Math.abs(speed) < .01) { pos = goal; speed = 0; run = false; } turn(); if (run) requestAnimationFrame(roll); };
  const show = () => {
    busy = false; const y = scrollY + innerHeight * .42, end = document.documentElement.scrollHeight - innerHeight, last1 = scrollY > end - 6; line.style.transform = `scaleX(${Math.min(1, scrollY / Math.max(1, end)).toFixed(4)})`;
    goal = last1 ? N - 1 : tops.reduce((s, t, j) => j ? s + soft((y - t) / ROLL + .5) : s, 0); if (calm) { pos = goal; turn(); } else if (!run && Math.abs(goal - pos) > .002) { run = true; last = performance.now(); requestAnimationFrame(roll); } else if (!run) turn();
    let i = 0; while (i + 1 < N && tops[i + 1] <= y) i++; if (last1) i = N - 1; if (i === at) return;
    at = i; names.forEach((d, k) => { d.classList.toggle('r-now', k === i); if (k === i) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); });
    chip.classList.toggle('on', i > 0); name.classList.remove('in'); void name.offsetWidth; name.textContent = PARTS[i].n; name.classList.add('in'); num.textContent = `${i} of ${N - 1}`;
  };
  /* only on my own laptop: ?menu=4 tries another design from the "style samples" folder */
  const want = location.protocol === 'file:' ? +new URLSearchParams(location.search).get('menu') : 0;
  if (want) { const s = document.createElement('script'); s.src = '../style%20samples/menu-styles.js'; s.onload = () => { const n = Math.min(MenuStyles.LIST.length, want) - 1, host = document.createElement('div'); rail.replaceWith(host); other = MenuStyles.start(n, host, PARTS); other.host = host; host.classList.add('site'); host.setAttribute('role', 'navigation'); names = other.A; at = -1; turn(); show(); MenuStyles.bar(n); }; document.body.append(s); }
  addEventListener('scroll', () => { if (!busy) { busy = true; requestAnimationFrame(show); } }, { passive: true }); addEventListener('resize', () => { measure(); show(); });
  new ResizeObserver(() => { measure(); show(); }).observe(document.querySelector('main')); measure(); show();
})();
