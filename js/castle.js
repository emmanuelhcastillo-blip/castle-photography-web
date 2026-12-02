/* Castle Photography: motion and interaction.
   One film from the first frame: an aperture opens it, the opening shot closes to cinemascope as you leave it,
   the roll curves through a 3D gate, prints develop under the safelight. Reduced motion keeps every word and
   picture in place and still. */
(function () {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const hasGsap = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
  const ease = 'expo.out';

  /* ---------- theme: Papel / Câmara escura through an iris from the button */
  const toggles = document.querySelectorAll('[data-theme-toggle]');
  const meta = document.querySelector('meta[name="theme-color"]');
  function paintToggles() {
    const dark = root.dataset.theme === 'dark';
    toggles.forEach(b => {
      const I = window.CASTLE_I18N ? CASTLE_I18N.t : k => ({ _light: 'Papel', _dark: 'Câmara escura', _toLight: 'Papel: mudar para o modo claro', _toDark: 'Câmara escura: mudar para o modo escuro' })[k];
      b.querySelector('.tt__label').textContent = dark ? I('_light') : I('_dark');
      b.setAttribute('aria-label', dark ? I('_toLight') : I('_toDark'));
    });
    if (meta) meta.content = dark ? '#0e0d0b' : '#ede7dc';
  }
  function setTheme(t) { root.dataset.theme = t; try { localStorage.setItem('castle-theme', t); } catch (e) {} paintToggles(); }
  paintToggles();
  toggles.forEach(b => b.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    if (!document.startViewTransition || reduce) { setTheme(next); return; }
    const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    const end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    document.startViewTransition(() => setTheme(next)).ready.then(() => {
      root.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${end}px at ${x}px ${y}px)`] },
        { duration: 750, easing: 'cubic-bezier(.76,0,.24,1)', pseudoElement: '::view-transition-new(root)' });
    }).catch(() => {});
  }));

  /* ---------- booking: the message WhatsApp opens with */
  const form = document.getElementById('form-reserva');
  if (form) form.addEventListener('submit', e => {
    const v = id => document.getElementById(id).value.trim();
    const nome = document.getElementById('f-nome'), err = document.getElementById('f-nome-err');
    if (!v('f-nome') || v('f-nome').length > 120) { e.preventDefault(); nome.setAttribute('aria-invalid', 'true'); err.hidden = false; nome.focus(); return; }
    nome.removeAttribute('aria-invalid'); err.hidden = true;
    const sel = id => { const el = document.getElementById(id); return el.options ? el.options[el.selectedIndex].text.trim() : el.value.trim(); };
    const tpl = (window.CASTLE_I18N && CASTLE_I18N.t('_form')) || 'Olá! Sou {nome}. Quero reservar: {pacote}. Local: {local}. Horário: {hora}. Pode me passar os dias disponíveis?';
    document.getElementById('f-text').value = tpl.replace(/\{(nome|pacote|local|hora)\}/g, (_, key) => ({
      nome: v('f-nome'), pacote: sel('f-pacote'), local: sel('f-local'), hora: sel('f-hora').toLowerCase()
    })[key]);
  });

  /* ---------- lightbox: the frame grows into the screen */
  const lb = document.querySelector('.lb'), lbImg = lb.querySelector('img'), lbNo = lb.querySelector('.lb__no');
  let last = null;
  function openLb(btn) {
    const img = btn.querySelector('img'); last = img;
    const go = () => { lbImg.src = img.currentSrc || img.src; lbImg.alt = img.alt; lbNo.textContent = /^\d+$/.test(btn.dataset.no) ? 'Castle Photography · ' + btn.dataset.no : btn.dataset.no; lb.classList.add('open'); lb.querySelector('.lb__close').focus(); };
    if (document.startViewTransition && !reduce) {
      img.style.viewTransitionName = 'lbimg';
      const vt = document.startViewTransition(() => { img.style.viewTransitionName = ''; lbImg.style.viewTransitionName = 'lbimg'; go(); });
      vt.finished.catch(() => {}).finally(() => { lbImg.style.viewTransitionName = ''; });
    } else go();
  }
  function closeLb() {
    if (!lb.classList.contains('open')) return;
    const done = () => { lb.classList.remove('open'); last && last.closest('button').focus({ preventScroll: true }); };
    if (document.startViewTransition && !reduce && last) {
      lbImg.style.viewTransitionName = 'lbimg';
      const vt = document.startViewTransition(() => { lbImg.style.viewTransitionName = ''; last.style.viewTransitionName = 'lbimg'; done(); });
      const closingImage = last;
      vt.finished.catch(() => {}).finally(() => { closingImage.style.viewTransitionName = ''; });
    } else done();
  }
  document.querySelectorAll('.frame, .cover').forEach(f => f.addEventListener('click', () => openLb(f)));
  lb.addEventListener('click', closeLb);
  addEventListener('keydown', e => {
    if (lb.classList.contains('open')) {
      if (e.key === 'Escape') { e.preventDefault(); closeLb(); }
      if (e.key === 'Tab') { e.preventDefault(); lb.querySelector('.lb__close').focus(); }
      return;
    }
    if (e.key === 'Escape') {
      const open = document.querySelector('.nav details[open]');
      if (open) { open.open = false; open.querySelector('summary').focus(); }
    }
  });
  document.querySelectorAll('.nav__mobile a[href^="#"]').forEach(a => a.addEventListener('click', () => {
    a.closest('details').open = false;
  }));

  /* ---------- nav: light over the opening shot, paper after it, hides while reading down */
  const nav = document.querySelector('.nav'), hero = document.querySelector('.hero');
  let lastY = 0;
  function onScrollNav(y) {
    const span = (hero.closest('.pin-spacer') || hero).offsetHeight;
    const past = y > span - 80;
    nav.classList.toggle('is-solid', past);
    nav.classList.toggle('is-dim', !past && y > 40);
    nav.classList.toggle('is-hidden', y > lastY + 2 && y > innerHeight * 1.2);
    if (y < lastY - 2) nav.classList.remove('is-hidden');
    lastY = y;
  }
  let navFrame = 0;
  function queueNav() {
    if (!navFrame) navFrame = requestAnimationFrame(() => { navFrame = 0; onScrollNav(scrollY); });
  }
  addEventListener('scroll', queueNav, { passive: true });

  /* ---------- FAQ answers open with a measured height */
  document.querySelectorAll('.faq details').forEach(d => {
    const ans = d.querySelector('.ans');
    d.querySelector('summary').addEventListener('click', e => {
      if (reduce || !hasGsap) return;
      e.preventDefault();
      if (d.open) gsap.to(ans, { height: 0, duration: .45, ease: 'power3.inOut', onComplete: () => { d.open = false; ans.style.height = ''; } });
      else { d.open = true; gsap.fromTo(ans, { height: 0 }, { height: 'auto', duration: .6, ease, clearProps: 'height' }); }
    });
  });

  if (!hasGsap) { root.classList.remove('js-motion', 'js-intro'); return; }
  gsap.registerPlugin(ScrollTrigger);

  /* ---------- split words */
  const splitInto = (el, cls, inner) => {
    const walk = node => [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(p => {
          if (!p) return;
          if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(' ')); return; }
          const s = document.createElement('span'); s.className = cls;
          if (inner) { const i = document.createElement('span'); i.className = inner; i.textContent = p; s.appendChild(i); } else s.textContent = p;
          frag.appendChild(s);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && !n.classList.contains('sr-only')) walk(n);
    });
    walk(el);
  };
  document.querySelectorAll('[data-split]').forEach(el => splitInto(el, 'w', 'wi'));
  document.querySelectorAll('[data-words]').forEach(el => splitInto(el, 'sw'));
  if (reduce) { document.querySelectorAll('.sw').forEach(s => s.classList.add('on')); return; }

  /* ---------- smooth scroll */
  let lenis = null;
  if (window.Lenis) {
    lenis = new Lenis({ lerp: .085, smoothWheel: true });
    lenis.on('scroll', () => { ScrollTrigger.update(); queueNav(); });
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
      const menu = a.closest('details'); if (menu) menu.open = false;
      const id = a.getAttribute('href'); if (id.length < 2) return;
      const t = document.getElementById(id.slice(1)); if (!t) return;
      e.preventDefault();
      if (location.hash !== id) history.pushState(null, '', id);
      lenis.scrollTo(t, { offset: 0, duration: 1.6 });
    }));
  }

  /* ---------- loader: six blades of an aperture, the count follows the real load */
  const intro = root.classList.contains('js-intro');
  const heroIn = gsap.timeline({ paused: true, defaults: { ease } })
    .fromTo('.hero__castle', { yPercent: 105 }, { yPercent: 0, duration: 1.6 }, 0)
    .fromTo('.hero__photo', { opacity: 0, letterSpacing: '2.2em' }, { opacity: 1, letterSpacing: '1.06em', duration: 1.8 }, .2)
    .fromTo('.hero__print', { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: 1.5, ease: 'expo.inOut' }, .3)
    .fromTo('.hero__print img, .hero__print canvas', { scale: 1.3 }, { scale: 1, duration: 2 }, .3)
    .fromTo('.hero h1 .wi', { yPercent: 110 }, { yPercent: 0, duration: 1.2, stagger: .05 }, .6)
    .fromTo('.hero [data-fade]', { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 1, stagger: .08 }, .8)
    .fromTo('.nav', { y: -30, opacity: 0 }, { y: 0, opacity: 1, duration: 1 }, .9);
  gsap.set('.hero__type', { overflow: 'clip' });

  if (intro) {
    try { sessionStorage.setItem('castle-intro', '1'); } catch (e) {}
    const mk = window.CastleMark && CastleMark.create(document.querySelector('.loader__iris'), { aperture: 0 });
    const count = document.querySelector('.loader__count');
    const watch = [...document.querySelectorAll('.hero img')].map(img => img.complete ? Promise.resolve() : new Promise(r => { img.addEventListener('load', r, { once: true }); img.addEventListener('error', r, { once: true }); }));
    if (document.fonts) watch.push(document.fonts.ready);
    let done = 0; watch.forEach(p => p.then(() => done++));
    const state = { v: 0 };
    const counter = gsap.to(state, { v: 100, duration: 1.3, ease: 'power2.inOut', paused: true, onUpdate: () => { const v = Math.min(state.v, 30 + 70 * done / watch.length); count.textContent = String(Math.round(v)).padStart(3, '0'); mk && mk.set(v / 100 * .45); } });
    counter.play();
    gsap.from('.loader__iris', { scale: .7, opacity: 0, rotate: -12, duration: 1, ease: 'power3.out' });
    Promise.race([Promise.all(watch), new Promise(r => setTimeout(r, 2600))]).then(() => gsap.delayedCall(Math.max(0, 1.4 - counter.time()), () => {
      count.textContent = '100';
      const r = { v: 0 };
      gsap.timeline()
        .add(() => { if (!mk) return; const a = { v: mk.aperture }; gsap.to(a, { v: 1, duration: .5, ease: 'expo.out', onUpdate: () => mk.set(a.v) }); }, 0)
        .to('.loader__iris', { scale: 1.18, opacity: 0, duration: .5, ease: 'power2.in' }, .4)
        .to('.loader__count, .loader__meta', { opacity: 0, duration: .4 }, .2)
        .to(r, { v: Math.hypot(innerWidth, innerHeight), duration: 1.1, ease: 'expo.inOut', onUpdate: () => document.querySelector('.loader__veil').style.setProperty('--r', r.v + 'px') }, .45)
        .add(() => heroIn.play(), .5)
        .set('.loader', { display: 'none' });
    }));
  } else heroIn.play();

  const mm = gsap.matchMedia();

  /* ---------- the opening shot: as you leave it, the frame goes cinemascope and the name grows */
  mm.add('(min-width: 981px)', () => {
    const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.hero', start: 'top top', end: '+=110%', pin: true, scrub: .8, anticipatePin: 1 } });
    tl.to('.bar', { height: '11vh', duration: 1 }, 0)
      .fromTo('.hero__castle', { scale: 1, yPercent: 0, opacity: 1 }, { scale: 1.18, yPercent: -8, opacity: .35, duration: 1, immediateRender: false }, 0)
      .fromTo('.hero__photo', { letterSpacing: '1.06em', opacity: 1 }, { letterSpacing: '1.8em', opacity: 0, duration: .8, immediateRender: false }, 0)
      .to('.hero__print', { yPercent: -10, rotate: -2, duration: 1 }, 0)
      .fromTo('.hero__ui', { opacity: 1, y: 0 }, { opacity: 0, y: -40, duration: .5, immediateRender: false }, 0)
      .to('.scroll-cue', { opacity: 0, duration: .2 }, 0);
    return () => tl.scrollTrigger && tl.scrollTrigger.kill();
  });
  mm.add('(max-width: 980px)', () => {
    const t = gsap.fromTo('.hero__castle', { yPercent: 0 }, { yPercent: 30, ease: 'none', immediateRender: false, scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    return () => t.scrollTrigger && t.scrollTrigger.kill();
  });

  /* ---------- the brand reel runs with the scroll and leans on its speed */
  const row = document.querySelector('.reel__row');
  if (row) {
    let x = 0, v = 0, hw = row.scrollWidth / 2, live = false;
    new ResizeObserver(() => { hw = row.scrollWidth / 2; }).observe(row);
    const run = () => {
      x -= 0.6 + Math.abs(v) * .06; v *= .92;
      if (-x > hw) x += hw;
      gsap.set(row, { x, skewX: gsap.utils.clamp(-8, 8, -v * .04) });
    };
    ScrollTrigger.create({ trigger: '.reel', start: 'top bottom', end: 'bottom top', onUpdate: s => { v = s.getVelocity() / 60; },
      onToggle: s => { if (s.isActive && !live) { gsap.ticker.add(run); live = true; } else if (!s.isActive && live) { gsap.ticker.remove(run); live = false; } } });
  }

  /* ---------- reveals */
  gsap.utils.toArray('[data-split]').filter(el => !el.closest('.hero')).forEach(el => {
    gsap.fromTo(el.querySelectorAll('.wi'), { yPercent: 110 }, { yPercent: 0, duration: 1.2, ease, stagger: .05, scrollTrigger: { trigger: el, start: 'top 86%' } });
  });
  gsap.utils.toArray('[data-fade]').filter(el => !el.closest('.hero')).forEach(el => {
    gsap.to(el, { opacity: 1, y: 0, duration: 1.1, ease, scrollTrigger: { trigger: el, start: 'top 90%' } });
  });
  gsap.utils.toArray('[data-clip]').forEach(el => {
    const img = el.querySelector('img');
    gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 85%' } })
      .to(el, { clipPath: 'inset(0% 0 0 0)', duration: 1.4, ease: 'expo.inOut' })
      .fromTo(img, { scale: 1.35 }, { scale: 1, duration: 1.8, ease }, '<');
  });
  gsap.utils.toArray('[data-parallax]').forEach(img => {
    gsap.fromTo(img, { yPercent: -8 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: img.parentElement, scrub: true } });
  });
  gsap.utils.toArray('.step__n').forEach(n => gsap.fromTo(n, { yPercent: 40 }, { yPercent: -40, ease: 'none', scrollTrigger: { trigger: n.parentElement, scrub: true } }));
  gsap.fromTo('.about__me', { yPercent: 12 }, { yPercent: -3, ease: 'none', scrollTrigger: { trigger: '.about__stage', scrub: true } });
  const amHost = document.querySelector('[data-mark]');
  if (amHost && window.CastleMark) {
    const am = CastleMark.create(amHost, { aperture: .2 }), lp = am.loop();
    ScrollTrigger.create({ trigger: amHost, start: 'top bottom', end: 'bottom top', onToggle: st => st.isActive ? lp.play() : lp.pause() });
    gsap.fromTo(amHost, { rotate: -10, scale: .9 }, { rotate: 4, scale: 1.04, ease: 'none', scrollTrigger: { trigger: '.about__stage', scrub: true } });
    amHost.addEventListener('click', () => { lp.pause(); am.snap(() => lp.play()); });
  }
  const fmHost = document.querySelector('[data-mark-foot]');
  if (fmHost && window.CastleMark) {
    const fm = CastleMark.create(fmHost, { aperture: .1 }), fl = fm.loop();
    ScrollTrigger.create({ trigger: fmHost, start: 'top bottom', onToggle: st => st.isActive ? fl.play() : fl.pause() });
  }
  gsap.timeline({ scrollTrigger: { trigger: '.about__stage', start: 'top 70%' } })
    .fromTo('.about__name span', { clipPath: 'inset(-20% 100% -30% -5%)' }, { clipPath: 'inset(-20% -5% -30% -5%)', duration: 2.2, ease: 'power2.inOut' })
    .fromTo('.about__name em', { opacity: 0, letterSpacing: '.9em' }, { opacity: 1, letterSpacing: '.42em', duration: 1.2, ease: 'power3.out' }, 1.2);
  gsap.fromTo('.foot__word span', { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1.4, ease, stagger: .12, scrollTrigger: { trigger: '.foot', start: 'top 80%' } });

  /* ---------- the roll: pinned, running sideways through a curved 3D gate */
  mm.add('(min-width: 981px)', () => {
    const track = document.querySelector('.roll__track'), frames = gsap.utils.toArray('.frame'), bar = document.querySelector('.roll__progress i');
    const dist = () => track.scrollWidth - innerWidth;
    const shape = () => {
      const cx = innerWidth / 2;
      frames.forEach(f => {
        const r = f.getBoundingClientRect(); const d = gsap.utils.clamp(-1.4, 1.4, (r.left + r.width / 2 - cx) / innerWidth);
        gsap.set(f, { rotateY: -d * 22, z: -Math.abs(d) * 170, transformOrigin: d > 0 ? '0% 50%' : '100% 50%' });
      });
    };
    const st = gsap.to(track, { x: () => -dist(), ease: 'none',
      scrollTrigger: { trigger: '.roll', start: () => { const g = document.querySelector('.roll__gate'), r = document.querySelector('.roll'); const off = g.getBoundingClientRect().top - r.getBoundingClientRect().top - Math.max(84, (innerHeight - g.offsetHeight) / 2 + 30); return 'top+=' + Math.max(0, off) + ' top'; }, end: () => '+=' + dist(), pin: true, scrub: 1, invalidateOnRefresh: true, onUpdate: s => { bar.style.transform = `scaleX(${s.progress})`; } } });
    shape();
    let on = false;
    const vis = ScrollTrigger.create({ trigger: '.roll', start: 'top bottom', end: 'bottom top', onToggle: t => { if (t.isActive && !on) { gsap.ticker.add(shape); on = true; } else if (!t.isActive && on) { gsap.ticker.remove(shape); on = false; } } });
    return () => { gsap.ticker.remove(shape); vis.kill(); st.scrollTrigger && st.scrollTrigger.kill(); gsap.set(frames, { clearProps: 'transform' }); };
  });

  /* ---------- the darkroom: words come up, the print develops, the safelight swells */
  const words = gsap.utils.toArray('.statement .sw'), tray = document.querySelector('.tray'), room = document.querySelector('.darkroom');
  ScrollTrigger.create({ trigger: '.darkroom', start: 'top 75%', end: 'bottom 70%', scrub: true, onUpdate: s => {
    const p = s.progress, n = Math.round(p * 1.3 * words.length);
    words.forEach((w, i) => w.classList.toggle('on', i < n));
    const d = Math.min(1, p * 1.5);
    tray.style.setProperty('--dev-b', d.toFixed(3)); tray.style.setProperty('--dev-c', (2 - d).toFixed(3));
    tray.style.setProperty('--dev-s', (1 - d * .85).toFixed(3)); tray.style.setProperty('--dev-sat', (3 - d * 2).toFixed(3));
    tray.style.setProperty('--dev-z', (1.12 - d * .12).toFixed(3));
    room.style.setProperty('--glow', (.2 + Math.sin(p * Math.PI) * .5).toFixed(3));
  } });

  /* ---------- the edit print changes with the row being read */
  const prints = gsap.utils.toArray('.edit__print img');
  let cyc = null, printList = [], printIndex = 0, printVisible = false;
  const setPrint = n => prints.forEach((im, i) => im.classList.toggle('is-on', i === n));
  const syncPrint = () => {
    clearInterval(cyc); cyc = null;
    if (printVisible && !document.hidden && printList.length > 1) {
      cyc = setInterval(() => setPrint(printList[++printIndex % printList.length]), 1800);
    }
  };
  const printHost = document.querySelector('.edit__print');
  if (printHost && 'IntersectionObserver' in window) {
    new IntersectionObserver(entries => { printVisible = entries[0].isIntersecting; syncPrint(); }).observe(printHost);
  } else printVisible = true;
  document.addEventListener('visibilitychange', syncPrint);
  const showPrint = spec => {
    printList = spec.split(',').map(Number).filter(n => Number.isInteger(n) && n >= 0 && n < prints.length);
    if (!printList.length) { syncPrint(); return; }
    printIndex = 0; setPrint(printList[0]); syncPrint();
  };
  gsap.utils.toArray('.edit-list li[data-show]').forEach(li => {
    ScrollTrigger.create({ trigger: li, start: 'top 60%', end: 'bottom 60%', onToggle: s => s.isActive && showPrint(li.dataset.show) });
    li.addEventListener('pointerenter', () => showPrint(li.dataset.show));
  });

  /* ---------- collaboration tiers draw their icons as they arrive */
  const igc = document.querySelector('.igcard');
  if (igc) ScrollTrigger.create({ trigger: igc, start: 'top 80%', once: true, onEnter: () => {
    igc.classList.add('is-in');
    const b = igc.querySelector('[data-count]'), n = { v: 0 }, end = +b.dataset.count;
    gsap.to(n, { v: end, duration: 2.2, ease: 'power3.out', onUpdate: () => { b.textContent = Math.round(n.v).toLocaleString((window.CASTLE_I18N && CASTLE_I18N.locale) || 'pt-BR'); } });
  } });
  gsap.utils.toArray('.tier').forEach(t => ScrollTrigger.create({ trigger: t, start: 'top 85%', once: true, onEnter: () => t.classList.add('is-in') }));

  /* ---------- covers fan open as they arrive */
  gsap.from('.cover', { y: 120, rotate: (i) => [-14, 0, 14][i], opacity: 0, duration: 1.4, ease, stagger: .12, scrollTrigger: { trigger: '.covers__stage', start: 'top 80%' } });

  /* ---------- the wide band opens from a letterbox to the whole screen */
  mm.add('(min-width: 981px)', () => {
    const fr = document.querySelector('.band__frame'), st = { i: 18, x: 14, s: 1.18 };
    const t = gsap.to(st, { i: 0, x: 0, s: 1, ease: 'none', onUpdate: () => { fr.style.setProperty('--bi', st.i + '%'); fr.style.setProperty('--bx', st.x + '%');  },
      scrollTrigger: { trigger: '.band', start: 'top 70%', end: 'bottom bottom', scrub: true } });
    return () => t.scrollTrigger && t.scrollTrigger.kill();
  });

  addEventListener('load', () => ScrollTrigger.refresh());

  /* ---------- pointer layers */
  if (!fine) return;
  const cur = document.querySelector('.cursor'), curLabel = cur.querySelector('span');
  const cx = gsap.quickTo(cur, 'x', { duration: .45, ease: 'power3' }), cy = gsap.quickTo(cur, 'y', { duration: .45, ease: 'power3' });
  addEventListener('pointermove', e => { cx(e.clientX); cy(e.clientY); cur.style.opacity = 1; }, { passive: true });
  document.querySelectorAll('[data-cursor]').forEach(el => {
    el.addEventListener('pointerenter', () => { curLabel.textContent = el.dataset.cursor; cur.classList.add('is-big'); });
    el.addEventListener('pointerleave', () => cur.classList.remove('is-big'));
  });
  document.querySelectorAll('a, button').forEach(el => {
    if (el.closest('[data-cursor]')) {
      el.addEventListener('pointerenter', () => cur.classList.remove('is-big'));
      el.addEventListener('pointerleave', () => { const host = el.parentElement.closest('[data-cursor]'); if (host && host.matches(':hover')) cur.classList.add('is-big'); });
    }
  });
  document.querySelectorAll('[data-magnetic]').forEach(b => {
    const mx = gsap.quickTo(b, 'x', { duration: .6, ease: 'elastic.out(1, .5)' }), my = gsap.quickTo(b, 'y', { duration: .6, ease: 'elastic.out(1, .5)' });
    b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); mx((e.clientX - r.left - r.width / 2) * .25); my((e.clientY - r.top - r.height / 2) * .35); });
    b.addEventListener('pointerleave', () => { mx(0); my(0); });
  });
  document.querySelectorAll('[data-tilt]').forEach(t => {
    t.addEventListener('pointermove', e => { const r = t.getBoundingClientRect(); t.style.setProperty('--tx', ((e.clientX - r.left) / r.width - .5) * 10 + 'deg'); t.style.setProperty('--ty', ((e.clientY - r.top) / r.height - .5) * -10 + 'deg'); });
    t.addEventListener('pointerleave', () => { t.style.setProperty('--tx', '0deg'); t.style.setProperty('--ty', '0deg'); });
  });
})();
