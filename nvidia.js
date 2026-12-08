// NVIDIA workshop scene: max_tool_calls = 3, before and after PR #2365.
(() => {
  const { el, INK, RED, AGENT, SOFT, ink, reduce } = window.Town;
  const svg = document.getElementById('nv-svg');
  const rc = rough.svg(svg);
  const LIMIT = 3, STEP_BUDGET = (LIMIT + 1) * 2; // the old guard: recursion_limit = (N + 1) * 2
  const txt = (x, y, s, size = 20, anchor = 'middle', fill = INK, weight = 500) => {
    const t = el('text', { x, y, 'text-anchor': anchor, 'font-size': size, 'font-weight': weight, fill }, svg); t.textContent = s; return t;
  };

  // ---- room ----
  svg.appendChild(rc.line(20, 440, 880, 440, ink({ strokeWidth: 2 })));
  svg.appendChild(rc.rectangle(30, 60, 250, 92, ink({ fill: '#fbf6ec', fillStyle: 'solid' })));
  txt(155, 94, 'house rule', 17, 'middle', SOFT);
  txt(155, 128, 'max_tool_calls = 3', 21, 'middle', INK, 600);

  // tool shelf
  svg.appendChild(rc.rectangle(600, 150, 250, 230, ink()));
  [230, 310].forEach(y => svg.appendChild(rc.line(600, y, 850, y, ink())));
  const tools = ['search', 'read_file', 'send_email', 'charge_card', 'web_fetch', 'write_file'];
  const toolPos = tools.map((_, i) => [640 + (i % 3) * 80, 205 + Math.floor(i / 3) * 80]);
  tools.forEach((name, i) => {
    const [x, y] = toolPos[i];
    svg.appendChild(rc.rectangle(x - 30, y - 34, 60, 34, ink({ fill: i === 3 ? '#f1c3b8' : '#e9dcc5', fillStyle: 'hachure', hachureGap: 5, strokeWidth: 1.3 })));
    txt(x, y + 18, name, 13, 'middle', SOFT);
  });

  // counters on the wall
  const meter = (x, y, label, max) => {
    svg.appendChild(rc.rectangle(x, y, 280, 70, ink({ fill: '#fbf6ec', fillStyle: 'solid' })));
    txt(x + 14, y + 24, label, 16, 'start', SOFT);
    const val = txt(x + 14, y + 56, `0 / ${label === 'tool calls' ? LIMIT : max}`, 24, 'start', INK, 600);
    const pips = [];
    for (let i = 0; i < max; i++) {
      const p = el('circle', { cx: x + 180 + (i % 4) * 22, cy: y + (max > 4 ? 38 : 46) + Math.floor(i / 4) * 20, r: 7, fill: 'none', stroke: INK, 'stroke-width': 1.4 }, svg);
      pips.push(p);
    }
    return { val, pips, max };
  };
  const calls = meter(300, 60, 'tool calls', 4);
  const steps = meter(300, 150, 'graph steps', STEP_BUDGET);
  txt(440, 245, 'the old guard only watched steps', 14, 'middle', SOFT);

  // desk where the agent works
  svg.appendChild(rc.rectangle(70, 330, 180, 26, ink({ fill: '#c9b9a3', fillStyle: 'hachure', hachureGap: 5 })));
  svg.appendChild(rc.line(90, 356, 90, 440, ink())); svg.appendChild(rc.line(230, 356, 230, 440, ink()));

  // outbox where finished calls fly out
  const outbox = [40, 250];

  // ---- the agent ----
  const agent = el('g', {}, svg);
  const body = el('g', {}, agent);
  el('path', { d: 'M-22 12 C-26 -16 -14 -30 0 -30 C14 -30 26 -16 22 12 C16 20 -16 20 -22 12 Z', fill: AGENT, stroke: INK, 'stroke-width': 2 }, body);
  el('line', { x1: 0, y1: -30, x2: 4, y2: -44, stroke: INK, 'stroke-width': 2 }, body);
  el('circle', { cx: 4, cy: -46, r: 4, fill: INK }, body);
  const eyes = el('g', {}, body);
  el('ellipse', { cx: -8, cy: -8, rx: 3, ry: 4.4, fill: INK }, eyes);
  el('ellipse', { cx: 8, cy: -8, rx: 3, ry: 4.4, fill: INK }, eyes);
  const carry = el('g', { opacity: 0 }, agent);
  carry.appendChild(rc.rectangle(-18, -78, 36, 22, ink({ fill: '#e9dcc5', fillStyle: 'solid', strokeWidth: 1.2 })));
  const bubble = el('g', { opacity: 0 }, agent);
  bubble.appendChild(rc.rectangle(18, -110, 170, 40, ink({ fill: '#fbf6ec', fillStyle: 'solid', strokeWidth: 1.4 })));
  const bubbleText = el('text', { x: 103, y: -84, 'text-anchor': 'middle', 'font-size': 16, fill: INK }, bubble);

  const HOME = { x: 160, y: 420 };
  const pos = { ...HOME };
  const place = () => agent.setAttribute('transform', `translate(${pos.x} ${pos.y})`);
  place();

  // stamp shown at the end
  const stamp = el('g', { opacity: 0 }, svg);
  stamp.appendChild(rc.rectangle(315, 268, 250, 56, { stroke: RED, strokeWidth: 2.4, roughness: 1.6 }));
  const stampText = el('text', { x: 440, y: 304, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 600, fill: RED }, stamp);

  // ---- state ----
  let mode = 'before';
  let tl = null;
  const status = document.getElementById('nv-status');
  const runBtn = document.getElementById('nv-run');

  function setMeter(m, n, over = false) {
    m.val.textContent = `${n} / ${m === calls ? LIMIT : m.max}`;
    m.val.setAttribute('fill', over ? RED : INK);
    m.pips.forEach((p, i) => {
      p.setAttribute('fill', i < n ? (i >= LIMIT && m === calls ? RED : INK) : 'none');
    });
  }
  function reset() {
    if (tl) tl.kill();
    pos.x = HOME.x; pos.y = HOME.y; place();
    gsap.set([carry, bubble, stamp], { opacity: 0 });
    setMeter(calls, 0); setMeter(steps, 0);
    svg.querySelectorAll('.flying').forEach(n => n.remove());
    runBtn.disabled = false;
  }
  function say(t) { status.textContent = t; }
  function speak(tlx, s, at) {
    tlx.call(() => { bubbleText.textContent = s; }, null, at).to(bubble, { opacity: 1, duration: .2 }, at).to(bubble, { opacity: 0, duration: .2 }, '>+0.9');
  }

  function oneCall(tlx, i) {
    const [tx, ty] = toolPos[i % tools.length];
    const walk = reduce ? 0 : .7;
    tlx.to(pos, { x: tx - 60, y: 420, duration: walk, ease: 'power1.inOut', onUpdate: place })
      .to(carry, { opacity: 1, duration: .15 })
      .to(pos, { x: HOME.x, duration: walk, ease: 'power1.inOut', onUpdate: place })
      .to(carry, { opacity: 0, duration: .15 })
      .call(() => {
        // an envelope flies out of the outbox: the tool really ran
        const env = el('g', { class: 'flying' }, svg);
        env.appendChild(rc.rectangle(-16, -10, 32, 20, ink({ fill: '#fbf6ec', fillStyle: 'solid', strokeWidth: 1.2 })));
        env.setAttribute('transform', `translate(${HOME.x} ${HOME.y - 80})`);
        const p = { x: HOME.x, y: HOME.y - 80 };
        gsap.to(p, { x: outbox[0] - 60, y: outbox[1] - 40 - i * 10, duration: reduce ? 0 : .8, ease: 'power2.in',
          onUpdate: () => env.setAttribute('transform', `translate(${p.x} ${p.y}) rotate(${(p.x - HOME.x) / 8})`),
          onComplete: () => env.remove() });
        const n = i + 1;
        setMeter(calls, n, n > LIMIT);
        setMeter(steps, Math.min(n * 2, STEP_BUDGET), n * 2 >= STEP_BUDGET);
        say(`Tool call ${n}: ${tools[i % tools.length]}.` + (n > LIMIT ? ' That one was past the limit.' : ''));
      })
      .to({}, { duration: reduce ? .1 : .35 });
  }

  function run() {
    reset();
    runBtn.disabled = true;
    tl = gsap.timeline({ onComplete: () => { runBtn.disabled = false; } });
    say('The agent keeps wanting more tools. Watch the counters.');
    speak(tl, 'I need another tool', 0);
    if (mode === 'before') {
      for (let i = 0; i < LIMIT + 1; i++) oneCall(tl, i);
      tl.call(() => {
        stampText.textContent = '4 calls. Limit was 3.';
        say('The old guard counted 8 steps and saw nothing wrong. The fourth tool, charge_card, ran anyway.');
      }).to(stamp, { opacity: 1, duration: .3 });
    } else {
      for (let i = 0; i < LIMIT; i++) oneCall(tl, i);
      speak(tl, 'one more tool...', '>');
      tl.to(pos, { x: toolPos[3][0] - 80, duration: reduce ? 0 : .6, onUpdate: place })
        .call(() => {
          stampText.textContent = 'Stopped at 3 calls.';
          say('The graph counted its own calls and refused the fourth. Same limit message as before, one less surprise.');
        })
        .to(stamp, { opacity: 1, duration: .3 })
        .to(pos, { x: HOME.x, duration: reduce ? 0 : .7, onUpdate: place });
    }
  }

  document.querySelectorAll('#scene-nvidia .toggle button').forEach(b => b.addEventListener('click', () => {
    mode = b.dataset.mode;
    document.querySelectorAll('#scene-nvidia .toggle button').forEach(x => x.setAttribute('aria-checked', x === b ? 'true' : 'false'));
    reset();
    say(mode === 'before' ? 'Before the fix. Press run.' : 'With the fix from PR #2365. Press run.');
  }));
  runBtn.addEventListener('click', run);
  document.addEventListener('scene:close', reset);

  // idle blink
  if (!reduce) setInterval(() => gsap.fromTo(eyes, { scaleY: 1, transformOrigin: '0 -8px' }, { scaleY: .1, duration: .08, yoyo: true, repeat: 1 }), 2600);
})();
