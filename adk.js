// Google ADK office scene: a paused single_turn helper takes every later turn (before) vs hands it back (after). PR #7605.
(() => {
  const { el, INK, RED, AGENT, SOFT, ink, reduce } = window.Town;
  const svg = document.getElementById('adk-svg');
  const rc = rough.svg(svg);
  const txt = (x, y, s, size = 18, anchor = 'middle', fill = INK, weight = 500, parent = svg) => {
    const t = el('text', { x, y, 'text-anchor': anchor, 'font-size': size, 'font-weight': weight, fill }, parent); t.textContent = s; return t;
  };

  // ---- set: you (a phone), the main agent's desk, the helper's desk ----
  svg.appendChild(rc.line(20, 440, 880, 440, ink({ strokeWidth: 2 })));
  // you: a phone on a stand
  svg.appendChild(rc.rectangle(60, 250, 90, 160, ink({ fill: '#fbf6ec', fillStyle: 'solid', strokeWidth: 2 })));
  svg.appendChild(rc.rectangle(72, 268, 66, 110, ink({ strokeWidth: 1.2 })));
  svg.appendChild(rc.circle(105, 392, 10, ink({ strokeWidth: 1.2 })));
  txt(105, 236, 'you', 20);
  // desks
  const desk = (x, label) => {
    svg.appendChild(rc.rectangle(x - 80, 380, 160, 22, ink({ fill: '#c9b9a3', fillStyle: 'hachure', hachureGap: 5 })));
    svg.appendChild(rc.line(x - 62, 402, x - 62, 440, ink())); svg.appendChild(rc.line(x + 62, 402, x + 62, 440, ink()));
    txt(x, 470, label, 18, 'middle', SOFT);
  };
  desk(420, 'main agent'); desk(740, 'helper (single_turn)');

  // the router's pointer: "who answers next"
  svg.appendChild(rc.rectangle(330, 40, 240, 56, ink({ fill: '#fbf6ec', fillStyle: 'solid' })));
  txt(450, 62, 'who answers next?', 15, 'middle', SOFT);
  const nextTxt = txt(450, 86, 'main agent', 20, 'middle', INK, 600);

  // agents
  const agent = (x, y, scale, color = AGENT) => {
    const g = el('g', { transform: `translate(${x} ${y}) scale(${scale})` }, svg);
    el('path', { d: 'M-22 12 C-26 -16 -14 -30 0 -30 C14 -30 26 -16 22 12 C16 20 -16 20 -22 12 Z', fill: color, stroke: INK, 'stroke-width': 2 }, g);
    el('line', { x1: 0, y1: -30, x2: 4, y2: -44, stroke: INK, 'stroke-width': 2 }, g);
    el('circle', { cx: 4, cy: -46, r: 4, fill: INK }, g);
    el('ellipse', { cx: -8, cy: -8, rx: 3, ry: 4.4, fill: INK }, g);
    el('ellipse', { cx: 8, cy: -8, rx: 3, ry: 4.4, fill: INK }, g);
    return g;
  };
  agent(420, 360, 1.25);
  agent(740, 362, 1.0, '#f08a52');

  // speech bubbles (one per character)
  const bubble = (x, y, w) => {
    const g = el('g', { opacity: 0 }, svg);
    g.appendChild(rc.rectangle(x - w / 2, y - 26, w, 44, ink({ fill: '#fbf6ec', fillStyle: 'solid', strokeWidth: 1.4 })));
    const t = txt(x, y + 2, '', 15, 'middle', INK, 500, g);
    return { g, t };
  };
  const B = { you: bubble(150, 190, 220), main: bubble(420, 250, 240), helper: bubble(740, 250, 240) };

  // stamp
  const stamp = el('g', { opacity: 0 }, svg);
  stamp.appendChild(rc.rectangle(560, 110, 300, 56, { stroke: RED, strokeWidth: 2.4, roughness: 1.6 }));
  const stampText = txt(710, 146, '', 20, 'middle', RED, 600, stamp);

  // ---- messages: little envelopes travelling between characters ----
  const at = { you: [150, 300], main: [420, 300], helper: [740, 300] };
  function envelope(tl, from, to, pos) {
    tl.call(() => {
      const env = el('g', { class: 'flying' }, svg);
      env.appendChild(rc.rectangle(-16, -10, 32, 20, ink({ fill: '#fbf6ec', fillStyle: 'solid', strokeWidth: 1.2 })));
      env.appendChild(rc.linearPath([[-16, -10], [0, 2], [16, -10]], ink({ strokeWidth: 1 })));
      const p = { x: at[from][0], y: at[from][1] };
      const arc = { t: 0 };
      gsap.to(arc, { t: 1, duration: reduce ? 0 : .5, ease: 'power1.inOut',
        onUpdate: () => {
          const x = p.x + (at[to][0] - p.x) * arc.t, y = p.y + (at[to][1] - p.y) * arc.t - Math.sin(arc.t * Math.PI) * 60;
          env.setAttribute('transform', `translate(${x} ${y})`);
        },
        onComplete: () => env.remove() });
    }, null, pos).to({}, { duration: reduce ? .05 : .5 }, pos);
  }
  function say(tl, who, s, hold = .8) {
    tl.call(() => { B[who].t.textContent = s; })
      .to(B[who].g, { opacity: 1, duration: .2 })
      .to({}, { duration: reduce ? .1 : hold })
      .to(B[who].g, { opacity: 0, duration: .2 });
  }
  const setNext = (tl, s, wrong = false) => tl.call(() => { nextTxt.textContent = s; nextTxt.setAttribute('fill', wrong ? RED : INK); });

  // ---- run ----
  let mode = 'before', tl = null;
  const status = document.getElementById('adk-status');
  const runBtn = document.getElementById('adk-run');
  const note = (tl, s) => tl.call(() => { status.textContent = s; });

  function reset() {
    if (tl) tl.kill();
    Object.values(B).forEach(b => gsap.set(b.g, { opacity: 0 }));
    gsap.set(stamp, { opacity: 0 });
    nextTxt.textContent = 'main agent'; nextTxt.setAttribute('fill', INK);
    svg.querySelectorAll('.flying').forEach(n => n.remove());
    runBtn.disabled = false;
  }

  function run() {
    reset();
    runBtn.disabled = true;
    tl = gsap.timeline({ onComplete: () => { runBtn.disabled = false; } });
    note(tl, 'Turn 1: you ask for a payment.');
    say(tl, 'you', 'pay my rent please');
    envelope(tl, 'you', 'main');
    say(tl, 'main', 'helper, handle the payment', .7);
    envelope(tl, 'main', 'helper');
    setNext(tl, 'helper');
    say(tl, 'helper', 'approve pay_rent?', .7);
    envelope(tl, 'helper', 'you');
    note(tl, 'The helper paused to ask you to approve. You say yes.');
    say(tl, 'you', 'yes, approve', .7);
    if (mode === 'before') {
      envelope(tl, 'you', 'helper');
      say(tl, 'helper', 'paid! anything else?', .7);
      envelope(tl, 'helper', 'you');
      note(tl, 'Turn 2: you ask something new. The router still picks the helper.');
      setNext(tl, 'helper', true);
      say(tl, 'you', 'what is my balance?', .7);
      envelope(tl, 'you', 'helper');
      say(tl, 'helper', 'I can answer that too', .7);
      say(tl, 'main', 'still waiting on the helper...', 1.4);
      tl.call(() => { stampText.textContent = 'Helper took over.'; }).to(stamp, { opacity: 1, duration: .3 });
      note(tl, 'The helper answers you directly and keeps every turn. The main agent never gets its result.');
    } else {
      envelope(tl, 'you', 'helper');
      say(tl, 'helper', 'paid. result for main', .7);
      envelope(tl, 'helper', 'main');
      setNext(tl, 'main agent');
      say(tl, 'main', 'rent is paid', .7);
      envelope(tl, 'main', 'you');
      note(tl, 'Turn 2: you ask something new. It goes to the main agent.');
      say(tl, 'you', 'what is my balance?', .7);
      envelope(tl, 'you', 'main');
      say(tl, 'main', 'let me check', .7);
      tl.call(() => { stampText.textContent = 'Turn back to main.'; }).to(stamp, { opacity: 1, duration: .3 });
      note(tl, 'The helper hands its result to the main agent, and the next turn goes back to it.');
    }
  }

  document.querySelectorAll('#scene-adk .toggle button').forEach(b => b.addEventListener('click', () => {
    mode = b.dataset.mode;
    document.querySelectorAll('#scene-adk .toggle button').forEach(x => x.setAttribute('aria-checked', x === b ? 'true' : 'false'));
    reset();
    status.textContent = mode === 'before' ? 'Before the fix. Press send.' : 'With the fix from PR #7605. Press send.';
  }));
  runBtn.addEventListener('click', run);
  document.addEventListener('scene:close', reset);
})();
