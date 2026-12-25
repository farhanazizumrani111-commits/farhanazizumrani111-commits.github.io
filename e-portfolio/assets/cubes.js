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
  const size = () => { W = innerWidth; H = innerHeight; R.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5) * q); R.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); };
  const D = new T.Object3D();

  /* two bigger boxes with words, only in the first part of the page: a click on them goes to the contact form and to the CV */
  const SAY = [['Hire me', ['Hire', 'me'], '#contact', 'Hire me: go to the contact form'], ['Graduate 2027', ['Graduate', '2027'], '#cv', 'Graduate 2027: go to my CV']], hero = document.querySelector('.hero');
  const ZB = 2.2, HB = K * (CZ - ZB), colour = n => { const e = document.createElement('i'); e.style.color = `var(${n})`; document.body.append(e); const m = getComputedStyle(e).color.match(/[\d.]+/g).slice(0, 3).map(x => x / 255); e.remove(); return m; };
  const paint = (cv, lines) => { const g = cv.getContext('2d'); cv.width = cv.height = 512; g.clearRect(0, 0, 512, 512); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; let px = 190; do { g.font = `${px -= 4}px Marcellus, serif`; } while (Math.max(...lines.map(l => g.measureText(l).width)) > 404); lines.forEach((l, i) => g.fillText(l, 256, 262 + (i - .5) * Math.min(px * 1.02, 158))); };
  const big = hero ? SAY.map(([, lines, href, label], i) => {
    const cv = document.createElement('canvas'); paint(cv, lines); const map = new T.CanvasTexture(cv); map.anisotropy = 4;
    const m = new T.Mesh(geo.clone(), new T.ShaderMaterial({ transparent: true, uniforms: { map: { value: map }, say: { value: new T.Vector3() }, body: { value: new T.Vector3() }, ice: mat.uniforms.ice, gold: mat.uniforms.gold, g: { value: 0 }, f: { value: 1 } },
      vertexShader: `varying vec3 n,e;varying vec2 u;void main(){vec4 w=modelMatrix*vec4(position,1.);n=normalize(mat3(modelMatrix)*normal);e=normalize(cameraPosition-w.xyz);u=uv;gl_Position=projectionMatrix*viewMatrix*w;}`,
      fragmentShader: `precision highp float;uniform sampler2D map;uniform vec3 say,body,ice,gold;uniform float g,f;varying vec3 n,e;varying vec2 u;
        void main(){vec3 N=normalize(n),V=normalize(e),q=reflect(-V,N);float fr=pow(1.-max(dot(N,V),0.),2.2),top=smoothstep(.55,.95,q.y),side=smoothstep(.72,.98,dot(q,normalize(vec3(.8,.15,.55))));
        vec2 b=min(u,1.-u);float rim=1.-smoothstep(.012,.05,min(b.x,b.y)),tx=texture2D(map,u).a;
        vec3 c=body*(.62+.42*(N.y*.5+.5))+ice*top*.22+gold*side*.18+ice*fr*.34+say*rim*(.34+g*.5)+body*g*.35;c=mix(c,say*(1.+g*.18),tx);
        gl_FragColor=vec4(c,clamp(.80+fr*.2+rim*.2+tx+g*.1,0.,1.)*f);}` }));
    ['tint', 'glow', 'fade'].forEach(k => m.geometry.deleteAttribute(k)); m.renderOrder = 3; m.visible = false; m.frustumCulled = false; S.add(m);
    const a = document.createElement('a'); a.className = 'wordbox'; a.href = href; a.setAttribute('aria-label', label); a.hidden = true; document.body.append(a);
    const b = { m, a, cv, lines, map, x: 0, y: 0, s: 0, o: new T.Vector2(), w: new T.Vector2(), g: 0, hot: false, turn: 0, ph: i * 2.1 }; a.onpointerenter = a.onfocus = () => { b.hot = true; }; a.onpointerleave = a.onblur = () => { b.hot = false; }; return b;
  }) : [];
  const dress = () => big.forEach(b => { b.m.material.uniforms.say.value.set(...colour('--gold')); const k = LOOK.cubes[1], day = document.documentElement.dataset.look === 'day'; b.m.material.uniforms.body.value.set(...k.map((x, i) => day ? x * 1.04 : x * .82 + LOOK.ink[i] * .5)); });
  /* look for free space: far from the words, the card, the menu and the buttons */
  const settle = () => {
    if (!hero) return; const text = e => { const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), o = []; while (w.nextNode()) { range.selectNodeContents(w.currentNode); for (const c of range.getClientRects()) if (c.width > 2) o.push([c.left, c.top + scrollY, c.right, c.bottom + scrollY]); } return o; }, at = e => { const a = e.getBoundingClientRect(); return [a.left, a.top + scrollY, a.right, a.bottom + scrollY]; }, full = [], h1 = hero.querySelector('h1'), bt = hero.querySelector('.btns'), card = hero.querySelector('.g'), nav = document.getElementById('nav').getBoundingClientRect().height, foot = hero.querySelector('.proof');
    for (const e of hero.querySelectorAll('h1,p,.btns a,.g,.proof li')) { if (e.closest('.g') && !e.classList.contains('g')) continue; if (e.matches('h1,p')) full.push(...text(e).map(c => e === h1 ? [c[0], c[1], c[2] + 34, c[3]] : c)); else full.push(at(e)); }
    { const l = at(foot); full.push([l[0], l[1] - 6, l[2], l[3]]); }
    full.push([-999, -999, W + 999, nav + 6]); const side = document.querySelector('.side'); if (side) { const a = side.getBoundingClientRect(); full.push([a.left, a.top, a.right, a.bottom]); } if (W > 1199) full.push([-999, H / 2 - 170, 214, H / 2 + 230]);
    const room = (x, y) => { let d = Math.min(x - 12, document.documentElement.clientWidth - 12 - x); for (const c of full) d = Math.min(d, Math.hypot(Math.max(c[0] - x, 0, x - c[2]), Math.max(c[1] - y, 0, y - c[3]))); return d; };
    const A = at(h1), B = at(bt), C = at(card), low = Math.min(at(foot)[1] - 8, Math.max(H, C[3])), wide = C[0] > A[0] + 200; const hr = Math.max(...text(h1).map(c => c[2])), mid = wide ? (hr + C[0]) / 2 : (hr + W) / 2, like = W < 700 ? [[W - 128, B[3] - 24], [W - 46, B[3] - 24]] : wide ? [[mid - 40, (nav + Math.min(...text(h1).map(c => c[1]))) / 2], [mid, B[3] + 30]] : [[W - 190, A[1] + (A[3] - A[1]) * .4], [W - 80, A[1] + (A[3] - A[1]) * .7]], end = wide ? H - 8 : 1e9, cap = W < 700 ? 40 : W < 1200 ? 66 : 82;
    big.forEach((b, i) => { let best = -1e9, X = 0, Y = 0, d0 = 0; for (let y = nav + 20; y < low; y += 9) for (let x = 20; x < W - 20; x += 9) { const d = Math.min(room(x, y), end - y); if (d < 24) continue; const v = Math.min(d, cap) - Math.hypot(x - like[i][0], y - like[i][1]) * .16; if (v > best) { best = v; X = x; Y = y; d0 = d; } }
      b.s = Math.min(d0, cap) * 2 / 1.42; b.x = X; b.y = Y; b.on = d0 >= 27; b.a.hidden = !b.on; if (b.on) { const q = b.s * 1.1; b.a.style.cssText = `left:${X - q / 2}px;top:${Y - q / 2}px;width:${q}px;height:${q}px`; full.push([X - b.s * .72, Y - b.s * .72, X + b.s * .72, Y + b.s * .72]); } });
  };
  const words2 = (t, dt) => big.forEach(b => {
    const y = b.y - scrollY, live = b.on && y > -b.s && y < H + b.s; b.m.visible = live; if (!live) return;
    if (on) { const dx = b.x - (mx + 1) * W / 2, dy = y - (1 - my) * H / 2, d = Math.hypot(dx, dy) + .01, R2 = b.s * 1.7; if (d < R2) { const p = 1 - d / R2; b.w.x += dx / d * p * 260 * dt; b.w.y += dy / d * p * 260 * dt; } }
    b.w.addScaledVector(b.o, -46 * dt).multiplyScalar(Math.exp(-6 * dt)); b.o.addScaledVector(b.w, dt); b.g += ((b.hot ? 1 : 0) - b.g) * Math.min(1, dt * 8);
    /* it shows one side for five seconds and then turns to the next side */
    const k = (t + b.ph) / 6, i = Math.floor(k), p = Math.min(1, Math.max(0, (k - i - .8) / .2)), e = p * p * (3 - 2 * p), s = b.s / H * 2 * HB * (1 + b.g * .09), sw = calm.matches ? 0 : 1;
    b.m.position.set(((b.x + b.o.x) / W * 2 - 1) * HB * W / H + cam.position.x * .02, (1 - (y + b.o.y + Math.sin(t * .8 + b.ph) * 4 * sw) / H * 2) * HB, ZB); b.m.rotation.set(.2 + Math.sin(t * .5 + b.ph) * .07 * sw, (sw ? (i + e) * Math.PI / 2 : 0) - .3 + Math.sin(t * .42 + b.ph) * .16 * sw, 0); b.m.scale.setScalar(s); b.m.material.uniforms.g.value = b.g;
    boxes.push(b.x - b.s * .7, y - b.s * .7, b.x + b.s * .7, y + b.s * .7);
  });

  /* where the words are on the screen: cubes turn dim behind them, so reading stays easy */
  const words = [...document.querySelectorAll('#nav .logo,#nav li a,main h1,main h2,main p,main .list b,main .list span,main .list a,main .proof li,main .weeks li')].filter(e => !e.closest('.g,.story')), range = document.createRange(), panels = [...document.querySelectorAll('main .g')].filter(e => !e.closest('.story') && !e.parentElement.closest('.g'));
  let boxes = [], look = 0;
  const findWords = () => { boxes = []; for (const e of panels) { const a = e.getBoundingClientRect(); if (a.bottom > -20 && a.top < H + 20 && a.width) boxes.push(a.left + 6, a.top + 6, a.right - 6, a.bottom - 6); } for (const e of words) { const a = e.getBoundingClientRect(); if (a.bottom < -20 || a.top > H + 20) continue; range.selectNodeContents(e); const k = range.getBoundingClientRect(); if (k.width) boxes.push(k.left - 14, k.top - 8, k.right + 14, k.bottom + 8); } };
  const draw = (t, dt) => {
    const s = scrollY; vs += ((s - sy) / Math.max(dt, .008) - vs) * Math.min(1, dt * 7); sy = s;
    cx += (Math.max(-.85, Math.min(.85, mx > 5 ? 0 : mx)) - cx) * Math.min(1, dt * 1.5); cy += (Math.max(-.85, Math.min(.85, my > 5 ? 0 : my)) - cy) * Math.min(1, dt * 1.5);
    cam.position.x = cx * .45; cam.position.y = cy * .28; cam.lookAt(cx * .12, cy * .08, -2);
    if ((look -= dt) < 0) { look = .12; findWords(); }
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
    mesh.instanceMatrix.needsUpdate = aG.needsUpdate = aF.needsUpdate = true; R.render(S, cam);
  };

  addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; mx = e.clientX / innerWidth * 2 - 1; my = 1 - e.clientY / innerHeight * 2; on = true; }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { on = false; });
  addEventListener('pointerdown', e => { if (!calm.matches) wave = { x: e.clientX / innerWidth * 2 - 1, y: 1 - e.clientY / innerHeight * 2, t: 0 }; }, { passive: true });
  addEventListener('resize', () => { size(); settle(); if (calm.matches) draw(3, .016); });
  addEventListener('look', () => { kind.forEach((c4, i) => tint.set(LOOK.cubes[c4], i * 3)); aT.needsUpdate = true; mat.uniforms.ice.value.set(...LOOK.ice); mat.uniforms.gold.value.set(...LOOK.gold); dress(); draw(performance.now() / 1000, .001); });

  /* one still picture for people who turned motion off; slower laptops get a lighter version */
  size(); dress(); settle(); setTimeout(settle, 900); if (document.fonts) document.fonts.load('60px Marcellus').then(() => { big.forEach(b => { paint(b.cv, b.lines); b.map.needsUpdate = true; }); settle(); if (calm.matches) draw(3, .016); }); draw(3, .016); let last = 0, slow = 0, frames = 0;
  const loop = n => { const ms = n - last; last = n; if (window.FlowOn !== false && !document.hidden && !calm.matches) { if (ms > 0 && ms < 250) { frames++; slow += ms > 30 ? 1 : 0; if (frames === 120) { if (slow > 70 && q > .55) { q *= .75; size(); } frames = slow = 0; } } draw(n / 1000, Math.min(.05, Math.max(.001, ms / 1000))); } requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
  window.Cubes = { q: () => q, glow, list: Q, big };
})();
