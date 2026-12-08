// My house: a quiet room. Photo pinned on the wall, a framed (placeholder) poem, an agent at the laptop.
(() => {
  const { el, INK, RED, AGENT, SOFT, ink, reduce } = window.Town;
  const svg = document.getElementById('home-svg');
  const rc = rough.svg(svg);
  const txt = (x, y, s, size = 14, anchor = 'middle', fill = INK, weight = 500, parent = svg) => {
    const t = el('text', { x, y, 'text-anchor': anchor, 'font-size': size, 'font-weight': weight, fill }, parent); t.textContent = s; return t;
  };

  // floor and window
  svg.appendChild(rc.line(10, 400, 690, 400, ink({ strokeWidth: 2 })));
  svg.appendChild(rc.rectangle(470, 40, 190, 150, ink({ fill: '#e9dcc5', fillStyle: 'solid' })));
  svg.appendChild(rc.line(565, 40, 565, 190, ink({ strokeWidth: 1.3 })));
  svg.appendChild(rc.line(470, 115, 660, 115, ink({ strokeWidth: 1.3 })));
  svg.appendChild(rc.circle(615, 78, 30, ink({ fill: '#f2c14e', fillStyle: 'solid', strokeWidth: 1.2 })));

  // polaroid of me, pinned and slightly tilted
  const pol = el('g', { class: 'pol', style: 'cursor:pointer' }, svg);
  const tilt = el('g', { transform: 'rotate(-5 140 130)' }, pol);
  const polIn = el('g', {}, tilt);
  polIn.appendChild(rc.rectangle(70, 40, 140, 170, ink({ fill: '#fbf6ec', fillStyle: 'solid', strokeWidth: 1.6 })));
  el('image', { href: 'assets/me.jpg', x: 80, y: 50, width: 120, height: 120, preserveAspectRatio: 'xMidYMid slice' }, polIn);
  txt(140, 196, 'me, out at night', 14, 'middle', SOFT, 500, polIn);
  el('circle', { cx: 140, cy: 44, r: 5, fill: RED, stroke: INK, 'stroke-width': 1 }, pol);
  pol.addEventListener('mouseenter', () => gsap.to(polIn, { rotation: 8, svgOrigin: '140 44', duration: .5, ease: 'elastic.out(1, .4)' }));
  pol.addEventListener('mouseleave', () => gsap.to(polIn, { rotation: 0, svgOrigin: '140 44', duration: .6, ease: 'elastic.out(1, .4)' }));

  // framed poem (placeholder until the real one goes in)
  svg.appendChild(rc.rectangle(260, 50, 160, 140, ink({ fill: '#fbf6ec', fillStyle: 'solid', strokeWidth: 2.2 })));
  svg.appendChild(rc.rectangle(270, 60, 140, 120, ink({ strokeWidth: 1 })));
  txt(340, 96, 'published in Camas', 13, 'middle', SOFT);
  txt(340, 122, 'In another life', 19, 'middle', INK, 600);
  txt(340, 146, 'click to read', 12, 'middle', RED);
  for (let i = 0; i < 3; i++) svg.appendChild(rc.line(290, 156 + i * 7, 390 - i * 18, 156 + i * 7, ink({ stroke: '#b9ab9c', strokeWidth: 1 })));

  const poemHit = el('rect', { x: 255, y: 45, width: 170, height: 150, fill: 'transparent', style: 'cursor:pointer', tabindex: 0, role: 'button', 'aria-label': 'Read the poem In another life' }, svg);
  poemHit.addEventListener('click', () => window.Town.openPoem && window.Town.openPoem());
  poemHit.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); window.Town.openPoem && window.Town.openPoem(); } });

  // desk, lamp, laptop, mug
  svg.appendChild(rc.rectangle(230, 300, 300, 20, ink({ fill: '#c9b9a3', fillStyle: 'hachure', hachureGap: 5 })));
  svg.appendChild(rc.line(250, 320, 250, 400, ink())); svg.appendChild(rc.line(510, 320, 510, 400, ink()));
  svg.appendChild(rc.line(470, 300, 490, 236, ink({ strokeWidth: 2 })));
  svg.appendChild(rc.polygon([[468, 236], [512, 236], [500, 212], [480, 212]], ink({ fill: RED, fillStyle: 'hachure', hachureGap: 3 })));
  const glow = el('ellipse', { cx: 470, cy: 300, rx: 80, ry: 16, fill: '#f2c14e', opacity: .25 }, svg);
  svg.appendChild(rc.polygon([[320, 300], [420, 300], [412, 290], [328, 290]], ink({ fill: '#e9dcc5', fillStyle: 'solid' })));
  svg.appendChild(rc.polygon([[332, 290], [408, 290], [400, 232], [340, 232]], ink({ fill: '#fbf6ec', fillStyle: 'solid' })));
  svg.appendChild(rc.rectangle(260, 278, 24, 22, ink({ strokeWidth: 1.2 })));
  for (let i = 0; i < 2; i++) svg.appendChild(rc.curve([[266 + i * 10, 272], [262 + i * 10, 262], [268 + i * 10, 252]], ink({ stroke: '#b9ab9c', strokeWidth: 1 })));

  // agent at the laptop, typing
  const a = el('g', { transform: 'translate(370 240) scale(.95)' }, svg);
  const body = el('g', {}, a);
  el('path', { d: 'M-22 12 C-26 -16 -14 -30 0 -30 C14 -30 26 -16 22 12 C16 20 -16 20 -22 12 Z', fill: AGENT, stroke: INK, 'stroke-width': 2 }, body);
  el('line', { x1: 0, y1: -30, x2: 4, y2: -44, stroke: INK, 'stroke-width': 2 }, body);
  el('circle', { cx: 4, cy: -46, r: 4, fill: INK }, body);
  const eyes = el('g', {}, body);
  el('ellipse', { cx: -8, cy: -8, rx: 3, ry: 4.4, fill: INK }, eyes);
  el('ellipse', { cx: 8, cy: -8, rx: 3, ry: 4.4, fill: INK }, eyes);
  // the agent sits behind the laptop screen
  svg.appendChild(rc.polygon([[332, 290], [408, 290], [400, 232], [340, 232]], ink({ fill: '#fbf6ec', fillStyle: 'solid' })));

  if (!reduce) {
    gsap.to(body, { y: -3, duration: .18, yoyo: true, repeat: -1, ease: 'sine.inOut', repeatDelay: .05 });
    gsap.to(glow, { opacity: .38, duration: 2.4, yoyo: true, repeat: -1, ease: 'sine.inOut' });
    setInterval(() => gsap.fromTo(eyes, { scaleY: 1, transformOrigin: '0 -8px' }, { scaleY: .1, duration: .08, yoyo: true, repeat: 1 }), 3100);
  }
})();
