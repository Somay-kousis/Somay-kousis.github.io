// "Take the tour": a guided play-through of the town, with one caption per stop.
// Also used to record the LinkedIn video (?tour=1&rec=1 starts it automatically and hides the UI chrome).
(() => {
  const params = new URLSearchParams(location.search);
  const rec = params.has('rec');
  const $ = s => document.querySelector(s);
  const cap = $('#tour-cap'), capText = $('#tour-cap-text'), btn = $('#tour-btn'), stopBtn = $('#tour-stop');
  let running = false, cancelled = false;

  const wait = ms => new Promise((res, rej) => { const t = setTimeout(res, ms); stopWaiters.push(() => { clearTimeout(t); rej(new Error('stop')); }); });
  let stopWaiters = [];
  const say = text => { capText.textContent = text; gsap.fromTo(cap, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: .4 }); };
  const click = el => el && el.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  const openB = id => click(document.getElementById('b-' + id));
  const back = scene => click(document.querySelector(`#${scene} [data-back]`));
  const mode = (scene, m) => click(document.querySelector(`#${scene} [data-mode="${m}"]`));
  const FAST = 2;
  // play a scene's run at 2x, wait until it really finishes (the button re-enables), then a beat to read the result
  const run = async sel => {
    const b = $(sel);
    gsap.globalTimeline.timeScale(FAST); click(b);
    try {
      for (let t = 0; b.disabled && t < 20000; t += 100) await wait(100);
    } finally { gsap.globalTimeline.timeScale(1); }
    await wait(rec ? 1000 : 800);
  };
  const scrollToY = (y, secs) => new Promise(res => {
    y = Math.max(0, Math.min(y, document.documentElement.scrollHeight - innerHeight)); // never aim past the real bottom
    const o = { y: scrollY };
    gsap.to(o, { y, duration: secs, ease: 'power1.inOut', onUpdate: () => scrollTo({ top: o.y, behavior: 'instant' }), onComplete: res });
  });

  async function tour() {
    if (running) return;
    running = true; cancelled = false; stopWaiters = [];
    document.body.classList.add('touring');
    cap.hidden = false;
    try {
      scrollTo(0, 0);
      say("Hi, I'm Somay. I fix AI agents and run small teams.");
      await wait(rec ? 3000 : 2200);

      // the short version first: one smooth scroll down the road to the mailbox
      say('Short version first. What I do now, my work, my teams, and letters from people I worked with.');
      const end = document.getElementById('s-hi');
      await scrollToY(end.getBoundingClientRect().top + scrollY - 120, rec ? 16 : 12);
      say('somaykousis@gmail.com');
      await wait(rec ? 1800 : 1400);

      // then back up into the town
      await scrollToY(0, 2.2);
      say('The long version is the town. Each building is real work.');
      await wait(rec ? 3200 : 2400);

      say('NVIDIA: agents were told to stop after 3 tool calls. They made a 4th.');
      openB('nvidia'); await wait(1500);
      mode('scene-nvidia', 'before'); await run('#nv-run');
      say('I made the graph count its own calls. Now it stops at 3.');
      mode('scene-nvidia', 'after'); await run('#nv-run');
      back('scene-nvidia'); await wait(1100);

      say('Google ADK: a paused helper agent stole every turn after it.');
      openB('adk'); await wait(1500);
      mode('scene-adk', 'before'); await run('#adk-run');
      back('scene-adk'); await wait(1100);

      say('Krkn: chaos drills scored as passing, without ever running.');
      openB('krkn'); await wait(1500);
      mode('scene-krkn', 'before'); await run('#kr-run');
      say('One rename later, the drills really run.');
      mode('scene-krkn', 'after'); await run('#kr-run');
      back('scene-krkn'); await wait(1100);

      say('LLM4S: I write the design first, then ship it in small slices.');
      openB('llm4s'); await wait(1500);
      click(document.querySelector('[aria-label="Open RFC 0013: llm4s-eval"]')); await wait(4200);
      back('scene-llm4s'); await wait(1100);

      say('Apart: a real AI escape, turned into 9 rules by a team of three.');
      openB('apart'); await wait(1500);
      mode('scene-apart', 'before'); await run('#ap-run');
      mode('scene-apart', 'after'); await run('#ap-run');
      back('scene-apart'); await wait(1100);

      say('The town hall: the teams I run, and what we did.');
      openB('hall'); await wait(1500);
      click(document.querySelector('[aria-label="Fair Launch: read the minutes"]')); await wait(2400);
      click(document.querySelector('[aria-label="Student Gyan Movement: read the minutes"]')); await wait(2600);
      back('scene-hall'); await wait(1100);

      say('My house. A photo, a poem, and how to reach me.');
      openB('home'); await wait(2600);
      window.Town.openPoem && window.Town.openPoem(); await wait(3400);
      const sheet = document.getElementById('sheet'); if (sheet.open) sheet.close();
      await wait(600); back('scene-home'); await wait(1600);

      say('somaykousis@gmail.com');
      await wait(rec ? 3500 : 2200);
    } catch (e) { /* stopped */ }
    finish();
  }
  function finish() {
    running = false;
    gsap.globalTimeline.timeScale(1);
    stopWaiters.forEach(f => { try { f(); } catch (e) {} }); stopWaiters = [];
    gsap.to(cap, { opacity: 0, duration: .3, onComplete: () => { cap.hidden = true; } });
    document.body.classList.remove('touring');
  }
  function stop() { if (!running) return; cancelled = true; stopWaiters.forEach(f => { try { f(); } catch (e) {} }); }

  btn.addEventListener('click', tour);
  stopBtn.addEventListener('click', stop);
  addEventListener('keydown', e => { if (running && e.key !== 'Shift') stop(); });
  window.Town.tour = tour;

  if (rec) document.body.classList.add('recording');
  if (params.has('tour')) addEventListener('load', () => setTimeout(tour, 300));
})();
