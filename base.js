const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
gsap.registerPlugin(ScrollTrigger);

/* Rolagem suave ligada ao relógio do GSAP */
let lenis;
if (!calm) {
  lenis = new Lenis({ lerp: .11 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

/* Menu do celular: abre por recorte */
const menu = $('#menu'), toggle = $('.toggle');
const menuTl = gsap.timeline({ paused: true })
  .set(menu, { visibility: 'visible' })
  .to(menu, { clipPath: 'polygon(0% 0%,100% 0%,100% 100%,0% 100%)', duration: calm ? .01 : .7, ease: 'expo.inOut' })
  .from('#menu nav a', { yPercent: 60, autoAlpha: 0, stagger: .05, duration: calm ? .01 : .45, ease: 'power3.out' }, calm ? 0 : .35);
const setMenu = open => {
  toggle.setAttribute('aria-expanded', open);
  toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  if (open) { lenis?.stop(); menuTl.timeScale(1).play(); } else { lenis?.start(); menuTl.timeScale(1.6).reverse(); }
};
toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
addEventListener('keydown', e => { if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') { setMenu(false); toggle.focus(); } });
matchMedia('(min-width:1001px)').addEventListener('change', e => e.matches && setMenu(false));

/* Links internos: persiana cobre, a página salta, persiana abre */
let moving = false;
const go = target => {
  const y = target.id === 'inicio' ? 0 : target.getBoundingClientRect().top + scrollY - (target.id === 'contato' ? 0 : 40);
  const jump = () => { lenis ? lenis.scrollTo(y, { immediate: true, force: true }) : scrollTo(0, y); target.tabIndex = -1; target.focus({ preventScroll: true }); };
  if (calm) return jump();
  if (moving) return;
  if (Math.abs(y - scrollY) < innerHeight * .8) return lenis.scrollTo(y);
  moving = true;
  gsap.timeline({ onComplete: () => { moving = false; } })
    .set('.blinds i', { transformOrigin: '50% 100%' })
    .to('.blinds i', { scaleY: 1, duration: .5, ease: 'power3.inOut', stagger: .05 })
    .add(jump)
    .set('.blinds i', { transformOrigin: '50% 0%' })
    .to('.blinds i', { scaleY: 0, duration: .6, ease: 'power3.inOut', stagger: .05 }, '+=.08');
};
$$('a[href^="#"]:not(.skip):not(#vu)').forEach(a => a.addEventListener('click', e => {
  e.preventDefault();
  if (menu.contains(a)) setMenu(false);
  if (a.dataset.tipo) $('#tipo').value = a.dataset.tipo;
  go($(a.hash));
}));

/* Dúvidas: altura animada */
$$('details').forEach(d => $('summary', d).addEventListener('click', e => {
  if (calm) return;
  e.preventDefault();
  const p = $('p', d), opening = !d.open;
  gsap.killTweensOf(p);
  if (opening) { d.open = true; gsap.fromTo(p, { height: 0, paddingBottom: 0, overflow: 'hidden' }, { height: 'auto', paddingBottom: 28, duration: .45, ease: 'power3.inOut', onComplete: () => { gsap.set(p, { clearProps: 'all' }); ScrollTrigger.refresh(); } }); }
  else gsap.to(p, { height: 0, paddingBottom: 0, overflow: 'hidden', duration: .35, ease: 'power3.inOut', onComplete: () => { d.open = false; gsap.set(p, { clearProps: 'all' }); ScrollTrigger.refresh(); } });
}));
