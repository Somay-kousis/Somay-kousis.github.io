// A sheet of paper that opens over the page: full recommendation letters, and the poem in my house.
(() => {
  const LI = 'https://www.linkedin.com/in/somay-kousis-630ab1313/details/recommendations/';
  const letters = {
    rory: { title: 'Rory Graves', meta: 'AI Software Engineering at The Trade Desk. LLM4S maintainer. 7 Dec 2026', body: [
      'As a maintainer of an open source project, it is always a delight to have active contributor. I have had the pleasure of having Somay actively contribute to the LLM4S project. In a little over a month he went from his first pull request to writing RFCs and designs and building key features, and the way he got there says a lot about him.',
      'He started not with toy issues, but flagged bugs most people never find: streams retried after data had already reached the caller, tokens counted twice, a lock that couldn\'t be interrupted. He arrived with a precise diagnosis, a small fix and a test that proved it. That earned trust quickly. He has gone on to work to specify and build cross project contracts and is working to build out the evaluation capabilities within the project. He writes the design first, breaks the work into slices a reviewer can follow, and takes feedback without fuss.',
      'He has demonstrated both judgement, skill and clear communication when picking up and contributing deeply to the project as it has evolved. His open-source work goes well beyond LLM4S too: it includes NVIDIA\'s agent tooling, OpenVINO and several other AI infrastructure projects, which shows real depth across the LLM and agent ecosystem.',
      'It has been an absolute pleasure to work with him.'] },
    junyi: { title: 'Junyi Liu', meta: 'Math, Classics, AI Safety at Columbia University. Apart teammate. 8 Dec 2026', body: [
      'It was a blast working with Somay during the Apart AI x CeSIA AI Incident Response Hackathon, where we placed in the top 10% among 231 submissions. Somay brought clear-headed initiative, guiding the team during times when clarity was needed. He laid the foundations for taking the Hugging Face breach and dissecting it into clear and measurable steps that allowed the rest of the team to attack individually. It is very rare to see someone who possesses both a creative vision and an advanced technical skillset. Certainly, anyone who works with Somay will agree with me on this point'] },
    irini: { title: 'Irini Hartzi', meta: 'MSc Finance and Banking, LLB. Fair Launch teammate. 6 Dec 2026', body: [
      'I had the pleasure of collaborating with Somay on Fair Launch, which won the International Ideathon of Egoist Machines (YC S26). Somay brought clear-headed technical leadership to a cross-border team working under a time crunch. While the rest of the team was focused on originating the idea, business framing, and narrative, Somay took on the entire engineering side of our project and turned a good but theoretical idea into a brilliant winning technical blueprint. Rather than defaulting to heavy technical complexity, Somay consistently focused on what actually works for users and delivers strong ROI for businesses. Any team lucky enough to build with Somay is in great hands.'] },
    giannis: { title: 'Giannis Davarinos', meta: 'Real estate lawyer, MSc Banking and Finance. Fair Launch teammate. 6 Dec 2026', body: [
      'I am pleased to recommend Somay as a highly capable technical collaborator and professional. I worked closely with him during the Egoist Machines AI Passport Ideathon, where our team ultimately won the competition with a privacy-preserving fair-access concept for high-demand digital allocations. Somay was responsible for the technical side of the product, translating the core idea into a coherent architecture and workflow, including the privacy-preserving verification logic, allocation controls, and safeguards against duplicate or replay use. His ability to turn an early-stage concept into a technically credible product framework was a particularly valuable part of our submission and of our collaboration more broadly. Based on this experience, I would confidently recommend him for technical, product, entrepreneurial, or project-based opportunities that require strong problem-solving, sound technical judgment, and effective collaboration.'] },
  };
  const poem = { title: 'In another life', meta: 'published in Camas, Linfield University', stanzas: [
    'In another life\nmy parents have kids and I\'m not one of them.',
    'Their kids say paneer when asked what to make.\nNot "anything."\nNot "whatever\'s easy, Ma."\nPaneer, extra onions,\nand the kitchen has a plan by noon.',
    'In another life\nthe fever comes and the kid lets the hand stay on his forehead.\nHe doesn\'t flinch\nwith the thermometer still in his mouth.\nHe doesn\'t turn to face the wall.',
    'Their kids pick up on the second ring.\nTheir kids sit in the front seat\nand talk to their father about nothing,\npetrol prices, the neighbour\'s dog,\nthe whole way to the station.',
    'In another life the door stays open at night\nand the light from it lies in the hallway',
    'Their kids say I love you\nat the end of calls,\nthe way you\'d say bye,',
    'In another life, in another life,\nthey got the easy one.',
    'In this one they got me.\nThe one who says anything.\nThe one who\'s whatever.\nThe one who hangs up first\nand then sits with the phone\nand says, "Sorry"',
  ] };

  const sheet = document.getElementById('sheet');
  const $ = id => document.getElementById(id);
  let opener = null;
  function show(meta, title, paras, foot, isPoem) {
    $('sheet-meta').textContent = meta;
    $('sheet-title').textContent = title;
    const body = $('sheet-body'); body.innerHTML = ''; body.classList.toggle('poem', !!isPoem);
    paras.forEach(t => { const p = document.createElement('p'); p.textContent = t; body.appendChild(p); });
    $('sheet-foot').innerHTML = foot || '';
    opener = document.activeElement;
    sheet.showModal();
    sheet.scrollTop = 0;
  }
  document.querySelectorAll('.open-letter').forEach(b => b.addEventListener('click', () => {
    const l = letters[b.dataset.letter];
    show(l.meta, l.title, l.body, `Written as a LinkedIn recommendation. <a href="${LI}" target="_blank" rel="noopener">See the original</a>`);
  }));
  const openPoem = () => show(poem.meta, poem.title, poem.stanzas, '', true);
  document.querySelectorAll('.open-poem').forEach(b => b.addEventListener('click', openPoem));
  window.Town.openPoem = openPoem;
  $('sheet-close').addEventListener('click', () => sheet.close());
  sheet.addEventListener('click', e => { if (e.target === sheet) sheet.close(); }); // click on the backdrop
  sheet.addEventListener('close', () => { if (opener) opener.focus({ preventScroll: true }); });
})();
