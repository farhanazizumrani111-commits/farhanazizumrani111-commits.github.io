/* Small electric sparks when the mouse moves, and a few more on a click.
   Made of 26 tiny elements that are used again and again, never a full screen layer.
   Not on phones, and not for "reduce motion". */
(() => {
  /* only on my own laptop: ?mouse=4 tries another effect from the "style samples" folder */
  if (location.protocol === 'file:' && new URLSearchParams(location.search).has('mouse')) { const s = document.createElement('script'); s.src = '../style%20samples/mouse-styles.js'; document.body.append(s); return; }
  if (matchMedia('(hover:none)').matches || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const box = document.createElement('div'); box.className = 'sparks'; box.setAttribute('aria-hidden', 'true'); document.body.append(box);
  const P = [...Array(26)].map(() => { const e = document.createElement('i'); box.append(e); return e; });
  let i = 0, x = 0, y = 0, left = 0, seen = 0;
  const one = (far, ms) => { const e = P[i = (i + 1) % P.length], a = Math.random() * 360, at = `translate3d(${x}px,${y}px,0) rotate(${a}deg)`; e.getAnimations().forEach(n => n.cancel()); e.animate([{ transform: at + ' translateY(-6px)', opacity: 1 }, { transform: `${at} translateY(${-far}px) scaleY(.2)`, opacity: 0 }], { duration: ms, easing: 'cubic-bezier(.2,.7,.3,1)' }); };
  addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return; const n = performance.now(), d = Math.hypot(e.clientX - x, e.clientY - y), jump = n - seen > 300 || d > 420; x = e.clientX; y = e.clientY; seen = n; if (jump) { left = 0; return; }
    left += d; if (left > 15) { left = 0; box.classList.toggle('night', !!(e.target.closest && e.target.closest('.story'))); one(28 + Math.random() * 30, 560); }
  }, { passive: true });
  addEventListener('pointerdown', e => { if (e.pointerType === 'touch') return; x = e.clientX; y = e.clientY; for (let k = 0; k < 12; k++) one(34 + Math.random() * 34, 620); }, { passive: true });
})();
