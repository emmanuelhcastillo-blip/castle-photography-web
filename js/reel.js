/* The Reel ad: a looping motion-graphics spot inside the phone, plus the phone's 3D pose */
(() => {
  const wrap = document.querySelector('.reelad');
  if (!wrap || !window.gsap) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const q = s => wrap.querySelector(s), qa = s => wrap.querySelectorAll(s);
  const phone = q('.phone');

  if (reduce) return;

  /* ---------- the spot: hook, cut, grade, captions, call to action (about 15 s) */
  const tl = gsap.timeline({ repeat: -1, paused: true, defaults: { ease: 'power3.out' } });
  const caps = [...qa('.caps span')];
  const like = q('.ig__rail span');

  tl.set('.sc', { opacity: 0 }).set('.sc--hook', { opacity: 1 })
    .set('.ig__prog i', { scaleX: 0 })
    .set(caps, { className: '' })
    .set('.heart', { scale: 0, opacity: 1 })
    .call(() => { like.classList.remove('liked'); q('.ig__more').classList.remove('on'); })
    .to('.ig__prog i', { scaleX: 1, duration: 15, ease: 'none' }, 0)

    /* hook: three words punched in on the beat */
    .fromTo('.hook__w--1', { scale: 2.6, opacity: 0 }, { scale: 1, opacity: 1, duration: .35, ease: 'expo.out' }, .1)
    .fromTo('.hook__flash', { opacity: .9 }, { opacity: 0, duration: .4 }, .1)
    .fromTo('.hook__w--2', { yPercent: 120, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .3 }, .55)
    .fromTo('.hook__w--3', { scale: .4, opacity: 0, rotate: -8 }, { scale: 1, opacity: 1, rotate: 0, duration: .45, ease: 'back.out(2.2)' }, .9)
    .fromTo('.hook__flash', { opacity: .7 }, { opacity: 0, duration: .35 }, .9)
    .to('.sc--hook', { scale: 1.08, duration: 1.4, ease: 'none' }, .9)
    .to('.hook__w', { x: () => gsap.utils.random(-6, 6), duration: .05, repeat: 5, yoyo: true, ease: 'none' }, 1.9)

    /* cut: the editor timeline builds itself */
    .set('.sc--hook', { opacity: 0, scale: 1 }, 2.4).set('.sc--edit', { opacity: 1 }, 2.4)
    .from('.sc--edit .scene', { clipPath: 'inset(0 100% 0 0)', duration: .5, ease: 'expo.inOut' }, 2.4)
    .from('.tl__track i', { scaleX: 0, duration: .4, stagger: .07, ease: 'expo.out' }, 2.6)
    .from('.sc--edit .sc__label', { yPercent: 80, opacity: 0, duration: .4 }, 2.8)
    .fromTo('.tl__wave b', { scaleY: .3 }, { scaleY: () => gsap.utils.random(.6, 2.4), duration: .18, repeat: 13, yoyo: true, stagger: { each: .02, from: 'random' }, ease: 'sine.inOut' }, 2.6)
    .fromTo('.tl__head', { left: '0%' }, { left: '100%', duration: 2.4, ease: 'none' }, 2.6)
    .fromTo('.sc--edit .scene', { scale: 1 }, { scale: 1.18, duration: .15, repeat: 5, yoyo: true, ease: 'power2.inOut' }, 3.1)

    /* grade: the wipe reveals the cinema colour */
    .set('.sc--edit', { opacity: 0 }, 5.2).set('.sc--grade', { opacity: 1 }, 5.2)
    .from('.sc--grade', { scale: 1.2, duration: .6, ease: 'expo.out' }, 5.2)
    .fromTo('.grade__wipe', { clipPath: 'inset(0 0 0 100%)' }, { clipPath: 'inset(0 0 0 50%)', duration: .9, ease: 'expo.inOut' }, 5.4)
    .fromTo('.grade__line', { left: '100%' }, { left: '50%', duration: .9, ease: 'expo.inOut' }, 5.4)
    .to('.grade__wipe', { clipPath: 'inset(0 0 0 18%)', duration: 1.1, ease: 'power2.inOut' }, 6.5)
    .to('.grade__line', { left: '18%', duration: 1.1, ease: 'power2.inOut' }, 6.5)
    .from('.grade__tag', { opacity: 0, y: -10, duration: .4, stagger: .1 }, 5.8)
    .from('.sc--grade .sc__label', { yPercent: 80, opacity: 0, duration: .4 }, 6.1)

    /* captions: word by word, then the double-tap heart */
    .set('.sc--grade', { opacity: 0 }, 8.1).set('.sc--caps', { opacity: 1 }, 8.1)
    .from('.sc--caps', { scale: .9, duration: .5 }, 8.1);
  caps.forEach((w, i) => {
    const t = 8.35 + i * .32;
    tl.call(() => { caps.forEach((c, k) => { c.classList.toggle('on', k < i); c.classList.toggle('hot', k === i); }); }, null, t)
      .fromTo(w, { scale: 1.35 }, { scale: 1, duration: .25, ease: 'back.out(3)' }, t);
  });
  tl.call(() => caps.forEach(c => { c.classList.add('on'); c.classList.remove('hot'); }), null, 10.4)
    .to('.heart', { scale: 1, duration: .35, ease: 'back.out(3)' }, 10.5)
    .call(() => like.classList.add('liked'), null, 10.6)
    .fromTo(like, { scale: 1 }, { scale: 1.35, duration: .15, yoyo: true, repeat: 1 }, 10.6)
    .to('.heart', { scale: 1.3, opacity: 0, duration: .4, ease: 'power2.in' }, 11.1)

    /* call to action */
    .set('.sc--caps', { opacity: 0 }, 11.6).set('.sc--cta', { opacity: 1 }, 11.6)
    .from('.cta__mark', { scale: 0, rotate: -90, duration: .6, ease: 'back.out(2)' }, 11.6)
    .from(['.cta__k', '.cta__h', '.cta__s'], { yPercent: 60, opacity: 0, duration: .5, stagger: .1 }, 11.8)
    .from('.cta__pill', { scale: 0, duration: .45, ease: 'back.out(2.5)' }, 12.3)
    .call(() => q('.ig__more').classList.add('on'), null, 12.5)
    .to('.cta__pill', { scale: 1.08, duration: .3, yoyo: true, repeat: 3, ease: 'sine.inOut' }, 12.9)
    .to({}, { duration: .1 }, 15);

  /* play only while the phone is on screen */
  let visible = !('IntersectionObserver' in window);
  const sync = () => visible && !document.hidden ? tl.play() : tl.pause();
  if ('IntersectionObserver' in window) new IntersectionObserver(es => { visible = es[0].isIntersecting; sync(); }, { threshold: .15 }).observe(phone);
  else sync();
  document.addEventListener('visibilitychange', sync);

  /* ---------- the phone turns towards you with the scroll, and leans to the pointer */
  const restY = matchMedia('(max-width: 980px)').matches ? -10 : -16;
  gsap.set(phone, { rotationX: 7, rotationY: restY, rotationZ: 2, force3D: true });
  if (window.ScrollTrigger) {
    gsap.fromTo(phone, { rotationY: -34, rotationX: 14 }, { rotationY: restY, rotationX: 7, ease: 'none',
      scrollTrigger: { trigger: wrap, start: 'top bottom', end: 'center center', scrub: 1 } });
    gsap.from(q('.phone-wrap'), { yPercent: 14, ease: 'none', scrollTrigger: { trigger: wrap, start: 'top bottom', end: 'center center', scrub: 1 } });
  }
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    wrap.addEventListener('pointermove', e => {
      const r = wrap.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      gsap.to(phone, { rotationZ: 2 + x * 3, duration: .8, ease: 'power3.out', overwrite: 'auto' });
      gsap.to(q('.phone-wrap'), { x: x * 18, y: y * 12, duration: .8, ease: 'power3.out', overwrite: 'auto' });
    });
  }
})();
