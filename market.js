// Market street: five stalls for the smaller projects. Hovering a stall lifts its card.
(() => {
  const { el, INK, RED, SOFT, ink, reduce } = window.Town;
  const svg = document.getElementById('mk-svg');
  const rc = rough.svg(svg);
  const names = ['Anthropic', 'OpenVINO', 'capa', 'Agent Framework', 'WasmEdge'];
  const cards = [...document.querySelectorAll('#scene-market .stall-card')];
  svg.appendChild(rc.line(10, 180, 890, 180, ink({ strokeWidth: 2 })));
  names.forEach((n, i) => {
    const x = 90 + i * 180;
    const g = el('g', { style: 'cursor:pointer' }, svg);
    el('rect', { x: x - 90, y: 20, width: 180, height: 165, fill: 'transparent' }, g);
    const lift = el('g', {}, g);
    lift.appendChild(rc.rectangle(x - 70, 92, 140, 88, ink({ fill: '#fbf6ec', fillStyle: 'solid' })));
    lift.appendChild(rc.polygon([[x - 84, 92], [x + 84, 92], [x + 70, 52], [x - 70, 52]], ink({ fill: i % 2 ? RED : '#e9dcc5', fillStyle: 'hachure', hachureGap: 4 })));
    lift.appendChild(rc.line(x - 70, 92, x - 70, 180, ink({ strokeWidth: 2 })));
    lift.appendChild(rc.line(x + 70, 92, x + 70, 180, ink({ strokeWidth: 2 })));
    const t = el('text', { x, y: 142, 'text-anchor': 'middle', 'font-size': n.length > 10 ? 14 : 18, 'font-weight': 600 }, lift); t.textContent = n;
    const on = () => { cards.forEach((c, k) => c.classList.toggle('hot', k === i)); if (!reduce) gsap.to(lift, { y: -6, duration: .25 }); };
    const off = () => { cards[i].classList.remove('hot'); gsap.to(lift, { y: 0, duration: .25 }); };
    g.addEventListener('mouseenter', on); g.addEventListener('mouseleave', off);
    g.addEventListener('click', () => cards[i].querySelector('a').focus());
    cards[i].addEventListener('mouseenter', on); cards[i].addEventListener('mouseleave', off);
  });
})();
