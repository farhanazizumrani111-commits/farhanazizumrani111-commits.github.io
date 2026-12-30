/* Two styles, Daylight and Blue glass. The visitor can switch at any time and stays at the same place on the page.
   Every new visit starts with Daylight and the robot. A choice counts only until the tab is closed. */
(() => {
  const L = {
    day: { ink: [.91, .94, .92], steel: [.66, .79, .72], ice: [.22, .24, .22], gold: [.34, .20, .10], cubes: [[.62, .80, .70], [.80, .88, .83], [.42, .66, .53], [.95, .62, .42]] },
    blue: { ink: [.030, .055, .095], steel: [.12, .28, .40], ice: [.72, .89, .96], gold: [.90, .76, .52], cubes: [[.16, .34, .48], [.10, .22, .34], [.34, .56, .68], [.72, .58, .34]] }
  };
  const root = document.documentElement, q = new URLSearchParams(location.search), keep = { get() { try { return sessionStorage.getItem('look2'); } catch (e) { return null; } }, set(v) { try { sessionStorage.setItem('look2', v); } catch (e) { /* private window */ } } };
  let k = L[q.get('look')] ? q.get('look') : L[keep.get()] ? keep.get() : 'day';
  const bar = () => { const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = k === 'day' ? '#EBF1ED' : '#0A111C'; };   /* the colour of the browser bar on a phone */
  window.LOOK = { ...L[k] }; root.dataset.look = k; bar(); try { if (sessionStorage.getItem('robot2') === 'off') root.classList.add('norobot'); } catch (e) { /* private window */ }

  const mark = () => document.querySelectorAll('[data-to-look]').forEach(b => b.setAttribute('aria-pressed', b.dataset.toLook === k));
  const paint = () => { root.dataset.look = k; bar(); Object.assign(window.LOOK, L[k]); dispatchEvent(new Event('look')); mark(); };
  let moving = null;
  const set = (n, b) => {
    if (n === k || !L[n]) return; k = n; keep.set(n); mark();
    if (!document.startViewTransition || matchMedia('(prefers-reduced-motion:reduce)').matches) return paint();
    if (moving) { const m = moving; moving = null; m.skipTransition(); return paint(); }   /* a second click while the circle still grows: change at once */
    const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)), t = moving = document.startViewTransition(paint);
    t.ready.then(() => root.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${R}px at ${x}px ${y}px)`] }, { duration: 480, easing: 'cubic-bezier(.3,0,.2,1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
    t.finished.catch(() => {}).then(() => { if (moving === t) moving = null; });
  };
  /* while the circle grows, the browser gives every click to the page itself and not to the button under it: pass it on */
  addEventListener('click', e => {
    if (!moving || e.target !== root) return; const x = e.clientX, y = e.clientY, b = [...document.querySelectorAll('[data-to-look]')].find(q => { const r = q.getBoundingClientRect(); return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; });
    if (b) return set(b.dataset.toLook, b);
    moving.skipTransition(); moving = null; requestAnimationFrame(() => requestAnimationFrame(() => { const t = document.elementFromPoint(x, y), a = t && t.closest('a,button,label'); if (a) a.click(); }));
  });
  addEventListener('DOMContentLoaded', () => {
    const d = document.createElement('div'); d.className = 'side'; d.setAttribute('role', 'group'); d.setAttribute('aria-label', 'Choose the colours of the page');
    d.innerHTML = '<button type="button" data-to-look="day" title="Daylight"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.500v2.600M12 18.900v2.600M2.500 12h2.600M18.900 12h2.600M5.300 5.300l1.800 1.800M16.900 16.900l1.800 1.800M5.300 18.700l1.800-1.800M16.900 7.100l1.800-1.800"/></svg><span>Day</span></button><button type="button" data-to-look="blue" title="Blue glass"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l7.800 4.500v9L12 21l-7.800-4.500v-9zM4.200 7.500L12 12l7.800-4.500M12 12v9"/></svg><span>Blue</span></button><button type="button" class="bot" data-robot title="Robot on or off"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="8" width="14" height="11" rx="3"/><path d="M12 8V4.500M2.800 12v3.500M21.200 12v3.500M9.500 16h5"/><circle cx="12" cy="3.600" r="1"/><circle cx="9.300" cy="12.500" r=".9"/><circle cx="14.700" cy="12.500" r=".9"/></svg><span>Robot</span></button>';
    /* phone: the switches are inside the menu. Tablet: in the top bar. So they never cover the page */
    const row = document.createElement('li'); row.className = 'sw'; const put = () => { const m = document.getElementById('menu'), phone = innerWidth < 600 || (innerHeight < 480 && innerWidth <= 900); if (m && phone) { if (!row.isConnected) m.append(row); if (d.parentNode !== row) row.append(d); } else { row.remove(); const bar = document.getElementById('nav'), home = innerWidth < 1200 && bar ? bar : document.body; if (d.parentNode !== home) { if (home === bar) bar.querySelector('.logo').after(d); else home.append(d); } } }; put(); addEventListener('resize', put); d.querySelectorAll('[data-to-look]').forEach(b => { b.onclick = () => set(b.dataset.toLook, b); }); d.querySelector('[data-robot]').onclick = e => dispatchEvent(new CustomEvent('robot', { detail: e.currentTarget.getAttribute('aria-pressed') !== 'true' })); mark();
    let was = scrollY; addEventListener('scroll', () => { const y = scrollY; if (Math.abs(y - was) < 8) return; d.classList.toggle('away', y > was && y > 160); was = y; }, { passive: true });
  });
})();
