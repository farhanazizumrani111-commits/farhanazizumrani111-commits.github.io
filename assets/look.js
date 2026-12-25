/* Two styles, Daylight and Blue glass. The visitor can switch at any time and stays at the same place on the page.
   The choice is remembered on the visitor's own device. */
(() => {
  const L = {
    day: { ink: [.91, .94, .92], steel: [.66, .79, .72], ice: [.22, .24, .22], gold: [.34, .20, .10], cubes: [[.62, .80, .70], [.80, .88, .83], [.42, .66, .53], [.95, .62, .42]] },
    blue: { ink: [.030, .055, .095], steel: [.12, .28, .40], ice: [.72, .89, .96], gold: [.90, .76, .52], cubes: [[.16, .34, .48], [.10, .22, .34], [.34, .56, .68], [.72, .58, .34]] }
  };
  const root = document.documentElement, q = new URLSearchParams(location.search), keep = { get() { try { return localStorage.getItem('look'); } catch (e) { return null; } }, set(v) { try { localStorage.setItem('look', v); } catch (e) { /* private window */ } } };
  let k = L[q.get('look')] ? q.get('look') : L[keep.get()] ? keep.get() : 'day';
  window.LOOK = { ...L[k] }; root.dataset.look = k;

  const mark = () => document.querySelectorAll('[data-to-look]').forEach(b => b.setAttribute('aria-pressed', b.dataset.toLook === k));
  const set = (n, e) => {
    if (n === k || !L[n]) return; k = n; keep.set(n);
    const go = () => { root.dataset.look = n; Object.assign(window.LOOK, L[n]); dispatchEvent(new Event('look')); mark(); };
    if (!document.startViewTransition || matchMedia('(prefers-reduced-motion:reduce)').matches) return go();
    const r = e.currentTarget.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    document.startViewTransition(go).ready.then(() => root.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${R}px at ${x}px ${y}px)`] }, { duration: 850, easing: 'cubic-bezier(.4,0,.2,1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
  };
  addEventListener('DOMContentLoaded', () => {
    const d = document.createElement('div'); d.className = 'side'; d.setAttribute('role', 'group'); d.setAttribute('aria-label', 'Choose the colours of the page');
    d.innerHTML = '<button type="button" data-to-look="day" title="Daylight"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.500v2.600M12 18.900v2.600M2.500 12h2.600M18.900 12h2.600M5.300 5.300l1.800 1.800M16.900 16.900l1.800 1.800M5.300 18.700l1.800-1.800M16.900 7.100l1.800-1.800"/></svg><span>Day</span></button><button type="button" data-to-look="blue" title="Blue glass"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l7.800 4.500v9L12 21l-7.800-4.500v-9zM4.200 7.500L12 12l7.800-4.500M12 12v9"/></svg><span>Blue</span></button>';
    document.body.append(d); d.querySelectorAll('button').forEach(b => { b.onclick = e => set(b.dataset.toLook, e); }); mark();
  });
})();
