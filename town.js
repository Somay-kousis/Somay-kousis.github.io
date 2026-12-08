// Agent Town, level 1: the landing map.
const svg = document.getElementById('map');
const rc = rough.svg(svg);
const NS = 'http://www.w3.org/2000/svg';
const INK = '#2b2622', RED = '#d8432e', AGENT = '#e8642c', SOFT = '#6b5f55';
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ink = (o = {}) => ({ stroke: INK, strokeWidth: 1.6, roughness: 1.3, bowing: 1.2, ...o });

const el = (name, attrs = {}, parent) => {
  const n = document.createElementNS(NS, name);
  for (const k in attrs) n.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(n);
  return n;
};
const text = (parent, x, y, s, cls = 'label', anchor = 'middle') => {
  const t = el('text', { x, y, class: cls, 'text-anchor': anchor }, parent); t.textContent = s; return t;
};

// ---------- roads ----------
const plaza = [800, 520];
const roads = {
  ring: [[290, 560], [360, 440], [540, 375], [800, 352], [1060, 375], [1240, 440], [1310, 560], [1240, 680], [1060, 750], [800, 775], [540, 750], [360, 680], [290, 560]],
  north: [[800, 520], [800, 352], [800, 300]],
  west: [[800, 520], [560, 540], [290, 560]],
  east: [[800, 520], [1040, 540], [1310, 560]],
  south: [[800, 520], [800, 775], [800, 840]],
};
const roadG = document.getElementById('roads');
for (const k in roads) {
  roadG.appendChild(rc.curve(roads[k], ink({ strokeWidth: 9, stroke: '#e3d6c0', roughness: 0.6 })));
  roadG.appendChild(rc.curve(roads[k], ink({ strokeWidth: 1.2, roughness: 1.8, stroke: SOFT })));
}
roadG.appendChild(rc.circle(plaza[0], plaza[1], 96, ink({ fill: '#e9dcc5', fillStyle: 'hachure', hachureGap: 7, fillWeight: .7 })));


// ---------- scenery: river, bridge, small houses, lamps, bushes, flowers ----------
const groundG = document.getElementById('ground');
const river = [[-20, 640], [90, 700], [160, 820], [250, 900], [420, 950], [560, 1020]];
groundG.appendChild(rc.curve(river, { stroke: '#9fb7c2', strokeWidth: 26, roughness: .8 }));
groundG.appendChild(rc.curve(river, { stroke: '#6f8f9c', strokeWidth: 1.2, roughness: 1.6 }));
groundG.appendChild(rc.curve(river.map(([x, y]) => [x + 14, y - 10]), { stroke: '#6f8f9c', strokeWidth: 1, roughness: 2 }));
// little bridge where the river meets the south-west
groundG.appendChild(rc.rectangle(150, 790, 58, 22, ink({ fill: '#c9b9a3', fillStyle: 'hachure', hachureGap: 4 })));
// field patches
[].forEach(([x, y, w, h]) =>
  groundG.appendChild(rc.rectangle(x, y, w, h, ink({ stroke: SOFT, strokeWidth: 1, fill: '#d8cfa8', fillStyle: 'hachure', hachureGap: 9, hachureAngle: 20, fillWeight: .6 }))));
// unlabeled small houses
const small = [[600, 880], [1010, 880], [1470, 470], [140, 420]];
small.forEach(([x, y], i) => {
  const roof = i % 4 === 0 ? RED : '#c9b9a3';
  groundG.appendChild(rc.rectangle(x - 18, y - 22, 36, 24, ink({ fill: '#fbf6ec', fillStyle: 'solid', strokeWidth: 1.2 })));
  groundG.appendChild(rc.polygon([[x - 24, y - 21], [x, y - 42], [x + 24, y - 21]], ink({ fill: roof, fillStyle: 'hachure', hachureGap: 4, strokeWidth: 1.2 })));
  groundG.appendChild(rc.rectangle(x - 4, y - 12, 8, 13, ink({ strokeWidth: 1 })));
});
// lamp posts along the ring
[[360, 440], [1240, 680]].forEach(([x, y]) => {
  groundG.appendChild(rc.line(x + 14, y - 4, x + 14, y - 34, ink({ strokeWidth: 1.2 })));
  groundG.appendChild(rc.circle(x + 14, y - 38, 9, ink({ strokeWidth: 1, fill: '#f2c14e', fillStyle: 'solid' })));
});
// bushes and flowers
for (let i = 0; i < 12; i++) {
  const x = 120 + (i * 997) % 1380, y = 140 + (i * 613) % 820;
  if (Math.hypot(x - 800, y - 560) < 300) continue;
  groundG.appendChild(rc.ellipse(x, y, 22, 13, ink({ strokeWidth: 1, fill: '#b5c29a', fillStyle: 'zigzag', hachureGap: 4 })));
  if (i % 3 === 0) el('circle', { cx: x + 9, cy: y - 7, r: 2.6, fill: RED }, groundG);
}
// plaza fountain
groundG.appendChild(rc.circle(800, 520, 34, ink({ fill: '#9fb7c2', fillStyle: 'hachure', hachureGap: 4 })));

// ---------- trees ----------
const treeG = document.getElementById('trees');
const treeSpots = [[150, 300], [1450, 320], [1330, 880], [460, 960], [60, 520], [1540, 620], [910, 660]];
treeSpots.forEach(([x, y], i) => {
  treeG.appendChild(rc.line(x, y + 14, x, y + 30, ink({ strokeWidth: 1.4 })));
  treeG.appendChild(rc.circle(x, y, 34 + (i % 3) * 6, ink({ fill: '#9fb08a', fillStyle: 'cross-hatch', hachureGap: 6, fillWeight: .6 })));
});

// ---------- buildings ----------
const buildings = [
  { id: 'nvidia', x: 330, y: 330, label: 'NVIDIA workshop', draw: workshop, scene: 'scene-nvidia',
    title: 'NVIDIA workshop', body: 'Agents here kept calling tools after they were told to stop. Opens next.' },
  { id: 'adk', x: 1005, y: 245, label: 'Google ADK', draw: office, scene: 'scene-adk',
    title: 'Google ADK office', body: '' },
  { id: 'hall', x: 800, y: 270, label: 'town hall', draw: hall, scene: 'scene-hall',
    title: 'Town hall', body: 'Where I run things: the hackathon team, the club, the interns. Opens later.' },
  { id: 'llm4s', x: 1250, y: 330, label: 'LLM4S library', draw: library, scene: 'scene-llm4s',
    title: 'LLM4S library', body: 'Where I wrote RFCs before writing code. Opens later.' },
  { id: 'apart', x: 360, y: 760, label: 'Apart lab', draw: lab, scene: 'scene-apart',
    title: 'Apart lab', body: 'A real AI breach, split into rules a team could build in a weekend. Opens later.' },
  { id: 'krkn', x: 1250, y: 760, label: 'Krkn yard', draw: yard, scene: 'scene-krkn',
    title: 'Krkn yard', body: 'Chaos tests that said "all good" when nothing broke. Opens later.' },
  { id: 'market', x: 615, y: 655, label: 'market street', draw: market, scene: 'scene-market',
    title: 'Market street', body: '' },
  { id: 'home', x: 800, y: 890, label: 'my house', draw: house, scene: 'scene-home',
    title: 'My house', body: 'A photo, a poem, and how to reach me. Opens later.' },
];
const bG = document.getElementById('buildings');
for (const b of buildings) {
  const g = el('g', { class: 'building', id: 'b-' + b.id, tabindex: 0, role: 'button', 'aria-label': b.label }, bG);
  el('rect', { x: b.x - 120, y: b.y - 190, width: 240, height: 240, fill: 'transparent' }, g);
  const scaler = el('g', { transform: `translate(${b.x} ${b.y}) scale(1.3) translate(${-b.x} ${-b.y})` }, g);
  const lift = el('g', { class: 'lift' }, scaler);
  b.draw(lift, b.x, b.y);
  text(g, b.x, b.y + 30, b.label);
  g.addEventListener('click', () => open(b));
  g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(b); } });
  b.g = g;
}

function office(g, x, y) {
  g.appendChild(rc.rectangle(x - 56, y - 74, 112, 66, ink({ fill: '#fbf6ec', fillStyle: 'solid' })));
  g.appendChild(rc.line(x - 64, y - 74, x + 64, y - 74, ink({ strokeWidth: 2.4 })));
  g.appendChild(rc.rectangle(x - 30, y - 98, 60, 22, ink({ fill: RED, fillStyle: 'hachure', hachureGap: 4 })));
  for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) g.appendChild(rc.rectangle(x - 46 + c * 24, y - 64 + r * 18, 16, 12, ink({ strokeWidth: 1 })));
  g.appendChild(rc.rectangle(x - 10, y - 30, 20, 22, ink({ fill: INK, fillStyle: 'hachure', hachureGap: 3 })));
}
function market(g, x, y) {
  for (let i = 0; i < 4; i++) {
    const sx = x - 78 + i * 52;
    g.appendChild(rc.rectangle(sx - 20, y - 34, 40, 26, ink({ fill: '#fbf6ec', fillStyle: 'solid', strokeWidth: 1.2 })));
    g.appendChild(rc.polygon([[sx - 25, y - 34], [sx + 25, y - 34], [sx + 20, y - 50], [sx - 20, y - 50]], ink({ fill: i % 2 ? RED : '#e9dcc5', fillStyle: 'hachure', hachureGap: 3, strokeWidth: 1.2 })));
  }
}
function house(g, x, y) {
  g.appendChild(rc.rectangle(x - 46, y - 70, 92, 62, ink({ fill: '#fbf6ec', fillStyle: 'solid' })));
  g.appendChild(rc.polygon([[x - 58, y - 68], [x, y - 120], [x + 58, y - 68]], ink({ fill: RED, fillStyle: 'hachure', hachureGap: 4, fillWeight: 1.4 })));
  g.appendChild(rc.rectangle(x - 10, y - 38, 20, 30, ink({ fill: INK, fillStyle: 'solid' })));
  g.appendChild(rc.rectangle(x - 36, y - 58, 16, 14, ink()));
  g.appendChild(rc.rectangle(x + 20, y - 58, 16, 14, ink({ fill: '#f2c14e', fillStyle: 'solid' })));
}
function workshop(g, x, y) {
  g.appendChild(rc.rectangle(x - 80, y - 66, 160, 58, ink({ fill: '#fbf6ec', fillStyle: 'solid' })));
  g.appendChild(rc.linearPath([[x - 80, y - 66], [x - 54, y - 96], [x - 54, y - 66], [x - 28, y - 96], [x - 28, y - 66], [x - 2, y - 96], [x - 2, y - 66], [x + 24, y - 96], [x + 24, y - 66]], ink()));
  g.appendChild(rc.rectangle(x + 40, y - 120, 18, 54, ink({ fill: '#c9b9a3', fillStyle: 'hachure', hachureGap: 4 })));
  g.appendChild(rc.rectangle(x - 16, y - 40, 32, 32, ink({ fill: INK, fillStyle: 'hachure', hachureGap: 3 })));
  for (let i = 0; i < 2; i++) g.appendChild(rc.circle(x + 50 + i * 9, y - 132 - i * 14, 10 + i * 5, ink({ stroke: '#b9ab9c', strokeWidth: 1 })));
}
function hall(g, x, y) {
  g.appendChild(rc.rectangle(x - 70, y - 60, 140, 52, ink({ fill: '#fbf6ec', fillStyle: 'solid' })));
  g.appendChild(rc.rectangle(x - 18, y - 130, 36, 72, ink({ fill: '#fbf6ec', fillStyle: 'solid' })));
  g.appendChild(rc.polygon([[x - 24, y - 128], [x, y - 158], [x + 24, y - 128]], ink({ fill: RED, fillStyle: 'hachure', hachureGap: 4 })));
  g.appendChild(rc.circle(x, y - 104, 22, ink({ fill: '#fbf6ec', fillStyle: 'solid' })));
  g.appendChild(rc.line(x, y - 104, x, y - 112, ink({ strokeWidth: 1.2 })));
  g.appendChild(rc.line(x, y - 104, x + 6, y - 102, ink({ strokeWidth: 1.2 })));
  for (let i = -2; i <= 2; i++) if (i) g.appendChild(rc.line(x + i * 24, y - 52, x + i * 24, y - 10, ink({ strokeWidth: 1.2 })));
}
function library(g, x, y) {
  g.appendChild(rc.rectangle(x - 74, y - 64, 148, 56, ink({ fill: '#fbf6ec', fillStyle: 'solid' })));
  g.appendChild(rc.polygon([[x - 84, y - 64], [x, y - 104], [x + 84, y - 64]], ink({ fill: '#c9b9a3', fillStyle: 'hachure', hachureGap: 5 })));
  for (let i = -3; i <= 3; i++) g.appendChild(rc.line(x + i * 20, y - 60, x + i * 20, y - 10, ink({ strokeWidth: 1.3 })));
  g.appendChild(rc.line(x - 80, y - 8, x + 80, y - 8, ink({ strokeWidth: 2 })));
}
function lab(g, x, y) {
  g.appendChild(rc.rectangle(x - 64, y - 52, 128, 44, ink({ fill: '#fbf6ec', fillStyle: 'solid' })));
  g.appendChild(rc.arc(x - 6, y - 52, 92, 84, Math.PI, Math.PI * 2, false, ink({ fill: '#c9d3d8', fillStyle: 'hachure', hachureGap: 5 })));
  g.appendChild(rc.line(x + 30, y - 66, x + 66, y - 96, ink({ strokeWidth: 2 })));
  g.appendChild(rc.rectangle(x - 46, y - 40, 22, 22, ink()));
}
function yard(g, x, y) {
  for (let i = 0; i < 9; i++) g.appendChild(rc.line(x - 90 + i * 22, y - 8, x - 90 + i * 22, y - 50, ink({ strokeWidth: 1.3 })));
  g.appendChild(rc.line(x - 96, y - 40, x + 92, y - 40, ink()));
  g.appendChild(rc.line(x - 96, y - 20, x + 92, y - 20, ink()));
  g.appendChild(rc.rectangle(x - 40, y - 84, 36, 30, ink({ fill: '#c9b9a3', fillStyle: 'cross-hatch', hachureGap: 6 })));
  g.appendChild(rc.rectangle(x + 4, y - 74, 30, 22, ink({ fill: '#fbf6ec', fillStyle: 'solid' })));
  g.appendChild(rc.rectangle(x - 22, y - 112, 30, 26, ink({ fill: RED, fillStyle: 'hachure', hachureGap: 4 })));
}

// agents live in bots.js
const agentG = document.getElementById('agents');

// ---------- the one orchestrated moment: ink draws itself in ----------
if (!reduce) {
  const strokes = [...svg.querySelectorAll('#ground path, #roads path, #trees path, #buildings path')];
  strokes.forEach(p => {
    const L = p.getTotalLength ? p.getTotalLength() : 300;
    p.style.strokeDasharray = L; p.style.strokeDashoffset = L;
  });
  gsap.to('#ground path', { strokeDashoffset: 0, duration: 1.2, ease: 'power2.out', stagger: .002 });
  gsap.to('#roads path', { strokeDashoffset: 0, duration: 1.1, ease: 'power2.out', stagger: .01 });
  gsap.to('#trees path', { strokeDashoffset: 0, duration: .9, delay: .5, ease: 'power2.out', stagger: .004 });
  gsap.to('#buildings path', { strokeDashoffset: 0, duration: 1.2, delay: .8, ease: 'power2.out', stagger: .003 });
  gsap.from('#buildings text, .intro, .hint', { opacity: 0, y: 8, duration: .7, delay: 1.6, stagger: .05 });
  gsap.from('#agents', { opacity: 0, duration: .8, delay: 2 });
}

// ---------- camera ----------
const home = { x: 100, y: 40, w: 1400, h: 940 };
const cam = { ...home };
svg.setAttribute('viewBox', `${home.x} ${home.y} ${home.w} ${home.h}`);
const setCam = () => svg.setAttribute('viewBox', `${cam.x} ${cam.y} ${cam.w} ${cam.h}`);
const card = document.getElementById('card');
let current = null;
function open(b) {
  current = b;
  if (b.scene) { openScene(b); return; }
  const w = 640, h = 400;
  gsap.to(cam, { x: b.x - w / 2, y: b.y - h * .62, w, h, duration: reduce ? 0 : 1.1, ease: 'power3.inOut', onUpdate: setCam });
  gsap.to('.intro, .hint', { opacity: 0, duration: .3 });
  document.getElementById('card-title').textContent = b.title;
  document.getElementById('card-body').textContent = b.body;
  card.hidden = false;
  gsap.fromTo(card, { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: .5, delay: reduce ? 0 : .6, ease: 'back.out(1.6)' });
  document.getElementById('back').focus({ preventScroll: true });
}
function close() {
  gsap.killTweensOf(cam);
  gsap.to(cam, { ...home, duration: reduce ? 0 : 1, ease: 'power3.inOut', onUpdate: setCam });
  gsap.to('.intro, .hint', { opacity: 1, duration: .4, delay: .5 });
  gsap.to(card, { opacity: 0, y: 12, duration: .25, onComplete: () => { card.hidden = true; } });
  if (current) current.g.focus({ preventScroll: true });
  current = null;
}
document.getElementById('back').addEventListener('click', close);
function openScene(b) {
  scrollTo({ top: 0, behavior: 'instant' });
  const w = 420, h = 260;
  gsap.to('.intro, .hint', { opacity: 0, duration: .3 });
  gsap.killTweensOf(cam);
  gsap.to(cam, { x: b.x - w / 2, y: b.y - h * .7, w, h, duration: reduce ? 0 : 1, ease: 'power3.inOut', onUpdate: setCam,
    onComplete: () => {
      if (current !== b) return;
      document.querySelectorAll('.scene').forEach(o => { if (o.id !== b.scene) { gsap.killTweensOf(o); o.hidden = true; } });
      const s = document.getElementById(b.scene); gsap.killTweensOf(s); s.hidden = false;
      setInert(true); s.scrollTop = 0; document.body.classList.add('scene-open');
      gsap.fromTo(s, { opacity: 0, scale: .96 }, { opacity: 1, scale: 1, duration: reduce ? 0 : .45, ease: 'power2.out' });
      s.querySelector('[data-back]').focus({ preventScroll: true });
      document.dispatchEvent(new CustomEvent('scene:open', { detail: b.scene }));
    } });
}
const inertEls = ['.mapwrap', '.intro', '#plain', '.scrollcue', '.tour-btn'];
function setInert(on) { inertEls.forEach(q => { const n = document.querySelector(q); if (n) n.inert = on; }); }
function closeScene() {
  document.body.classList.remove('scene-open');
  setInert(false);
  document.querySelectorAll('.scene').forEach(s => { if (!s.hidden) gsap.to(s, { opacity: 0, duration: .25, onComplete: () => { s.hidden = true; } }); });
  document.dispatchEvent(new CustomEvent('scene:close'));
  close();
}
document.querySelectorAll('[data-back]').forEach(b => b.addEventListener('click', closeScene));
addEventListener('keydown', e => { if (document.getElementById('sheet').open) return; if (e.key === 'Escape' && current) (current.scene ? closeScene() : close()); });

window.Town = { el, makeAgentIn: null, INK, RED, AGENT, SOFT, ink, reduce };

// menu photo: hand-drawn ring, opens my house
{
  const ring = document.querySelector('.me .ring');
  const rr = rough.svg(ring);
  ring.appendChild(rr.circle(35, 35, 62, { stroke: INK, strokeWidth: 1.8, roughness: 1.4 }));
  ring.appendChild(rr.circle(35, 35, 66, { stroke: RED, strokeWidth: 1.2, roughness: 2 }));
  document.getElementById('me').addEventListener('click', () => {
    const wasOpen = !!current;
    if (current && current.scene) closeScene(); else if (current) close();
    const home = buildings.find(b => b.id === 'home');
    setTimeout(() => open(home), wasOpen ? 1050 : 0);
  });
}

// phones: the map is wider than the screen, so start it centred on the plaza
{
  const wrap = document.getElementById('mapwrap');
  const centre = () => { if (wrap.scrollWidth > wrap.clientWidth) wrap.scrollLeft = (wrap.scrollWidth - wrap.clientWidth) / 2; };
  addEventListener('load', centre); centre();
}
