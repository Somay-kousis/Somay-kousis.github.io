// The town's bots: each one has a job, walks the real roads between buildings, goes inside,
// comes back out, meets other bots, notices your cursor and talks when clicked.
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const mk = (n, a = {}, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];

  // ---------- road graph ----------
  const R = roads.ring.slice(0, -1); // 12 ring points
  const nodes = {};
  R.forEach((p, i) => { nodes['r' + i] = p; });
  Object.assign(nodes, {
    plaza: [800, 520], n: [800, 300], w1: [560, 540], e1: [1040, 540], s: [800, 840],
    d_nvidia: [338, 348], d_hall: [800, 286], d_adk: [1005, 260], d_llm4s: [1250, 346],
    d_apart: [352, 774], d_krkn: [1250, 774], d_market: [615, 672], d_home: [800, 890], fountain: [828, 548],
  });
  const edges = [];
  for (let i = 0; i < R.length; i++) edges.push(['r' + i, 'r' + ((i + 1) % R.length)]);
  edges.push(['plaza', 'r3'], ['r3', 'n'], ['plaza', 'w1'], ['w1', 'r0'], ['plaza', 'e1'], ['e1', 'r6'], ['plaza', 'r9'], ['r9', 's'],
    ['d_nvidia', 'r1'], ['d_hall', 'n'], ['d_adk', 'r4'], ['d_llm4s', 'r5'], ['d_apart', 'r11'], ['d_krkn', 'r7'],
    ['d_market', 'w1'], ['d_market', 'r10'], ['d_home', 's'], ['fountain', 'plaza']);
  const adj = {};
  edges.forEach(([a, b]) => { (adj[a] ||= []).push(b); (adj[b] ||= []).push(a); });
  const dist = (a, b) => Math.hypot(nodes[a][0] - nodes[b][0], nodes[a][1] - nodes[b][1]);
  function route(from, to) { // Dijkstra on a tiny graph
    const d = {}, prev = {}, q = new Set(Object.keys(nodes));
    Object.keys(nodes).forEach(k => { d[k] = Infinity; }); d[from] = 0;
    while (q.size) {
      let u = null; q.forEach(k => { if (u === null || d[k] < d[u]) u = k; }); q.delete(u);
      if (u === to) break;
      (adj[u] || []).forEach(v => { const nd = d[u] + dist(u, v); if (nd < d[v]) { d[v] = nd; prev[v] = u; } });
    }
    const path = []; for (let c = to; c; c = prev[c]) path.unshift(nodes[c]);
    return path.map(([x, y]) => [x + rnd(-6, 6), y + rnd(-4, 4)]); // a little wobble so bots don't share one line
  }

  // ---------- drawing a bot ----------
  const antennas = {
    straight: g => { mk('line', { x1: 0, y1: -15, x2: 2, y2: -23, stroke: INK, 'stroke-width': 1.3, 'stroke-linecap': 'round' }, g); mk('circle', { cx: 2, cy: -24, r: 2.3, fill: INK }, g); },
    curly: g => { mk('path', { d: 'M0 -15 C 5 -19, -4 -22, 1 -26', fill: 'none', stroke: INK, 'stroke-width': 1.3, 'stroke-linecap': 'round' }, g); mk('circle', { cx: 1, cy: -27, r: 2.1, fill: RED }, g); },
    bent: g => { mk('path', { d: 'M0 -15 L 1 -21 L 6 -24', fill: 'none', stroke: INK, 'stroke-width': 1.3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g); mk('circle', { cx: 6.5, cy: -24.5, r: 2, fill: INK }, g); },
    double: g => { mk('line', { x1: -3, y1: -14, x2: -5, y2: -21, stroke: INK, 'stroke-width': 1.2 }, g); mk('line', { x1: 3, y1: -14, x2: 5, y2: -21, stroke: INK, 'stroke-width': 1.2 }, g); mk('circle', { cx: -5, cy: -22, r: 1.7, fill: INK }, g); mk('circle', { cx: 5, cy: -22, r: 1.7, fill: INK }, g); },
  };
  const props = {
    wrench: g => { mk('path', { d: 'M12 -2 L19 -9 M17 -12 a3 3 0 1 0 4 4', fill: 'none', stroke: INK, 'stroke-width': 1.6, 'stroke-linecap': 'round' }, g); },
    box: g => { mk('rect', { x: -9, y: -32, width: 18, height: 12, fill: '#c9b9a3', stroke: INK, 'stroke-width': 1.2, rx: 1 }, g); mk('line', { x1: 0, y1: -32, x2: 0, y2: -20, stroke: INK, 'stroke-width': .8 }, g); },
    book: g => { mk('rect', { x: 9, y: -8, width: 10, height: 13, fill: '#9fb7c2', stroke: INK, 'stroke-width': 1.1, rx: 1 }, g); },
    letter: g => { mk('rect', { x: 9, y: -6, width: 13, height: 9, fill: '#fff8df', stroke: INK, 'stroke-width': 1 }, g); mk('path', { d: 'M9 -6 L15.5 -1 L22 -6', fill: 'none', stroke: INK, 'stroke-width': .8 }, g); },
    none: () => {},
  };
  function drawBot(o) {
    const root = mk('g', { class: 'bot', style: 'cursor:pointer' }, agentG);
    const hit = mk('circle', { cx: 0, cy: -6, r: 18, fill: 'transparent' }, root);
    const shadow = mk('ellipse', { cx: 0, cy: 9, rx: 10, ry: 2.6, fill: INK, opacity: .14 }, root);
    const flip = mk('g', {}, root);
    const squash = mk('g', {}, flip);
    const feet = [mk('ellipse', { cx: -5, cy: 8, rx: 3, ry: 1.8, fill: INK }, squash), mk('ellipse', { cx: 5, cy: 8, rx: 3, ry: 1.8, fill: INK }, squash)];
    mk('path', { d: 'M-11 6 C-13 -8 -7 -15 0 -15 C7 -15 13 -8 11 6 C8 10 -8 10 -11 6 Z', fill: o.color, stroke: INK, 'stroke-width': 1.4 }, squash);
    antennas[o.antenna](squash);
    const eyes = mk('g', {}, squash);
    mk('ellipse', { cx: -4, cy: -4, rx: 1.6, ry: 2.2, fill: INK }, eyes);
    mk('ellipse', { cx: 4, cy: -4, rx: 1.6, ry: 2.2, fill: INK }, eyes);
    const propG = mk('g', {}, squash); props[o.prop](propG);
    const bubble = mk('g', { opacity: 0, 'pointer-events': 'none' }, root);
    const bRect = mk('rect', { x: -30, y: -52, width: 60, height: 20, rx: 8, fill: '#fbf6ec', stroke: INK, 'stroke-width': 1.2 }, bubble);
    mk('path', { d: 'M-3 -32.6 L0 -27 L4 -32.6', fill: '#fbf6ec', stroke: INK, 'stroke-width': 1.2, 'stroke-linejoin': 'round' }, bubble);
    const bText = mk('text', { x: 0, y: -38, 'text-anchor': 'middle', 'font-size': 11.5, 'font-family': 'Shantell, cursive', fill: INK }, bubble);
    return { root, flip, squash, feet, eyes, bubble, bRect, bText, shadow, hit };
  }

  // ---------- the cast ----------
  const cast = [
    { name: 'fixer', color: AGENT, antenna: 'straight', prop: 'wrench', speed: 34, haunts: ['d_nvidia', 'd_adk', 'd_krkn', 'd_nvidia'],
      lines: ['found it. off by one.', 'failing test first', 'tool call #4? no.'], click: 'I fix agents that misbehave' },
    { name: 'courier', color: '#f08a52', antenna: 'bent', prop: 'box', speed: 30, haunts: ['d_market', 'd_hall', 'd_market', 'd_apart', 'd_market', 'd_llm4s'],
      lines: ['small PR, coming through', 'delivery for the market'], click: 'carrying a small fix' },
    { name: 'writer', color: '#e3714a', antenna: 'curly', prop: 'book', speed: 24, haunts: ['d_llm4s', 'd_hall', 'd_llm4s', 'd_adk'],
      lines: ['RFC first, code second', 'slice b is next'], click: 'design first, then slices' },
    { name: 'postie', color: '#ef7a45', antenna: 'straight', prop: 'letter', speed: 28, haunts: ['d_home', 'd_hall', 'd_home', 'd_market'],
      lines: ['mail for Somay', 'a letter from Rory'], click: 'mail for Somay' },
    { name: 'chaos', color: '#d8573a', antenna: 'double', prop: 'none', speed: 44, small: true, zig: true, haunts: ['d_krkn', 'd_apart', 'd_krkn', 'plaza'],
      lines: ['is this drill real?', 'kill a pod!', '0 bytes?!'], click: 'I break things on purpose' },
    { name: 'reviewer', color: '#f29a66', antenna: 'curly', prop: 'none', speed: 26, haunts: ['d_krkn', 'd_llm4s', 'd_nvidia', 'd_krkn'],
      lines: ['lgtm, one nit', 'can you add a test?'], click: 'reviewing a pull request' },
  ];
  const greet = ['hey', 'hi!', 'lgtm', 'ship it?', 'busy day'];

  const bots = cast.map((c, i) => {
    const v = drawBot(c);
    const start = c.haunts[0];
    const b = { ...c, v, x: nodes[start][0], y: nodes[start][1], path: [], hi: 0, state: 'inside', timer: rnd(.3, 3 + i), face: 1,
      phase: rnd(0, 6), hop: 0, look: [0, 0], scale: c.small ? 1.3 : 1.6, cooldown: rnd(4, 9), talk: 0 };
    v.root.addEventListener('click', e => { e.stopPropagation(); say(b, b.click, 2.4); jump(b); });
    return b;
  });
  // the NVIDIA pacer and the fountain sitter
  const pacer = { v: drawBot({ color: AGENT, antenna: 'straight', prop: 'none' }), click: 'one more tool call...', phase: 0, scale: 1.6, look: [0, 0], hop: 0, talk: 0 };
  pacer.v.root.addEventListener('click', e => { e.stopPropagation(); say(pacer, pacer.click, 2.2); jump(pacer); });
  const sitter = { v: drawBot({ color: '#f08a52', antenna: 'bent', prop: 'none' }), click: 'just watching the town', x: 846, y: 556, scale: 1.4, look: [0, 0], hop: 0, talk: 0 };
  sitter.v.root.addEventListener('click', e => { e.stopPropagation(); say(sitter, sitter.click, 2.2); jump(sitter); });

  function say(b, text, secs = 1.8) {
    b.v.bText.textContent = text;
    const w = Math.max(44, text.length * 6.1 + 16);
    b.v.bRect.setAttribute('x', -w / 2); b.v.bRect.setAttribute('width', w);
    gsap.killTweensOf(b.v.bubble);
    gsap.fromTo(b.v.bubble, { opacity: 0, y: 4 }, { opacity: 1, y: 0, duration: .2 });
    gsap.to(b.v.bubble, { opacity: 0, duration: .25, delay: secs });
    b.talk = secs;
  }
  function jump(b) { b.hop = .5; }
  function blink(b) { gsap.fromTo(b.v.eyes, { scaleY: 1, transformOrigin: '0px -4px' }, { scaleY: .1, duration: .07, yoyo: true, repeat: 1 }); }

  // ---------- cursor ----------
  let mouse = null;
  const svgEl = document.getElementById('map');
  svgEl.addEventListener('pointermove', e => {
    const m = svgEl.getScreenCTM(); if (!m) return;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    mouse = [p.x, p.y];
  });
  svgEl.addEventListener('pointerleave', () => { mouse = null; });

  // ---------- behaviour ----------
  function nextTrip(b) {
    const here = b.haunts[b.hi % b.haunts.length];
    b.hi++;
    const there = b.haunts[b.hi % b.haunts.length];
    b.path = route(here, there); b.seg = 0; b.state = 'walking';
    if (Math.random() < .35) say(b, pick(b.lines), 1.8);
  }
  function step(b, dt, t) {
    if (b.hop > 0) b.hop = Math.max(0, b.hop - dt);
    if (b.talk > 0) b.talk -= dt;
    b.cooldown -= dt;
    let moving = false;
    if (b.state === 'inside') {
      b.timer -= dt;
      if (b.timer <= 0) { b.state = 'leaving'; b.timer = .45; }
    } else if (b.state === 'leaving') {
      b.timer -= dt; if (b.timer <= 0) nextTrip(b);
    } else if (b.state === 'waiting') {
      b.timer -= dt; if (b.timer <= 0) b.state = 'walking';
    } else if (b.state === 'walking') {
      const tgt = b.path[b.seg + 1];
      if (!tgt) { b.state = 'entering'; b.timer = .45; }
      else {
        const dx = tgt[0] - b.x, dy = tgt[1] - b.y, d = Math.hypot(dx, dy);
        const sp = b.speed * (b.zig ? (1 + .5 * Math.sin(t * 7 + b.phase)) : 1);
        if (d < sp * dt) { b.x = tgt[0]; b.y = tgt[1]; b.seg++; }
        else {
          b.x += dx / d * sp * dt; b.y += dy / d * sp * dt;
          if (b.zig) b.y += Math.sin(t * 11 + b.phase) * .9;
          if (Math.abs(dx) > 1) b.face = dx < 0 ? -1 : 1;
          moving = true;
        }
      }
    } else if (b.state === 'entering') {
      b.timer -= dt; if (b.timer <= 0) { b.state = 'inside'; b.timer = rnd(2.5, 6); }
    }
    // meeting another bot on the road
    if (b.state === 'walking' && b.cooldown <= 0) {
      for (const o of bots) {
        if (o === b || o.state !== 'walking' || o.cooldown > 0) continue;
        if (Math.hypot(o.x - b.x, o.y - b.y) < 26) {
          b.cooldown = o.cooldown = rnd(10, 16);
          if (Math.random() < .55) {
            b.state = o.state = 'waiting'; b.timer = o.timer = 1.6;
            b.face = o.x > b.x ? 1 : -1; o.face = -b.face;
            say(b, pick(greet), 1.3); setTimeout(() => say(o, pick(greet), 1.2), 500);
          }
          break;
        }
      }
    }
    return moving;
  }

  function render(b, t, moving, opts = {}) {
    const v = b.v;
    // entering and leaving a door: shrink into it, pop out of it
    let s = b.scale, alpha = 1;
    if (b.state === 'inside') { s = 0; alpha = 0; }
    if (b.state === 'entering') { const k = Math.max(0, b.timer / .45); s *= k; alpha = k; }
    if (b.state === 'leaving') { const k = 1 - Math.max(0, b.timer / .45); s *= k; alpha = k; }
    const walk = moving ? Math.sin(t * 14 + (b.phase || 0)) : 0;
    const bob = moving ? Math.abs(walk) * 2.2 : Math.sin(t * 2 + (b.phase || 0)) * .6;
    const hopY = b.hop > 0 ? -Math.sin((b.hop / .5) * Math.PI) * 12 : 0;
    const sy = moving ? 1 + Math.abs(walk) * .06 : 1 + Math.sin(t * 2.4 + (b.phase || 0)) * .025;
    const sx = 2 - sy;
    const lean = moving ? walk * 4 : 0;
    const x = opts.x ?? b.x, y = opts.y ?? b.y;
    v.root.setAttribute('transform', `translate(${x.toFixed(1)} ${(y - 8 - bob + hopY).toFixed(1)}) scale(${s.toFixed(3)})`);
    v.root.setAttribute('opacity', alpha.toFixed(2));
    v.flip.setAttribute('transform', `scale(${opts.face ?? b.face ?? 1} 1)`);
    v.squash.setAttribute('transform', `rotate(${lean.toFixed(1)} 0 8) scale(${sx.toFixed(3)} ${sy.toFixed(3)})`);
    v.feet[0].setAttribute('cy', (8 - Math.max(0, walk) * 2.4).toFixed(1));
    v.feet[1].setAttribute('cy', (8 - Math.max(0, -walk) * 2.4).toFixed(1));
    // eyes: look at the cursor when it's near, otherwise glance around now and then
    let lx = 0, ly = 0;
    if (mouse) {
      const dx = mouse[0] - x, dy = mouse[1] - y, d = Math.hypot(dx, dy);
      if (d < 220) { lx = dx / d * 2.2 * (opts.face ?? b.face ?? 1); ly = dy / d * 1.6; }
      if (d < 60 && !(b.startle > t)) { b.startle = t + 3.5; jump(b); if (b.talk <= 0) say(b, '!', .7); }
    } else if (!moving) { lx = Math.sin(t * .7 + (b.phase || 0)) > .6 ? 1.8 : Math.sin(t * .7 + (b.phase || 0)) < -.6 ? -1.8 : 0; }
    b.look[0] += (lx - b.look[0]) * .2; b.look[1] += (ly - b.look[1]) * .2;
    v.eyes.setAttribute('transform', `translate(${b.look[0].toFixed(2)} ${b.look[1].toFixed(2)})`);
  }

  // ---------- loop ----------
  let last = performance.now(), t = 0;
  function frame(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now; t += dt;
    for (const b of bots) render(b, t, step(b, dt, t));
    // pacer: loops by the NVIDIA door, tool call after tool call
    const px = 470 + Math.cos(t * 2.2) * 22, py = 306 + Math.sin(t * 2.2) * 9;
    if (pacer.hop > 0) pacer.hop = Math.max(0, pacer.hop - dt); if (pacer.talk > 0) pacer.talk -= dt;
    render(pacer, t, true, { x: px, y: py, face: Math.sin(t * 2.2) > 0 ? -1 : 1 });
    if (Math.floor(t) % 9 === 0 && Math.floor(t - dt) % 9 !== 0) say(pacer, pick(['one more tool...', 'call #4?', 'just one more']), 1.6);
    // sitter: sits at the fountain, legs swinging
    if (sitter.hop > 0) sitter.hop = Math.max(0, sitter.hop - dt); if (sitter.talk > 0) sitter.talk -= dt;
    render(sitter, t, false, { face: -1 });
    sitter.v.feet[0].setAttribute('cy', (8 + Math.sin(t * 3) * 1.6).toFixed(1));
    sitter.v.feet[1].setAttribute('cy', (8 + Math.sin(t * 3 + 1.6) * 1.6).toFixed(1));
    requestAnimationFrame(frame);
  }

  if (reduce) {
    // still life: everyone where they'd be, no loop
    bots.forEach((b, i) => { b.state = 'walking'; const p = nodes[['r1', 'r4', 'r6', 'r9', 'r11', 'w1'][i]]; b.x = p[0]; b.y = p[1]; render(b, 0, false); });
    render(pacer, 0, false, { x: 470, y: 306 }); render(sitter, 0, false, { face: -1 });
  } else {
    requestAnimationFrame(frame);
    setInterval(() => blink(pick([...bots, pacer, sitter])), 700);
  }
})();
