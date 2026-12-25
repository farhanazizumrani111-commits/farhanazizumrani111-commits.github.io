/* The 12 programme outcomes: a moving picture for each one, cards that open, and a hand that shows visitors where to click.
   Also the short guide for the buttons of the 3D farm and the 3D boat. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, phone = () => matchMedia('(max-width:900px)').matches, low = () => matchMedia('(max-width:1199px) and (orientation:portrait)').matches, touch = matchMedia('(hover:none)').matches;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const HAND = '<svg viewBox="0 0 48 56" aria-hidden="true"><path d="M17 4c3.300 0 5 2.200 5 5v15l1.500.200c0-2.300 1.800-3.700 4-3.700 2 0 3.600 1.200 4 3.100.7-.5 1.600-.8 2.600-.8 2.300 0 4 1.400 4.300 3.600.6-.3 1.300-.5 2-.5 2.600 0 4.600 2 4.600 4.700V38c0 9-6 15-15 15h-3c-5.500 0-9-2-12-6L5.600 34.600c-1.700-2.300-1.300-4.900.7-6.200 1.900-1.200 4.100-.8 5.700 1V9c0-2.800 1.700-5 5-5z"/></svg>';

  /* ---------- small drawing helpers ---------- */
  const an = (n, d, w = 0, e = 'ease-in-out') => `style="animation:${n} ${d}s ${w}s infinite ${e}"`;
  const on = (path, d, w = 0, n = 'po-go', e = 'linear') => `style="offset-path:path('${path}');animation:${n} ${d}s ${w}s infinite ${e}"`;
  const dot = (path, d, w, r = 5) => `<circle class="fa trk" r="${r}" ${on(path, d, w)}/>`;
  const man = (x, y, c = '') => `<g class="${c}"><circle cx="${x}" cy="${y - 10}" r="10"/><path d="M${x - 18} ${y + 20}c2-21 34-21 36 0"/></g>`;

  const grid = () => { let s = ''; for (let r = 0; r < 3; r++) s += `<path class="lo" d="M60 ${45 + r * 45}H260"/>`; for (let c = 0; c < 6; c++) s += `<path class="lo" d="M${60 + c * 40} 45V135"/>`; for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) if (!(r === 1 && c === 4)) s += `<circle class="fi" cx="${60 + c * 40}" cy="${45 + r * 45}" r="5"/>`; return s; };
  const rays = [...Array(8)].map((_, i) => { const a = i * Math.PI / 4, f = k => (252 + Math.cos(a) * k).toFixed(1) + ' ' + (46 + Math.sin(a) * k).toFixed(1); return `M${f(23)}L${f(32)}`; }).join('');
  const LOOP = 'M70 76V44H250V140H70Z', CUBE = 'M160 34L222 66V128L160 160L98 128V66Z', TRI = 'M160 62L226 126H94Z';

  const SCENE = [
    /* 1 a working circuit */
    `<path d="M70 74V44H122l7-13 13 26 13-26 13 26 13-26 10 13H250V66M250 114V140H70V98"/><path class="a" stroke-width="5" d="M52 80H88"/><path class="a" d="M61 93H79"/><circle class="a fg" cx="250" cy="90" r="24" ${an('po-glow', 2.4)}/><path d="M238 97l6-15 6 13 6-13 6 15"/><path class="a" ${an('po-glow', 2.4)} d="M284 90h12M279 70l10-7M279 110l10 7"/>${[0, 1, 2, 3, 4].map(i => dot(LOOP, 5, -i)).join('')}<text x="160" y="106">P = V x I</text>`,
    /* 2 finding the one bad part */
    `${grid()}<circle class="a fa" cx="220" cy="90" r="8"/><circle class="a" cx="220" cy="90" r="14" ${an('po-ring', 2)}/><g class="vb" ${an('po-seek', 7)}><circle class="lens" cx="220" cy="90" r="29"/><path stroke-width="7" d="M242 112L266 138"/></g>`,
    /* 3 a design being drawn */
    `<path class="lo" d="M40 30V170M80 30V170M120 30V170M200 30V170M240 30V170M280 30V170M30 50H290M30 90H290M30 130H290"/><path class="dr" pathLength="1" ${an('po-draw', 6)} d="M160 34L222 66V128L160 160L98 128V66L160 34M98 66L160 98L222 66M160 98V160"/><path class="a" d="M244 66V128M238 66h12M238 128h12"/><g class="trk" ${on(CUBE, 6, 0, 'po-trace', 'ease-in-out')}><path class="a pen" d="M0 0L7-15 32-50 45-41 19-6Z"/></g>`,
    /* 4 test results that show a pattern */
    `<path d="M62 28V148H268"/><path class="lo" stroke-dasharray="3 9" d="M62 84H268"/><path class="a dr" pathLength="1" ${an('po-draw', 5)} d="M78 134L258 40"/>${[[84, 126], [108, 120], [132, 100], [156, 98], [180, 76], [204, 74], [228, 50], [250, 48]].map(([x, y], i) => `<circle class="fi fb" cx="${x}" cy="${y}" r="7" ${an('po-pop', 5, i * .2)}/>`).join('')}`,
    /* 5 a chip that talks to the machines */
    `<path class="lo" d="M112 68H70V40M112 112H66V142M208 68H250V38M208 112H254V142"/>${[[70, 30], [66, 152], [250, 28], [254, 152]].map(([x, y], i) => `<circle class="fi" cx="${x}" cy="${y}" r="12" ${an('po-beat', 2.4, i * .3)}/>`).join('')}<path d="M138 52V41M160 52V41M182 52V41M138 128v11M160 128v11M182 128v11M122 68H111M122 90H111M122 112H111M198 68h11M198 90h11M198 112h11"/><rect class="fi" x="122" y="52" width="76" height="76" rx="13"/><rect class="a" x="138" y="68" width="44" height="44" rx="8" ${an('po-glow', 2.4)}/><text x="160" y="98">AI</text>${dot('M70 40V68H112', 2.4, 0)}${dot('M66 142V112H112', 2.4, -.6)}${dot('M208 68H250V38', 2.4, -1.2)}${dot('M208 112H254V142', 2.4, -1.8)}`,
    /* 6 people come first */
    `<path class="a fg fb" ${an('po-beat', 3)} d="M160 18L228 42V92C228 130 198 153 160 167C122 153 92 130 92 92V42Z"/>${man(160, 90)}<g ${an('po-bob', 3)}>${man(56, 122, 'mid')}</g><g ${an('po-bob', 3, -1.5)}>${man(264, 122, 'mid')}</g>`,
    /* 7 a plant that grows with the sun */
    `<path d="M50 152H270"/><path d="M160 152V74" class="dr" pathLength="1" ${an('po-draw', 6)}/><path class="fi leaf r" ${an('po-leaf', 6, .5)} d="M160 128c-26 2-40-12-42-30 26-1 40 12 42 30z"/><path class="fi leaf l" ${an('po-leaf', 6, .9)} d="M160 108c26 2 40-12 42-30-26-1-40 12-42 30z"/><path class="fi leaf b" ${an('po-leaf', 6, 1.3)} d="M160 78c-17-11-17-30 0-46 17 16 17 35 0 46z"/><circle class="a fg" cx="252" cy="46" r="15"/><path class="a sun" ${an('po-spin', 14, 0, 'linear')} d="${rays}"/><path d="M56 146L66 112H118L108 146ZM61 129H113M92 112L82 146"/>`,
    /* 8 good and bad results get the same weight */
    `<path d="M160 44V148M126 150H194"/><path class="mid2" ${an('po-weigh', 6)} d="M88 48H232"/><circle class="a fa" cx="160" cy="48" r="6"/><g ${an('po-down', 6)}><path d="M88 48L64 106M88 48L112 106"/><path class="fi" d="M58 106a30 20 0 0 0 60 0z"/><path class="a" d="M76 92l9 9 16-18"/></g><g ${an('po-up', 6)}><path d="M232 48L208 106M232 48L256 106"/><path class="fi" d="M202 106a30 20 0 0 0 60 0z"/><path class="a" d="M223 84l18 17M241 84l-18 17"/></g>`,
    /* 9 three people, one goal */
    `<path class="lo" d="${TRI}"/>${dot(TRI, 4.5, 0, 6)}${dot(TRI, 4.5, -1.5, 6)}${dot(TRI, 4.5, -3, 6)}<g ${an('po-bob', 3)}>${man(160, 36)}</g><g ${an('po-bob', 3, -1)}>${man(72, 128)}</g><g ${an('po-bob', 3, -2)}>${man(248, 128)}</g><g class="fb" ${an('po-beat', 2.2)}><circle class="a fg" cx="160" cy="104" r="17"/><path class="a" d="M152 104l6 6 11-12"/></g>`,
    /* 10 hard words become easy words */
    `<g class="fb bl" ${an('po-say', 6)}><path class="fi" d="M54 26H152a14 14 0 0 1 14 14V68a14 14 0 0 1-14 14H84L62 100V82H54a14 14 0 0 1-14-14V40a14 14 0 0 1 14-14z"/><text class="s" x="103" y="61">I = 0.02 A</text></g><g class="fb br" ${an('po-say', 6, 1.1)}><path class="a fg" d="M136 92H274a14 14 0 0 1 14 14V134a14 14 0 0 1-14 14H264V166L240 148H136a14 14 0 0 1-14-14V106a14 14 0 0 1 14-14z"/><text class="s" x="205" y="126">The pump is dry</text></g>`,
    /* 11 time and money */
    `<path d="M44 150H232"/>${[[46, 40, 72], [84, 66, 90], [126, 92, 70], [170, 118, 56]].map(([x, y, w], i) => `<rect class="${i === 1 ? 'a fg' : 'fi'} lf" x="${x}" y="${y}" width="${w}" height="16" rx="8" ${an('po-grow', 6, i * .45)}/>`).join('')}<path class="a" stroke-dasharray="2 8" ${an('po-sweep', 6)} d="M228 30V150"/>${[142, 129, 116, 103].map((y, i) => `<g ${an('po-coin', 6, 1 + i * .4)}><path class="a coin" d="M250 ${y}v7a22 8 0 0 0 44 0v-7"/><ellipse class="a coin" cx="272" cy="${y}" rx="22" ry="8"/></g>`).join('')}`,
    /* 12 always one step higher */
    `<rect class="fi" x="50" y="128" width="56" height="24" rx="4"/><rect class="fi" x="106" y="104" width="54" height="48" rx="4"/><rect class="fi" x="160" y="80" width="54" height="72" rx="4"/><rect class="fi" x="214" y="56" width="54" height="96" rx="4"/><path class="lo" d="M62 128v24M118 104v48M172 80v72M226 56v96"/><circle class="a fa trk" r="9" ${on('M78 118Q92 66 133 94Q148 42 187 70Q202 18 241 46', 5, 0, 'po-hop', 'ease-in-out')}/><path class="a fg star" ${an('po-star', 5)} d="M288 14l4.700 9.500 10.500 1.500-7.600 7.400 1.800 10.400-9.400-4.900-9.400 4.900 1.800-10.400-7.600-7.400 10.500-1.500z"/>`
  ];
  const pic = i => `<svg class="sc" viewBox="0 0 320 180" aria-hidden="true">${SCENE[i]}</svg>`;

  const MEAN = [
    'Use maths, science and engineering basics to solve real problems.',
    'Study a difficult problem, find the cause and explain it.',
    'Design something that people need and that is safe to use.',
    'Plan tests, collect data and make a fair conclusion.',
    'Choose the right modern tools, and know their limits.',
    'Think about safety, health, law and people in every engineering job.',
    'Know how engineering affects nature, now and later.',
    'Be honest and follow the rules of the profession.',
    'Work well alone, in a team and as a leader.',
    'Explain engineering clearly to anyone.',
    'Plan the time, the money and the people of a project.',
    'Keep learning by myself for my whole career.'
  ];
  /* score, what I did, what it taught me, what is next */
  const PO = [
    ['Engineering knowledge', .75, 'I used basic electrical theory to calculate the electricity use and the monthly bill of 19 farm machines. My calculation matched all 11 lines of a real TNB bill.', 'Theory is only useful when I check it against a real number.', 'This is one of my two lowest scores. I will go back to the basics of power and electronics, and learn how chips are made.'],
    ['Problem analysis', .67, 'Before I designed my farm system, I studied the hub circuit by circuit and found five separate problems to solve.', 'My first guess can be wrong. When some plugs would not connect, the real cause was a limit in the Wi-Fi box of the farm.', 'This is my lowest score. I will write down every possible cause and test them one by one.'],
    ['Design of solutions', 1, 'I designed a system that saves its data on the device first, so it keeps working without the internet.', 'A good design starts with the question: what happens when something fails?', 'I will test my design at a second place with different machines.'],
    ['Investigation', 1, 'I planned eight tests for my final year project, with real faults, simulated faults and planned internet cuts.', 'A fair test must also be able to show that I am wrong.', 'I will plan longer tests, because some of my results come from only a few days.'],
    ['Modern tool usage', 1, 'I worked with a Raspberry Pi, Node.js, TensorFlow, Flutter, MATLAB, LabVIEW and SOLIDWORKS.', 'I choose a tool because it fits the job, not because it is new. I said no to a stronger computer that my project did not need.', 'I will learn more about simulation and chip packaging.'],
    ['The engineer and society', 1, 'My system was made for small farms that cannot pay for an industrial system. It costs about RM 67 for each machine.', 'Safety comes first. The AI can switch a machine off, but only a person can switch it on again after a fault.', 'I will learn the safety rules of my own country before I work there.'],
    ['Environment and sustainability', 1, 'My system saves about 17.7 kWh of electricity a day at the farm. The W.A.V.E boat checks water with solar energy and no fuel.', 'Energy that is not used does not have to be made. Saving comes before generating.', 'I will measure the saving over a longer time to be sure of it.'],
    ['Ethics', 1, 'I planned a restart that took my system offline for about three hours. I wrote the mistake in my report and explained it.', 'People can only trust my good results if I also show the bad ones.', 'I will follow my own rule: check what depends on a change, make a backup, and watch the test.'],
    ['Individual and team work', 1, 'In our boat team of three I did the AI and the wiring. My teammates needed my wiring plan and my model before they could finish. At my internship I planned my tests with the farming team.', 'We shared early drafts in the first week, so nobody had to wait for a perfect version.', 'I will ask for feedback earlier, and give it earlier too.'],
    ['Communication', 1, 'I built a dashboard that explains each alert in plain words, and a short video that tells the story of my project in 3D.', 'If a farm worker understands it, an engineer will too.', 'I will practise presenting to people who are not engineers.'],
    ['Project management and finance', 1, 'I planned my final year project with a Gantt chart and kept the parts at RM 1,266. Our boat cost about RM 1,124. At my internship I also wrote a profit and loss report for the salad sales.', 'Buying one plug and testing it first was cheaper than buying sixteen wrong ones.', 'I will add more time for testing and for late deliveries.'],
    ['Lifelong learning', 1, 'I learned Linux, networking, Node.js, Flutter and AI during my internship and final year project, and visited the IEMT 2026 conference to see the chip industry.', 'My degree is only the beginning. The tools I use today will change.', 'I will learn how chips are made, and review what I learned every three months.']
  ];

  /* ---------- cards and panel ---------- */
  /* the numbers of the module document (December 2025): it has 11 programme learning outcomes, sustainability is part of number 6 */
  const PLO = [1, 2, 3, 4, 5, 6, 6, 7, 8, 9, 10, 11];
  const root = $('#po'), word = touch ? 'Tap' : 'Click';
  root.innerHTML = `<div class="ask"><span class="tapper">${HAND}</span><p><b>${word} any card.</b> It opens below and shows what the outcome means, what I did and what I learned.</p><button class="b tour" type="button">Play all 12</button></div>
    <div class="tiles" role="tablist" aria-label="The 12 programme outcomes">${PO.map(([n, v], i) => `<button type="button" role="tab" class="tile" id="pot${i}" aria-controls="popanel" aria-selected="false" tabindex="-1">${pic(i)}<span class="no">PO${i + 1}<small>PLO${PLO[i]}</small></span><strong>${n}</strong><span class="sco${v < 1 ? ' lowr' : ''}">${v.toFixed(2)}</span><i class="open" aria-hidden="true"></i></button>`).join('')}</div>
    <div class="g panel" id="popanel" role="tabpanel" tabindex="-1"></div>`;
  const tiles = $$('.tile', root), panel = $('#popanel'), wrap = $('.tiles', root), tour = $('.tour', root); let cur = -1, touched = false, timer = 0, raf = 0;

  const place = () => { if (phone()) { const cols = getComputedStyle(wrap).gridTemplateColumns.split(' ').length, last = Math.min(tiles.length - 1, Math.floor(cur / cols) * cols + cols - 1); if (tiles[last].nextElementSibling !== panel) tiles[last].after(panel); } else if (wrap.nextElementSibling !== panel) wrap.after(panel); const t = tiles[cur].getBoundingClientRect(), p = panel.getBoundingClientRect(); panel.style.setProperty('--ax', Math.round(t.left + t.width / 2 - p.left) + 'px'); };
  const pick = (i, focus) => {
    if (i === cur) return; cur = i; const [n, v, a, b, c] = PO[i], nx = (i + 1) % 12, pv = (i + 11) % 12;
    tiles.forEach((t, k) => { t.classList.toggle('sel', k === i); t.classList.toggle('play', k === i); t.setAttribute('aria-selected', k === i); t.tabIndex = k === i ? 0 : -1; });
    panel.setAttribute('aria-labelledby', 'pot' + i);
    panel.innerHTML = `<div class="show play">${pic(i)}<div class="ring${v < 1 ? ' lowr' : ''}"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="43"/><circle class="val" cx="50" cy="50" r="43" pathLength="100" style="--to:${100 - v * 100}"/></svg><b>${v.toFixed(2)}</b><span>my score</span></div></div>
      <div class="tell"><p class="tag">PO${i + 1} <small>(PLO${PLO[i]})</small></p><h3>${n}</h3><p class="big">${MEAN[i]}</p><div class="in"><div><h4>What I did</h4><p>${a}</p></div><div><h4>What it taught me</h4><p>${b}</p></div><div><h4>What I will do next</h4><p>${c}</p></div></div>
      <div class="step2"><button type="button" class="b" data-go="${pv}">Back</button><button type="button" class="b" data-go="${nx}">Next: ${PO[nx][0]}</button></div></div>`;
    place(); if (focus) tiles[i].focus({ preventScroll: true });
    if (!calm) { const el = $('.ring b', panel), t0 = performance.now(); cancelAnimationFrame(raf); const f = t => { const k = Math.min(1, Math.max(0, (t - t0) / 1300)); el.textContent = (v * (1 - Math.pow(1 - k, 3))).toFixed(2); if (k < 1) raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); }
  };
  const stop = () => { clearInterval(timer); timer = 0; tour.textContent = 'Play all 12'; };
  const see = el => { const r = el.getBoundingClientRect(); if (r.top < 90 || r.top > innerHeight * .75) scrollBy({ top: r.top - 100, behavior: calm ? 'instant' : 'smooth' }); };
  tiles.forEach((t, i) => { t.onclick = () => { touched = true; stop(); pick(i); if (phone()) setTimeout(() => see(t), 60); else { const r = panel.getBoundingClientRect(); if (r.bottom > innerHeight + 60) scrollBy({ top: Math.min(r.bottom - innerHeight + 24, tiles[i].getBoundingClientRect().top - 90), behavior: calm ? 'instant' : 'smooth' }); } }; if (!touch) { t.onpointerenter = () => t.classList.add('play'); t.onpointerleave = () => i !== cur && t.classList.remove('play'); } });
  wrap.addEventListener('keydown', e => { const k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: 11, ArrowUp: 11 }[e.key]; if (!k || !e.target.closest('.tile')) return; e.preventDefault(); touched = true; stop(); pick((cur + k) % 12, true); });
  root.addEventListener('click', e => { const g = e.target.closest('[data-go]'); if (!g) return; touched = true; stop(); pick(+g.dataset.go); if (phone()) see(tiles[cur]); });
  tour.onclick = () => { touched = true; if (timer) return stop(); tour.textContent = 'Stop'; pick((cur + 1) % 12); let n = 1; timer = setInterval(() => { if (++n > 12) return stop(); pick((cur + 1) % 12); }, 6500); };
  addEventListener('resize', () => cur >= 0 && place()); pick(0);

  /* ---------- the hand ---------- */
  const hand = document.createElement('div'); hand.className = 'hand'; hand.innerHTML = HAND + '<i></i>'; hand.setAttribute('aria-hidden', 'true');
  const tip = document.createElement('div'); tip.className = 'tip'; tip.setAttribute('role', 'status');
  const moveHand = async (host, x, y, ms) => { if (hand.parentNode !== host) { hand.style.transition = 'none'; host.append(hand); } hand.style.transition = `transform ${ms}ms cubic-bezier(.3,.7,.2,1),opacity .35s`; void hand.offsetWidth; hand.style.opacity = 1; hand.style.transform = `translate(${x}px,${y}px)`; await wait(ms + 40); };
  const tapHand = async () => { hand.classList.add('press'); await wait(260); hand.classList.remove('press'); };

  /* once: the hand opens a card, so everybody sees that the cards can be clicked */
  if (!calm) new IntersectionObserver((es, o) => es.forEach(async e => {
    if (!e.isIntersecting || touched) return; o.disconnect(); await wait(900); if (touched) return;
    const i = phone() ? 1 : 2, H = root.getBoundingClientRect(), r = tiles[i].getBoundingClientRect(); hand.style.transform = `translate(${r.left - H.left + r.width * .9}px,${r.bottom - H.top + 150}px)`; hand.style.opacity = 0; root.append(hand);
    await moveHand(root, r.left - H.left + r.width * .5, r.top - H.top + r.height * .55, 1300); if (touched) { hand.style.opacity = 0; return; } await tapHand(); pick(i); await wait(900); hand.style.opacity = 0;
  }), { threshold: .35 }).observe(wrap);
  /* one small picture after another moves, to invite a click */
  if (!calm) { let seen = false, k = 3; new IntersectionObserver(es => { seen = es[0].isIntersecting; }).observe(wrap); setInterval(() => { if (!seen || document.hidden) return; const old = tiles[k]; if (k !== cur && !old.matches(':hover')) old.classList.remove('play'); k = (k + 1) % 12; tiles[k].classList.add('play'); }, 2600); }

  /* ---------- what I can do: a moving picture for each skill ---------- */
  const spin = (x, y, d) => `style="transform-box:view-box;transform-origin:${x}px ${y}px;animation:po-spin ${d}s 0s infinite linear"`;
  const DO = [
    `<path class="lo" d="M68 36H100V78H132M68 90H132M68 144H100V102H132M188 90H226"/><circle class="fi" cx="46" cy="36" r="22"/><path ${spin(46, 36, 3)} d="M46 36c-4-9 3-15 9-12 0 7-4 11-9 12zM46 36c10 0 14 8 10 13-7-2-10-7-10-13zM46 36c-6 8-15 7-17 1 6-4 12-4 17-1z"/><circle class="a fg" cx="46" cy="90" r="22" ${an('po-glow', 2.4)}/><path d="M37 96l4-11 5 9 5-9 4 11"/><rect class="fi" x="25" y="126" width="43" height="19" rx="6"/><path class="a" ${an('po-glow', 1.8)} d="M34 153q4 5 0 11M46 153q4 5 0 11M58 153q4 5 0 11"/><path d="M146 62V51M160 62V51M174 62V51M146 118v11M160 118v11M174 118v11"/><rect class="fi" x="132" y="62" width="56" height="56" rx="11"/><rect class="a" x="146" y="76" width="28" height="28" rx="6" ${an('po-beat', 2)}/><rect class="fi" x="226" y="46" width="74" height="60" rx="8"/><path d="M263 106v16M246 122h34"/>${[0, 1, 2].map(i => `<rect class="${i === 1 ? 'a fg' : 'fi'} up" x="${238 + i * 18}" y="${[76, 62, 70][i]}" width="11" height="${[20, 34, 26][i]}" rx="3" ${an('po-up2', 3, i * .3)}/>`).join('')}${dot('M68 36H100V78H132', 2.2, 0)}${dot('M68 90H132', 1.6, -.5)}${dot('M68 144H100V102H132', 2.2, -1.1)}${dot('M188 90H226', 1.1, 0)}`,
    `<path d="M112 22V10M144 22V10M176 22V10M208 22V10M112 158v12M144 158v12M176 158v12M208 158v12M84 50H72M84 90H72M84 130H72M236 50h12M236 90h12M236 130h12"/><rect class="fi" x="84" y="22" width="152" height="136" rx="20"/><path class="lo" d="M116 54L160 40M116 54L160 74M116 54L160 108M116 90L160 40M116 90L160 74M116 90L160 108M116 90L160 142M116 126L160 74M116 126L160 108M116 126L160 142M160 40L204 70M160 74L204 70M160 108L204 70M160 40L204 112M160 74L204 112M160 108L204 112M160 142L204 112"/>${[[116, 54], [116, 90], [116, 126], [160, 40], [160, 74], [160, 108], [160, 142]].map(([x, y], i) => `<circle class="fi" cx="${x}" cy="${y}" r="9" ${an('po-beat', 2.2, i * .16)}/>`).join('')}<circle class="fi" cx="204" cy="112" r="11"/><circle class="a fg" cx="204" cy="70" r="13" ${an('po-beat', 1.6)}/><path class="a" d="M198 70l4 5 8-10"/>${dot('M116 54L160 74L204 70', 1.8, 0, 4)}${dot('M116 90L160 40L204 70', 1.8, -.6, 4)}${dot('M116 126L160 108L204 70', 1.8, -1.2, 4)}`,
    `<rect class="fi" x="30" y="58" width="54" height="68" rx="9"/><path d="M44 58v-9h26v9"/><path class="a" d="M60 72L48 94h18L54 114"/><path class="a" stroke-width="8" opacity=".35" d="M84 78H150V46H232"/><path class="a" d="M84 78H150V46H232"/><path d="M84 108H150V136H240"/><path class="lo" stroke-dasharray="3 9" d="M108 93H292"/><circle class="a fg" cx="256" cy="46" r="25"/><path class="a" stroke-width="4" ${spin(256, 46, 1.6)} d="M256 46V30M256 46L270 54M256 46L242 54"/><rect class="fi" x="240" y="112" width="36" height="50" rx="9"/><path ${an('po-bob', 2)} d="M258 122c8 10 10 14 10 18a10 10 0 0 1-20 0c0-4 2-8 10-18z"/>${dot('M84 78H150V46H232', 1.3, 0, 6)}${dot('M84 78H150V46H232', 1.3, -.65, 6)}<circle class="fw trk" r="4" ${on('M240 136H150V108H84', 3, 0)}/><circle class="fw trk" r="4" ${on('M240 136H150V108H84', 3, -1.5)}/>`,
    `<rect class="fi" x="42" y="18" width="212" height="126" rx="13"/><path d="M148 144v18M118 162h60"/><path stroke-width="6" class="lo" d="M66 104a40 40 0 0 1 80 0"/><path class="a" stroke-width="4" style="transform-box:view-box;transform-origin:106px 104px;animation:po-needle 5s 0s infinite ease-in-out" d="M106 104L132 80"/><circle class="a fa" cx="106" cy="104" r="5"/><path d="M66 122h80"/>${[0, 1, 2, 3].map(i => `<rect class="fi up" x="${168 + i * 18}" y="${[92, 74, 84, 64][i]}" width="11" height="${[30, 48, 38, 58][i]}" rx="3" ${an('po-up2', 5, i * .25)}/>`).join('')}<g class="fb bl" ${an('po-say', 5, .4)}><path class="a fg2" d="M178 8H296a12 12 0 0 1 12 12V38a12 12 0 0 1-12 12H204l-14 14V50h-12a12 12 0 0 1-12-12V20a12 12 0 0 1 12-12z"/><text class="s" x="237" y="35">The pump is dry</text></g>`,
    `<g ${an('po-bob', 3)}>${man(78, 104)}<path class="a fg" ${an('po-beat', 2.4)} d="M78 74c-13-3-17-14-15-24 12 1 18 11 15 24zM78 74c3-13 12-18 22-16-2 11-11 17-22 16z"/></g><g ${an('po-bob', 3, -1.5)}>${man(242, 104)}<rect class="fi" x="219" y="46" width="46" height="30" rx="5"/><path d="M212 80h60M232 58l-6 5 6 5M252 58l6 5-6 5"/></g><path class="lo" d="M104 92Q160 46 216 92M104 116Q160 162 216 116"/>${dot('M104 92Q160 46 216 92', 2.2, 0)}<circle class="fw trk" r="5" ${on('M216 116Q160 162 104 116', 2.2, -1)}/><g class="fb" ${an('po-beat', 2)}><circle class="a fg" cx="160" cy="104" r="19"/><path class="a" d="M151 104l7 7 12-14"/></g>`
  ];
  { const box = $('.do'); if (box) {
    const li = $$('li', box), pics = $('.pics', box), num = $('.fact b', box), txt = $('.fact span', box); pics.innerHTML = DO.map(s => `<svg class="sc" viewBox="0 0 320 180">${s}</svg>`).join(''); const svg = $$('svg', pics); let at = -1, hold = false, vis = false, clock = 0;
    const show = i => { if (i === at) return; at = i; clock = 0; li.forEach((l, k) => { l.classList.toggle('on', k === i); $('button', l).setAttribute('aria-expanded', k === i); }); svg.forEach((s, k) => s.parentNode && s.classList.toggle('on', k === i)); num.textContent = li[i].dataset.num; txt.textContent = li[i].dataset.txt; const f = $('.fact', box); f.classList.remove('in'); void f.offsetWidth; f.classList.add('in'); };
    li.forEach((l, i) => { $('button', l).onclick = () => { show(i); hold = true; box.classList.add('held'); }; }); box.onpointerenter = () => { clock = -1; }; box.onpointerleave = () => { clock = 0; }; show(0);
    new IntersectionObserver(es => { vis = es[0].isIntersecting; pics.classList.toggle('play', vis); }, { threshold: .15 }).observe(box);
    if (!calm) { let t0 = performance.now(); setInterval(() => { const n = performance.now(), dt = n - t0; t0 = n; if (!vis || hold || document.hidden || clock < 0) return; clock += dt; box.style.setProperty('--k', Math.min(1, clock / 5200)); if (clock > 5200) show((at + 1) % li.length); }, 60); }
  } }

  /* ---------- my journey: the three cities at their real places ---------- */
  { const t = $('#trip'); if (t) { const A1 = 'M62 112Q128 22 224 54', B1 = 'M224 54Q160 124 62 112', C1 = 'M62 112Q190 214 356 196', all = 'M62 112Q128 22 224 54Q160 124 62 112Q190 214 356 196';
    t.innerHTML = `<svg class="sc" viewBox="0 0 420 262" role="img" aria-label="Map of my journey: Jeddah, Islamabad, Kuala Lumpur"><path class="lo" stroke-dasharray="2 9" d="${A1}"/><path class="lo" stroke-dasharray="2 9" d="${B1}"/><path class="lo" stroke-dasharray="2 9" d="${C1}"/><path class="a dr" pathLength="1" style="animation:po-trip 11s 0s infinite linear" d="${all}"/>${[[62, 112, 'Jeddah', '2009 to 2016, 2019 to 2022', 62, 148, 'start', -34], [224, 54, 'Islamabad', '2017 to 2018', 240, 50, 'start', 0], [356, 196, 'Kuala Lumpur', '2023 to 2027', 404, 234, 'end', 0]].map(([x, y, n, d, tx, ty, k, o], i) => `<circle class="a" cx="${x}" cy="${y}" r="13" ${an('po-ring', 2.4, i * .7)}/><circle class="a fa" cx="${x}" cy="${y}" r="7"/><text x="${tx + o}" y="${ty}" style="text-anchor:${k};font-size:19px">${n}</text><text class="s dimt" x="${tx + o}" y="${ty + 19}" style="text-anchor:${k}">${d}</text>`).join('')}<g class="trk plane" style="offset-path:path('${all}');animation:po-fly 11s 0s infinite linear"><path class="fa" d="M12 0L-7 7-3 0-7-7Z"/></g></svg>`; new IntersectionObserver(es => t.classList.toggle('play', es[0].isIntersecting && !calm)).observe(t); } }

  /* ---------- small moving icons for the other projects ---------- */
  { const I = [
    `<path d="M4 34H60"/>${[6, 20, 34].map((x, i) => `<rect class="${i === 1 ? 'a fg mv' : 'fi'}" x="${x}" y="${[16, 8, 20][i]}" width="10" height="${[18, 26, 14][i]}" rx="2"/>`).join('')}`,
    `<path class="lo" d="M10 32a22 22 0 0 1 44 0"/><path class="a" style="transform-box:view-box;transform-origin:32px 32px;animation:po-needle 4s 0s infinite ease-in-out" d="M32 32L46 18"/><circle class="a fa" cx="32" cy="32" r="3"/>`,
    `<path d="M4 8h16q8 0 8 10"/><g ${spin(38, 25, 3)}><circle class="a" cx="38" cy="25" r="10"/><path class="a" d="M38 15V35M28 25H48"/></g><path class="lo" d="M4 37q6-5 12 0t12 0 12 0 12 0 12 0"/>${dot('M4 8h16q8 0 8 10', 1.4, 0, 2.6)}${dot('M4 8h16q8 0 8 10', 1.4, -.7, 2.6)}`,
    `<path class="fi" d="M20 7H32a13 13 0 0 1 0 26H20Z"/><path d="M4 14H20M4 26H20M45 20H60"/>${dot('M4 14H20', 1.6, 0, 2.6)}${dot('M4 26H20', 1.6, -.4, 2.6)}${dot('M45 20H60', 1.6, -.8, 2.6)}`,
    `<path class="lo" d="M3 20q3-6 6 0t6 0"/><path class="fi" d="M20 8L38 20 20 32Z"/><path class="a dr" pathLength="1" ${an('po-draw', 3)} d="M41 20q5-22 10 0t10 0"/>`,
    `<rect class="fi" x="20" y="9" width="24" height="18" rx="5"/><path d="M32 9V3M26 33h12"/><circle class="a fa" cx="27" cy="18" r="2.600" ${an('po-glow', 2)}/><circle class="a fa" cx="37" cy="18" r="2.600" ${an('po-glow', 2)}/><path class="wave" d="M44 20l9-10"/><path d="M20 20l-9 8"/>`,
    `<rect class="fi" x="14" y="4" width="36" height="32" rx="4"/><path d="M32 13H44M32 26H44"/><path class="a dr" pathLength="1" ${an('po-draw', 3.4)} d="M19 13l3 3 5-6"/><path class="a dr" pathLength="1" ${an('po-draw', 3.4, .5)} d="M19 26l3 3 5-6"/>`
  ]; const L = $$('.built li'); L.forEach((l, i) => l.insertAdjacentHTML('afterbegin', `<svg class="sc ico" viewBox="0 0 64 40" aria-hidden="true">${I[i]}</svg>`)); const o = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('play', e.isIntersecting))); L.forEach(l => o.observe(l)); }

  /* ---------- guide for the 3D buttons ---------- */
  window.Guide = (story, opt = {}) => {
    const box = $('.stage', story), help = $('.help', box), Z = $$('[data-z]', box), free = $('#free', box), skip = $('.skipto', box); let run = 0;
    const say = (el, text, n, all) => { tip.innerHTML = `<b>${n} of ${all}</b>${text}`; if (tip.parentNode !== box) box.append(tip); const B = box.getBoundingClientRect(), up = !phone() || low(); tip.classList.add('on'); const w = tip.offsetWidth, h = tip.offsetHeight; if (!el) { const x = phone() || low() ? B.width / 2 : B.width * .68; tip.style.left = Math.max(12, x - w / 2) + 'px'; tip.style.top = (low() ? B.height * .08 : phone() ? 150 : B.height * .2) + 'px'; tip.classList.add('free'); return; } tip.classList.remove('free'); const r = el.getBoundingClientRect(), x = Math.min(B.width - w - 12, Math.max(12, r.left - B.left + r.width / 2 - w / 2)); tip.style.left = x + 'px'; tip.style.top = (up ? r.top - B.top - h - 18 : r.bottom - B.top + 46) + 'px'; tip.style.setProperty('--tx', r.left - B.left + r.width / 2 - x + 'px'); tip.classList.toggle('down', !up); };
    const end = () => { run = 0; tip.classList.remove('on'); hand.style.opacity = 0; $$('.hot', box).forEach(x => x.classList.remove('hot')); };
    const start = async () => {
      const me = run = Date.now(), B = () => box.getBoundingClientRect(), all = [[null, `<strong>Drag to turn it.</strong> Hold and move the ${opt.name}.`], [Z[0], `<strong>Zoom.</strong> Use + to come closer and &minus; to go back.`], free && [free, '<strong>Move freely.</strong> Stop the story and look at every corner by yourself.'], [skip, '<strong>Skip.</strong> In a hurry? Go straight to the next part.']].filter(Boolean);
      for (let i = 0; i < all.length; i++) {
        const [el, text] = all[i]; $$('.hot', box).forEach(x => x.classList.remove('hot')); say(el, text, i + 1, all.length); const b = B();
        if (!el) { const y = b.height * (low() ? .55 : phone() ? .3 : .52), x0 = b.width * (phone() || low() ? .35 : .58); await moveHand(box, x0, y, 500); if (run !== me) return; hand.classList.add('press'); for (let k = 0; k < 24 && run === me; k++) { opt.drag && opt.drag(6); await wait(16); } await moveHand(box, x0 + b.width * (phone() ? .3 : .16), y, 900); hand.classList.remove('press'); await wait(1200); }
        else { el.classList.add('hot'); if (i === 1) Z[1].classList.add('hot'); const r = el.getBoundingClientRect(); await moveHand(box, r.left - b.left + r.width / 2, r.top - b.top + r.height * .62, 800); if (run !== me) return; await tapHand(); await wait(2500); }
        if (run !== me) return;
      } end();
    };
    if (help) help.onclick = e => { e.stopPropagation(); run ? end() : start(); };
    story.addEventListener('pointerdown', e => { if (run && !e.target.closest('.help')) end(); });
    let once = false; return { first() { if (!once && !calm) { once = true; start(); } }, end };
  };
})();
