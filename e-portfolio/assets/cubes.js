/* Glass cubes that float behind the page.
   They move away from the pointer and light up near it, drift when the page scrolls,
   and a click or a tap sends a small wave through them. */
(() => {
  const T = window.THREE, canvas = document.getElementById('cubes');
  if (!T || !canvas) return;
  let R; try { R = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { canvas.remove(); return; }
  R.setClearColor(0, 0);
  const S = new T.Scene(), CZ = 12, FOV = 40, cam = new T.PerspectiveCamera(FOV, 1, .1, 60), K = Math.tan(FOV * Math.PI / 360);
  cam.position.z = CZ;
  const calm = matchMedia('(prefers-reduced-motion:reduce)'), small = innerWidth < 900, N = small ? 34 : 84;

  /* a cube with soft corners */
  const geo = new T.BoxGeometry(1, 1, 1, 6, 6, 6), P = geo.attributes.position, NN = geo.attributes.normal, r = .13, v = new T.Vector3(), c = new T.Vector3();
  for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); c.copy(v).clampScalar(-.5 + r, .5 - r); v.sub(c).normalize(); NN.setXYZ(i, v.x, v.y, v.z); v.multiplyScalar(r).add(c); P.setXYZ(i, v.x, v.y, v.z); }

  const tint = new Float32Array(N * 3), glow = new Float32Array(N), fade = new Float32Array(N);
  const mat = new T.ShaderMaterial({
    transparent: true, depthWrite: true,
    vertexShader: `attribute vec3 tint;attribute float glow;attribute float fade;varying vec3 n,e,k;varying float g,f;
      void main(){vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);n=normalize(mat3(instanceMatrix)*normal);e=normalize(cameraPosition-w.xyz);k=tint;g=glow;f=fade;gl_Position=projectionMatrix*viewMatrix*w;}`,
    uniforms: { ice: { value: new T.Vector3(...LOOK.ice) }, gold: { value: new T.Vector3(...LOOK.gold) } },
    fragmentShader: `precision highp float;uniform vec3 ice,gold;varying vec3 n,e,k;varying float g,f;
      void main(){vec3 N=normalize(n),V=normalize(e),q=reflect(-V,N);float fr=pow(1.-max(dot(N,V),0.),2.4);
      float top=smoothstep(.55,.95,q.y),side=smoothstep(.72,.98,dot(q,normalize(vec3(.8,.15,.55)))),low=smoothstep(.8,1.,dot(q,normalize(vec3(-.7,-.5,.5))));
      
      vec3 c=k*(.32+.30*(N.y*.5+.5))+ice*top*.42+gold*side*.30+k*low*.5+mix(ice,k*2.2,.5)*fr*.62;
      c+=(k*1.15+ice*.16)*g*(.45+fr);
      float a=(.40+fr*.5+top*.35+side*.25+g*.32)*f;gl_FragColor=vec4(c,clamp(a,0.,1.));}`
  });
  const aT = new T.InstancedBufferAttribute(tint, 3); geo.setAttribute('tint', aT);
  const aG = new T.InstancedBufferAttribute(glow, 1), aF = new T.InstancedBufferAttribute(fade, 1); aG.setUsage(T.DynamicDrawUsage); aF.setUsage(T.DynamicDrawUsage);
  geo.setAttribute('glow', aG); geo.setAttribute('fade', aF);
  const mesh = new T.InstancedMesh(geo, mat, N); mesh.frustumCulled = false; mesh.instanceMatrix.setUsage(T.DynamicDrawUsage); S.add(mesh);

  /* same places on every visit */
  let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const kind = [];
  const Q = [...Array(N)].map((_, i) => {
    const z = -8 + 9.4 * Math.pow((i + .5) / N, .85), side = rnd() < .62, x = side ? (rnd() < .42 ? -1 : 1) * (.62 + rnd() * .5) : rnd() * 1.7 - .85, u = rnd(), c4 = u < .42 ? 0 : u < .72 ? 1 : u < .87 ? 2 : 3;
    kind.push(c4); tint.set(LOOK.cubes[c4], i * 3);
    const s = (side ? .16 : .1) + Math.pow(rnd(), 2.4) * (side ? .62 : .26);
    return { x, y: rnd(), z, s, side, o: new T.Vector3(), w: new T.Vector3(), a: new T.Euler(rnd() * 6, rnd() * 6, rnd() * 6), t: new T.Vector3((rnd() - .5) * .34, (rnd() - .5) * .34, (rnd() - .5) * .2), sp: 0, ph: rnd() * 6.3, par: .32 + (z + 8) / 9.4 * .5, g: 0, c: 1 };
  });

  let W = 1, H = 1, q = 1, mx = 9, my = 9, cx = 0, cy = 0, on = false, sy = scrollY, vs = 0, wave = null;
  const size = () => { W = document.documentElement.clientWidth; H = innerHeight; R.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5) * q); R.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); };
  const D = new T.Object3D();

  /* the words "Hire me" and "Graduate 2027" float among the cubes in the first part of the page, and every other part has its own few words.
     Every letter is a small solid piece: the pointer pushes the letters away, then they come back and form the word again */
  const hero = document.querySelector('.hero'), TELL = Object.entries({ work: 'Not just theory', skills: 'Ask me how', about: 'Always curious', internship: 'Real farm, real data', fypmore: 'Still improving', gdpmore: 'We did it!', more: 'What if?', visit: 'Never stop asking', outcomes: 'Nine down, two to go', swot: 'Honest, not perfect', next: 'Chips are next', cv: 'Future engineer', contact: 'Say hello' }).map(([id, say]) => ({ say, home: document.getElementById(id) })).filter(p => p.home),
    SAY = hero ? ['Hire me', 'Graduate 2027', ...TELL.map(p => p.say)] : [], ABC = [...new Set(SAY.join('').replace(/ /g, ''))], ZW = 1.2, HW = K * (CZ - ZW), EM = 92, CELL = 128, COLS = 8, ROWS = Math.max(1, Math.ceil(ABC.length / COLS)), LAYERS = 10;
  const pen = document.createElement('canvas'), big = SAY.map((say, i) => ({ say, home: i > 1 ? TELL[i - 2].home : null, top: 0, key: '', x: 0, y: 0, em: 0, w: 0, on: false, ph: i * 2.6 + .7, all: [...say].map((c, k) => ({ c, k, a: ABC.indexOf(c) })).filter(l => l.c !== ' ').map(l => ({ ...l, x: 0, o: new T.Vector3(), w: new T.Vector3(), q: new T.Vector3(), v: new T.Vector3(), g: 0 })) })), bits = big.flatMap(b => b.all), M = Math.max(1, bits.length);
  pen.width = CELL * COLS; pen.height = CELL * ROWS; const ink = new T.CanvasTexture(pen); ink.anisotropy = 4;
  const paint = () => { const g = pen.getContext('2d'); g.clearRect(0, 0, pen.width, pen.height); g.font = `${EM}px Marcellus, serif`; g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; ABC.forEach((l, i) => g.fillText(l, (i % COLS + .5) * CELL, Math.floor(i / COLS) * CELL + 96)); g.textAlign = 'left'; big.forEach(b => { const full = g.measureText(b.say).width; b.w = full / EM; b.all.forEach(l => { l.x = (g.measureText(b.say.slice(0, l.k)).width + g.measureText(l.c).width / 2 - full / 2) / EM; }); }); ink.needsUpdate = true; };
  /* one letter = ten thin layers, so it looks solid when it turns */
  const lg = new T.BufferGeometry(), lp = [], lu = [], ll = [], li = []; for (let k = 0; k < LAYERS; k++) { const z = (k / (LAYERS - 1) - .5) * .13, n = k * 4; lp.push(-.5, -.5, z, .5, -.5, z, .5, .5, z, -.5, .5, z); lu.push(0, 0, 1, 0, 1, 1, 0, 1); for (let m = 0; m < 4; m++) ll.push(k / (LAYERS - 1)); li.push(n, n + 1, n + 2, n, n + 2, n + 3); }
  const cellA = new Float32Array(M * 2), litA = new Float32Array(M), seeA = new Float32Array(M);
  lg.setAttribute('position', new T.Float32BufferAttribute(lp, 3)); lg.setAttribute('uv', new T.Float32BufferAttribute(lu, 2)); lg.setAttribute('lay', new T.Float32BufferAttribute(ll, 1)); lg.setIndex(li); const aC = new T.InstancedBufferAttribute(cellA, 2); aC.setUsage(T.DynamicDrawUsage); lg.setAttribute('cell', aC); const aL = new T.InstancedBufferAttribute(litA, 1), aS = new T.InstancedBufferAttribute(seeA, 1); lg.setAttribute('lit', aL); lg.setAttribute('see', aS);
  const lm = new T.ShaderMaterial({ transparent: true, side: T.DoubleSide, uniforms: { map: { value: ink }, say: { value: new T.Vector3() }, body: { value: new T.Vector3() }, ice: mat.uniforms.ice, time: { value: 0 } },
    vertexShader: `attribute float lay,lit,see;attribute vec2 cell;varying vec2 u;varying vec3 n,w;varying float k,g,f;void main(){vec4 p=modelMatrix*instanceMatrix*vec4(position,1.);w=p.xyz;n=normalize(mat3(instanceMatrix)*vec3(0.,0.,1.));u=vec2((cell.x+uv.x)/8.,1.-(cell.y+1.-uv.y)/${ROWS}.);k=lay;g=lit;f=see;gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader: `precision highp float;uniform sampler2D map;uniform vec3 say,body,ice;uniform float time;varying vec2 u;varying vec3 n,w;varying float k,g,f;
      void main(){float a=texture2D(map,u).a,c=clamp((a-.5)/max(fwidth(a),.0001)+.5,0.,1.);if(c<.12)discard;vec3 N=normalize(n);float face=N.z<0.?1.-k:k,top=smoothstep(.93,1.,face);
      float shine=smoothstep(.55,1.,1.-abs(fract((w.x+w.y*.6)*.16-time*.05)-.5)*2.);
      vec3 side=mix(body*.75,say*.62,face*.75),front=say*(.86+.16*N.y+.10*N.x)+ice*shine*.20;vec3 o=mix(side,front,top)+say*g*.25;gl_FragColor=vec4(o,c*f);}` });
  const lmesh = new T.InstancedMesh(lg, lm, M); lmesh.frustumCulled = false; lmesh.renderOrder = 3; lmesh.visible = false; lmesh.instanceMatrix.setUsage(T.DynamicDrawUsage); S.add(lmesh);
  const colour = n => { const e = document.createElement('i'); e.style.color = `var(${n})`; document.body.append(e); const m = getComputedStyle(e).color.match(/[\d.]+/g).slice(0, 3).map(x => x / 255); e.remove(); return m; };
  const dress = () => { const s = colour('--gold'), day = document.documentElement.dataset.look === 'day'; lm.uniforms.say.value.set(...s); lm.uniforms.body.value.set(...(day ? s.map(x => x * .55) : LOOK.cubes[2])); };
  /* look for free space: far from the words, the card, the menu and the buttons */
  const settle = () => {
    if (!hero) return; const text = e => { const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), o = []; while (w.nextNode()) { range.selectNodeContents(w.currentNode); for (const c of range.getClientRects()) if (c.width > 2) o.push([c.left, c.top + scrollY, c.right, c.bottom + scrollY]); } return o; }, at = e => { const a = e.getBoundingClientRect(); return [a.left, a.top + scrollY, a.right, a.bottom + scrollY]; };
    const full = [], h1 = hero.querySelector('h1'), bt = hero.querySelector('.btns'), card = hero.querySelector('.g'), nav = document.getElementById('nav').getBoundingClientRect().height, foot = at(hero.querySelector('.proof')), T1 = text(h1);
    for (const e of hero.querySelectorAll('p,.btns a')) if (!e.closest('.g')) { if (e.matches('p')) full.push(...text(e)); else full.push(at(e)); } full.push(...T1.map(c => [c[0], c[1] + (c[3] - c[1]) * .12, c[2] + 14, c[3] - (c[3] - c[1]) * .1]), at(card), [foot[0], foot[1] - 4, foot[2], foot[3]], [-999, -999, W + 999, nav + 4]);
    const rb = window.RobotBox && RobotBox(); if (rb) full.push([rb[0], rb[1], rb[2], rb[3]]); const side = document.querySelector('.side'); if (side) { const a = side.getBoundingClientRect(); full.push([a.left, a.top, a.right, a.bottom]); } if (W > 1199) full.push([-999, H / 2 - 170, 214, H / 2 + 230]);
    const A = [Math.min(...T1.map(c => c[0])), Math.min(...T1.map(c => c[1])), Math.max(...T1.map(c => c[2])), Math.max(...T1.map(c => c[3]))], B = at(bt), C = at(card), wide = C[0] > A[0] + 200, last = T1[T1.length - 1], cw = document.documentElement.clientWidth;
    const like = wide ? [[A[2] - 30, (nav + A[1]) / 2 + 4], [(A[0] + C[0]) / 2 + 60, (B[3] + foot[1]) / 2]] : W < 700 ? [[cw - 90, B[3] - 24], [cw - 90, last[1] + (last[3] - last[1]) * .55]] : [[cw - 150, A[1] + 40], [cw - 150, A[1] + 130]], em = W < 700 ? [30, 19] : W < 1200 ? [44, 30] : [46, 32], low = Math.min(foot[1], wide ? H : 1e9);
    big.slice(0, 2).forEach((b, i) => { b.on = false; for (const E of [em[i], em[i] * .85, em[i] * .72]) { const w = b.w * E / 2 + 6, h = E * .5; let best = -1e9, X = 0, Y = 0; for (let y = nav + h + 4; y < low - h - 4; y += 6) for (let x = w + 10; x < cw - w - 10; x += 8) { let d = 60; for (const c of full) { const gx = Math.max(c[0] - x - w, x - w - c[2]), gy = Math.max(c[1] - y - h, y - h - c[3]), g = Math.max(gx, gy); if (g < d) d = g; if (d < 6) break; } if (d < 6) continue; const v = Math.min(d, 26) - Math.hypot(x - like[i][0], y - like[i][1]) * .12; if (v > best) { best = v; X = x; Y = y; } }
      if (best > -60) { b.on = true; b.em = E; b.x = X; b.y = Y; full.push([X - w - 12, Y - h - 14, X + w + 12, Y + h + 14]); break; } } });
  };
  /* the words of the other parts: beside the heading or between the boxes, never on the text */
  const place = b => {
    const h = b.home, a = h.getBoundingClientRect(), full = [], put = (c, e) => { if (c.width > 2 && c.height > 2) full.push([c.left, c.top - a.top - (e.closest('.rv:not(.on)') ? 40 : 0), c.right, c.bottom - a.top]); }, w = document.createTreeWalker(h, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) { const e = w.currentNode.parentElement; if (!w.currentNode.data.trim() || e.closest('.g')) continue; range.selectNodeContents(w.currentNode); for (const c of range.getClientRects()) put(c, e); }
    for (const e of h.querySelectorAll('.g,img,svg,canvas,video,button,.b')) if (!e.parentElement.closest('.g')) put(e.getBoundingClientRect(), e);
    const css = getComputedStyle(h), l = Math.max(a.left + parseFloat(css.paddingLeft), W > 1199 ? 236 : 12), r = Math.min(a.right - parseFloat(css.paddingRight), W > 1199 ? W - 96 : W - 12), h2 = h.querySelector('h2'), k = h2 && !h2.closest('.g') ? h2.getBoundingClientRect() : null, ly = k ? (k.top + k.bottom) / 2 - a.top : 40, low = Math.min(a.height, 1500); b.on = false;
    for (const E of W < 700 ? [30, 25, 21, 18] : W < 1200 ? [42, 34, 27, 22] : [48, 40, 32, 26]) {
      const bw = b.w * E / 2 + 8, bh = E * .56 + Math.min(12, b.w * E * .03), lx = r - bw - 8; let best = -1e9, X = 0, Y = 0;
      for (let y = bh + 6; y < low - bh - 6; y += 7) for (let x = l + bw; x <= r - bw; x += 10) { let d = 40; for (const c of full) { const g = Math.max(c[0] - x - bw, x - bw - c[2], c[1] - y - bh, y - bh - c[3]); if (g < d) d = g; if (d < 7) break; } if (d < 7) continue; const v = Math.min(d, 24) - Math.hypot((x - lx) * .5, y - ly) * .1; if (v > best) { best = v; X = x; Y = y; } }
      if (best > -1e8) { b.on = true; b.em = E; b.x = X; b.y = Y; break; }
    }
  };
  /* a part that comes near looks for its place once, and again when its size changes */
  const near = () => { let one = false; for (const b of big) if (b.home) { const a = b.home.getBoundingClientRect(); b.top = a.top + scrollY; if (one || a.top > H * 1.8 || a.bottom < -H * .8) continue; const k = W + ' ' + Math.round(a.width) + ' ' + Math.round(a.height) + b.w.toFixed(2); if (k !== b.key) { b.key = k; place(b); one = true; } } };
  const words2 = (t, dt) => {
    const seen = Math.min(1, Math.max(0, 1.5 - scrollY / H * 2)), hw = HW * W / H, U = 2 * HW / H, still = calm.matches ? 0 : 1; let n = 0; lm.uniforms.time.value = t;
    for (const b of big) {
      if (!b.on || (!b.home && !seen)) continue; const y = b.home ? (b.y + b.top - scrollY - H / 2) * 1.04 + H / 2 : b.y - scrollY * .9; if (y < -70 || y > H + 70) continue; const see = b.home ? Math.max(0, Math.min(1, (y + 20) / 90, (H + 20 - y) / 90)) : seen, X = (b.x / W * 2 - 1) * hw + Math.sin(t * .22 + b.ph) * .09 * still, Y = (1 - y / H * 2) * HW + Math.cos(t * .27 + b.ph * 1.7) * .08 * still, yaw = Math.sin(t * .45 + b.ph) * (b.home ? Math.min(.42, .42 / (b.w * b.em * U / 2)) : .42) * still, tip = Math.sin(t * .36 + b.ph * 2) * .16 * still, E = b.em * U; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (const l of b.all) {
        const lx = l.x * E, bx = X + lx * Math.cos(yaw), bz = -lx * Math.sin(yaw), up = Math.sin(t * .9 + l.k * .55 + b.ph) * E * .045 * still; let lit = 0;
        if (on) { const dx = bx + l.o.x - mx * hw, dy = Y + l.o.y - my * HW, d = Math.hypot(dx, dy) + .001, rad = HW * .5; if (d < rad) { const p = 1 - d / rad, f = p * p * 95 * dt; l.w.x += dx / d * f; l.w.y += dy / d * f; l.w.z += p * 7 * dt; l.v.x += (l.k % 3 - 1) * p * 26 * dt; l.v.y += (l.k % 2 ? 1 : -1) * p * 30 * dt; l.v.z += ((l.k * 7) % 5 - 2) * p * 9 * dt; lit = Math.min(1, p * 1.35); } }
        if (wave) { const dx = bx + l.o.x - wave.x * hw, dy = Y + l.o.y - wave.y * HW, d = Math.hypot(dx, dy) / HW + .001, ring = Math.exp(-Math.pow((d - wave.t * 1.5) * 5, 2)) * Math.max(0, 1 - wave.t); l.w.x += dx / d / HW * ring * 34 * dt; l.w.y += dy / d / HW * ring * 34 * dt; l.v.y += ring * 26 * dt; lit = Math.max(lit, ring); }
        l.w.addScaledVector(l.o, -9 * dt).multiplyScalar(Math.exp(-3.1 * dt)); l.o.addScaledVector(l.w, dt); l.v.addScaledVector(l.q, -13 * dt).multiplyScalar(Math.exp(-2.6 * dt)); l.q.addScaledVector(l.v, dt); l.g += (lit - l.g) * Math.min(1, dt * (lit > l.g ? 9 : 2.2));
        D.position.set(bx + l.o.x, Y + up + l.o.y, ZW + bz + l.o.z); D.rotation.set(tip + l.q.x, yaw + l.q.y, l.q.z); D.scale.setScalar(E * CELL / EM * (1 + l.g * .12)); D.updateMatrix(); lmesh.setMatrixAt(n, D.matrix); litA[n] = l.g; seeA[n] = see * .96; cellA[n * 2] = l.a % COLS; cellA[n * 2 + 1] = Math.floor(l.a / COLS); n++;
        const px = ((bx + l.o.x) / hw + 1) * W / 2, py = (1 - (Y + l.o.y) / HW) * H / 2; x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py);
      }
      if (b.on && x1 - x0 < b.w * b.em * 1.5) boxes.push(x0 - b.em * .7, y0 - b.em * .6, x1 + b.em * .7, y1 + b.em * .6);
    }
    lmesh.count = n; lmesh.visible = n > 0; lmesh.instanceMatrix.needsUpdate = aL.needsUpdate = aS.needsUpdate = aC.needsUpdate = true;
  };

  /* where the words are on the screen: cubes turn dim behind them, so reading stays easy */
  const words = [...document.querySelectorAll('#nav .logo,#nav li a,main h1,main h2,main p,main .list b,main .list span,main .list a,main .proof li,main .weeks li')].filter(e => !e.closest('.g,.story')), range = document.createRange(), panels = [...document.querySelectorAll('main .g')].filter(e => !e.closest('.story') && !e.parentElement.closest('.g'));
  let boxes = [], look = 0;
  const findWords = () => { boxes = []; const rb = window.RobotBox && RobotBox(); if (rb) boxes.push(...rb); for (const e of panels) { const a = e.getBoundingClientRect(); if (a.bottom > -20 && a.top < H + 20 && a.width) boxes.push(a.left + 6, a.top + 6, a.right - 6, a.bottom - 6); } for (const e of words) { const a = e.getBoundingClientRect(); if (a.bottom < -20 || a.top > H + 20) continue; range.selectNodeContents(e); const k = range.getBoundingClientRect(); if (k.width) boxes.push(k.left - 14, k.top - 8, k.right + 14, k.bottom + 8); } };
  let ready = false;
  const draw = (t, dt) => {
    if (!ready) return;
    const s = scrollY; vs += ((s - sy) / Math.max(dt, .008) - vs) * Math.min(1, dt * 7); sy = s;
    cx += (Math.max(-.85, Math.min(.85, mx > 5 ? 0 : mx)) - cx) * Math.min(1, dt * 1.5); cy += (Math.max(-.85, Math.min(.85, my > 5 ? 0 : my)) - cy) * Math.min(1, dt * 1.5);
    cam.position.x = cx * .45; cam.position.y = cy * .28; cam.lookAt(cx * .12, cy * .08, -2);
    if ((look -= dt) < 0) { look = .12; near(); findWords(); }
    const n0 = boxes.length; words2(t, dt);
    const spin = Math.max(-2.4, Math.min(2.4, vs * .0011));
    for (let i = 0; i < N; i++) {
      const b = Q[i], hh = K * (CZ - b.z), hw = hh * W / H, span = hh * 2 + 2.4;
      let y = (b.y * span + s / H * hh * 2 * b.par) % span; y -= span / 2;
      const X = b.x * hw + Math.sin(t * .22 + b.ph) * .16, Y = y + Math.cos(t * .27 + b.ph * 1.7) * .16;
      /* the pointer pushes, a spring brings the cube home */
      let lit = 0;
      if (on) { const dx = X + b.o.x - mx * hw, dy = Y + b.o.y - my * hh, d = Math.hypot(dx, dy) + .001, rad = hh * .62; if (d < rad) { const p = 1 - d / rad, f = p * p * 86 * dt; b.w.x += dx / d * f; b.w.y += dy / d * f; b.w.z += p * 9 * dt; b.sp += p * 10 * dt; lit = Math.min(1, p * 1.35); } }
      if (wave) { const dx = X + b.o.x - wave.x * hw, dy = Y + b.o.y - wave.y * hh, d = Math.hypot(dx, dy) / hh + .001, ring = Math.exp(-Math.pow((d - wave.t * 1.5) * 5, 2)) * Math.max(0, 1 - wave.t); b.w.x += dx / d / hh * ring * 30 * dt; b.w.y += dy / d / hh * ring * 30 * dt; b.sp += ring * 9 * dt; lit = Math.max(lit, ring); }
      b.w.addScaledVector(b.o, -8 * dt).multiplyScalar(Math.exp(-2.9 * dt)); b.o.addScaledVector(b.w, dt); b.sp *= Math.exp(-1.7 * dt); b.g += (lit - b.g) * Math.min(1, dt * (lit > b.g ? 9 : 2.2));
      const m = 1 + b.sp * 4; b.a.x += (b.t.x * m + spin * .5) * dt; b.a.y += b.t.y * m * dt; b.a.z += b.t.z * m * dt;
      D.position.set(X + b.o.x, Y + b.o.y, b.z + b.o.z); D.rotation.copy(b.a); D.scale.setScalar(b.s * (1 + b.g * .16)); D.updateMatrix(); mesh.setMatrixAt(i, D.matrix);
      const zz = K * (CZ - b.z - b.o.z), px = ((X + b.o.x - cam.position.x * .9) / (zz * W / H) + 1) * W / 2, py = (1 - (Y + b.o.y - cam.position.y * .9) / zz) * H / 2, pr = b.s * .75 / zz * H / 2; let clear = 1;
      for (let j = 0; j < boxes.length; j += 4) if (px + pr > boxes[j] && px - pr < boxes[j + 2] && py + pr > boxes[j + 1] && py - pr < boxes[j + 3]) { clear = .2; break; }
      if (W > 1199 && px - pr < 224 && Math.abs(py - H / 2 - 30) < 196 + pr) clear = .04;   /* the side menu stays clean */
      b.c += (clear - b.c) * Math.min(1, dt * 5);
      const far = .34 + .66 * (b.z + 8) / 9.4, edge = Math.min(1, (span / 2 - Math.abs(y)) / 1.1); glow[i] = b.g * (.35 + .65 * b.c); fade[i] = Math.max(0, edge) * far * b.c;
    }
    if (wave && (wave.t += dt * .9) > 1) wave = null; boxes.length = n0;
    mesh.instanceMatrix.needsUpdate = aG.needsUpdate = aF.needsUpdate = true;
    R.autoClear = false; R.clear(); if (window.Robot && Robot.draw(t, dt)) R.clearDepth(); R.render(S, cam);
  };

  addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; mx = e.clientX / innerWidth * 2 - 1; my = 1 - e.clientY / innerHeight * 2; on = true; }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { on = false; });
  addEventListener('pointerdown', e => { if (!calm.matches) wave = { x: e.clientX / innerWidth * 2 - 1, y: 1 - e.clientY / innerHeight * 2, t: 0 }; }, { passive: true });
  let wait = 0; addEventListener('scroll', () => { if (calm.matches && !wait) wait = requestAnimationFrame(() => { wait = 0; look = 0; draw(3, .016); }); }, { passive: true });
  addEventListener('resize', () => { size(); settle(); if (calm.matches) draw(3, .016); });
  addEventListener('look', () => { kind.forEach((c4, i) => tint.set(LOOK.cubes[c4], i * 3)); aT.needsUpdate = true; mat.uniforms.ice.value.set(...LOOK.ice); mat.uniforms.gold.value.set(...LOOK.gold); dress(); draw(performance.now() / 1000, .001); });

  /* one still picture for people who turned motion off; slower laptops get a lighter version */
  size(); paint(); dress(); settle(); setTimeout(settle, 900); if (document.fonts) document.fonts.load('60px Marcellus').then(() => { paint(); settle(); if (calm.matches) draw(3, .016); }); const start = () => { ready = true; draw(3, .016); }; if (R.compileAsync) Promise.race([R.compileAsync(S, cam), new Promise(r => setTimeout(r, 4000))]).then(start, start); else start(); let last = 0, slow = 0, frames = 0;
  const loop = n => { const ms = n - last; last = n; if (window.FlowOn !== false && !document.hidden && !calm.matches) { if (n > 6000 && ms > 0 && ms < 250) { frames++; slow += ms > 21 ? 1 : 0; if (frames === 60) { if (slow > 34 && q > .62) { q *= .8; size(); } frames = slow = 0; } } draw(n / 1000, Math.min(.05, Math.max(.001, ms / 1000))); } requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
  window.Cubes = { q: () => q, glow, list: Q, big, settle, R, push: (x, y) => { if (!calm.matches) wave = { x, y, t: 0 }; }, draw: () => draw(performance.now() / 1000, .016) };
})();
