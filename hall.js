// Town hall scene: the teams I run or ran. Every line comes from my LinkedIn entries or a written recommendation.
(() => {
  const { el, INK, RED, AGENT, SOFT, ink, reduce } = window.Town;
  const svg = document.getElementById('hall-svg');
  const rc = rough.svg(svg);
  const txt = (x, y, s, size = 15, anchor = 'middle', fill = INK, weight = 500, parent = svg) => {
    const t = el('text', { x, y, 'text-anchor': anchor, 'font-size': size, 'font-weight': weight, fill }, parent); t.textContent = s; return t;
  };
  const LI = 'https://www.linkedin.com/in/somay-kousis-630ab1313';

  const rooms = [
    { seat: 'Fair Launch', when: 'Egoist Machines ideathon, 2026',
      title: 'A cross-border team on a deadline',
      body: 'Teammates in other countries owned the idea and the pitch. I owned the whole engineering side and turned it into a technical blueprint: the architecture, the verification logic, the guards against duplicate or replayed use. We won.',
      proof: [['Irini\'s and Giannis\'s recommendations', LI + '/details/recommendations/']] },
    { seat: 'villow', when: 'AI engineer intern, Jul to Aug 2026',
      title: 'Owned a layer, then handed work out',
      body: 'I owned the architecture of the safety layer in an agent orchestrator. When three more interns joined, I split the work and handed parts of it to them.',
      proof: [['LinkedIn', LI]] },
    { seat: 'Standout', when: 'Sole engineer, Aug to Nov 2026',
      title: 'Making the product calls for a client',
      body: 'A US client wanted a LinkedIn networking product. I was the only engineer, so I also made the product calls: the user always presses send, and a draft can never make things up. It went from an empty repo to live and paying in 7 days.',
      proof: [['LinkedIn', LI]] },
    { seat: 'GDG', full: 'GDG on Campus', when: 'Agentic AI lead, ABV-IIITM, since Oct 2026',
      title: 'A room of students building their first agent',
      body: 'I run hands-on sessions where students build AI agents, and I interview applicants and pick who joins the domain.',
      proof: [['LinkedIn', LI]] },
    { seat: 'SGM', full: 'Student Gyan Movement', when: 'Executive, since Oct 2024',
      title: 'A social service club\'s money and people',
      body: 'I started as a volunteer teaching kids from nearby communities English. Now I run the club\'s budget, its teaching drives and its new volunteers.',
      proof: [['LinkedIn', LI]] },
    { seat: 'Krkn', full: 'Krkn reviews', when: 'CNCF Krkn, since Oct 2026',
      title: 'Reviewing other people\'s work',
      body: 'On Krkn I don\'t only send fixes. I review other contributors\' pull requests and file the bugs I find, which is how I became a Dedicated Contributor.',
      proof: [['Krkn on GitHub', 'https://github.com/krkn-chaos/krkn/pulls?q=reviewed-by%3ASomay-kousis']] },
  ];

  // hall: back wall with windows, a long table, six seats
  svg.appendChild(rc.line(20, 330, 880, 330, ink({ strokeWidth: 2 })));
  [120, 330, 570, 780].forEach(x => svg.appendChild(rc.rectangle(x - 34, 30, 68, 90, ink({ strokeWidth: 1.3 }))));
  [120, 330, 570, 780].forEach(x => svg.appendChild(rc.line(x, 30, x, 120, ink({ strokeWidth: 1 }))));
  svg.appendChild(rc.rectangle(90, 230, 720, 26, ink({ fill: '#c9b9a3', fillStyle: 'hachure', hachureGap: 5, strokeWidth: 1.8 })));
  svg.appendChild(rc.line(120, 256, 120, 330, ink())); svg.appendChild(rc.line(780, 256, 780, 330, ink()));
  // gavel at the middle of the table
  svg.appendChild(rc.rectangle(436, 212, 30, 14, ink({ fill: RED, fillStyle: 'solid', strokeWidth: 1.2 })));
  svg.appendChild(rc.line(451, 219, 480, 205, ink({ strokeWidth: 2 })));

  const seatX = rooms.map((_, i) => 140 + i * 124);
  const seats = rooms.map((r, i) => {
    const x = seatX[i];
    const g = el('g', { class: 'seat', tabindex: 0, role: 'button', 'aria-label': `${r.full || r.seat}: read the minutes` }, svg);
    el('rect', { x: x - 56, y: 140, width: 112, height: 120, fill: 'transparent' }, g);
    const back = rc.rectangle(x - 26, 162, 52, 50, ink({ fill: '#fbf6ec', fillStyle: 'solid', strokeWidth: 1.4 }));
    g.appendChild(back);
    const label = txt(x, 300, r.seat, 16, 'middle', INK, 500, g);
    g.addEventListener('click', () => pick(i));
    g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(i); } });
    return { g, label };
  });

  // the agent who walks to a seat
  const a = el('g', {}, svg);
  el('path', { d: 'M-22 12 C-26 -16 -14 -30 0 -30 C14 -30 26 -16 22 12 C16 20 -16 20 -22 12 Z', fill: AGENT, stroke: INK, 'stroke-width': 2 }, a);
  el('line', { x1: 0, y1: -30, x2: 4, y2: -44, stroke: INK, 'stroke-width': 2 }, a);
  el('circle', { cx: 4, cy: -46, r: 4, fill: INK }, a);
  el('ellipse', { cx: -8, cy: -8, rx: 3, ry: 4.4, fill: INK }, a);
  el('ellipse', { cx: 8, cy: -8, rx: 3, ry: 4.4, fill: INK }, a);
  const pos = { x: seatX[0], y: 214 };
  const place = () => a.setAttribute('transform', `translate(${pos.x} ${pos.y}) scale(.9)`);
  place();

  const $ = id => document.getElementById(id);
  let current = -1;
  function pick(i) {
    const r = rooms[i];
    seats.forEach((s, k) => s.label.setAttribute('fill', k === i ? RED : INK));
    gsap.to(pos, { x: seatX[i], duration: reduce ? 0 : Math.min(1.1, .25 + Math.abs(i - Math.max(current, 0)) * .18), ease: 'power2.inOut', onUpdate: place });
    gsap.fromTo(pos, { y: 214 }, { y: 200, duration: reduce ? 0 : .18, yoyo: true, repeat: 1, ease: 'power1.out', onUpdate: place });
    current = i;
    $('m-when').textContent = (r.full ? r.full + ', ' : '') + r.when;
    $('m-title').textContent = r.title;
    $('m-body').textContent = r.body;
    $('m-proof').innerHTML = '';
    r.proof.forEach(([t, href]) => { const l = document.createElement('a'); l.href = href; l.target = '_blank'; l.rel = 'noopener'; l.textContent = t; $('m-proof').appendChild(l); });
    gsap.fromTo('#minutes', { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: reduce ? 0 : .35 });
  }
  pick(0);
})();
