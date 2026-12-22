gsap.registerPlugin(SplitText);

/* Abertura em slides */
const slides = $$('.slide'), panes = $$('.pane'), tabs = $$('.tab'), play = $('#play');
const grounds = ['#0d1526', '#2459e8', '#17305f'];
let cur = 0, paused = calm, busy, timer, inHero = true;
const lines = [];
const show = (n, dir = 1) => {
  n = (n + 3) % 3;
  if (n === cur) return;
  busy?.progress(1);
  const from = cur; cur = n;
  tabs.forEach((t, i) => { t.setAttribute('aria-selected', i === n); t.tabIndex = i === n ? 0 : -1; });
  const swap = list => { list[from].classList.remove('on'); };
  slides[n].classList.add('on'); panes[n].classList.add('on');
  if (calm) { swap(slides); swap(panes); $('.hero').style.backgroundColor = grounds[n]; return; }
  gsap.set(panes, { zIndex: i => i === n ? 2 : 1 });
  busy = gsap.timeline({ onComplete: () => { swap(slides); swap(panes); gsap.set([lines[from], panes[n], panes[n].firstElementChild, $$('p,.btn', slides[from]), $$('p,.btn', slides[n])], { clearProps: 'transform,opacity,visibility,clipPath' }); } })
    .to('.hero', { backgroundColor: grounds[n], duration: .9, ease: 'power2.inOut' }, 0)
    .to(lines[from], { yPercent: -105 * dir, duration: .5, ease: 'power3.in', stagger: .04 }, 0)
    .to($$('p,.btn', slides[from]), { autoAlpha: 0, duration: .3 }, 0)
    .fromTo(panes[n], { clipPath: dir > 0 ? 'inset(0% 0% 0% 100%)' : 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1, ease: 'expo.inOut' }, 0)
    .fromTo(panes[from], { xPercent: 0 }, { xPercent: -18 * dir, duration: 1, ease: 'expo.inOut', clearProps: 'transform' }, 0)
    .fromTo(lines[n], { yPercent: 105 * dir }, { yPercent: 0, duration: .8, ease: 'expo.out', stagger: .07 }, .5)
    .fromTo($$('p,.btn', slides[n]), { autoAlpha: 0 }, { autoAlpha: 1, duration: .5, stagger: .08 }, .75);
};
const tick = () => {
  timer?.kill();
  $$('.tab i').forEach(i => gsap.set(i, { clearProps: 'transform' }));
  if (paused || !inHero) return;
  timer = gsap.fromTo(tabs[cur].firstElementChild, { scaleX: 0 }, { scaleX: 1, duration: 7, ease: 'none', onComplete: () => { show(cur + 1); tick(); } });
};
const pick = (n, dir) => { show(n, dir); tick(); };
tabs.forEach((t, i) => {
  t.addEventListener('click', () => pick(i, i > cur ? 1 : -1));
  t.addEventListener('keydown', e => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (d) { e.preventDefault(); pick(cur + d, d); tabs[cur].focus(); }
  });
});
$('#nx').addEventListener('click', () => pick(cur + 1, 1));
$('#prev').addEventListener('click', () => pick(cur - 1, -1));
const paint = () => {
  $('use', play).setAttribute('href', paused ? '#i-play' : '#i-pause');
  play.setAttribute('aria-label', paused ? 'Retomar a troca automática' : 'Pausar a troca automática');
};
play.addEventListener('click', () => { paused = !paused; paint(); tick(); });
if (calm) play.remove();

/* Demonstração do sistema: cada passo mexe na mesma folha */
const steps = $$('.steps button'), log = $$('.log li');
let queue;
const step = n => {
  const d = calm ? 0 : .7, ease = 'power3.inOut';
  steps.forEach((b, i) => { b.classList.toggle('done', i < n); i === n - 1 ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'); });
  log.forEach((li, i) => gsap.to(li, { autoAlpha: i < n ? 1 : 0, duration: d / 2, delay: i === n - 1 ? d : 0 }));
  gsap.to('.sheet dd', { clipPath: n ? 'inset(0% 0% 0% 0%)' : 'inset(0% 100% 0% 0%)', duration: d, ease: 'none', stagger: d * .35 });
  gsap.to('.sg path', { strokeDashoffset: n > 1 ? 0 : 1, autoAlpha: n > 1 ? 1 : 0, duration: d * 1.4, ease: 'power1.inOut' });
  gsap.to('.stamp', { autoAlpha: n > 1 ? .86 : 0, scale: n > 1 ? 1 : 1.7, duration: d * .4, delay: n > 1 ? d * 1.4 : 0, ease: 'power4.in' });
  gsap.to('.back', { y: n > 2 ? 0 : 130, rotation: n > 2 ? 2.2 : -.8, duration: d * 1.3, ease });
};
steps.forEach((b, i) => b.addEventListener('click', () => { queue?.kill(); step(i + 1); }));
if (calm) step(4);
else {
  step(0);
  queue = gsap.timeline({ scrollTrigger: { trigger: '.desk', start: 'top 55%', once: true } });
  steps.forEach((_, i) => queue.call(step, [i + 1], .3 + i * 2.4));
}

/* Visualizador: a miniatura cresce até virar a página */
const view = $('#view'), frame = $('.vf');
let origin;
const target = () => { const w = Math.min(innerWidth - 32, 1240); return { left: (innerWidth - w) / 2, top: 76, width: w, height: innerHeight - 92 }; };
const box = el => { const { left, top, width, height } = el.getBoundingClientRect(); return { left, top, width, height }; };
const openView = shot => {
  origin = shot;
  $('#vi').src = $('img', shot).src;
  $('#vi').alt = `Página inicial do site ${shot.dataset.name}`;
  $('#vn').textContent = shot.dataset.name;
  $('#vu').href = shot.dataset.url;
  lenis?.stop();
  view.showModal();
  frame.scrollTop = 0;
  if (calm) return gsap.set(frame, target());
  gsap.set(shot, { autoAlpha: 0 });
  gsap.timeline().fromTo('#view .bg', { autoAlpha: 0 }, { autoAlpha: 1, duration: .5 }, 0)
    .fromTo(frame, box(shot), { ...target(), duration: .9, ease: 'expo.inOut' }, 0)
    .fromTo('.vt', { autoAlpha: 0 }, { autoAlpha: 1, duration: .3 }, .65);
};
const closeView = () => {
  const end = () => { view.close(); gsap.set(origin, { clearProps: 'opacity,visibility' }); lenis?.start(); origin.focus({ preventScroll: true }); };
  if (calm) return end();
  gsap.timeline({ onComplete: end }).to(frame, { scrollTop: 0, duration: .3 }, 0)
    .to('.vt', { autoAlpha: 0, duration: .2 }, 0)
    .to(frame, { ...box(origin), duration: .75, ease: 'expo.inOut' }, .15)
    .to('#view .bg', { autoAlpha: 0, duration: .45 }, .4);
};
$$('button.shot').forEach(s => s.addEventListener('click', () => openView(s)));
$$('.open').forEach(b => b.addEventListener('click', () => openView($('.shot', b.closest('.row')))));
$('#vc').addEventListener('click', closeView);
view.addEventListener('cancel', e => { e.preventDefault(); closeView(); });
addEventListener('resize', () => view.open && gsap.set(frame, target()));

/* Formulário: monta a mensagem, com rascunho nesta aba */
const form = $('#form'), fields = ['nome', 'empresa', 'tipo', 'mensagem'];
try { const d = JSON.parse(sessionStorage.getItem('rplink-rascunho') || '{}'); fields.forEach(f => { if (d[f]) form.elements[f].value = d[f]; }); } catch {}
form.addEventListener('input', () => {
  $('#ready').hidden = true;
  try { sessionStorage.setItem('rplink-rascunho', JSON.stringify(Object.fromEntries(new FormData(form)))); } catch {}
});
form.addEventListener('submit', e => {
  e.preventDefault();
  const v = Object.fromEntries([...new FormData(form)].map(([k, x]) => [k, x.trim()]));
  const text = `Oi! Sou ${v.nome}${v.empresa ? `, da ${v.empresa}` : ''}.\nProcuro: ${v.tipo}.\n${v.mensagem}`;
  $('#msg').textContent = text;
  $('#wa').href = `https://wa.me/5577992084268?text=${encodeURIComponent(text)}`;
  $('#ready').hidden = false;
  $('#wa').focus();
  ScrollTrigger.refresh();
});

/* Dúvida livre: o texto vai junto para o WhatsApp */
$('#duvida').addEventListener('input', e => {
  const q = e.target.value.trim();
  $('#askwa').href = `https://wa.me/5577992084268${q ? `?text=${encodeURIComponent(`Oi! Vi o site e fiquei com uma dúvida: ${q}`)}` : ''}`;
});

/* Menu marca a seção atual */
$$('.bar nav a').forEach(a => ScrollTrigger.create({ trigger: a.hash, start: 'top 50%', end: 'bottom 50%', onToggle: s => s.isActive ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current') }));

if (!calm) document.fonts.ready.then(() => {
  /* Títulos quebrados em linhas mascaradas */
  slides.forEach((s, i) => SplitText.create($('h1,h2', s), { type: 'lines', mask: 'lines', linesClass: 'ln', autoSplit: true, onSplit: x => { lines[i] = x.lines; } }));
  gsap.from(lines[0], { yPercent: 105, duration: 1, ease: 'expo.out', stagger: .08 });
  gsap.from('.screen', { clipPath: 'inset(0% 0% 100% 0% round 10px)', duration: 1.2, ease: 'expo.inOut', clearProps: 'clipPath' });

  ScrollTrigger.create({ trigger: '.hero', start: 'top top', end: '45% top', onToggle: s => { inHero = s.isActive; tick(); } });
  inHero = scrollY < innerHeight * .45;
  tick();

  /* A tela da abertura desce e encaixa na seção seguinte */
  gsap.matchMedia().add('(min-width:1001px)', () => {
    const slot = $('.slot'), dock = $('.dock');
    const d = k => () => { const a = slot.getBoundingClientRect(), b = dock.getBoundingClientRect(); return { x: b.left - a.left, y: b.top - a.top, w: b.width, h: b.height, W: a.width, H: a.height }[k]; };
    gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.hero', start: 'top top', endTrigger: dock, end: 'center center', scrub: .4, invalidateOnRefresh: true } })
      .fromTo('.screen', { y: 0 }, { y: d('y'), duration: 1 }, 0)
      .fromTo('.screen', { x: 0, width: d('W'), height: d('H') }, { x: d('x'), width: d('w'), height: d('h'), borderRadius: 10, duration: .7, ease: 'sine.inOut' }, 0);
  });

  /* O texto acende palavra por palavra com a rolagem */
  gsap.from(SplitText.create('.facts p', { type: 'words', aria: 'none' }).words, { color: '#c2cbdb', ease: 'none', stagger: .1, scrollTrigger: { trigger: '.facts', start: 'top 72%', end: 'bottom 62%', scrub: .4 } });

  /* Trabalhos: persiana abre e o site rola junto com a página */
  $$('button.shot').forEach(s => {
    gsap.fromTo($$('.bl i', s), { scaleY: 1 }, { scaleY: 0, ease: 'power2.inOut', stagger: .06, scrollTrigger: { trigger: s, start: 'top 88%', end: 'top 40%', scrub: .5 } });
    const img = $('img', s);
    gsap.to(img, { y: () => -(s.clientWidth * img.getAttribute('height') / img.getAttribute('width') - s.clientHeight), ease: 'none', scrollTrigger: { trigger: s, start: 'top 38%', end: 'bottom top', scrub: .6, invalidateOnRefresh: true } });
  });

  gsap.from('.call .in', { clipPath: 'inset(0% 12% 0% 12% round 10px)', ease: 'none', scrollTrigger: { trigger: '.call', start: 'top bottom', end: 'top 35%', scrub: true } });
  gsap.from('.mark', { yPercent: 45, ease: 'none', scrollTrigger: { trigger: 'footer', start: 'top bottom', end: 'bottom bottom', scrub: true } });

  /* Buscas digitadas */
  const out = $('#typed'), asks = ['advogado para condomínio', 'loja de roupas aberta agora', 'massagem relaxante no centro', 'locação de tendas perto de mim'];
  const typing = gsap.timeline({ repeat: -1, scrollTrigger: { trigger: '.call', start: 'top 85%', end: 'bottom top', toggleActions: 'play pause resume pause' } });
  let last = out.textContent;
  asks.forEach(q => {
    const was = last, s = { n: was.length }, t = { n: 0 };
    typing.to(s, { n: 0, duration: was.length * .018, ease: 'none', onUpdate: () => { out.textContent = was.slice(0, Math.round(s.n)); } }, '+=1.8')
      .to(t, { n: q.length, duration: q.length * .06, ease: 'none', onUpdate: () => { out.textContent = q.slice(0, Math.round(t.n)); } });
    last = q;
  });
});
