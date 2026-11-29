/* Castle Photography: motion and interaction.
   Every effect answers either a person's action (theme iris, cursor, tilt, lightbox, preview) or the scroll inside
   its own section (film strip, darkroom). Reduced motion keeps everything visible and still. */
(function () {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const desktop = () => innerWidth > 960;
  const hasGsap = typeof window.gsap !== 'undefined';
  const ease = 'expo.out';

  /* ---------- theme: Papel / Câmara escura, switched through a camera iris */
  const toggles = document.querySelectorAll('[data-theme-toggle]');
  const meta = document.querySelector('meta[name="theme-color"]');
  function paintToggles() {
    const dark = root.dataset.theme === 'dark';
    toggles.forEach(b => {
      b.querySelector('.tt__label').textContent = dark ? 'Papel' : 'Câmara escura';
      b.setAttribute('aria-label', dark ? 'Mudar para o modo claro' : 'Mudar para o modo escuro');
    });
    if (meta) meta.content = dark ? '#0e0d0b' : '#ede7dc';
  }
  function setTheme(t) {
    root.dataset.theme = t;
    try { localStorage.setItem('castle-theme', t); } catch (e) {}
    paintToggles();
  }
  paintToggles();
  toggles.forEach(b => b.addEventListener('click', e => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    if (!document.startViewTransition || reduce) { setTheme(next); return; }
    const r = b.getBoundingClientRect();
    const x = r.left + r.width / 2, y = r.top + r.height / 2;
    const end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const vt = document.startViewTransition(() => setTheme(next));
    vt.ready.then(() => {
      root.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${end}px at ${x}px ${y}px)`] },
        { duration: 700, easing: 'cubic-bezier(.76,0,.24,1)', pseudoElement: '::view-transition-new(root)' });
    });
  }));

  /* ---------- booking form: compose the WhatsApp message */
  const form = document.getElementById('form-reserva');
  if (form) form.addEventListener('submit', e => {
    const v = id => document.getElementById(id).value.trim();
    const nome = document.getElementById('f-nome'), err = document.getElementById('f-nome-err');
    if (!v('f-nome')) { e.preventDefault(); nome.setAttribute('aria-invalid', 'true'); err.hidden = false; nome.focus(); return; }
    nome.removeAttribute('aria-invalid'); err.hidden = true;
    document.getElementById('f-text').value = 'Olá! Sou ' + v('f-nome') + '. Quero reservar: ' + v('f-pacote') +
      '. Local: ' + v('f-local') + '. Horário: ' + v('f-hora').toLowerCase() + '. Pode me passar os dias disponíveis?';
  });

  /* ---------- lightbox: the frame grows into the screen (shared element) */
  const lb = document.querySelector('.lb'), lbImg = lb && lb.querySelector('img');
  let lastFrame = null;
  function openLb(img) {
    const go = () => { lbImg.src = img.currentSrc || img.src; lbImg.alt = img.alt; lb.classList.add('open'); lb.querySelector('.lb__close').focus(); };
    lastFrame = img;
    if (document.startViewTransition && !reduce) {
      img.style.viewTransitionName = 'lbimg';
      const vt = document.startViewTransition(() => { img.style.viewTransitionName = ''; lbImg.style.viewTransitionName = 'lbimg'; go(); });
      vt.finished.then(() => { lbImg.style.viewTransitionName = ''; });
    } else go();
  }
  function closeLb() {
    if (!lb.classList.contains('open')) return;
    const done = () => { lb.classList.remove('open'); if (lastFrame) lastFrame.closest('button').focus(); };
    if (document.startViewTransition && !reduce && lastFrame) {
      lbImg.style.viewTransitionName = 'lbimg';
      const vt = document.startViewTransition(() => { lbImg.style.viewTransitionName = ''; lastFrame.style.viewTransitionName = 'lbimg'; done(); });
      vt.finished.then(() => { lastFrame.style.viewTransitionName = ''; });
    } else done();
  }
  document.querySelectorAll('.frame').forEach(f => f.addEventListener('click', () => openLb(f.querySelector('img'))));
  if (lb) { lb.addEventListener('click', closeLb); addEventListener('keydown', e => { if (e.key === 'Escape') closeLb(); }); }

  /* ---------- FAQ: answers open with a measured height */
  document.querySelectorAll('.faq details').forEach(d => {
    const sum = d.querySelector('summary'), ans = d.querySelector('.ans');
    sum.addEventListener('click', e => {
      if (reduce || !hasGsap) return;
      e.preventDefault();
      if (d.open) { gsap.to(ans, { height: 0, duration: .45, ease: 'power3.inOut', onComplete: () => { d.open = false; ans.style.height = ''; } }); }
      else { d.open = true; gsap.fromTo(ans, { height: 0 }, { height: 'auto', duration: .55, ease, clearProps: 'height' }); }
    });
  });

  /* ---------- nav: solid after the hero, hides while reading down */
  const nav = document.querySelector('.nav');
  let lastY = 0;
  function onScrollNav(y) {
    nav.classList.toggle('is-solid', y > 40);
    nav.classList.toggle('is-hidden', y > lastY && y > innerHeight * .9);
    lastY = y;
  }
  addEventListener('scroll', () => onScrollNav(scrollY), { passive: true });

  if (!hasGsap) { root.classList.remove('js-motion', 'js-intro'); return; }
  gsap.registerPlugin(ScrollTrigger);

  /* ---------- split headings into words */
  document.querySelectorAll('[data-split]').forEach(el => {
    const walk = node => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            const w = document.createElement('span'); w.className = 'w';
            const i = document.createElement('span'); i.className = 'wi'; i.textContent = part;
            w.appendChild(i); frag.appendChild(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) walk(n);
      });
    };
    walk(el);
  });
  /* statement words for the darkroom */
  document.querySelectorAll('[data-words]').forEach(el => {
    const walk = node => [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(p => { if (!p) return; if (/^\s+$/.test(p)) frag.appendChild(document.createTextNode(' ')); else { const s = document.createElement('span'); s.className = 'sw'; s.textContent = p; frag.appendChild(s); } });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) walk(n);
    });
    walk(el);
  });

  if (reduce) { document.querySelectorAll('.sw').forEach(s => s.classList.add('on')); return; }

  /* ---------- smooth scroll */
  let lenis = null;
  if (window.Lenis) {
    lenis = new Lenis({ lerp: .09, smoothWheel: true });
    lenis.on('scroll', ({ scroll }) => { ScrollTrigger.update(); onScrollNav(scroll); });
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
      const id = a.getAttribute('href'); if (id.length < 2) return;
      const t = document.querySelector(id); if (!t) return;
      e.preventDefault(); lenis.scrollTo(t, { offset: id === '#top' ? 0 : -20, duration: 1.4 });
    }));
  }

  /* ---------- intro + hero entrance: one orchestrated moment */
  const heroWords = gsap.utils.toArray('.hero h1 .wi');
  const tl = gsap.timeline({ defaults: { ease } });
  if (root.classList.contains('js-intro')) {
    try { sessionStorage.setItem('castle-intro', '1'); } catch (e) {}
    gsap.set('.intro__logo', { scale: .6, rotate: -90, opacity: 0 });
    gsap.set('.intro__mark b, .intro__mark i', { opacity: 0, y: 14 });
    tl.to('.intro__logo', { scale: 1, rotate: 0, opacity: 1, duration: 1.1 })
      .to('.intro__mark b, .intro__mark i', { opacity: 1, y: 0, duration: .7, stagger: .08 }, '-=.6')
      .to('.intro__mark', { opacity: 0, duration: .4 }, '+=.25')
      .to('.intro__half--t', { yPercent: -101, duration: 1.1, ease: 'expo.inOut' }, '<')
      .to('.intro__half--b', { yPercent: 101, duration: 1.1, ease: 'expo.inOut' }, '<')
      .set('.intro', { display: 'none' });
  }
  tl.fromTo('.hero__media', { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: 1.4, ease: 'expo.inOut' }, root.classList.contains('js-intro') ? '-=.8' : 0)
    .fromTo('.hero__media img, .hero__media canvas', { scale: 1.25 }, { scale: 1, duration: 1.8 }, '<')
    .fromTo(heroWords, { yPercent: 110 }, { yPercent: 0, duration: 1.2, stagger: .06 }, '<+.35')
    .fromTo('.hero [data-fade]', { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 1, stagger: .08 }, '<+.3');

  /* hero photo drifts as you leave it */
  gsap.to('.hero__media img, .hero__media canvas', { yPercent: 12, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  /* ---------- reveals outside the hero */
  gsap.utils.toArray('[data-split]').filter(el => !el.closest('.hero')).forEach(el => {
    gsap.fromTo(el.querySelectorAll('.wi'), { yPercent: 110 }, { yPercent: 0, duration: 1.1, ease, stagger: .045, scrollTrigger: { trigger: el, start: 'top 85%' } });
  });
  gsap.utils.toArray('[data-fade]').filter(el => !el.closest('.hero')).forEach(el => {
    gsap.to(el, { opacity: 1, y: 0, duration: 1, ease, scrollTrigger: { trigger: el, start: 'top 88%' } });
  });
  gsap.utils.toArray('[data-clip]').filter(el => !el.closest('.hero')).forEach(el => {
    const img = el.querySelector('img');
    gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 85%' } })
      .to(el, { clipPath: 'inset(0% 0 0 0)', duration: 1.3, ease: 'expo.inOut' })
      .fromTo(img, { scale: 1.3 }, { scale: 1, duration: 1.6, ease }, '<');
  });
  gsap.utils.toArray('[data-parallax]').forEach(img => {
    gsap.fromTo(img, { yPercent: -8 }, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: img.parentElement, scrub: true } });
  });
  gsap.fromTo('.about__me', { yPercent: 10 }, { yPercent: -4, ease: 'none', scrollTrigger: { trigger: '.about__stage', scrub: true } });
  gsap.fromTo('.about__name', { xPercent: -6 }, { xPercent: 4, ease: 'none', scrollTrigger: { trigger: '.about__stage', scrub: true } });
  gsap.utils.toArray('.step__n').forEach(n => {
    gsap.fromTo(n, { yPercent: 30 }, { yPercent: -30, ease: 'none', scrollTrigger: { trigger: n.parentElement, scrub: true } });
  });

  /* ---------- the film strip runs sideways while the section holds */
  const mm = gsap.matchMedia();
  mm.add('(min-width: 961px)', () => {
    const track = document.querySelector('.strip__track');
    const dist = () => track.scrollWidth - innerWidth + 40;
    const skew = gsap.quickTo(track, 'skewX', { duration: .5, ease: 'power3' });
    const st = gsap.to(track, {
      x: () => -dist(), ease: 'none',
      scrollTrigger: { trigger: '.strip', start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 1, invalidateOnRefresh: true,
        onUpdate: self => skew(gsap.utils.clamp(-6, 6, self.getVelocity() / -400)) }
    });
    return () => st.scrollTrigger && st.scrollTrigger.kill();
  });

  /* ---------- the darkroom: words come up, the print develops, the safelight swells */
  const words = gsap.utils.toArray('.statement .sw');
  ScrollTrigger.create({
    trigger: '.darkroom', start: 'top 70%', end: 'bottom 60%', scrub: true,
    onUpdate: self => {
      const p = self.progress;
      const n = Math.round(p * 1.25 * words.length);
      words.forEach((w, i) => w.classList.toggle('on', i < n));
      const d = Math.min(1, p * 1.4);
      const tray = document.querySelector('.tray');
      tray.style.setProperty('--dev-b', (d).toFixed(3));
      tray.style.setProperty('--dev-c', (2 - d).toFixed(3));
      tray.style.setProperty('--dev-s', (1 - d * .85).toFixed(3));
      tray.style.setProperty('--dev-sat', (3 - d * 2).toFixed(3));
      tray.style.setProperty('--dev-z', (1.12 - d * .12).toFixed(3));
      document.querySelector('.darkroom').style.setProperty('--glow', (.2 + Math.sin(p * Math.PI) * .45).toFixed(3));
    }
  });

  /* ---------- pointer-only layers */
  if (!fine) return;

  /* viewfinder cursor */
  const cur = document.querySelector('.cursor'), curLabel = cur.querySelector('span');
  const cx = gsap.quickTo(cur, 'x', { duration: .45, ease: 'power3' }), cy = gsap.quickTo(cur, 'y', { duration: .45, ease: 'power3' });
  addEventListener('pointermove', e => { cx(e.clientX); cy(e.clientY); cur.style.opacity = 1; }, { passive: true });
  document.querySelectorAll('[data-cursor]').forEach(el => {
    el.addEventListener('pointerenter', () => { curLabel.textContent = el.dataset.cursor; cur.classList.add('is-big'); });
    el.addEventListener('pointerleave', () => cur.classList.remove('is-big'));
  });

  /* magnetic buttons */
  document.querySelectorAll('[data-magnetic]').forEach(b => {
    const mx = gsap.quickTo(b, 'x', { duration: .6, ease: 'elastic.out(1, .5)' }), my = gsap.quickTo(b, 'y', { duration: .6, ease: 'elastic.out(1, .5)' });
    b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); mx((e.clientX - r.left - r.width / 2) * .25); my((e.clientY - r.top - r.height / 2) * .35); });
    b.addEventListener('pointerleave', () => { mx(0); my(0); });
  });

  /* tickets tilt toward the pointer */
  document.querySelectorAll('[data-tilt]').forEach(t => {
    t.addEventListener('pointermove', e => { const r = t.getBoundingClientRect(); t.style.setProperty('--tx', ((e.clientX - r.left) / r.width - .5) * 10 + 'deg'); t.style.setProperty('--ty', ((e.clientY - r.top) / r.height - .5) * -10 + 'deg'); });
    t.addEventListener('pointerleave', () => { t.style.setProperty('--tx', '0deg'); t.style.setProperty('--ty', '0deg'); });
  });

  /* post-production: a print follows the pointer over the list */
  const peek = document.querySelector('.peek'), peekImg = peek.querySelector('img');
  gsap.set(peek, { xPercent: -50, yPercent: -50 });
  const px = gsap.quickTo(peek, 'x', { duration: .6, ease: 'power3' }), py = gsap.quickTo(peek, 'y', { duration: .6, ease: 'power3' });
  const list = document.querySelector('.edit-list');
  list.addEventListener('pointermove', e => { px(e.clientX + 40); py(e.clientY); });
  list.querySelectorAll('li').forEach(li => li.addEventListener('pointerenter', () => { peekImg.src = li.dataset.peek; }));
  list.addEventListener('pointerenter', () => gsap.to(peek, { opacity: 1, scale: 1, rotate: -3, duration: .5, ease }));
  list.addEventListener('pointerleave', () => gsap.to(peek, { opacity: 0, scale: .85, rotate: 0, duration: .35, ease: 'power2.out' }));
})();
