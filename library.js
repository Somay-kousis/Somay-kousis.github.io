// LLM4S library scene: design first, then slices. Every card is a real merged PR in llm4s/llm4s.
(() => {
  const { el, INK, RED, AGENT, SOFT, ink, reduce } = window.Town;
  const svg = document.getElementById('lib-svg');
  const rc = rough.svg(svg);
  const txt = (x, y, s, size = 16, anchor = 'middle', fill = INK, weight = 500, parent = svg) => {
    const t = el('text', { x, y, 'text-anchor': anchor, 'font-size': size, 'font-weight': weight, fill }, parent); t.textContent = s; return t;
  };
  const PR = n => `https://github.com/llm4s/llm4s/pull/${n}`;

  const books = [
    { spine: 'RFC 0009', title: 'RFC 0009: the model call contract', color: '#c96f5b', slices: [
      { n: 2614, d: '21 Nov', t: 'the RFC itself' },
      { n: 2681, d: '21 Nov', t: 'a typed FinishReason on every Completion' },
    ] },
    { spine: 'RFC 0012', title: 'RFC 0012: AG-UI protocol support', color: '#9fb7c2', slices: [
      { n: 3449, d: '2 Dec', t: 'the design the issue asked for' },
      { n: 3466, d: '2 Dec', t: 'the RFC' },
      { n: 3545, d: '6 Dec', t: 'U0: agents that pause for the client' },
      { n: 3699, d: '6 Dec', t: 'U1: the AG-UI module and event output' },
      { n: 3727, d: '8 Dec', t: 'U2: AguiInput and AguiRun' },
    ] },
    { spine: 'RFC 0013', title: 'RFC 0013: llm4s-eval', color: '#b5c29a', slices: [
      { n: 3445, d: '2 Dec', t: 'the design' },
      { n: 3467, d: '3 Dec', t: 'the RFC' },
      { n: 3537, d: '6 Dec', t: 'a: the llm4s-eval module' },
      { n: 3678, d: '6 Dec', t: 'b: the runner and run record' },
      { n: 3697, d: '6 Dec', t: 'c: scorers, LLM judges, caches' },
    ] },
    { spine: 'scheduled runs', title: 'Scheduled runs (issue #2446)', color: '#d8cfa8', slices: [
      { n: 3443, d: '1 Dec', t: 'C1: the cron parser' },
      { n: 3451, d: '2 Dec', t: 'C2: ScheduleStore and its contract' },
      { n: 3544, d: '7 Dec', t: 'C3: SQLite and PostgreSQL stores' },
      { n: 3696, d: '6 Dec', t: 'C4: the RunScheduler' },
    ] },
    { spine: 'webhooks', title: 'Run-completion webhooks (issue #2447)', color: '#e3b8a6', slices: [
      { n: 3535, d: '6 Dec', t: 'H1: an outbox written at entry close' },
      { n: 3677, d: '7 Dec', t: 'H2: SQLite and PostgreSQL outboxes' },
      { n: 3698, d: '7 Dec', t: 'H3: dispatcher and signed delivery' },
      { n: 3728, d: '8 Dec', t: 'H4: RunSubmitter, example and guide' },
    ] },
  ];

  // shelf
  svg.appendChild(rc.rectangle(30, 30, 250, 400, ink()));
  [160, 300].forEach(y => svg.appendChild(rc.line(30, y, 280, y, ink({ strokeWidth: 2 }))));
  svg.appendChild(rc.line(20, 440, 880, 440, ink({ strokeWidth: 2 })));
  // reading table
  svg.appendChild(rc.rectangle(350, 132, 520, 282, ink({ fill: '#e6d7bd', fillStyle: 'hachure', hachureGap: 9, fillWeight: .5, strokeWidth: 2 })));
  [[360, 142], [860, 142], [360, 404], [860, 404]].forEach(([x, y]) => el('circle', { cx: x, cy: y, r: 3.5, fill: INK }, svg));
  const tableTitle = txt(600, 118, '', 20, 'middle', INK, 600);

  // librarian agent
  const lib = el('g', { transform: 'translate(318 420)' }, svg);
  el('path', { d: 'M-22 12 C-26 -16 -14 -30 0 -30 C14 -30 26 -16 22 12 C16 20 -16 20 -22 12 Z', fill: AGENT, stroke: INK, 'stroke-width': 2 }, lib);
  el('line', { x1: 0, y1: -30, x2: 4, y2: -44, stroke: INK, 'stroke-width': 2 }, lib);
  el('circle', { cx: 4, cy: -46, r: 4, fill: INK }, lib);
  el('ellipse', { cx: -8, cy: -8, rx: 3, ry: 4.4, fill: INK }, lib);
  el('ellipse', { cx: 8, cy: -8, rx: 3, ry: 4.4, fill: INK }, lib);

  // books on the shelf: spines as clickable groups
  const spots = [[60, 150], [120, 150], [180, 150], [70, 290], [150, 290]];
  const bookEls = books.map((b, i) => {
    const [x, y] = spots[i];
    const g = el('g', { class: 'book', tabindex: 0, role: 'button', 'aria-label': `Open ${b.title}`, style: 'cursor:pointer' }, svg);
    const lift = el('g', {}, g);
    const w = i < 3 ? 46 : 66, h = 112;
    el('rect', { x: x - 4, y: y - h - 4, width: w + 8, height: h + 8, fill: 'transparent' }, g);
    lift.appendChild(rc.rectangle(x, y - h, w, h, ink({ fill: b.color, fillStyle: 'solid', strokeWidth: 1.6 })));
    const label = el('text', { x: x + w / 2 + 5, y: y - h / 2, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 600, fill: INK,
      transform: `rotate(-90 ${x + w / 2 + 5} ${y - h / 2})` }, lift);
    label.textContent = b.spine;
    g.addEventListener('mouseenter', () => gsap.to(lift, { y: -8, duration: .25 }));
    g.addEventListener('mouseleave', () => gsap.to(lift, { y: 0, duration: .25 }));
    g.addEventListener('click', () => openBook(i));
    g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openBook(i); } });
    return { g, lift };
  });

  // cards area
  const cardsG = el('g', {}, svg);
  const status = document.getElementById('lib-status');
  let tl = null;

  function openBook(i) {
    const b = books[i];
    if (tl) tl.kill();
    cardsG.innerHTML = '';
    tableTitle.textContent = b.title;
    status.textContent = `${b.slices.length} merged pull requests. Click a card to open it on GitHub.`;
    const d = reduce ? 0 : 1;
    tl = gsap.timeline();
    tl.to(bookEls[i].lift, { y: -18, duration: .2 * d }).to(bookEls[i].lift, { y: 0, duration: .3 * d });
    b.slices.forEach((s, k) => {
      const col = k % 3, row = Math.floor(k / 3);
      const x = 375 + col * 165, y = 182 + row * 112;
      const a = el('a', { href: PR(s.n), target: '_blank', rel: 'noopener', 'aria-label': `PR #${s.n}: ${s.t}` }, cardsG);
      const g = el('g', { opacity: 0 }, a);
      g.appendChild(rc.rectangle(x, y, 150, 96, ink({ fill: '#fbf6ec', fillStyle: 'solid', strokeWidth: 1.4 })));
      txt(x + 10, y + 22, `#${s.n}`, 15, 'start', RED, 600, g);
      txt(x + 140, y + 22, s.d, 13, 'end', SOFT, 500, g);
      // wrap the title into two short lines
      const words = s.t.split(' '); let l1 = '', l2 = '';
      for (const w of words) { if ((l1 + ' ' + w).trim().length <= 18 && !l2) l1 = (l1 + ' ' + w).trim(); else l2 = (l2 + ' ' + w).trim(); }
      txt(x + 10, y + 50, l1, 13, 'start', INK, 500, g);
      txt(x + 10, y + 68, l2.length > 20 ? l2.slice(0, 19) + '…' : l2, 13, 'start', INK, 500, g);
      const stamp = el('g', { opacity: 0 }, g);
      stamp.appendChild(rc.rectangle(x + 82, y + 72, 60, 18, { stroke: RED, strokeWidth: 1.4, roughness: 1.4 }));
      txt(x + 112, y + 86, 'merged', 12, 'middle', RED, 600, stamp);
      tl.fromTo(g, { opacity: 0, y: -40, rotation: (k % 2 ? 3 : -3) }, { opacity: 1, y: 0, rotation: 0, duration: .45 * d, ease: 'back.out(1.4)' }, k ? '>-0.15' : '>')
        .to(stamp, { opacity: 1, duration: .15 * d });
    });
  }

  document.addEventListener('scene:close', () => { if (tl) tl.kill(); cardsG.innerHTML = ''; tableTitle.textContent = ''; status.textContent = 'Pick a book from the shelf.'; });
})();
