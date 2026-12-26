/* Me on the first screen: my real photo in an arch window with depth. Black and white, and the colour comes back where the pointer is. */
(() => {
  const box = document.querySelector('.me'); if (!box) return;
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, touch = matchMedia('(hover:none)').matches;
  let hide = true; /* the page always opens with the blurred photo */
  const c = document.createElement('canvas'); c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'Farhan Aziz Umrani'); const flat = box.innerHTML; box.innerHTML = '<span class="edge"></span>'; box.prepend(c);
  const api = portrait(c); if (!api) box.innerHTML = flat;
  /* a small button to show or blur the photo; a click on the photo does the same */
  const eye = document.createElement('button'); eye.type = 'button'; eye.className = 'eye';
  const mark = () => { eye.setAttribute('aria-pressed', !hide); eye.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>${hide ? '' : '<path d="M4 20L20 4"/>'}</svg>${hide ? 'Show photo' : 'Blur photo'}`; box.classList.toggle('blurred', hide); };
  eye.onclick = box.onclick = () => { hide = !hide; mark(); if (api && api.redraw) api.redraw(); }; mark(); box.after(eye);

  /* ---------- the living picture: my real photo in an arch, with depth ---------- */
  function portrait(canvas) {
    const T = window.THREE, D = window.ME_PHOTO; if (!T || !D) return null; let R; try { R = new T.WebGLRenderer({ canvas, antialias: true, alpha: true }); } catch (e) { return null; }
    R.outputColorSpace = T.LinearSRGBColorSpace; let ready = 0; const S = new T.Scene(), cam = new T.PerspectiveCamera(20, 1, .1, 20), room = new T.Group(); S.add(room);
    const tex = (u, mip) => { const t = new T.TextureLoader().load(u, () => { ready++; if (calm) frame(0); }); t.colorSpace = T.NoColorSpace; t.generateMipmaps = mip; t.minFilter = mip ? T.LinearMipmapLinearFilter : T.LinearFilter; t.anisotropy = mip ? 8 : 1; return t; };
    const PX = .847 / 700, U = { map: { value: tex(D.photo, true) }, dep: { value: tex(D.depth, false) }, bre: { value: 0 }, spot: { value: new T.Vector2(0, .05) }, blr: { value: hide ? 1 : 0 }, win: { value: new T.Vector4() } };
    const m = new T.ShaderMaterial({ transparent: true, uniforms: U,
      vertexShader: 'uniform sampler2D dep;uniform float bre;varying vec2 u;void main(){u=uv;float z=texture2D(dep,uv).r;vec3 p=position;float me=smoothstep(.36,.42,z)*(1.-smoothstep(.62,.72,z));p.z+=(z-.46)*.44;p.y+=bre*.0022*me;p.z+=bre*.004*me;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
      /* win: centre x, bottom, half width, height of the arch in pixels */
      fragmentShader: `uniform sampler2D map;uniform vec2 spot;uniform float blr;uniform vec4 win;varying vec2 u;void main(){vec2 q=gl_FragCoord.xy-vec2(win.x,win.y);float a=win.z,top=win.w-a,d;if(q.y>top)d=length(vec2(q.x,q.y-top))-a;else{float r=a*.13;vec2 k=vec2(abs(q.x)-a+r,r-q.y);d=length(max(k,0.))+min(max(k.x,k.y),0.)-r;}float al=1.-smoothstep(-1.,.6,d);if(al<.01)discard;
        /* black and white, and the colour comes back in the light */
        vec3 c=texture2D(map,u).rgb;if(blr>.004){vec3 b=vec3(0.);for(int i=0;i<20;i++){float f=float(i),k=sqrt((f+.5)/20.)*.062*blr,w=f*2.39996;b+=texture2D(map,u+vec2(cos(w),sin(w)*.85)*k,4.2*blr).rgb;}c=mix(c,b/20.,min(1.,blr*6.));}float g=smoothstep(.02,.82,pow(dot(c,vec3(.3,.59,.11)),.82));vec2 p=(q-vec2(0.,win.w*.5))/win.w-spot;float s=smoothstep(.12,.75,exp(-dot(p,p)*9.));
        c=mix(vec3(g)*.74,c*1.40,s);c*=1.-.26*smoothstep(-a*.5,0.,d);gl_FragColor=vec4(c,al);}` });
    room.add(new T.Mesh(new T.PlaneGeometry(784 * PX, 920 * PX, 196, 230), m));

    let set = false; const go = () => { set = true; if (calm) frame(0); }; if (R.compileAsync) Promise.race([R.compileAsync(S, cam), new Promise(r => setTimeout(r, 4000))]).then(go, go); else set = true;
    let on = true, last = 0, t = 0, px = 0, py = 0, x = 0, y = 0, sx = 0, sy = .05, nx = 0, ny = 0, near = false;
    const size = () => { const w = canvas.clientWidth || 460, h = canvas.clientHeight || 484, r = Math.min(devicePixelRatio || 1, 2), aw = Math.min(410, canvas.parentNode.clientWidth || w); R.setPixelRatio(r); R.setSize(w, h, false); cam.aspect = w / h; cam.position.z = .5 / Math.tan(cam.fov * Math.PI / 360); cam.updateProjectionMatrix(); U.win.value.set(w * r / 2, 1, aw * r / 2 - 1, h * r - 2); room.scale.setScalar(Math.max(1, aw / h / .847) * 1.62); room.position.y = -.012; };
    function frame(dt) {
      t += dt; if (ready < 2 || !set) return; const idle = touch || (!px && !py), gx = idle ? Math.sin(t * .5) * .75 : px, gy = idle ? Math.sin(t * .37) * .4 : py; x += (gx - x) * Math.min(1, dt * 3.6); y += (gy - y) * Math.min(1, dt * 3.6);
      room.rotation.set(-y * .085, x * .15, 0); U.bre.value = Math.sin(t * 1.6); sx += ((near ? nx : Math.sin(t * .5) * .13) - sx) * Math.min(1, dt * 5); sy += ((near ? ny : .05 + Math.sin(t * .37) * .07) - sy) * Math.min(1, dt * 5); U.spot.value.set(sx, sy); U.blr.value += ((hide ? 1 : 0) - U.blr.value) * (dt ? Math.min(1, dt * 5) : 1); 
      R.render(S, cam);
    }
    if (!touch) addEventListener('pointermove', e => { const r = canvas.getBoundingClientRect(); near = e.clientX > r.left && e.clientX < r.right && e.clientY > r.top - 40 && e.clientY < r.bottom + 40; nx = (e.clientX - r.left - r.width / 2) / r.height; ny = .5 - (e.clientY - r.top) / r.height; px = Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 2) / (innerWidth * .42))) || .001; py = Math.max(-1, Math.min(1, (r.top + r.height * .4 - e.clientY) / (innerHeight * .55))); }, { passive: true });
    size(); addEventListener('resize', () => { size(); frame(0); }); new IntersectionObserver(es => { on = es[0].isIntersecting; }).observe(canvas);
    if (calm) return { redraw: () => frame(0) };
    const loop = q => { const dt = Math.min(.05, Math.max(0, (q - last) / 1000)); last = q; if (on && !document.hidden) frame(dt); requestAnimationFrame(loop); }; requestAnimationFrame(loop);
    return {};
  }
})();
