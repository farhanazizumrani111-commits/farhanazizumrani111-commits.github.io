/* Puts the robot on the page. It is loaded after the page, and the visitor can turn it off. It is drawn in the same 3D layer as the cubes, so the page stays light.
   First small grains turn like a sandstorm, then they build the robot from the bottom to the top. It lifts its head and looks at the pointer. The arms hang down.
   Only when the pointer is near the profile card or near the name, a hand comes up, takes hold of it and goes around the edge with the pointer. It sinks away while the page scrolls. */
let off = false, robotOn = null, dust = null, robotArea = null;
/* the free place: between the words and the card (laptop), right of the name (tablet). Phone: big and in the middle, the face above the name, the body behind the words */
const robotSpot = hero => {
  const root = document.documentElement, $ = s => hero.querySelector(s), clamp = (v, a, c) => Math.max(a, Math.min(c, v)), W = root.clientWidth, H = innerHeight, y0 = scrollY;
  const at = e => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top + y0, r: r.right, b: r.bottom + y0 }; }, rg = document.createRange(), words = e => { rg.selectNodeContents(e); let r = 0; for (const c of rg.getClientRects()) r = Math.max(r, c.right); return r; };
  const h1 = $('h1'), nav = document.getElementById('nav').getBoundingClientRect().height, T1 = at(h1), right = Math.max(...[...h1.querySelectorAll('i')].map(words)), card = at($('.facts')), wide = card.l > right + 60 && card.t < T1.b + 200; let mode, px, cx, cy, base, dim, L, Rr, w;
  if (wide) { mode = 'wide'; L = Math.max(right, words($('.role')), Math.min(words($('.lead')), right + 90)); Rr = card.l; w = clamp((Rr - L) * 1.12, 180, Math.min(400, H * .43)); px = w / 1.98; cx = Math.max((L + Rr) / 2 + w * .02, right + px * .84); cy = Math.max(nav * .9 + px * 1.52, H * .42); base = H * 1.02; dim = [L - 60, L + 34, .55]; }
  else if (W > 599) { mode = 'side'; L = right; Rr = W - 20; w = Math.min(clamp((Rr - L) * 1.0, 190, W > 900 ? 420 : 330), Math.max(150, H * .46)); cx = (L + Rr) / 2 - 4; px = w / 1.98; cy = nav + px * 1.62; base = card.t + 60; dim = [L - 60, L + 24, .34]; }
  else if (H > W) { mode = 'back'; const top = nav + 6, room = Math.max(120, T1.t - top); px = Math.min(room / 2.72, W * .30); w = px * 1.98; cx = W / 2; cy = T1.t - px * 1.24; base = Math.min(card.t + 40, cy + px * 4.25); dim = [-2, -1, 1]; }
  else { mode = 'top'; w = clamp(W - right - 22, 84, 124); px = w / 1.98; cx = W - w * .5 - 12; base = at($('.role')).t + 2; cy = Math.max(nav + px * 1.52, base - px * 1.95); dim = [right - 30, right + 6, .5]; }
  return { W, H, mode, px, cx, cy, base, dim, card, foot: mode === 'wide' ? at($('.proof')).t : mode === 'back' ? T1.t + 6 : 1e5, drop: mode === 'back' ? -.70 : .62, name: { l: T1.l, t: T1.t, r: right, b: T1.b }, h1, box: [cx - px * 1.08, cy - px * 1.5, cx + px * 1.08, cy + px * 1.36] };
};

/* ---------- the sandstorm: small square grains turn at the place of the robot while it loads, then every grain flies to its own place on the robot ---------- */
const makeDust = hero => {
  const T = window.THREE, R = Cubes.R, lite = innerWidth < 900, N = lite ? 5200 : 15000, seed = new Float32Array(N * 4), goal = new Float32Array(N * 4), g = new T.BufferGeometry(), S = new T.Scene(), eye = new T.Camera(), C = h => new T.Color(h).convertLinearToSRGB();
  for (let i = 0; i < N * 4; i++) seed[i] = Math.random(); for (let i = 0; i < N; i++) goal[i * 4 + 1] = seed[i * 4 + 3] * 5.4 - 3.7;
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(N * 3), 3)); g.setAttribute('seed', new T.BufferAttribute(seed, 4)); const aim = new T.BufferAttribute(goal, 4); g.setAttribute('goal', aim);
  const m = new T.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor,
    uniforms: { at: { value: new T.Vector3() }, size: { value: new T.Vector2() }, t: { value: 0 }, k: { value: 0 }, all: { value: 0 }, grain: { value: 2 }, dim: { value: new T.Vector3(-2, -1, 1) }, low: { value: new T.Vector2(-9, -8) }, sand: { value: C('#f0c07a') }, cool: { value: C('#8fd6ee') }, solid: { value: .5 } },
    vertexShader: `attribute vec4 seed,goal;uniform vec3 at,dim,sand,cool;uniform vec2 size,low;uniform float t,k,all,grain;varying vec3 c;varying float a;
      void main(){float ang=seed.x*6.2832+t*(1.0+1.8*seed.y),rise=fract(seed.w+t*(.035+.07*seed.y)),y=mix(-3.7,1.9,rise),z=sin(ang);
      float rad=(.30+1.75*sqrt(seed.z))*(.84+.16*sin(t*.8+seed.w*20.))*mix(1.2,.72,rise);
      vec2 s=vec2(cos(ang)*rad+.28*sin(t*1.7+y*2.1+seed.x*4.),y+.24*sin(ang*2.+seed.z*9.));   /* the storm */
      float h=clamp((goal.y+3.9)/5.6,0.,1.),q=(k*1.6-(.72*h+.28*seed.y))/.6,p=clamp(q,0.,1.);p=p*p*(3.-2.*p);   /* 0 = in the storm, 1 = in its place. The bottom comes first */
      vec2 o=mix(s,goal.xy,p)+vec2(sin(p*7.+seed.x*6.28),cos(p*6.+seed.z*6.28))*.42*p*(1.-p);
      float life=goal.w>.5?1.-smoothstep(1.10,1.70,q):1.-smoothstep(.30,.95,k),f=mix(smoothstep(0.,.10,rise)*smoothstep(1.,.86,rise),1.,p);
      a=all*life*f*mix(.34+.22*z,.30+.70*goal.z,p)*smoothstep(low.x,low.y,o.y);vec2 P=at.xy+vec2(o.x,-o.y)*at.z;a*=mix(dim.z,1.,smoothstep(dim.x,dim.y,P.x));
      c=mix(sand*(.72+.28*z),mix(sand,cool,.25+.6*seed.y)*(.30+.95*goal.z),p);
      gl_Position=vec4(P.x/size.x*2.-1.,1.-P.y/size.y*2.,0.,1.);gl_PointSize=grain*(.65+.85*seed.z)*mix(1.+.35*z,.95,p);}`,
    fragmentShader: 'precision highp float;varying vec3 c;varying float a;uniform float solid;void main(){gl_FragColor=vec4(c*a,a*solid);}' });
  const pts = new T.Points(g, m), U = m.uniforms; pts.frustumCulled = false; S.add(pts); let spot = robotSpot(hero), stop = 0;
  const place = s => { spot = s || robotSpot(hero); robotArea = spot.box; const { px, cy, base, mode, H } = spot, wy = y => -(y - cy) / px; U.at.value.set(spot.cx, spot.cy, px); U.size.value.set(spot.W, H); U.dim.value.set(...spot.dim); U.low.value.set(wy(base), wy(base - (mode === 'top' ? 26 : mode === 'back' ? px * 1.9 : H * .15))); U.grain.value = (lite ? 1.5 : 1.9) * R.getPixelRatio() * Math.min(1.25, Math.max(.8, px / 170)); };
  const dress = () => { const day = document.documentElement.dataset.look === 'day'; U.sand.value.copy(C(day ? '#b06a30' : '#e2b06a')); U.cool.value.copy(C(day ? '#4d7f74' : '#8fd6ee')); U.solid.value = day ? .95 : .5; };
  /* k: 0 = storm, 1.35 = the robot stands. want: how clear the grains are */
  const draw = (t, dt, k = 0, want = .85, sink = Math.min(1, scrollY / (innerHeight * .8))) => {
    if (off && !k) want = 0; U.all.value += (want - U.all.value) * Math.min(1, dt * (want ? 2.4 : 6)); if (sink > .97 || (k >= 1.34 && !off) || U.all.value < .004) return false;
    U.t.value = t; U.k.value = k; U.at.value.y = spot.cy + sink * spot.H * spot.drop; const all = U.all.value; U.all.value = all * (1 - Math.min(1, sink * 1.5)); R.render(S, eye); U.all.value = all; return true;
  };
  place(); dress(); return { N, goal, aim, place, dress, draw, U };
};
window.RobotBox = () => robotArea && !document.documentElement.classList.contains('norobot') && scrollY < innerHeight * .5 ? robotArea : null;   /* cubes and floating words keep away from the face */
const startRobot = async () => {
  const rest = () => new Promise(r => setTimeout(r, 6)), hero = document.querySelector('.hero'); if (!hero || !window.makeRobot || !window.Cubes) return;
  const lite = innerWidth < 900 || (navigator.hardwareConcurrency || 8) <= 4, b = await makeRobot(null, { renderer: Cubes.R, lite, rest }); if (!b) return;
  await rest();
  const { R, S, cam, U, bot, headG, body, eyes, hang, lits, flares, M, arms } = b, T = b.T, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const root = document.documentElement, $ = s => hero.querySelector(s), clamp = (v, a, c) => Math.max(a, Math.min(c, v)), ease = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
  let W = 1, H = 1, box = null, foot = 1e5, px = 100, cx = 0, cy = 0, base = 0, drop = .62, low = [0, 0], mode = 'wide', card = null, name = null, D = 10, day = false;

  const place = () => {
    const s = robotSpot(hero); ({ W, H, mode, px, cx, cy, base, card, foot, name, drop } = s); U.dim.value.set(...s.dim); s.h1.style.setProperty('--nw', Math.round(name.r - name.l) + 'px');
    const tan = Math.tan(cam.fov * Math.PI / 360); D = H / (2 * tan * px); cam.aspect = W / H; cam.position.set(0, 0, D); cam.near = Math.max(.1, D - 3); cam.far = D + 14; cam.lookAt(0, 0, 0); cam.setViewOffset(W, H, W / 2 - cx, H / 2 - cy, W, H);
    const wy = y => -(y - cy) / px; low = [wy(base), wy(base - (mode === 'top' ? 26 : mode === 'back' ? px * 1.9 : H * .15))]; U.low.value.set(...low); box = robotArea = s.box; dust && dust.place(s); grip && grip.place();
  };

  /* ---------- colours ---------- */
  const ice = new T.Color('#8fe3ff'), gold = new T.Color('#ffb45a'), now = new T.Color();
  const dress = () => {
    day = root.dataset.look === 'day'; [M.head, M.ear].forEach(m => m.color.set(day ? '#dccdc2' : '#93837a')); M.torso.color.set(day ? '#c3cbc8' : '#626a70'); M.arm.color.set(day ? '#d5dbd8' : '#8b949a');
    U.rimc.value.set(day ? '#8fc7b4' : '#4aa3c4').multiplyScalar(day ? .10 : .55); U.pale.value = day ? 1 : 0; M.cable.uniforms.color.value.set(day ? '#a9bcb3' : '#0c1218');
    ice.set(day ? '#35e0c0' : '#8fe3ff'); gold.set(day ? '#ff8a3c' : '#ffb45a'); b.wall.material.color.set(day ? '#8fa39a' : '#0b1a28'); b.key.intensity = day ? 1.7 : 1.05; b.rim.intensity = day ? .9 : 1.25; b.warm.intensity = day ? 1.1 : 3.0;
    b.env(); if (box) place(); dust && dust.dress(); grip && grip.dress();
  };

  /* ---------- movement ---------- */
  let mx = 0, my = 0, seen = -9, t0 = 0, hx = .2, hy = 0, vx = 0, vy = 0, ex = 0, ey = 0, blink = 3, hit = 0, sink = 0, lean = 0, K = calm ? 1.35 : 0;   /* K: 0 = only sand, 1.35 = the robot stands */ const FADE = .50;
  const look = e => { mx = e.clientX; my = e.clientY; seen = performance.now() / 1000; }; addEventListener('pointermove', e => { if (e.pointerType !== 'touch') look(e); }, { passive: true }); addEventListener('pointerdown', e => { look(e); hit = 1; }, { passive: true });
  const draw = (t, dt) => {
    const p = clamp(scrollY / (H * .8), 0, 1), haze = window.Haze; sink += (p - sink) * (calm ? 1 : Math.min(1, dt * 7)); K = calm ? (off ? 0 : 1.35) : clamp(K + (off ? -dt / .95 : hold ? 0 : dt / 2.15), 0, 1.35); if (off && !K) { if (haze) haze.k = 0; if (!root.classList.contains('norobot')) { root.classList.add('norobot'); Cubes.settle(); } return false; } if (sink > .99) { if (haze) haze.k = 0; return false; }
    const up = ease((K - .98) / .36);
    let gx, gy; if (t - seen < 3.5 && !calm) { gx = clamp((mx - cx) / Math.max(420, W * .42), -1, 1); gy = clamp((my - cy) / (H * .75), -1, 1); } else { const n = calm ? 0 : 1; gx = (Math.sin(t * .37) * .55 + Math.sin(t * .83 + 1.3) * .25) * n * .75; gy = Math.sin(t * .51 + .6) * .22 * n + .04; }
    const ty = gx * .50 * up * (1 - sink * .7), tx = gy * .28 * up + (1 - up) * .20 + sink * .5; vx += ((tx - hx) * 26 - vx * 8.5) * dt; vy += ((ty - hy) * 26 - vy * 8.5) * dt; hx += vx * dt; hy += vy * dt; if (calm) { hx = tx; hy = ty; }
    ex += (gx * .34 - ex) * Math.min(1, dt * 11); ey += (gy * .20 - ey) * Math.min(1, dt * 11);
    lean += (arms[1].grab - arms[0].grab - lean) * Math.min(1, dt * 4); const sway = calm ? 0 : (Math.sin(t * .43) * .055 + Math.sin(t * .19 + 1) * .035) * up;
    const br = calm ? 0 : Math.sin(t * 1.05) * up, near = up * .16 * (1 + gx * .4);
    headG.rotation.set(hx, hy, -hy * .10 + Math.sin(t * .29) * .012); headG.position.set(sway * 1.25 + lean * .13, -.62 + br * .010, -.18 + near + gy * .05); body.rotation.y = hy * .16; body.position.set(sway + lean * .10, br * .018, 0); body.rotation.z = -lean * .035 - sway * .12; body.scale.setScalar(1 + br * .0022);
    bot.position.set(-gx * .05 * up, -sink * (H * drop / px), 0); if (mode === 'back') U.low.value.set(low[0] + bot.position.y, low[1] + bot.position.y);   /* phone: it goes up with the page */ hang.position.y = -sink * .8; hang.children.forEach((c, i) => { c.rotation.z = Math.sin(t * .31 + c.userData.ph) * .012 + hy * .010; }); eyes.forEach(e => e.rotation.set(ey, ex, 0));
    blink -= dt; if (blink < -.16) blink = 2.6 + Math.random() * 4.5; const shut = blink < 0 && !calm ? .12 : 1, on = K < 1.0 ? 0 : K < 1.24 ? (Math.sin(K * 130) > -.1 ? .75 : .1) : 1; hit *= Math.exp(-3 * dt);
    const pw = on * shut * (1 + hit * .9); now.copy(ice).lerp(gold, ease(sink * 1.7)); U.glow.value.copy(now); U.power.value = pw; U.time.value = t; U.res.value = R.getPixelRatio(); mode === 'back' ? U.floor.value.set(H - (foot - scrollY) - 14, 52, day ? .50 : .38) : U.floor.value.set(H - (foot - scrollY) - 14, 60, .55); move(t, dt); lits.forEach(m => m.color.copy(now).multiplyScalar(.25 + .85 * pw)); flares.forEach(m => { m.color.copy(now); m.opacity = m.userData.k * pw * (day ? .2 : 1); });
    const see = (1 - ease(mode === 'back' ? (sink - .30) / .45 : (sink - .72) / .27)) * (mode === 'back' ? (day ? .36 : .50) : mode === 'top' ? .78 : FADE + (.86 - FADE) * Math.max(arms[0].grab, arms[1].grab)); U.see.value = see; U.built.value = K > 1.33 ? 99 : (K * 1.6 - .74) / .72 * 5.6 - 3.45; U.wire.value = ease((K - .35) / .8); if (haze) { haze.x = cx; haze.y = cy + sink * H * .3; haze.r = px * 2.3; haze.k = see * (day ? .0 : .16) * ease(K); haze.c = [.16, .52, .68]; }
    
    R.toneMapping = T.ACESFilmicToneMapping; if (parts.length) { const now2 = new Set(parts.shift()), was = []; S.traverse(o => { if ((o.isMesh || o.isSprite) && o.visible && !now2.has(o)) { was.push(o); o.visible = false; } }); R.setScissorTest(true); R.setScissor(0, 0, 1, 1); R.render(S, cam); R.setScissorTest(false); was.forEach(o => { o.visible = true; }); } else if (K > .2 || calm) R.render(S, cam); if (dust && K < 1.34) dust.draw(t, dt, K, off ? ease(K / .5) : 1, sink); grip && grip.draw(); return true;
  };

  /* ---------- arms ---------- */
  const V3 = (x, y, z) => new T.Vector3(x, y, z), S0 = V3(2.02, -2.38, -.10), L1 = b.EL - b.SH, L2 = b.WR - b.EL, PLATE = 1.12, v1 = V3(), v2 = V3(), v3 = V3(), E = V3(), u1 = V3(), f1 = V3(), pl = V3(), W0 = V3(), q1 = new T.Quaternion(), m4 = new T.Matrix4(), eu = new T.Euler();
  const REST = [[.22, .34, .22], [.26, .38, .24], [.30, .42, .26], [.34, .46, .28], [.16, .20, .16]], HOOK = [.34, 1.60, 1.20], BACK = [.03, .06, .04], FRONT = [.42, .40, .30], AWAY = [-.20, -.05, 0];
  arms.forEach(a => { a.p = V3(2.32, -5.45, .30); a.th = 0; a.c = REST.map(r => [...r]); a.grab = 0; a.w = [0, 0, 0, 0]; a.g2 = null; a.n = [0, 1]; a.style = 0; a.up = 0; });
  const world = (X, Y, z) => { const f = (D - z) / D / px; return [(X - cx) * f, -(Y - cy) * f]; }, basis = (y, z) => { v3.copy(z).addScaledVector(y, -z.dot(y)); if (v3.lengthSq() < 1e-5) v3.set(0, 0, 1).addScaledVector(y, -y.z); v3.normalize(); v2.crossVectors(y, v3); return q1.setFromRotationMatrix(m4.makeBasis(v2, y, v3)); };
  const plates = () => { const f = $('.facts').getBoundingClientRect(); return { card: { l: f.left, t: f.top, r: f.right, b: f.bottom }, name: { l: name.l, t: name.t - 12 - scrollY, r: name.r + 24, b: name.b + 14 - scrollY } }; };
  const near = () => {   /* what the pointer is near to */
    if (off || K < 1.2 || mode !== 'wide' || !grip || calm || scrollY > 140 || seen < 0) return ''; const P = plates(), is = (r, m) => mx > r.l - m && mx < r.r + m && my > r.t - m * .7 && my < r.b + m * .7; return is(P.card, 85) ? 'card' : is(P.name, 40) ? 'name' : '';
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

  let old = dust ? robotArea.map(v => Math.round(v / 6)).join() : ''; const again = () => { place(); const k = box.map(v => Math.round(v / 6)).join(); if (k !== old) { old = k; Cubes.settle(); } if (calm) Cubes.draw(); };
  /* every grain gets a place on the robot that the visitor can see: points of the real shape, seen from the front */
  const aimDust = async () => {
    if (!dust || calm) return; bot.updateMatrixWorld(true); const list = [], v = V3(), n = V3(); let sum = 0;
    const part = new Map([[M.head, 3.2], [M.hair, 3.6], [M.torso, 4.2], [M.arm, 1.7], [M.ear, .35], [M.dark, .10], [M.rubber, .16], [M.gold, .05]]); bot.traverse(o => { const w = o.isMesh && part.get(o.material); if (w && o.visible) { sum += w; list.push([o, sum, new T.Matrix3().getNormalMatrix(o.matrixWorld)]); } });
    const { N, goal } = dust, many = N * 3, X = new Float32Array(many * 4), near = new Map(), cell = (x, y) => Math.round(x * 16) * 4096 + Math.round(y * 16);
    for (let i = 0; i < many; i++) { if (i % 3000 === 2999) await rest();
      const r = Math.random() * sum, [o, , nm] = list.find(l => r <= l[1]), g = o.geometry.attributes, k = Math.floor(Math.random() * g.position.count); o.getVertexPosition(k, v).applyMatrix4(o.matrixWorld); n.fromBufferAttribute(g.normal, k).applyMatrix3(nm).normalize();
      if (n.z < -.05 && !o.isSkinnedMesh) { X[i * 4 + 3] = -1; continue; } const f = D / (D - v.z), x = v.x * f, y = v.y * f, light = (g.shade ? g.shade.getX(k) : .8) * (.18 + .55 * Math.max(0, -.22 * n.x + .62 * n.y + .55 * n.z) + .5 * Math.pow(1 - Math.min(1, Math.abs(n.z)), 2)); X.set([x, y, v.z, Math.min(1, light)], i * 4); const c = cell(x, y); if (!(near.get(c) > v.z)) near.set(c, v.z); }
    let q = 0; for (let i = 0; i < many && q < N; i++) if (X[i * 4 + 3] >= 0 && X[i * 4 + 2] > near.get(cell(X[i * 4], X[i * 4 + 1])) - .16) { goal[q * 4] = X[i * 4]; goal[q * 4 + 1] = X[i * 4 + 1]; goal[q * 4 + 2] = X[i * 4 + 3]; goal[q * 4 + 3] = 1; q++; } dust.aim.needsUpdate = true;
  };
  let hold = true, parts = []; dress(); place(); await rest();
  try { await Promise.race([R.compileAsync(S, cam), new Promise(r => setTimeout(r, 4000))]); } catch (e) { /* older browser: compile at the first picture */ }
  if (!calm) { const big = [M.head, M.hair, M.torso, M.arm], other = []; S.traverse(o => { if (o.isMesh || o.isSprite) (big.includes(o.material) ? parts : other).push(big.includes(o.material) ? [o] : o); }); for (let i = 0; i < other.length; i += 14) parts.push(other.slice(i, i + 14)); }
  window.Robot = { draw }; for (let i = 0; parts.length && i < 400; i++) await rest(); await aimDust(); hold = false; if (grip) setTimeout(() => grip.ready().then(() => { grip.ok = true; }, () => { grip.ok = true; }), 3200);
  addEventListener('resize', again); addEventListener('look', () => { dress(); if (calm) Cubes.draw(); }); if (document.fonts) document.fonts.ready.then(again); setTimeout(again, 1000); setTimeout(place, 2600);
  robotOn = v => { off = !v; if (v) { document.documentElement.classList.remove('norobot'); again(); } };
  window.Bot = { ...b, place, box: () => box, grip, lite, hands: () => arms.map(a => ({ s: a.s, x: +a.p.x.toFixed(2), y: +a.p.y.toFixed(2), z: +a.p.z.toFixed(2), grab: +a.grab.toFixed(2), side: a.g2 ? ['left', 'top', 'right', 'bottom'][a.g2.k] : '-', th: +a.th.toFixed(2), elbow: +(a.elbow || 0).toFixed(2) })), state: () => ({ K, mode, W, H, cx, cy, px, sink, q: Cubes.q(), lite, tri: R.info.render.triangles }) };
  if (calm) { Cubes.draw(); addEventListener('scroll', () => Cubes.draw(), { passive: true }); }
};
/* first the whole page, then the robot. If the visitor turned it off, nothing of it is loaded */
(() => {
  const root = document.documentElement, v = ((document.currentScript || {}).src || '').split('?')[1] || '', get = n => new Promise((ok, no) => { const e = document.createElement('script'); e.src = 'assets/' + n + '.js?' + v; e.onload = ok; e.onerror = no; document.body.append(e); });
  const storm = () => { const hero = document.querySelector('.hero'); if (dust || !hero || !window.Cubes || !window.THREE || matchMedia('(prefers-reduced-motion:reduce)').matches) return; dust = makeDust(hero); window.Robot = { draw: (t, dt) => dust.draw(t, dt) }; addEventListener('resize', () => dust.place()); Cubes.settle(); if (document.fonts) document.fonts.ready.then(() => { dust.place(); Cubes.settle(); }); };
  let begun = false; const begin = async () => { if (begun) return; begun = true; try { storm(); await get('robot-shape'); await get('robot'); await startRobot(); if (!window.Bot) throw new Error('no 3D on this device'); } catch (e) { console.warn(e); window.Robot = null; root.classList.add('norobot'); } };
  const soon = () => (window.requestIdleCallback || (f => setTimeout(f, 200)))(begin, { timeout: 900 }), show = () => document.querySelectorAll('[data-robot]').forEach(b => b.setAttribute('aria-pressed', !root.classList.contains('norobot') && !off));
  addEventListener('robot', e => { const on = e.detail; try { sessionStorage.setItem('robot2', on ? 'on' : 'off'); } catch (x) { /* private window */ } off = !on; if (on) { root.classList.remove('norobot'); if (robotOn) robotOn(true); else soon(); } else if (robotOn) robotOn(false); else root.classList.add('norobot'); window.Cubes && Cubes.settle(); show(); });
  show(); if (!root.classList.contains('norobot')) { try { storm(); } catch (e) { dust = null; } if (document.readyState === 'complete') soon(); else addEventListener('load', soon); }
})();
