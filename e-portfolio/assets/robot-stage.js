/* Puts the robot on the page. It is loaded after the page, and the visitor can turn it off. It is drawn in the same 3D layer as the cubes, so the page stays light.
   It comes out of the dark towards the visitor, looks at the pointer. The arms hang down.
   Only when the pointer is near the profile card or near the name, a hand comes up, takes hold of it and goes around the edge with the pointer. It sinks away while the page scrolls. */
let off = false, robotOn = null;
const startRobot = async () => {
  const rest = () => new Promise(r => setTimeout(r, 6)), hero = document.querySelector('.hero'); if (!hero || !window.makeRobot || !window.Cubes) return;
  const lite = innerWidth < 900 || (navigator.hardwareConcurrency || 8) <= 4, b = await makeRobot(null, { renderer: Cubes.R, lite, rest }); if (!b) return;
  await rest();
  const { R, S, cam, U, bot, headG, body, eyes, hang, lits, flares, M, arms } = b, T = b.T, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const root = document.documentElement, $ = s => hero.querySelector(s), clamp = (v, a, c) => Math.max(a, Math.min(c, v)), ease = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
  let W = 1, H = 1, box = null, foot = 1e5, px = 100, cx = 0, cy = 0, base = 0, mode = 'wide', card = null, name = null, D = 10, day = false;

  /* the free place: between the words and the card (laptop), right of the name (tablet), above the name (phone) */
  const place = () => {
    W = root.clientWidth; H = innerHeight;
    const y0 = scrollY, at = e => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top + y0, r: r.right, b: r.bottom + y0 }; }, rg = document.createRange(), words = e => { rg.selectNodeContents(e); let r = 0; for (const c of rg.getClientRects()) r = Math.max(r, c.right); return r; };
    const h1 = $('h1'), nav = document.getElementById('nav').getBoundingClientRect().height, T1 = at(h1), right = Math.max(...[...h1.querySelectorAll('i')].map(words)), light = root.dataset.look === 'day'; card = at($('.facts'));
    const wide = card.l > right + 60 && card.t < T1.b + 200; let L, Rr, w;
    if (wide) { mode = 'wide'; L = Math.max(right, words($('.role')), Math.min(words($('.lead')), right + 90)); Rr = card.l; w = clamp((Rr - L) * 1.12, 180, Math.min(400, H * .43)); px = w / 1.98; cx = Math.max((L + Rr) / 2 + w * .02, right + px * .84); cy = Math.max(nav * .9 + px * 1.52, H * .42); base = H * 1.02; U.dim.value.set(L - 60, L + 34, .55); }
    else if (W > 599) { mode = 'side'; L = right; Rr = W - 20; w = Math.min(clamp((Rr - L) * 1.0, 190, W > 900 ? 420 : 330), Math.max(150, H * .46)); cx = (L + Rr) / 2 - 4; px = w / 1.98; cy = nav + px * 1.62; base = card.t + 60; U.dim.value.set(L - 60, L + 24, .34); }
    else { mode = 'top'; w = clamp(W - right - 22, 84, 124); px = w / 1.98; cx = W - w * .5 - 12; base = at($('.role')).t + 2; cy = Math.max(nav + px * 1.52, base - px * 1.95); U.dim.value.set(right - 30, right + 6, .5); }
    foot = mode === 'wide' ? at($('.proof')).t : 1e5;
    name = { l: T1.l, t: T1.t, r: right, b: T1.b }; h1.style.setProperty('--nw', Math.round(right - T1.l) + 'px'); const tan = Math.tan(cam.fov * Math.PI / 360); D = H / (2 * tan * px); cam.aspect = W / H; cam.position.set(0, 0, D); cam.near = Math.max(.1, D - 3); cam.far = D + 14; cam.lookAt(0, 0, 0); cam.setViewOffset(W, H, W / 2 - cx, H / 2 - cy, W, H);
    const wy = y => -(y - cy) / px; U.low.value.set(wy(base), wy(base - (mode === 'top' ? 26 : H * .15)));
    box = [cx - px * 1.08, cy - px * 1.5, cx + px * 1.08, cy + px * 1.36]; grip && grip.place();
  };
  window.RobotBox = () => box && !root.classList.contains('norobot') && scrollY < H * .5 ? box : null;   /* cubes and floating words keep away from the face */

  /* ---------- colours ---------- */
  const ice = new T.Color('#8fe3ff'), gold = new T.Color('#ffb45a'), now = new T.Color();
  const dress = () => {
    day = root.dataset.look === 'day'; [M.head, M.ear].forEach(m => m.color.set(day ? '#dccdc2' : '#93837a')); M.torso.color.set(day ? '#c3cbc8' : '#626a70'); M.arm.color.set(day ? '#d5dbd8' : '#8b949a');
    U.rimc.value.set(day ? '#8fc7b4' : '#4aa3c4').multiplyScalar(day ? .10 : .55); U.pale.value = day ? 1 : 0; M.cable.uniforms.color.value.set(day ? '#a9bcb3' : '#0c1218');
    ice.set(day ? '#35e0c0' : '#8fe3ff'); gold.set(day ? '#ff8a3c' : '#ffb45a'); b.wall.material.color.set(day ? '#8fa39a' : '#0b1a28'); b.key.intensity = day ? 1.7 : 1.05; b.rim.intensity = day ? .9 : 1.25; b.warm.intensity = day ? 1.1 : 3.0;
    b.env(); if (box) place(); grip && grip.dress();
  };

  /* ---------- movement ---------- */
  let mx = 0, my = 0, seen = -9, t0 = 0, hx = .2, hy = 0, vx = 0, vy = 0, ex = 0, ey = 0, blink = 3, hit = 0, sink = 0, away = 0, lean = 0; const FADE = .50;
  const look = e => { mx = e.clientX; my = e.clientY; seen = performance.now() / 1000; }; addEventListener('pointermove', e => { if (e.pointerType !== 'touch') look(e); }, { passive: true }); addEventListener('pointerdown', e => { look(e); hit = 1; }, { passive: true });
  const draw = (t, dt) => {
    const p = clamp(scrollY / (H * .8), 0, 1), haze = window.Haze; sink += (p - sink) * (calm ? 1 : Math.min(1, dt * 7)); if (sink > .99 || (off && away > .985)) { if (haze) haze.k = 0; return false; }
    const a = calm ? 9 : t - t0, out = clamp((a - .1) / 1.7, 0, 1), up = ease((a - 1.1) / 1.4);
    let gx, gy; if (t - seen < 3.5 && !calm) { gx = clamp((mx - cx) / Math.max(420, W * .42), -1, 1); gy = clamp((my - cy) / (H * .75), -1, 1); } else { const n = calm ? 0 : 1; gx = (Math.sin(t * .37) * .55 + Math.sin(t * .83 + 1.3) * .25) * n * .75; gy = Math.sin(t * .51 + .6) * .22 * n + .04; }
    const ty = gx * .50 * up * (1 - sink * .7), tx = gy * .28 * up + (1 - up) * .20 + sink * .5; vx += ((tx - hx) * 26 - vx * 8.5) * dt; vy += ((ty - hy) * 26 - vy * 8.5) * dt; hx += vx * dt; hy += vy * dt; if (calm) { hx = tx; hy = ty; }
    ex += (gx * .34 - ex) * Math.min(1, dt * 11); ey += (gy * .20 - ey) * Math.min(1, dt * 11);
    /* out of the screen: far and dark first, then close, a little too close, then back */
    lean += (arms[1].grab - arms[0].grab - lean) * Math.min(1, dt * 4); const sway = calm ? 0 : (Math.sin(t * .43) * .055 + Math.sin(t * .19 + 1) * .035) * up;
    const o = out - 1, back = 1 + 2.2 * o * o * o + 1.2 * o * o, br = calm ? 0 : Math.sin(t * 1.05), near = up * .16 * (1 + gx * .4);
    headG.rotation.set(hx, hy, -hy * .10 + Math.sin(t * .29) * .012); headG.position.set(sway * 1.25 + lean * .13, -.62 + br * .010, -.18 + near + gy * .05); body.rotation.y = hy * .16; body.position.set(sway + lean * .10, br * .018, 0); body.rotation.z = -lean * .035 - sway * .12; body.scale.setScalar(1 + br * .0022);
    bot.position.set(-gx * .05 * up, -sink * (H * .62 / px), -5.5 * (1 - back)); hang.position.y = -sink * .8; hang.children.forEach((c, i) => { c.rotation.z = Math.sin(t * .31 + c.userData.ph) * .012 + hy * .010; }); eyes.forEach(e => e.rotation.set(ey, ex, 0));
    blink -= dt; if (blink < -.16) blink = 2.6 + Math.random() * 4.5; const shut = blink < 0 && !calm ? .12 : 1, on = a < .7 ? 0 : a < 1.35 ? (Math.sin(a * 61) > -.1 ? .75 : .1) : 1; hit *= Math.exp(-3 * dt);
    const pw = on * shut * (1 + hit * .9); now.copy(ice).lerp(gold, ease(sink * 1.7)); U.glow.value.copy(now); U.power.value = pw; U.time.value = t; U.res.value = R.getPixelRatio(); U.floor.value.set(H - (foot - scrollY) - 14, 60, .55); move(t, dt); lits.forEach(m => m.color.copy(now).multiplyScalar(.25 + .85 * pw)); flares.forEach(m => { m.color.copy(now); m.opacity = m.userData.k * pw * (day ? .2 : 1); });
    away += ((off ? 1 : 0) - away) * (calm ? 1 : Math.min(1, dt * 7)); if (off && away > .985) { if (haze) haze.k = 0; if (!root.classList.contains('norobot')) { root.classList.add('norobot'); Cubes.settle(); } return false; } const see = Math.min(ease((a - .05) / .8), 1 - ease((sink - .72) / .27)) * (1 - away) * (mode === 'top' ? .78 : FADE + (.86 - FADE) * Math.max(arms[0].grab, arms[1].grab)); U.see.value = see; if (haze) { haze.x = cx; haze.y = cy + sink * H * .3; haze.r = px * 2.3; haze.k = see * (day ? .0 : .16); haze.c = [.16, .52, .68]; }
    
    R.toneMapping = T.ACESFilmicToneMapping; R.render(S, cam); grip && grip.draw(); return true;
  };

  /* ---------- arms ---------- */
  const V3 = (x, y, z) => new T.Vector3(x, y, z), S0 = V3(2.02, -2.38, -.10), L1 = b.EL - b.SH, L2 = b.WR - b.EL, PLATE = 1.12, v1 = V3(), v2 = V3(), v3 = V3(), E = V3(), u1 = V3(), f1 = V3(), pl = V3(), W0 = V3(), q1 = new T.Quaternion(), m4 = new T.Matrix4(), eu = new T.Euler();
  const REST = [[.22, .34, .22], [.26, .38, .24], [.30, .42, .26], [.34, .46, .28], [.16, .20, .16]], HOOK = [.34, 1.60, 1.20], BACK = [.03, .06, .04], FRONT = [.42, .40, .30], AWAY = [-.20, -.05, 0];
  arms.forEach(a => { a.p = V3(2.32, -5.45, .30); a.th = 0; a.c = REST.map(r => [...r]); a.grab = 0; a.w = [0, 0, 0, 0]; a.g2 = null; a.n = [0, 1]; a.style = 0; a.up = 0; });
  const world = (X, Y, z) => { const f = (D - z) / D / px; return [(X - cx) * f, -(Y - cy) * f]; }, basis = (y, z) => { v3.copy(z).addScaledVector(y, -z.dot(y)); if (v3.lengthSq() < 1e-5) v3.set(0, 0, 1).addScaledVector(y, -y.z); v3.normalize(); v2.crossVectors(y, v3); return q1.setFromRotationMatrix(m4.makeBasis(v2, y, v3)); };
  const plates = () => { const f = $('.facts').getBoundingClientRect(); return { card: { l: f.left, t: f.top, r: f.right, b: f.bottom }, name: { l: name.l, t: name.t - 12 - scrollY, r: name.r + 24, b: name.b + 14 - scrollY } }; };
  const near = () => {   /* what the pointer is near to */
    if (off || mode !== 'wide' || !grip || calm || scrollY > 140 || seen < 0) return ''; const P = plates(), is = (r, m) => mx > r.l - m && mx < r.r + m && my > r.t - m * .7 && my < r.b + m * .7; return is(P.card, 85) ? 'card' : is(P.name, 40) ? 'name' : '';
  };
  /* the place on the edge that is closest to the pointer. Only sides that an arm can reach in a natural way:
     card = left, top, bottom (never the side next to Day and Blue), name = right, top, bottom */
  const edge = (r, arm) => {
    const x = clamp(mx, r.l, r.r), y = clamp(my, r.t, r.b), c = px * .46, sx = cx + arm.s * S0.x * px, far = arm.s > 0 ? Math.min(r.r - c * 1.25, sx + px * .62) : Math.max(r.l + c * 1.25, sx - px * .62);   /* not further out than the shoulder allows */
    const d = [arm.s > 0 ? x - r.l : 1e9, y - r.t, arm.s > 0 ? 1e9 : r.r - x, r.b - y], k = d.indexOf(Math.min(...d)), X = k === 0 ? r.l : k === 2 ? r.r : arm.s > 0 ? clamp(x, Math.min(r.l + c, far), far) : clamp(x, far, Math.max(r.r - c, far)), Y = k === 1 ? r.t : k === 3 ? r.b : clamp(y, r.t + c * .9, r.b - c * .9); return { X, Y, k };
  };
  const move = (t, dt, sway) => {
    const what = near(), P = what || arms.some(a => a.g2) ? plates() : null, h1 = $('h1'), facts = $('.facts');
    for (const a of arms) {
      const s = a.s, mine = (s > 0 && what === 'card') || (s < 0 && what === 'name');
      if (mine) { const g = edge(s > 0 ? P.card : P.name, a); if (!a.g2) { a.g2 = { X: g.X, Y: g.Y, k: g.k }; a.free = 0; } const jump = Math.hypot(g.X - a.g2.X, g.Y - a.g2.Y), other = (g.k === 3) !== (a.g2.k === 3); if ((jump > px * 1.3 || other) && a.grab > .15) a.free = 1; if (a.grab < .10) a.free = 0; if (!a.free) { const q = a.grab < .2 ? 1 : Math.min(1, dt * 7); a.g2.X += (g.X - a.g2.X) * q; a.g2.Y += (g.Y - a.g2.Y) * q; a.g2.k = g.k; const r = s > 0 ? P.card : P.name; if (g.k === 0) a.g2.X += (r.l - a.g2.X) * .5; if (g.k === 1) a.g2.Y += (r.t - a.g2.Y) * .5; if (g.k === 2) a.g2.X += (r.r - a.g2.X) * .5; if (g.k === 3) a.g2.Y += (r.b - a.g2.Y) * .5; } }
      const hold = mine || a.grab > .10; if (!hold) a.g2 = null; a.up += ((hold ? 1 : 0) - a.up) * Math.min(1, dt * 6);
      /* free: the arm hangs down and swings a little */
      let x = 2.34 + Math.sin(t * .8 + s) * .03, y = -5.45, z = .30 + Math.sin(t * .62 + s) * .05, want = -.05, lim = .30, low = 0; pl.set(.55, 0, -.85);
      if (hold && a.g2) {
        const k = a.g2.k, nx = [-1, 0, 1, 0][k] * s, ny = [0, 1, 0, -1][k], [wx, wy] = world(a.g2.X, a.g2.Y, PLATE), gx = s * (wx - bot.position.x), gy = wy - bot.position.y; low = k === 3 ? 1 : 0; const tip = clamp(.41 - (s > 0 && k !== 1 ? 22 : 17) / px, .10, .33);   /* the fingertips never reach the text */ a.n = [nx, ny]; a.G = [gx, gy];
        want = low ? 0 : nx ? nx * 1.05 : clamp((gx - S0.x) * .16, -.30, .30); lim = .52; const dx = Math.sin(a.th), dy = Math.cos(a.th), [ox, oy] = low ? [0, -.36] : [nx * tip - dx * .36, ny * tip - dy * .36];   /* middle of the knuckles */
        const reach = low ? .36 : .44; x = gx + ox - dx * (reach + .50) + (low ? dy * .0 : 0); y = gy + oy - dy * (reach + .50) + (low ? .36 : 0); z = PLATE - .20; pl.set(nx ? .95 : .80, -.62, -.25);   /* the elbow always points to the outside */
      }
      a.low = low; const far = Math.hypot(a.p.x - x, a.p.y - y), k0 = 1 - Math.exp(-dt * (a.grab > .5 ? 14 : hold ? 6.5 : 4.2)); a.p.x += (x - a.p.x) * k0; a.p.y += (y - a.p.y) * k0; a.p.z += (z - a.p.z) * k0; if (hold && far > .9) a.p.z = Math.min(a.p.z, PLATE - .24); if (calm) a.p.set(x, y, z);
      const g = mine && !a.free && far < .16 ? 1 : 0; a.grab += (g - a.grab) * Math.min(1, dt * (g ? 8 : 10)); if (a.grab < .004) a.grab = 0;
      /* shoulder, elbow, wrist, all in the space of this arm */
      v1.copy(S0); v1.x += s * body.position.x; W0.copy(a.p); v2.subVectors(W0, v1); let len = v2.length(); const MAX = L1 + L2 - .04; if (len > MAX) { v2.multiplyScalar(MAX / len); W0.copy(v1).add(v2); len = MAX; } v2.normalize(); pl.addScaledVector(v2, -pl.dot(v2)).normalize();
      if (!a.pl) a.pl = pl.clone(); a.pl.lerp(pl, calm ? 1 : Math.min(1, dt * 6)); pl.copy(a.pl).addScaledVector(v2, -a.pl.dot(v2)).normalize(); const m = (L1 * L1 - L2 * L2 + len * len) / (2 * len); E.copy(v1).addScaledVector(v2, m).addScaledVector(pl, Math.sqrt(Math.max(0, L1 * L1 - m * m)));
      if (hold && E.x < S0.x - .12) { pl.set(1, -.15, -.10).addScaledVector(v2, -v2.x + .15 * v2.y + .10 * v2.z).normalize(); E.copy(v1).addScaledVector(v2, m).addScaledVector(pl, Math.sqrt(Math.max(0, L1 * L1 - m * m))); } a.elbow = E.x - S0.x;
      u1.subVectors(E, v1).normalize(); f1.subVectors(W0, E).normalize(); const down = f1.y < -.2, phi = down ? 0 : Math.atan2(f1.x, Math.max(.05, f1.y));
      const th = clamp(want, phi - lim, phi + lim); a.th += (th - a.th) * (calm ? 1 : Math.min(1, dt * 9));
      const front = pl.clone().negate(), hy = V3(), hz = V3(); a.U.position.copy(v1); a.U.quaternion.copy(basis(u1, front)); a.E.position.copy(E); a.F1.position.copy(E); a.F1.quaternion.copy(basis(f1, front));
      if (hold || a.up > .5) { hy.set(Math.sin(a.th), Math.cos(a.th), 0); hz.set(0, 0, 1); } else { hy.copy(f1).add(v3.set(0, -.15, .10)).normalize(); hz.set(-.92, 0, .25); }   /* hanging: palm to the leg */
      a.hy = a.hy || hy.clone(); a.hz = a.hz || hz.clone(); a.hy.lerp(hy, calm ? 1 : Math.min(1, dt * 9)).normalize(); a.hz.lerp(hz, calm ? 1 : Math.min(1, dt * 9)); a.H.position.copy(W0); a.H.quaternion.copy(basis(a.hy, a.hz)); v3.copy(a.hz); a.F2.position.copy(E); a.F2.quaternion.copy(basis(f1, a.hz)); a.E.quaternion.copy(a.U.quaternion).slerp(a.F1.quaternion, .5);
      /* fingers: around the edge, or flat behind the glass when they do not reach it */
      a.f.forEach((f, n) => { const th2 = n === 4; let to; if (!hold) to = REST[n]; else if (th2) to = low ? FRONT.map((v, i) => AWAY[i] + (v - AWAY[i]) * a.grab) : AWAY; else { const J = b.HJ[n][1], sx = Math.sin(a.th), cy2 = Math.cos(a.th), qx = W0.x + J.x * cy2 + (J.y - b.WR) * sx, qy = W0.y - J.x * sx + (J.y - b.WR) * cy2, out = a.G ? (qx - a.G[0]) * a.n[0] + (qy - a.G[1]) * a.n[1] : 0, h = low ? 0 : ease((out + .10) / .12) * a.grab; a.w[n] = h; to = BACK.map((v, i) => v + (HOOK[i] - v) * h + (mine && !a.grab && !low ? [.0, .10, .08][i] : 0)); }
        f.forEach((bone, i) => { a.c[n][i] += (to[i] - a.c[n][i]) * (calm ? 1 : 1 - Math.exp(-dt * 12)); bone.quaternion.copy(bone.userData.rest).multiply(q1.setFromEuler(eu.set(a.c[n][i], 0, i || th2 ? 0 : (n - 1.5) * -.03 * a.up))); }); });
      a.light.material.userData.k = .05 + .10 * a.up;
    }
    h1.classList.toggle('held', arms[0].grab > .45); const c = arms[1], on = c.grab > .45; facts.classList.toggle('held', on); if (on) { facts.style.setProperty('--ry', (c.n[0] * 1.7).toFixed(2) + 'deg'); facts.style.setProperty('--rx', (c.n[1] * -1.7).toFixed(2) + 'deg'); }
  };

  /* ---------- the part of the fingers that is in front of the card or the name: a small second picture, only while a hand holds something ---------- */
  const grip = innerWidth < 1000 || !matchMedia('(hover:hover)').matches ? null : (() => {
    const first = hero.querySelector('.first'), c = document.createElement('canvas'); c.id = 'grip'; c.setAttribute('aria-hidden', 'true'); let G; try { G = new T.WebGLRenderer({ canvas: c, antialias: true, alpha: true }); } catch (e) { return null; }
    first.append(c); G.setClearColor(0, 0); G.toneMapping = T.ACESFilmicToneMapping; G.toneMappingExposure = R.toneMappingExposure; const eye = cam.clone(), sky = new T.HemisphereLight('#9fc4d4', '#3a2a20', .9); eye.layers.set(1); sky.layers.set(1); S.add(sky); let size = 0, shown = false;   /* soft light instead of a second light picture: starts faster */
    const wall = new T.Mesh(new T.PlaneGeometry(14, 14), new T.MeshBasicMaterial({ colorWrite: false })); wall.position.z = PLATE; wall.renderOrder = -20; wall.layers.set(1); bot.add(wall); [b.key, b.rim, b.warm].forEach(l => l.layers.enable(1));
    const dressG = () => { sky.intensity = day ? 2.4 : 1.7; }, placeG = () => { size = Math.round(px * 1.7); c.style.width = c.style.height = size + 'px'; G.setPixelRatio(Math.min(devicePixelRatio || 1, 1.6)); G.setSize(size, size, false); };
    const old = { d: V3(), f: V3() }, paint = (X, Y) => { eye.position.copy(cam.position); eye.fov = cam.fov; eye.near = Math.max(.1, D - 3); eye.far = cam.far; eye.aspect = W / H; eye.quaternion.copy(cam.quaternion); eye.setViewOffset(W, H, W / 2 - cx + X, H / 2 - cy + Y, size, size); const e0 = S.environment; old.d.copy(U.dim.value); old.f.copy(U.floor.value); U.dim.value.set(-2, -1, 1); U.floor.value.set(-3000, 1, 1); S.environment = null; G.render(S, eye); S.environment = e0; U.dim.value.copy(old.d); U.floor.value.copy(old.f); };
    const drawG = () => {
      const a = arms[0].grab > arms[1].grab ? arms[0] : arms[1]; if (a.grab < .03 || !a.g2 || !grip.ok) { if (shown) { shown = false; c.style.opacity = 0; } return; } arms.forEach(o => o.mesh.layers[o === a ? 'enable' : 'disable'](1)); const f = first.getBoundingClientRect(), X = Math.round(a.g2.X - size / 2), Y = Math.round(a.g2.Y - size / 2); c.style.transform = `translate(${X - f.left}px,${Y - f.top}px)`; { const q = plates()[a.s > 0 ? 'card' : 'name'], e = a.g2.k, i = px * .40, r = { l: e === 2 ? q.r - i : q.l, r: e === 0 ? q.l + i : q.r, t: e === 3 ? q.b - i : q.t, b: e === 1 ? q.t + i : q.b }, k = v => Math.max(0, Math.round(v)); c.style.clipPath = `inset(${k(r.t - Y)}px ${k(X + size - r.r)}px ${k(Y + size - r.b)}px ${k(r.l - X)}px)`; } paint(X, Y); if (!shown) { shown = true; c.style.opacity = 1; }
    };
    return { place: placeG, dress: dressG, draw: drawG, G, ready: async () => { arms.forEach(o => o.mesh.layers.enable(1)); const e0 = S.environment; S.environment = null; const w = G.compileAsync(S, eye); S.environment = e0; await w; } };
  })();

  const again = () => { place(); Cubes.settle(); if (calm) Cubes.draw(); };
  dress(); place(); await rest(); const box0 = box; box = null;   /* nobody sees it yet */
  try { await Promise.race([R.compileAsync(S, cam), new Promise(r => setTimeout(r, 4000))]); } catch (e) { /* older browser: compile at the first picture */ }
  box = box0; if (grip) setTimeout(() => grip.ready().then(() => { grip.ok = true; }, () => { grip.ok = true; }), 1200);
  t0 = performance.now() / 1000 + .1; addEventListener('resize', again); addEventListener('look', () => { dress(); if (calm) Cubes.draw(); }); if (document.fonts) document.fonts.ready.then(again); setTimeout(again, 1000); setTimeout(place, 2600);
  robotOn = v => { off = !v; if (v) { document.documentElement.classList.remove('norobot'); again(); } };
  window.Robot = { draw }; window.Bot = { ...b, place, box: () => box, grip, lite, hands: () => arms.map(a => ({ s: a.s, x: +a.p.x.toFixed(2), y: +a.p.y.toFixed(2), z: +a.p.z.toFixed(2), grab: +a.grab.toFixed(2), side: a.g2 ? ['left', 'top', 'right', 'bottom'][a.g2.k] : '-', th: +a.th.toFixed(2), elbow: +(a.elbow || 0).toFixed(2) })), state: () => ({ mode, W, H, cx, cy, px, sink, q: Cubes.q(), lite, tri: R.info.render.triangles }) };
  if (calm) { Cubes.draw(); addEventListener('scroll', () => Cubes.draw(), { passive: true }); }
};
/* first the whole page, then the robot. If the visitor turned it off, nothing of it is loaded */
(() => {
  const root = document.documentElement, v = ((document.currentScript || {}).src || '').split('?')[1] || '', get = n => new Promise((ok, no) => { const e = document.createElement('script'); e.src = 'assets/' + n + '.js?' + v; e.onload = ok; e.onerror = no; document.body.append(e); });
  let begun = false; const begin = async () => { if (begun) return; begun = true; try { await get('robot-shape'); await get('robot'); await startRobot(); } catch (e) { root.classList.add('norobot'); } };
  const soon = () => (window.requestIdleCallback || (f => setTimeout(f, 200)))(begin, { timeout: 900 }), show = () => document.querySelectorAll('[data-robot]').forEach(b => b.setAttribute('aria-pressed', !root.classList.contains('norobot') && !off));
  addEventListener('robot', e => { const on = e.detail; try { sessionStorage.setItem('robot2', on ? 'on' : 'off'); } catch (x) { /* private window */ } off = !on; if (on) { root.classList.remove('norobot'); if (robotOn) robotOn(true); else soon(); } else if (robotOn) robotOn(false); else root.classList.add('norobot'); window.Cubes && Cubes.settle(); show(); });
  show(); if (!root.classList.contains('norobot')) { if (document.readyState === 'complete') soon(); else addEventListener('load', soon); }
})();
