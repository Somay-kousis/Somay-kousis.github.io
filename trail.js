// The road out of town: a winding road down the page, an agent that walks it with your scroll,
// ink that follows behind it, and objects that settle in as you reach them.
(() => {
  const { el, INK, RED, AGENT, SOFT, reduce } = window.Town;
  const trail = document.getElementById('plain');
  const road = document.getElementById('road');
  const walker = document.getElementById('walker');

  // ---- the agent who walks ----
  const body = el('g', {}, walker);
  el('path', { d: 'M-22 12 C-26 -16 -14 -30 0 -30 C14 -30 26 -16 22 12 C16 20 -16 20 -22 12 Z', fill: AGENT, stroke: INK, 'stroke-width': 2 }, body);
  el('line', { x1: 0, y1: -30, x2: 4, y2: -44, stroke: INK, 'stroke-width': 2 }, body);
  el('circle', { cx: 4, cy: -46, r: 4, fill: INK }, body);
  el('ellipse', { cx: -8, cy: -8, rx: 3, ry: 4.4, fill: INK }, body);
  el('ellipse', { cx: 8, cy: -8, rx: 3, ry: 4.4, fill: INK }, body);

  // ---- road geometry ----
  let path = null, inkPath = null, total = 0, W = 0, H = 0;
  function smooth(pts) { // Catmull-Rom to cubic Bezier
    let d = `M${pts[0][0]} ${pts[0][1]}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      d += ` C${p1[0] + (p2[0] - p0[0]) / 6} ${p1[1] + (p2[1] - p0[1]) / 6}, ${p2[0] - (p3[0] - p1[0]) / 6} ${p2[1] - (p3[1] - p1[1]) / 6}, ${p2[0]} ${p2[1]}`;
    }
    return d;
  }
  function build() {
    road.innerHTML = '';
    W = road.getBoundingClientRect().width; H = trail.offsetHeight;
    road.setAttribute('viewBox', `0 0 ${W} ${H}`);
    road.style.height = H + 'px';
    const pts = []; const step = 170;
    for (let y = 0, i = 0; y <= H; y += step, i++) pts.push([W * (i % 2 ? .7 : .32) + Math.sin(i * 1.7) * W * .06, y]);
    const d = smooth(pts);
    el('path', { d, fill: 'none', stroke: '#e6d9c3', 'stroke-width': Math.max(10, W * .12), 'stroke-linecap': 'round' }, road);
    el('path', { d, fill: 'none', stroke: SOFT, 'stroke-width': 1.2, 'stroke-dasharray': '2 9', 'stroke-linecap': 'round', opacity: .6 }, road);
    inkPath = el('path', { d, fill: 'none', stroke: INK, 'stroke-width': 2, 'stroke-linecap': 'round' }, road);
    path = inkPath; total = path.getTotalLength();
    path.style.strokeDasharray = total; path.style.strokeDashoffset = total;
    // milestones: a little post beside the road at each stop
    trail.querySelectorAll('.stop').forEach(s => {
      const y = s.offsetTop + 18;
      const p = pointAtY(y);
      el('circle', { cx: p.x, cy: y, r: 6, fill: RED, stroke: INK, 'stroke-width': 1.6 }, road);
    });
    update();
  }
  function pointAtY(y) { // binary search along the path for a given y
    let lo = 0, hi = total;
    for (let k = 0; k < 24; k++) { const m = (lo + hi) / 2; if (path.getPointAtLength(m).y < y) lo = m; else hi = m; }
    return path.getPointAtLength(lo);
  }

  // ---- scroll: walk the agent, ink the road ----
  let ticking = false, lastX = 0;
  function update() {
    ticking = false;
    if (!path) return;
    const r = trail.getBoundingClientRect();
    const y = Math.min(Math.max(innerHeight * .5 - r.top, 0), H - 20);
    const p = pointAtY(y);
    const len = (() => { let lo = 0, hi = total; for (let k = 0; k < 24; k++) { const m = (lo + hi) / 2; if (path.getPointAtLength(m).y < y) lo = m; else hi = m; } return lo; })();
    path.style.strokeDashoffset = Math.max(total - len, 0);
    const scale = W / 150;
    const face = p.x < lastX - .5 ? -1 : 1; lastX = p.x;
    const bob = reduce ? 0 : Math.sin(y / 14) * 2.2;
    walker.style.opacity = r.top < innerHeight * .75 ? 1 : 0;
    walker.style.transform = `translate(${p.x - walker.clientWidth / 2}px, ${y - walker.clientHeight + 8 + bob}px)`;
    body.setAttribute('transform', `scale(${face} 1)`);
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener('resize', () => requestAnimationFrame(build));
  document.fonts && document.fonts.ready.then(build);
  addEventListener('load', build);

  // ---- objects settle in once as you reach them ----
  const reveal = [...trail.querySelectorAll('.note, .crate, .badge, .print, .letter, .end')];
  reveal.forEach((n, i) => { n.setAttribute('data-reveal', ''); n.style.transitionDelay = `${(i % 3) * 90}ms`; });
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .15 });
  reveal.forEach(n => io.observe(n));

  // ---- doodles on the blueprints ----
  const doodles = {
    'aye-aye': (rc, s) => { s.appendChild(rc.rectangle(18, 10, 84, 44, { stroke: INK, roughness: 1.4 })); s.appendChild(rc.linearPath([[34, 54], [30, 70], [48, 54]], { stroke: INK })); s.appendChild(rc.linearPath([[44, 32], [56, 44], [80, 20]], { stroke: RED, strokeWidth: 3 })); },
    door: (rc, s) => { s.appendChild(rc.rectangle(40, 8, 40, 66, { stroke: INK, roughness: 1.3 })); s.appendChild(rc.rectangle(44, 12, 32, 58, { stroke: INK, fill: '#5f7d89', fillStyle: 'hachure', hachureGap: 5 })); s.appendChild(rc.rectangle(66, 36, 10, 12, { stroke: RED, strokeWidth: 2, fill: RED, fillStyle: 'solid' })); },
    coin: (rc, s) => { s.appendChild(rc.circle(50, 42, 50, { stroke: INK, fill: '#f2c14e', fillStyle: 'hachure', hachureGap: 4 })); s.appendChild(rc.circle(80, 50, 30, { stroke: INK, fill: '#f2c14e', fillStyle: 'solid' })); s.appendChild(rc.line(22, 70, 100, 70, { stroke: RED, strokeWidth: 2.4 })); },
    plane: (rc, s) => { s.appendChild(rc.polygon([[14, 44], [104, 14], [62, 66]], { stroke: INK, roughness: 1.2 })); s.appendChild(rc.line(62, 66, 54, 40, { stroke: INK })); s.appendChild(rc.curve([[10, 70], [30, 60], [20, 52], [40, 46]], { stroke: SOFT, strokeLineDash: [4, 5] })); },
    eye: (rc, s) => { s.appendChild(rc.ellipse(60, 40, 90, 46, { stroke: INK, roughness: 1.3 })); s.appendChild(rc.circle(60, 40, 26, { stroke: INK, fill: '#5f7d89', fillStyle: 'hachure', hachureGap: 3 })); s.appendChild(rc.circle(60, 40, 9, { stroke: RED, fill: RED, fillStyle: 'solid' })); },
  };
  document.querySelectorAll('.doodle').forEach(s => { const f = doodles[s.dataset.doodle]; if (f) f(rough.svg(s), s); });

  // ---- mailbox at the end of the road ----
  const mb = document.getElementById('mailbox'); const rm = rough.svg(mb);
  mb.appendChild(rm.line(110, 120, 110, 212, { stroke: INK, strokeWidth: 3 }));
  mb.appendChild(rm.line(70, 212, 160, 212, { stroke: INK, strokeWidth: 2 }));
  mb.appendChild(rm.path('M50 120 L50 70 Q50 40 85 40 L150 40 Q175 40 175 70 L175 120 Z', { stroke: INK, strokeWidth: 2, fill: '#fbf6ec', fillStyle: 'solid' }));
  mb.appendChild(rm.path('M50 120 L50 70 Q50 40 85 40 L95 40 Q120 40 120 70 L120 120 Z', { stroke: INK, strokeWidth: 1.6, fill: '#e9dcc5', fillStyle: 'hachure', hachureGap: 5 }));
  const flag = el('g', {}, mb);
  flag.appendChild(rm.line(165, 70, 165, 20, { stroke: INK, strokeWidth: 2.4 }));
  flag.appendChild(rm.rectangle(165, 20, 30, 18, { stroke: INK, fill: RED, fillStyle: 'solid' }));
  const env = el('g', {}, mb);
  env.appendChild(rm.rectangle(64, 92, 44, 26, { stroke: INK, fill: '#fff8df', fillStyle: 'solid' }));
  env.appendChild(rm.linearPath([[64, 92], [86, 106], [108, 92]], { stroke: INK }));
  if (!reduce) {
    const endObs = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) {
        gsap.fromTo(flag, { rotation: 70, svgOrigin: '165 70' }, { rotation: 0, svgOrigin: '165 70', duration: 1.2, ease: 'elastic.out(1, .4)' });
        gsap.fromTo(env, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .8, delay: .3, ease: 'back.out(1.6)' });
        endObs.disconnect();
      }
    }), { threshold: .5 });
    endObs.observe(mb);
  }
})();
