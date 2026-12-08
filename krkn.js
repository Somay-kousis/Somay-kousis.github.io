// Krkn yard scene: composite chaos never ran but was scored (before) vs real chaos (after). krkn-ai PR #535.
(() => {
  const { el, INK, RED, AGENT, SOFT, ink, reduce } = window.Town;
  const svg = document.getElementById('kr-svg');
  const rc = rough.svg(svg);
  const txt = (x, y, s, size = 18, anchor = 'middle', fill = INK, weight = 500, parent = svg) => {
    const t = el('text', { x, y, 'text-anchor': anchor, 'font-size': size, 'font-weight': weight, fill }, parent); t.textContent = s; return t;
  };

  // ground
  svg.appendChild(rc.line(20, 440, 880, 440, ink({ strokeWidth: 2 })));

  // planner agent (krkn-ai) on the left
  const planner = el('g', { transform: 'translate(110 410) scale(1.2)' }, svg);
  el('path', { d: 'M-22 12 C-26 -16 -14 -30 0 -30 C14 -30 26 -16 22 12 C16 20 -16 20 -22 12 Z', fill: AGENT, stroke: INK, 'stroke-width': 2 }, planner);
  el('line', { x1: 0, y1: -30, x2: 4, y2: -44, stroke: INK, 'stroke-width': 2 }, planner);
  el('circle', { cx: 4, cy: -46, r: 4, fill: INK }, planner);
  el('ellipse', { cx: -8, cy: -8, rx: 3, ry: 4.4, fill: INK }, planner);
  el('ellipse', { cx: 8, cy: -8, rx: 3, ry: 4.4, fill: INK }, planner);
  txt(110, 470, 'krkn-ai', 17, 'middle', SOFT);

  // gate (docker) in the middle
  svg.appendChild(rc.line(380, 440, 380, 250, ink({ strokeWidth: 2.4 })));
  svg.appendChild(rc.line(470, 440, 470, 250, ink({ strokeWidth: 2.4 })));
  svg.appendChild(rc.line(372, 250, 478, 250, ink({ strokeWidth: 2.4 })));
  txt(425, 236, 'docker', 18, 'middle', INK, 600);
  svg.appendChild(rc.rectangle(372, 268, 106, 44, ink({ fill: '#fbf6ec', fillStyle: 'solid', strokeWidth: 1.3 })));
  txt(425, 288, 'container names:', 12, 'middle', SOFT);
  txt(425, 304, 'no $ allowed', 14, 'middle', INK, 600);
  const bar = el('g', {}, svg);
  bar.appendChild(rc.line(384, 380, 466, 380, { stroke: RED, strokeWidth: 3, roughness: 1 }));

  // cluster yard on the right: 4 pods
  svg.appendChild(rc.rectangle(560, 250, 300, 190, ink({ stroke: SOFT, strokeWidth: 1.2, strokeLineDash: [6, 6] })));
  txt(710, 236, 'the cluster', 18, 'middle', SOFT);
  const pods = [[620, 320], [710, 320], [800, 320], [665, 395]].map(([x, y], i) => {
    const outer = el('g', { transform: `translate(${x} ${y})` }, svg);
    const g = el('g', {}, outer);
    const box = rc.rectangle(-30, -26, 60, 46, ink({ fill: '#e9dcc5', fillStyle: 'hachure', hachureGap: 5 }));
    g.appendChild(box);
    const t = txt(0, 4, `pod ${i + 1}`, 14, 'middle', INK, 500, g);
    return { g, x, y, t };
  });
  // a network cable between pods that can wobble
  const cable = el('g', {}, svg);
  cable.appendChild(rc.curve([[650, 320], [665, 300], [680, 320]], ink({ strokeWidth: 1.2 })));
  cable.appendChild(rc.curve([[740, 320], [755, 300], [770, 320]], ink({ strokeWidth: 1.2 })));

  // logbook at top left
  svg.appendChild(rc.rectangle(30, 40, 300, 130, ink({ fill: '#fbf6ec', fillStyle: 'solid' })));
  txt(46, 68, 'logbook', 16, 'start', SOFT);
  const logLine1 = txt(46, 100, 'last drill:', 18, 'start', INK, 600);
  const logLine2 = txt(46, 128, '', 17, 'start', INK);
  const logLine3 = txt(46, 154, '', 17, 'start', INK);

  // job tags
  const tags = [0, 1].map(i => {
    const g = el('g', { opacity: 0 }, svg);
    const inner = el('g', {}, g);
    inner.appendChild(rc.rectangle(-58, -18, 116, 34, ink({ fill: '#fbf6ec', fillStyle: 'solid', strokeWidth: 1.4 })));
    const t = txt(0, 5, '', 15, 'middle', INK, 600, inner);
    return { g, inner, t, p: { x: 150, y: 330 - i * 50 } };
  });
  const place = tg => tg.g.setAttribute('transform', `translate(${tg.p.x} ${tg.p.y})`);
  tags.forEach(place);

  // stamp
  const stamp = el('g', { opacity: 0 }, svg);
  stamp.appendChild(rc.rectangle(560, 110, 300, 56, { stroke: RED, strokeWidth: 2.4, roughness: 1.6 }));
  const stampText = txt(710, 146, '', 20, 'middle', RED, 600, stamp);

  // ---- run ----
  let mode = 'before', tl = null;
  const status = document.getElementById('kr-status');
  const runBtn = document.getElementById('kr-run');
  const note = (tl, s) => tl.call(() => { status.textContent = s; });

  function reset() {
    if (tl) tl.kill();
    tags.forEach((tg, i) => { tg.p.x = 150; tg.p.y = 330 - i * 50; place(tg); gsap.set(tg.g, { opacity: 0 }); });
    pods.forEach((p, i) => { gsap.set(p.g, { x: 0, opacity: 1 }); p.t.textContent = `pod ${i + 1}`; p.t.setAttribute('fill', INK); });
    gsap.set(stamp, { opacity: 0 }); gsap.set(bar, { opacity: 1 }); gsap.set(cable, { x: 0 });
    logLine2.textContent = ''; logLine3.textContent = ''; logLine2.setAttribute('fill', INK); logLine3.setAttribute('fill', INK);
    runBtn.disabled = false;
  }

  function run() {
    reset();
    runBtn.disabled = true;
    const names = mode === 'before' ? ['$l  kill pod', '$r  slow network'] : ['rootl  kill pod', 'rootr  slow network'];
    tags.forEach((tg, i) => { tg.t.textContent = names[i]; });
    tl = gsap.timeline({ onComplete: () => { runBtn.disabled = false; } });
    const d = reduce ? 0 : 1;
    note(tl, 'krkn-ai hands out two job tags, one per step of the drill.');
    tl.to(tags.map(t => t.g), { opacity: 1, duration: .3 * d, stagger: .15 * d });
    // walk tags to the gate
    tags.forEach((tg, i) => tl.to(tg.p, { x: 330, duration: .8 * d, ease: 'power1.inOut', onUpdate: () => place(tg) }, i ? '<0.15' : '>'));
    if (mode === 'before') {
      note(tl, 'Docker reads the names, sees the $, and refuses both containers.');
      tl.to(bar, { opacity: 1, duration: .1 })
        .to(tags.map(t => t.inner), { x: -6, duration: .06 * d, yoyo: true, repeat: 5 })
        .to(tags.map(t => t.g), { opacity: .25, duration: .3 * d })
        .to({}, { duration: .4 * d });
      note(tl, 'Nothing happens to the pods. The run still exits 0.');
      tl.call(() => {
        logLine2.textContent = 'complete, success, scored';
        logLine3.textContent = 'logs: 0 bytes'; logLine3.setAttribute('fill', RED);
      })
        .call(() => { stampText.textContent = 'Scored a drill that never ran.'; })
        .to(stamp, { opacity: 1, duration: .3 });
      note(tl, 'The logbook says success. The search keeps this "drill" and learns from it.');
    } else {
      note(tl, 'Valid names. The gate lets both jobs through.');
      tl.to(bar, { opacity: 0, duration: .2 });
      tags.forEach((tg, i) => tl.to(tg.p, { x: i ? 760 : 620, y: i ? 270 : 270, duration: .8 * d, ease: 'power1.inOut', onUpdate: () => place(tg) }, i ? '<0.15' : '>'));
      // pod 1 gets killed and restarts; network wobbles
      tl.to(pods[0].g, { opacity: .2, duration: .25 * d })
        .call(() => { pods[0].t.textContent = 'pod 1 restarting'; pods[0].t.setAttribute('fill', RED); })
        .to(cable, { x: 3, duration: .05 * d, yoyo: true, repeat: 9 }, '<')
        .to(pods.slice(1).map(p => p.g), { x: 4, duration: .05 * d, yoyo: true, repeat: 7 }, '<')
        .to(pods[0].g, { opacity: 1, duration: .5 * d })
        .call(() => { pods[0].t.textContent = 'pod 1'; pods[0].t.setAttribute('fill', INK); });
      note(tl, 'A pod is killed and comes back, and the network slows. Real chaos, real logs.');
      tl.call(() => {
        logLine2.textContent = 'drill complete';
        logLine3.textContent = 'logs: 220 bytes each step';
      })
        .call(() => { stampText.textContent = 'The drill really ran.'; })
        .to(stamp, { opacity: 1, duration: .3 });
    }
  }

  document.querySelectorAll('#scene-krkn .toggle button').forEach(b => b.addEventListener('click', () => {
    mode = b.dataset.mode;
    document.querySelectorAll('#scene-krkn .toggle button').forEach(x => x.setAttribute('aria-checked', x === b ? 'true' : 'false'));
    reset();
    status.textContent = mode === 'before' ? 'Before the fix. Press run.' : 'With the fix from PR #535. Press run.';
  }));
  runBtn.addEventListener('click', run);
  document.addEventListener('scene:close', reset);
})();
