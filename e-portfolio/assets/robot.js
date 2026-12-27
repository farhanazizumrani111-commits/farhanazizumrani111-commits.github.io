/* The robot behind the first screen. Own design, made with code (shapes in robot-shape.js).
   It wakes up when the page opens, looks at the pointer, and sinks away when the page scrolls. */
window.makeRobot = async (canvas, opt = {}) => {
  const rest = opt.rest || (async () => {});
  const T = window.THREE, B = window.BOT; if (!T || !B) return null;
  let R = opt.renderer; if (!R) { try { R = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { return null; } }
  R.setClearColor(0, 0); R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.05;
  const S = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 60), C = h => new T.Color(h);

  /* ---------- shapes ---------- */
  const raw = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
  const shape = {}; const geo = n => {
    if (shape[n]) return shape[n]; const b = B[n], g = new T.BufferGeometry(), N = b.n, q = new Uint16Array(raw(b.p).buffer), m = new Int8Array(raw(b.m).buffer), pos = new Float32Array(N * 3), nor = new Int8Array(N * 3);
    for (let k = 0; k < 3; k++) { let v = 0; const w = (b.hi[k] - b.lo[k]) / 8191; for (let i = 0; i < N; i++) { v = (v + q[k * N + i]) & 65535; pos[i * 3 + k] = b.lo[k] + v * w; nor[i * 3 + k] = m[k * N + i]; } }
    const z = raw(b.i), ix = new Uint16Array(b.t * 3); let at = 0, last = 0; for (let i = 0; i < ix.length; i++) { let v = 0, s = 0, c; do { c = z[at++]; v |= (c & 127) << s; s += 7; } while (c & 128); last += v & 1 ? -(v + 1) / 2 : v / 2; ix[i] = last; }
    g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3, true)); g.setAttribute('shade', new T.BufferAttribute(raw(b.a), 1, true)); g.setIndex(new T.BufferAttribute(ix, 1)); g.computeBoundingSphere(); return shape[n] = g;
  };

  /* ---------- light: a dark studio with a few soft lamps ---------- */
  const room = new T.Scene(), lamp = (c, k, w, h, x, y, z) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: C(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m); return m; };
  const wall = new T.Mesh(new T.SphereGeometry(20, 24, 16), new T.MeshBasicMaterial({ color: C('#0b1a28'), side: T.BackSide })); room.add(wall);
  lamp('#e6ebee', .9, 9, 6, 0, 11, 7); lamp('#7dbdd2', 5.2, 5, 12, -11, 2, 1.4); lamp('#ffb873', 8, 3, 9, 11, 1, -1.6); lamp('#9fd3ea', 3, 12, 5, 0, 13, -2); lamp('#1d4a63', 1.6, 14, 5, 0, -10, 6);
  const pm = new T.PMREMGenerator(R);
  const key = new T.DirectionalLight('#dfeaf0', 1.05), rim = new T.DirectionalLight('#8cc6d8', 1.1), warm = new T.DirectionalLight('#ffb066', 3.0); key.position.set(-1.4, 5.6, 3.6); rim.position.set(-5, 1.0, .7); warm.position.set(5.4, 1.2, -1.1); S.add(key, rim, warm);

  /* ---------- materials ---------- */

  const UM = { time: { value: 0 }, glow: { value: C('#8fe3ff') }, power: { value: 1 }, low: { value: new T.Vector2(-3.7, -2.1) }, gold: { value: C('#d9b36c') }, dim: { value: new T.Vector3(-2, -1, 1) }, res: { value: 1 }, floor: { value: new T.Vector3(-3000, 1, .2) }, pale: { value: 0 }, see: { value: 1 }, built: { value: 99 }, wire: { value: 1 }, spark: { value: C('#e9b56a') }, rimc: { value: C('#4aa3c4').multiplyScalar(.55) } };
  const U = UM;
  const mat = (o, zone, U = UM) => {
    const m = new T.MeshStandardMaterial({ color: o.c, roughness: o.r, metalness: o.m, envMapIntensity: o.e ?? 1 });
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, { uT: U.time, uG: U.glow, uP: U.power, uL: U.low, uGold: U.gold, uD: U.dim, uR: U.res, uF: U.floor, uA: U.pale, uRim: U.rimc, uSee: U.see, uB: U.built, uK: U.spark });
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float shade;varying float vS;varying vec3 vO,vW;').replace('#include <begin_vertex>', `#include <begin_vertex>\nvS=${o.flat ? '1.' : 'shade'};vO=position;`).replace('#include <project_vertex>','#include <project_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying float vS;varying vec3 vO,vW;uniform float uT,uP;uniform float uSee,uB;uniform vec3 uK;uniform vec3 uG,uGold,uRim;uniform vec2 uL;uniform vec3 uD,uF;uniform float uA;uniform float uR;float gH=0.,gCut=0.,gGold=0.,gLit=0.,gDark=0.,gHair=0.;
float jd(vec3 o,vec2 j,vec2 d,float w){vec2 q=o.xy-j;return abs(q.x*d.y-q.y*d.x)<w?abs(dot(q,d)):9.;}
float cut(float d,float w){float f=fwidth(d)*1.4;w=max(w,f);return (1.-smoothstep(max(w*.45,w-f*1.6),w,abs(d)));}
vec3 bump(vec3 p,vec3 n,float h){vec3 a=dFdx(p),b=dFdy(p),r1=cross(b,n),r2=cross(n,a);float d=dot(a,r1);vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(d)*n-g);}`)
        .replace('#include <map_fragment>', `#include <map_fragment>\nvec3 o=vO;{${zone || ''}}\ndiffuseColor.rgb=mix(diffuseColor.rgb,vec3(.018,.024,.032),clamp(gDark,0.,1.));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.020,.019,.020)*(.35+1.5*gHair),smoothstep(.0,.75,gHair));diffuseColor.rgb*=1.-.85*gCut;diffuseColor.rgb=mix(diffuseColor.rgb,uGold,gGold);diffuseColor.rgb*=mix(.35,1.,vS);`)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.34,max(gDark,gGold));roughnessFactor=mix(roughnessFactor,.68,min(gHair*1.4,1.));')
        .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor=mix(metalnessFactor,1.,max(gDark*.85,gGold));')
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nfloat fine=length(fwidth(vO));normal=bump(-vViewPosition,normal,gH*(1.-smoothstep(.0050,.0120,fine)));')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=uG*gLit*uP;'+(o.rim?'{float fr=pow(1.-max(dot(normal,normalize(vViewPosition)),0.),3.2);totalEmissiveRadiance+=uRim*fr*vS*(1.-gDark)*(1.-.75*min(gHair*1.4,1.))'+(o.k||'')+';}':''))
        .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nfloat sh=pow(vS,2.6);reflectedLight.indirectDiffuse*=sh;reflectedLight.indirectSpecular*=sh;reflectedLight.directDiffuse*=mix(.22,1.,vS);reflectedLight.directSpecular*=mix(.2,1.,vS);float gr=1.-.82*clamp(gCut,0.,1.);reflectedLight.directSpecular*=gr;reflectedLight.indirectSpecular*=gr;')
        .replace('#include <dithering_fragment>', '#include <dithering_fragment>\nfloat al=uSee*smoothstep(uL.x,uL.y,vW.y);float dm=mix(uD.z,1.,smoothstep(uD.x,uD.y,gl_FragCoord.x/uR))*mix(uF.z,1.,smoothstep(uF.x,uF.x+uF.y,gl_FragCoord.y/uR));gl_FragColor.rgb*=mix(dm,1.,uA);al*=mix(1.,smoothstep(.2,1.,dm),uA);float bq=clamp((uB-vW.y)/.9,0.,1.);al*=step(fract(sin(dot(floor(gl_FragCoord.xy/(uR*2.)),vec2(12.9898,78.233)))*43758.5453)*.98+.01,bq);gl_FragColor=vec4((gl_FragColor.rgb+uK*(1.-bq)*.55)*al,al);');   /* uB: how high the sand has built the robot */
    };
    m.customProgramCacheKey = () => (zone || '') + (o.flat ? 1 : 0) + (o.rim ? 'r' : ''); return m;
  };
  const skin = { c: '#7f8385', r: .47, m: 0, e: .50, rim: 1 }, shell = { c: '#7a7f83', r: .46, m: .18, e: .75, rim: 1 }, dark = { c: '#121a22', r: .38, m: .92, e: 1.15 }, rubber = { c: '#0c1218', r: .55, m: .35, e: .9, flat: 1 };
  const headZone = `float ax=abs(o.x);
    float under=smoothstep(-.012,.012,-(o.y+1.02+.70*(o.z-.62)*step(o.z,.62)))*smoothstep(.74,.62,o.z);
    float bt=clamp((ax-.22)/.46,0.,1.);float ov=length(vec2(ax/.300,(o.y+.785)/.385));float bd=smoothstep(1.05,.93,ov)*smoothstep(-.425,-.455,o.y)*smoothstep(.30,.42,o.z);
    float jw=-.885+1.02*pow(clamp((ax-.16)/.52,0.,1.),1.5);bd=max(bd,smoothstep(.022,-.022,o.y-jw)*smoothstep(.16,.24,ax)*smoothstep(-.17,-.06,o.z)*smoothstep(.30,.10,o.y)*smoothstep(-1.24,-1.12,o.y));
    bd*=smoothstep(.94,1.08,length(vec2(ax/.205,(o.y+.662)/.074)))*smoothstep(.92,1.10,length(vec2(ax/.120,(o.y+.370)/.080)));
    float yb=.232-1.05*(ax-.36)*(ax-.36),th=.050-.030*smoothstep(.24,.56,ax);float br=smoothstep(1.12,.72,abs(o.y-yb+.003*sin(ax*120.))/th)*smoothstep(.085,.120,ax)*smoothstep(.575,.53,ax)*smoothstep(.30,.40,o.z);
    float hl=o.z>.42?.84-.10*smoothstep(.15,.5,ax):mix(.20,.74,smoothstep(-.05,.42,o.z));hl=mix(-.30,hl,smoothstep(-.42,-.14,o.z));float hr=smoothstep(-.02,.03,o.y-hl)*(1.-smoothstep(.720,.742,ax)*step(o.y,.235)*step(-.40,o.y));
    float fur=max(max(bd,br),hr);float st=.35;gHair=fur*(.55+.95*st);gDark=under*(1.-fur);gH=0.;
    float side=o.z-(.115+.20*smoothstep(-.15,-.95,o.y)+.10*smoothstep(.1,.62,o.y));float s2=cut(side,.0060)*step(.30,ax)*(1.-smoothstep(.3,.6,fur));
    float s3=cut(ax-.36-.10*(o.y+.1),.0055)*step(o.y,-.14)*step(.2,o.z)*(1.-smoothstep(.2,.5,fur))*step(-.42,o.y);
    gCut=s2*.75*(1.-under)+s3*0.;gH-=.006*gCut;`;
  const chestZone = `float ax=abs(o.x);float seam=(ax-.16)-.40*(o.y+3.05);float sw=max(.01,fwidth(seam));float plate=smoothstep(-sw,sw,seam);gDark=1.-plate;gGold=cut(seam,.015);
    float a=cut(ax-1.50+.10*(o.y+2.4),.014),b=cut(o.y+3.36-.26*(ax-.8)*(ax-.8),.014)*step(ax,1.50),c=cut(length(vec2(ax-2.03,(o.y+2.36)*.8))-.40,.012)*step(-.2,o.z);gCut=max(a,max(b,c))*plate;gH=-.012*gCut-.02*cut(seam,.04);
    `;
  const armZone = `float r=length(o.xz),m=9.;m=min(m,jd(o,vec2(-0.301,0.494),vec2(-0.151,0.989),0.103));m=min(m,jd(o,vec2(-0.345,0.780),vec2(-0.139,0.990),0.103));m=min(m,jd(o,vec2(-0.372,0.990),vec2(-0.120,0.993),0.103));m=min(m,jd(o,vec2(-0.099,0.545),vec2(-0.050,0.999),0.108));m=min(m,jd(o,vec2(-0.115,0.870),vec2(-0.043,0.999),0.108));m=min(m,jd(o,vec2(-0.124,1.115),vec2(-0.035,0.999),0.108));m=min(m,jd(o,vec2(0.104,0.515),vec2(0.059,0.998),0.103));m=min(m,jd(o,vec2(0.122,0.810),vec2(0.060,0.998),0.103));m=min(m,jd(o,vec2(0.136,1.040),vec2(0.060,0.998),0.103));m=min(m,jd(o,vec2(0.297,0.403),vec2(0.226,0.974),0.090));m=min(m,jd(o,vec2(0.345,0.610),vec2(0.234,0.972),0.090));m=min(m,jd(o,vec2(0.385,0.770),vec2(0.240,0.971),0.090));m=min(m,jd(o,vec2(-0.233,-0.263),vec2(-0.664,0.747),0.126));m=min(m,jd(o,vec2(-0.440,-0.030),vec2(-0.588,0.809),0.126));m=min(m,jd(o,vec2(-0.575,0.200),vec2(-0.462,0.887),0.126)); float hd=smoothstep(-.62,-.60,o.y);
    float band=(1.-smoothstep(.024,.029,m))*hd,edge=cut(m-.033,.005)*hd;
    float pc=length(o.xy-vec2(0.,.05)),f=smoothstep(.02,.05,o.z),an=atan(o.y-.05,o.x);float inner=smoothstep(-.02,.02,o.z)*smoothstep(.40,.37,o.y+.9*abs(o.x)*0.)*smoothstep(-.42,-.39,o.y)*smoothstep(.40,.36,length((o.xy-vec2(0.,.02))*vec2(1.05,.92)));
    float sg=step(.18,fract(an*8./6.2832+uT*.05)),s2=step(.5,fract(an*24./6.2832-uT*.08));gLit=(cut(pc-.150,.0105)*sg*.85+cut(pc-.108,.005)*.5+cut(pc-.186,.007)*s2*.4+(1.-smoothstep(.018,.028,pc))*.9)*f*smoothstep(.36,.30,abs(o.y-.05));
    float wrist=smoothstep(-.80,-.79,o.y)*smoothstep(-.50,-.51,o.y),elbow=smoothstep(-2.70,-2.69,o.y)*smoothstep(-2.20,-2.21,o.y),ring=cut(o.y+.80,.014)+cut(o.y+.50,.012)*(1.-inner)+cut(o.y+2.70,.016)+cut(o.y+2.20,.016)+cut(o.y+3.07,.030);
    float rib=cut(abs(fract(o.y*13.)-.5)-.25,.10)*max(wrist,elbow);gDark=max(max(band,inner*.92),max(wrist,elbow));gGold=min(ring,1.);
    float s1=cut(o.x-.13*sin((o.y+2.2)*2.2),.009)*step(-2.20,o.y)*step(o.y,-.80)*step(0.,o.z),s3=cut(abs(o.x)-.215,.009)*step(-2.05,o.y)*step(o.y,-.95)*step(o.z,.0),s4=cut(o.x-.10,.010)*step(o.y,-3.12),s5=cut(length(o.xy-vec2(-.02,.05))-.33,.008)*step(o.z,0.)*hd;
    gCut=max(max(edge,rib*.55),max(max(s1,s3),max(s4,s5)))*(1.-gGold);gH=-.010*gCut;gLit+=cut(o.x-.055,.007)*step(-1.75,o.y)*step(o.y,-1.10)*step(o.z,-.1)*1.6;`;
  const M = { head: mat(skin, headZone), ear: mat(skin, ''), torso: mat(shell, chestZone), arm: mat(shell, armZone), dark: mat({ ...dark, flat: 1 }), rubber: mat(rubber), cable: new T.ShaderMaterial({ uniforms: { color: { value: C('#0c1218') }, uL: U.low, uD: U.dim, uF: U.floor, uA: U.pale, uR: U.res, uSee: U.see, uW: U.wire }, vertexShader: 'varying vec3 n,w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader: `precision highp float;varying vec3 n,w;uniform vec3 color,uD,uF;uniform vec2 uL;uniform float uA,uR,uSee,uW;   /* simple light for the cables: much cheaper */
      void main(){vec3 N=normalize(n);float l=max(-N.x,0.),r=max(N.x,0.);vec3 c=color*(.35+.55*max(N.y*.3+N.z*.7,0.))+mix(vec3(.030,.120,.165)*l*l+vec3(.150,.070,.022)*r*r*r,vec3(.10)*N.z,uA);
      float dm=mix(uD.z,1.,smoothstep(uD.x,uD.y,gl_FragCoord.x/uR))*mix(uF.z,1.,smoothstep(uF.x,uF.x+uF.y,gl_FragCoord.y/uR)),al=uSee*uW*smoothstep(uL.x,uL.y,w.y)*mix(1.,smoothstep(.2,1.,dm),uA);gl_FragColor=vec4(c*mix(dm,1.,uA),1.);
      #include <colorspace_fragment>
      gl_FragColor=vec4(gl_FragColor.rgb*al,al);}` }), hair: mat({ c: '#1c1a1b', r: .46, m: .10, e: .9, rim: 1, k: '*.35' }), gold: mat({ c: '#d9b36c', r: .28, m: 1, e: 1.2, flat: 1 }) };
  const lit = k => { const m = new T.MeshBasicMaterial({ color: C('#8fe3ff'), toneMapped: false }); m.userData.k = k; lits.push(m); return m; }, lits = [];
  const add = (p, g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); p.add(o); return o; };

  /* ---------- body ---------- */
  const bot = new T.Group(), headG = new T.Group(), body = new T.Group(); S.add(bot); bot.add(body, headG);
  const PV = new T.Vector3(0, -.62, -.18); headG.position.copy(PV); const inH = new T.Group(); inH.position.copy(PV).negate(); headG.add(inH);
  add(inH, geo('head'), M.head).renderOrder = -3; add(body, geo('torso'), M.torso);
  /* eyes */
  const eyeMat = new T.ShaderMaterial({ uniforms: { g: U.glow, p: U.power, t: U.time, uSee: U.see, uB: U.built, uR: U.res }, transparent: false, vertexShader: 'varying vec3 o,n,e;varying float wy;void main(){o=normalize(position);wy=(modelMatrix*vec4(position,1.)).y;vec4 w=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);e=normalize(-w.xyz);gl_Position=projectionMatrix*w;}',
    fragmentShader: `precision highp float;varying vec3 o,n,e;varying float wy;uniform vec3 g;uniform float p,t,uSee,uB,uR;float b(float r,float a,float w){return 1.-smoothstep(w*.62,w,abs(r-a));}
      void main(){float r=acos(clamp(o.z,-1.,1.)),a=atan(o.y,o.x);vec3 N=normalize(n),V=normalize(e);float lid=smoothstep(.55,.05,o.y);
      vec3 c=vec3(.20,.225,.235)*(.35+.65*max(dot(N,normalize(vec3(-.3,.35,.9))),0.))*(1.-smoothstep(.55,1.05,r)*.6);
      float ir=1.-smoothstep(.365,.395,r);float ray=.65+.35*sin(a*23.+sin(a*7.)*2.);c=mix(c,mix(vec3(.030,.017,.009),vec3(.085,.046,.020),ray*smoothstep(.36,.16,r)),ir);c*=1.-.75*b(r,.385,.05);
      c=mix(c,vec3(.002),1.-smoothstep(.150,.170,r));c+=g*p*(b(r,.205,.040)*1.15+exp(-pow((r-.205)*11.,2.))*.22);c*=.45+.55*lid;
      vec3 q=reflect(-V,N);c+=vec3(.85,.95,1.)*smoothstep(.978,.992,dot(q,normalize(vec3(-.45,.55,.70))))*.8;gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
      gl_FragColor*=uSee*step(fract(sin(dot(floor(gl_FragCoord.xy/(uR*2.)),vec2(12.9898,78.233)))*43758.5453)*.98+.01,clamp((uB-wy)/.9,0.,1.));}` });
  const eyes = [-1, 1].map(s => add(inH, new T.SphereGeometry(.165, 44, 30), eyeMat, .300 * s, .040, .560));
  /* a soft light around the eyes */
  const dot = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.25, 'rgba(255,255,255,.38)'); r.addColorStop(.6, 'rgba(255,255,255,.07)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c); })();
  const flare = (p, s, k, x, y, z) => { const m = new T.SpriteMaterial({ map: dot, color: C('#8fe3ff'), blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: k }); m.userData.k = k; const o = new T.Sprite(m); o.scale.setScalar(s); o.position.set(x, y, z); p.add(o); flares.push(m); return o; }, flares = [];
  [-1, 1].forEach(s => flare(inH, .36, .20, .30 * s, .040, .80));
  /* ear parts */
  const disc = (r1, r2, h) => { const g = new T.CylinderGeometry(r1, r2, h, 56); g.rotateZ(-Math.PI / 2); return g; }, ring = (r, w) => { const g = new T.TorusGeometry(r, w, 14, 64); g.rotateY(Math.PI / 2); return g; };
  [-1, 1].forEach(s => { const e = new T.Group(); e.position.set(.722 * s, -.020, -.120); e.rotation.y = -.62 * s; e.scale.set(1.16 * s, 1.16, 1.16); inH.add(e); add(e, geo('ear'), M.ear); const p = new T.Group(); p.position.set(.012, -.030, .030); p.scale.setScalar(.62); e.add(p); add(p, disc(.052, .060, .05), M.dark); add(p, ring(.044, .006), M.gold, .028); add(p, ring(.026, .005), lit(1), .030); });
  /* hair, beard and eyebrows: many bent locks, made here so that nothing has to be loaded */
  geo('head'); await rest(); geo('torso'); await rest();
  const fur = await (async () => {
    let sd = 11; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647, V3 = (x, y, z) => new T.Vector3(x, y, z), many = opt.lite ? .6 : 1, pos = [], nor = [], sha = [], ix = [];
    /* one lock: a line of points with a flat, pointed body around it */
    const lock = (pts, ups, W, flat, K, root) => { const M = pts.length - 1, b0 = pos.length / 3, tone = .72 + .28 * rnd(); for (let k = 0; k <= M; k++) { const t = k / M, T1 = pts[Math.min(M, k + 1)].clone().sub(pts[Math.max(0, k - 1)]).normalize(), up = ups[k].clone().addScaledVector(T1, -ups[k].dot(T1)).normalize(), sv = V3().crossVectors(T1, up), w = W * Math.pow(Math.sin(Math.PI * Math.min(1, .16 + t * .84)), .75) + .0012; for (let j = 0; j < K; j++) { const g = j / K * Math.PI * 2, cs = Math.cos(g), sn = Math.sin(g), n = sv.clone().multiplyScalar(cs * flat).addScaledVector(up, sn).normalize(), p = pts[k].clone().addScaledVector(sv, cs * w).addScaledVector(up, sn * w * flat); pos.push(p.x, p.y, p.z); nor.push(n.x, n.y, n.z); sha.push(Math.min(1, root + (1 - root) * 1.1 * t * (sn > -.2 ? 1 : .35)) * tone); if (k < M) { const j1 = (j + 1) % K, A = b0 + k * K + j, B1 = b0 + k * K + j1; ix.push(A, A + K, B1, B1, A + K, B1 + K); } } } };
    /* hair on the head */
    const c = V3(0, .36, -.16), rr = V3(.745, .825, .965), crown = V3(.06, 1.2, -.62), onto = p => { const d = p.clone().sub(c).divide(rr).normalize(); return { p: d.clone().multiply(rr).add(c), n: d.clone().divide(rr).normalize() }; }, line = (z, ax) => z > .42 ? .80 - .12 * Math.min(1, ax / .5) : z > -.05 ? .20 + (z + .05) / .47 * .50 : -.34 + Math.max(0, (z + .42) / .37) * .54;
    { const g = new T.SphereGeometry(1, opt.lite ? 36 : 54, opt.lite ? 26 : 40), p = g.attributes.position, b0 = pos.length / 3, ok = [], sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }; for (let i = 0; i < p.count; i++) { const s = onto(V3(p.getX(i), p.getY(i), p.getZ(i)).multiply(rr).add(c)), h = s.p.y - line(s.p.z, Math.abs(s.p.x)), up = -.055 + sm(.0, .20, h) * (.073 + .110 * sm(.45, .95, s.p.y)), q = s.p.addScaledVector(s.n, up); pos.push(q.x, q.y, q.z); nor.push(s.n.x, s.n.y, s.n.z); sha.push(.28); ok.push(h > -.03); } const id = g.index.array; for (let i = 0; i < id.length; i += 3) if (ok[id[i]] && ok[id[i + 1]] && ok[id[i + 2]]) ix.push(b0 + id[i], b0 + id[i + 1], b0 + id[i + 2]); }
    const N = Math.round(560 * many), M = opt.lite ? 8 : 10; for (let i = 0; i < N; i++) { if (i % 90 === 89) await rest();
      const y = 1 - 1.62 * (i + .5) / N, r = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.39996 + rnd() * .5, s = onto(V3(Math.cos(a) * r, y, Math.sin(a) * r).multiply(rr).add(c)); if (s.p.y < line(s.p.z, Math.abs(s.p.x))) continue;
      const top = Math.max(0, Math.min(1, (s.p.y - .45) / .5)), front = Math.max(0, Math.min(1, (s.p.z - .1) / .5)), L = .40 + .34 * top + .18 * rnd() - .12 * front, W = (.044 + .036 * rnd()) / Math.sqrt(many), lift = .060 + .235 * top + .10 * rnd(), flick = (.02 + .14 * rnd()) * (1 - .4 * top), wave = (rnd() - .5) * .20, ph = rnd() * 6, turn = (rnd() - .5) * .8 + .6 * Math.sin(s.p.x * 4 + 1) * front;
      let q = s, dir = s.p.clone().sub(crown); dir.addScaledVector(s.n, -dir.dot(s.n)).normalize(); dir.applyAxisAngle(s.n, turn); const pts = [], ups = [];
      for (let k = 0; k <= M; k++) { const t = k / M, off = .012 + .085 * top * Math.min(1, t * 5) + lift * Math.pow(Math.sin(Math.PI * Math.min(1, t * .86 + .05)), .8) + flick * t * t, sideV = V3().crossVectors(q.n, dir).normalize(); pts.push(q.p.clone().addScaledVector(q.n, off).addScaledVector(sideV, wave * Math.sin(t * 5 + ph) * t)); ups.push(q.n.clone()); dir.applyAxisAngle(q.n, .14 * Math.sin(t * 6 + ph)); q = onto(q.p.clone().addScaledVector(dir, L / M)); dir.addScaledVector(q.n, -dir.dot(q.n)).normalize(); }
      { const ear = p => Math.abs(p.x) > .56 && p.z > -.46 && p.z < .62 && p.y < (p.z < .06 ? .345 : .235) && p.y > -.45, k = pts.findIndex(ear); if (k >= 0) { if (k < 4) continue; pts.length = ups.length = k; } }   /* the ears stay free */
      lock(pts, ups, W, .42, 5, .20);
    }
    await rest();
    /* beard and eyebrows: start on the skin itself */
    const g0 = geo('head'), gp = g0.attributes.position.array, gn = g0.attributes.normal.array, seen = new Set(), sst = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    for (let i = 0; i < gp.length; i += 3) { if (i % 18000 === 0) await rest();
      const x = gp[i], y = gp[i + 1], z = gp[i + 2], ax = Math.abs(x), n = V3(gn[i] / 127, gn[i + 1] / 127, gn[i + 2] / 127), t = Math.max(0, Math.min(1, (ax - .22) / .46)), ov = Math.hypot(ax / .300, (y + .785) / .385), jw = -.885 + 1.02 * Math.pow(Math.max(0, Math.min(1, (ax - .16) / .52)), 1.5), lips = Math.hypot(ax / .205, (y + .662) / .074), nose = Math.hypot(ax / .12, (y + .37) / .08);
      const side = y < jw + .010 && ax > .19 && z > (y > -.36 ? .055 : -.13) && y < .20 && ov > .95, bd = ((ov < .97 && y < -.447 && z > .34) || side) && lips > 1.22 && nose > 1.08 && y > -1.17, yb = .232 - 1.05 * (ax - .36) * (ax - .36), th = .050 - .030 * sst(.24, .56, ax), br = !bd && z > .35 && ax > .105 && ax < .545 && Math.abs(y - yb) < th * .8; if (!bd && !br) continue;
      const cell = (br ? .030 : side ? .043 : .050) / Math.min(1, Math.sqrt(many) + .15), id = Math.round(x / cell) + '_' + Math.round(y / cell) + '_' + Math.round(z / cell); if (seen.has(id)) continue; seen.add(id);
      const lipTop = -.662 + .088 * Math.sqrt(Math.max(0, 1 - (ax / .225) * (ax / .225))), free = y - lipTop; if (bd && ax < .215 && y > -.662 && free < .016) continue;   /* the lips stay free */
      const stache = bd && y > -.60 && ax < .27, s = x < 0 ? -1 : 1, d = br ? V3(s, .34 - (ax - .1) * 1.5, 0) : stache ? V3(s * (1.1 + ax * 3), -.62 - Math.max(0, ax - .16) * 9, .1) : V3(-x * .35, -1, .10 + .3 * z), L = Math.min((br ? .085 : stache ? .078 : side ? .072 + .03 * rnd() : .085 + .04 * rnd()) * (.8 + .4 * rnd()), stache && ax < .215 ? .030 + free * .85 : 9), Q = 4, pts = [], ups = [];
      d.addScaledVector(n, -d.dot(n)).normalize().applyAxisAngle(n, (rnd() - .5) * (br ? .4 : .8)); const curl = (rnd() - .5) * .9, p = V3(x, y, z).addScaledVector(n, -.006);
      for (let k = 0; k <= Q; k++) { const t2 = k / Q; pts.push(p.clone().addScaledVector(n, .006 + (br ? .014 : side ? .013 : .018) * Math.sin(Math.PI * Math.min(1, t2 * .8 + .06)))); ups.push(n); d.applyAxisAngle(n, curl / Q); p.addScaledVector(d, L / Q); }
      lock(pts, ups, (br ? .011 : side ? .0150 + .006 * rnd() : .016 + .007 * rnd()) / Math.sqrt(many), .5, 4, .42);
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('shade', new T.Float32BufferAttribute(sha, 1)); g.setIndex(ix); return g;
  })();
  add(inH, fur, M.hair).renderOrder = -4;   /* front parts first: hidden parts behind cost nothing */
  /* neck */
  const neck = new T.Group(); neck.position.set(0, -.8, -.16); body.add(neck);
  add(neck, new T.CylinderGeometry(.27, .30, 1.5, 32), M.rubber, 0, -.62, 0); for (let i = 0; i < 10; i++) { const g = new T.TorusGeometry(.295 + i * .008, .046, 12, 48); g.rotateX(Math.PI / 2); add(neck, g, M.dark, 0, -.08 - i * .112, 0); }
  { const pf = [[.47, -.02], [.50, .16], [.545, .20], [.60, .17], [.635, .02], [.70, -.16], [.80, -.30]].map(a => new T.Vector2(...a)); const c = add(body, new T.LatheGeometry(new T.SplineCurve(pf).getPoints(36), 72), M.dark, 0, -2.02, -.14); c.scale.set(1.12, 1.25, 1.03); M.dark.side = T.DoubleSide; const g = new T.TorusGeometry(.548, .017, 12, 72); g.rotateX(Math.PI / 2); { const o = add(body, g, M.gold, 0, -1.765, -.14); o.scale.set(1.12, 1.12, 1.03); } }
  const tube = (pts, r, m, p = body) => add(p, new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a => new T.Vector3(...a))), 40, r, 10), m);
  [-1, 1].forEach(s => {
    const rod = (x1, y1, z1, x2, y2, z2, r, m) => { const a = new T.Vector3(x1 * s, y1, z1), b = new T.Vector3(x2 * s, y2, z2), o = add(body, new T.CylinderGeometry(r, r, a.distanceTo(b), 18), m); o.position.copy(a).add(b).multiplyScalar(.5); o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), b.clone().sub(a).normalize()); return o; };
    rod(.34, -.70, .10, .40, -1.95, .16, .034, M.gold); rod(.355, -1.12, .115, .40, -1.98, .165, .062, M.dark);
    tube([[.42 * s, -.62, -.18], [.56 * s, -1.05, -.10], [.52 * s, -1.5, .0], [.62 * s, -2.0, .02]], .046, M.rubber); tube([[.36 * s, -.60, -.36], [.62 * s, -1.0, -.36], [.68 * s, -1.5, -.30], [.86 * s, -2.05, -.22]], .056, M.rubber); tube([[.18 * s, -.86, .16], [.24 * s, -1.25, .26], [.20 * s, -1.65, .24], [.26 * s, -2.02, .22]], .030, M.rubber);
  });
  /* arms: hand, wrist, elbow and upper arm are ONE smooth shape that bends with bones, so nothing looks broken */
  const WR = -.50, EL = -2.45, SH = -4.20, HJ = [[[-.290, .420, 0], [-.345, .780, 0], [-.372, .990, 0], [-.390, 1.150, 0]], [[-.095, .470, 0], [-.115, .870, 0], [-.124, 1.115, 0], [-.130, 1.290, 0]], [[.100, .440, 0], [.122, .810, 0], [.136, 1.040, 0], [.146, 1.210, 0]], [[.280, .330, 0], [.345, .610, 0], [.385, .770, 0], [.418, .905, 0]], [[-.200, -.300, .040], [-.440, -.030, .115], [-.575, .200, .135], [-.660, .385, .130]]].map(f => f.map(p => new T.Vector3(...p)));
  await rest();
  { const g = geo('arm'), P = g.attributes.position, n = P.count, si = new Uint8Array(n * 4), sw = new Float32Array(n * 4), p = new T.Vector3(), ab = new T.Vector3(), ap = new T.Vector3(), st = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    for (let i = 0; i < n; i++) { p.fromBufferAttribute(P, i); let best = 1e9, F = 0, U1 = -9, len = HJ[0]; if (p.y > WR) HJ.forEach((J, f) => { let u0 = 0; for (let k = 0; k < 3; k++) { ab.subVectors(J[k + 1], J[k]); const l = ab.length(); ap.subVectors(p, J[k]); const t = ap.dot(ab) / (l * l), tc = Math.max(k ? 0 : -9, Math.min(k < 2 ? 1 : 9, t)), d = ap.addScaledVector(ab, -Math.max(0, Math.min(1, t))).length(); if (d < best) { best = d; F = f; U1 = u0 + tc * l; len = J; } u0 += l; } });
      if (p.y < WR + .22 && !(F === 4 && U1 > .03)) { const h = st(WR - .22, WR + .20, p.y), up = 1 - st(EL - .34, EL + .02, p.y), f1 = st(EL - .02, EL + .34, p.y), mid = Math.max(0, 1 - up - f1), k = Math.max(0, Math.min(1, (p.y - EL - .36) / (WR - EL - .52)));
        const w = p.y < EL + .36 ? [[16, up], [17, mid], [18, f1], [19, 0]] : [[18, (1 - k) * (1 - h)], [19, k * (1 - h)], [0, h], [17, 0]]; const s = w.reduce((a, b) => a + b[1], 0) || 1; si.set(w.map(e => e[0]), i * 4); sw.set(w.map(e => e[1] / s), i * 4); continue; }
      const l0 = len[0].distanceTo(len[1]), l1 = len[1].distanceTo(len[2]), th = F === 4, b0 = th ? st(-.02, .26, U1) : st(-.10, .075, U1), b1 = Math.min(b0, st(l0 - .060, l0 + .060, U1)), b2 = Math.min(b1, st(l0 + l1 - .05, l0 + l1 + .05, U1)); si.set([0, 1 + F * 3, 2 + F * 3, 3 + F * 3], i * 4); sw.set([1 - b0, b0 - b1, b1 - b2, b2], i * 4); }
    g.setAttribute('skinIndex', new T.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(sw, 4)); }
  const arms = [-1, 1].map(s => { const a = { s, g: new T.Group() }, bone = (x, y, z) => { const b = new T.Bone(); b.position.set(x, y, z); return b; }; a.g.scale.x = s; bot.add(a.g);
    const Hb = bone(0, WR, 0), bones = [Hb], f = HJ.map((J, k) => { let parent = Hb, pq = new T.Quaternion(), pp = new T.Vector3(0, WR, 0); return [0, 1, 2].map(i => { const b = new T.Bone(), y = J[i + 1].clone().sub(J[i]).normalize(), z = (k === 4 ? new T.Vector3(.62, .10, .78) : new T.Vector3(0, 0, 1)); z.addScaledVector(y, -z.dot(y)).normalize(); const q = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3().crossVectors(y, z), y, z)); b.position.copy(J[i]).sub(pp).applyQuaternion(pq.clone().invert()); b.quaternion.copy(pq.clone().invert().multiply(q)); b.userData.rest = b.quaternion.clone(); parent.add(b); bones.push(b); parent = b; pq = q; pp = J[i]; return b; }); });
    const Ub = bone(0, SH, 0), Eb = bone(0, EL, 0), F1 = bone(0, EL, 0), F2 = bone(0, EL, 0); bones.push(Ub, Eb, F1, F2); const m = new T.SkinnedMesh(geo('arm'), M.arm); m.frustumCulled = false; m.add(Hb, Ub, Eb, F1, F2); a.g.add(m); a.g.updateMatrixWorld(true); m.bind(new T.Skeleton(bones)); Object.assign(a, { mesh: m, f, H: Hb, U: Ub, E: Eb, F1, F2 }); a.light = flare(Hb, 1.1, .16, 0, .55, .22); return a; });
  /* the ring that runs over the glass when a palm touches it */
  const waves = [0, 1, 2, 3].map(() => { const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending, uniforms: { c: U.glow, k: { value: 1 } }, vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'precision highp float;varying vec2 u;uniform vec3 c;uniform float k;void main(){float r=length(u),e=1.-k;float a=exp(-pow((r-k*.92)*(16.-8.*k),2.))*e*e*.55+exp(-pow((r-k*.55)*20.,2.))*e*e*e*.35;gl_FragColor=vec4(c*a,a*.25);}' }), o = new T.Mesh(new T.PlaneGeometry(3.2, 3.2), m); o.visible = false; o.renderOrder = 6; bot.add(o); return o; });
  /* cables that hang from the ceiling */
  const hang = new T.Group(); S.add(hang); const cables = [[-1.9, -2.6, .05], [-1.25, -1.7, .038], [-.62, -.9, .055], [.55, -1.2, .042], [1.15, -2.0, .058], [1.95, -1.8, .040], [2.7, -3.2, .05], [-2.8, -3.4, .045]].map(([x, z, r], i) => { const o = tube([[x * 1.02, 6, z], [x, 3, z], [x + .18 * Math.sin(i * 2.1), .8, z - .1], [x * .82, -1.2, z + .1], [x * .62, -2.6, -.7]], r, M.cable, hang); o.renderOrder = 2; o.userData.ph = i * 1.3; return o; });

  return { arms, waves, HJ, WR, EL, SH, T, R, S, cam, U, bot, headG, body, neck, eyes, hang, cables, lits, flares, M, geo, mat, shell, dark, room, dot, key, rim, warm, wall, env: () => { const o = S.environment; S.environment = pm.fromScene(room, .03).texture; o && o.dispose(); } };
};
