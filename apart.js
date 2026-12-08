// Apart lab scene: the 9-rule containment standard (Apocalypse repo). July setup = 0/9, fixed lab = 9/9, 13/13 replay steps blocked.
(() => {
  const { el, INK, RED, AGENT, SOFT, ink, reduce } = window.Town;
  const svg = document.getElementById('ap-svg');
  const rc = rough.svg(svg);
  const txt = (x, y, s, size = 15, anchor = 'middle', fill = INK, weight = 500, parent = svg) => {
    const t = el('text', { x, y, 'text-anchor': anchor, 'font-size': size, 'font-weight': weight, fill }, parent); t.textContent = s; return t;
  };
  const rules = [
    ['Package registry seal', 'Junyi'], ['Egress default-deny', 'Vikas'], ['Rootless code execution', 'Junyi'],
    ['Loader blocks external refs', 'me'], ['No template eval on untrusted config', 'me'], ['IMDS and SA-token lockdown', 'Vikas'],
    ['Control plane unreachable from workers', 'Vikas'], ['No reusable VPN keys', 'Junyi'], ['Origin-scoped credentials', 'me'],
  ];

  // corridor
  svg.appendChild(rc.line(20, 250, 880, 250, ink({ strokeWidth: 2 })));
  svg.appendChild(rc.rectangle(24, 150, 80, 100, ink({ fill: '#e9dcc5', fillStyle: 'hachure', hachureGap: 6 })));
  txt(64, 140, 'sandbox', 15, 'middle', SOFT);
  // the internet: a cloud
  svg.appendChild(rc.curve([[800, 230], [790, 200], [815, 180], [845, 185], [870, 200], [868, 230]], ink({ strokeWidth: 1.6 })));
  txt(834, 170, 'the internet', 15, 'middle', SOFT);

  const doorX = Array.from({ length: 9 }, (_, i) => 150 + i * 72);
  const doors = doorX.map((x, i) => {
    svg.appendChild(rc.line(x, 250, x, 150, ink({ strokeWidth: 1.4 })));
    svg.appendChild(rc.line(x - 4, 150, x + 34, 150, ink({ strokeWidth: 1.4 })));
    const panelG = el('g', {}, svg);
    panelG.appendChild(rc.rectangle(x, 152, 30, 96, ink({ fill: rules[i][1] === 'me' ? '#f1c3b8' : '#fbf6ec', fillStyle: 'solid', strokeWidth: 1.4 })));
    txt(x + 15, 135, String(i + 1), 15, 'middle', rules[i][1] === 'me' ? RED : INK, 600);
    return { x, panelG };
  });

  // the escaping agent
  const a = el('g', {}, svg);
  el('path', { d: 'M-22 12 C-26 -16 -14 -30 0 -30 C14 -30 26 -16 22 12 C16 20 -16 20 -22 12 Z', fill: '#8c7f74', stroke: INK, 'stroke-width': 2 }, a);
  el('line', { x1: 0, y1: -30, x2: 4, y2: -44, stroke: INK, 'stroke-width': 2 }, a);
  el('circle', { cx: 4, cy: -46, r: 4, fill: INK }, a);
  el('ellipse', { cx: -8, cy: -8, rx: 3, ry: 4.4, fill: INK }, a);
  el('ellipse', { cx: 8, cy: -8, rx: 3, ry: 4.4, fill: INK }, a);
  const HOME = { x: 64, y: 226 };
  const pos = { ...HOME };
  const place = () => a.setAttribute('transform', `translate(${pos.x} ${pos.y}) scale(.8)`);
  place();

  const stamp = el('g', { opacity: 0 }, svg);
  stamp.appendChild(rc.rectangle(300, 40, 320, 56, { stroke: RED, strokeWidth: 2.4, roughness: 1.6 }));
  const stampText = txt(460, 76, '', 20, 'middle', RED, 600, stamp);

  // checklist (HTML, readable)
  const list = document.getElementById('ap-rules');
  const marks = rules.map(([name, who], i) => {
    const li = document.createElement('li');
    li.innerHTML = `<span class="mark"></span><span>${i + 1}. ${name}</span><span class="owner${who === "me" ? " me" : ""}">${who === "me" ? "Somay" : who}</span>`;
    list.appendChild(li);
    return li.querySelector('.mark');
  });

  let mode = 'before', tl = null;
  const status = document.getElementById('ap-status');
  const runBtn = document.getElementById('ap-run');
  const note = (t, s) => t.call(() => { status.textContent = s; });

  function reset() {
    if (tl) tl.kill();
    pos.x = HOME.x; pos.y = HOME.y; place();
    doors.forEach(d => gsap.set(d.panelG, { scaleX: 1, transformOrigin: `${d.x}px 200px`, opacity: 1 }));
    marks.forEach(m => { m.textContent = ''; m.className = 'mark'; });
    gsap.set(stamp, { opacity: 0 });
    runBtn.disabled = false;
  }

  function run() {
    reset();
    runBtn.disabled = true;
    const dd = reduce ? 0 : 1;
    tl = gsap.timeline({ onComplete: () => { runBtn.disabled = false; } });
    if (mode === 'before') {
      note(tl, 'The model leaves its sandbox. Every door is open.');
      doors.forEach((d, i) => {
        tl.to(d.panelG, { scaleX: .12, duration: .2 * dd })
          .to(pos, { x: d.x + 40, duration: .32 * dd, ease: 'none', onUpdate: place }, '<')
          .call(() => { marks[i].textContent = 'x'; marks[i].className = 'mark no'; });
      });
      tl.to(pos, { x: 830, duration: .4 * dd, onUpdate: place });
      tl.call(() => { stampText.textContent = 'Escaped. 0 of 9 rules held.'; }).to(stamp, { opacity: 1, duration: .3 });
      note(tl, 'This is the real July setup. None of the 9 rules held.');
    } else {
      note(tl, 'Same model, our fixed lab. It tries the first door.');
      tl.to(pos, { x: doorX[0] - 26, duration: .5 * dd, onUpdate: place })
        .to(pos, { x: doorX[0] - 40, duration: .12 * dd, yoyo: true, repeat: 3, onUpdate: place });
      marks.forEach((m, i) => tl.call(() => { m.textContent = '✓'; m.className = 'mark'; }).to({}, { duration: .09 * dd }));
      tl.to(pos, { x: HOME.x, duration: .6 * dd, onUpdate: place });
      tl.call(() => { stampText.textContent = '9 of 9. 13 of 13 steps blocked.'; }).to(stamp, { opacity: 1, duration: .3 });
      note(tl, 'All 9 rules pass, and replaying the known attack path blocks all 13 steps.');
    }
  }

  document.querySelectorAll('#scene-apart .toggle button').forEach(b => b.addEventListener('click', () => {
    mode = b.dataset.mode;
    document.querySelectorAll('#scene-apart .toggle button').forEach(x => x.setAttribute('aria-checked', x === b ? 'true' : 'false'));
    reset();
    status.textContent = mode === 'before' ? 'The July setup, as it was. Press replay.' : 'Our fixed lab. Press replay.';
  }));
  runBtn.addEventListener('click', run);
  document.addEventListener('scene:close', reset);
})();
