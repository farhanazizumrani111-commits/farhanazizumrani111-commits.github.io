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

  /* where the words are on the screen: cubes turn dim behind them, so reading stays easy */
  const words = [...document.querySelectorAll('#nav .logo,#nav li a,main h1,main h2,main p,main .list b,main .list span,main .list a,main .proof li,main .weeks li')].filter(e => !e.closest('.g,.story')), range = document.createRange(), panels = [...document.querySelectorAll('main .g')].filter(e => !e.closest('.story') && !e.parentElement.closest('.g'));
  let boxes = [], look = 0;
  const findWords = () => { boxes = []; for (const e of panels) { const a = e.getBoundingClientRect(); if (a.bottom > -20 && a.top < H + 20 && a.width) boxes.push(a.left + 6, a.top + 6, a.right - 6, a.bottom - 6); } for (const e of words) { const a = e.getBoundingClientRect(); if (a.bottom < -20 || a.top > H + 20) continue; range.selectNodeContents(e); const k = range.getBoundingClientRect(); if (k.width) boxes.push(k.left - 14, k.top - 8, k.right + 14, k.bottom + 8); } };
  const draw = (t, dt) => {
    const s = scrollY; vs += ((s - sy) / Math.max(dt, .008) - vs) * Math.min(1, dt * 7); sy = s;
    cx += (Math.max(-.85, Math.min(.85, mx > 5 ? 0 : mx)) - cx) * Math.min(1, dt * 1.5); cy += (Math.max(-.85, Math.min(.85, my > 5 ? 0 : my)) - cy) * Math.min(1, dt * 1.5);
    cam.position.x = cx * .45; cam.position.y = cy * .28; cam.lookAt(cx * .12, cy * .08, -2);
    if ((look -= dt) < 0) { look = .12; findWords(); }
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
    if (wave && (wave.t += dt * .9) > 1) wave = null;
    mesh.instanceMatrix.needsUpdate = aG.needsUpdate = aF.needsUpdate = true; R.render(S, cam);
  };

  addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; mx = e.clientX / innerWidth * 2 - 1; my = 1 - e.clientY / innerHeight * 2; on = true; }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { on = false; });
  addEventListener('pointerdown', e => { if (!calm.matches) wave = { x: e.clientX / innerWidth * 2 - 1, y: 1 - e.clientY / innerHeight * 2, t: 0 }; }, { passive: true });
  addEventListener('resize', () => { size(); if (calm.matches) draw(3, .016); });
  addEventListener('look', () => { kind.forEach((c4, i) => tint.set(LOOK.cubes[c4], i * 3)); aT.needsUpdate = true; mat.uniforms.ice.value.set(...LOOK.ice); mat.uniforms.gold.value.set(...LOOK.gold); draw(performance.now() / 1000, .001); });

  /* one still picture for people who turned motion off; slower laptops get a lighter version */
  size(); draw(3, .016); let last = 0, slow = 0, frames = 0;
  const loop = n => { const ms = n - last; last = n; if (window.FlowOn !== false && !document.hidden && !calm.matches) { if (ms > 0 && ms < 250) { frames++; slow += ms > 30 ? 1 : 0; if (frames === 120) { if (slow > 70 && q > .55) { q *= .75; size(); } frames = slow = 0; } } draw(n / 1000, Math.min(.05, Math.max(.001, ms / 1000))); } requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
  window.Cubes = { q: () => q, glow, list: Q };
})();
