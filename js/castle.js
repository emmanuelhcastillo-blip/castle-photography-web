/* Enhancements to the static portfolio. Keep each control usable if scripts fail. */
(function () {
  const root = document.documentElement;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const systemTheme = matchMedia('(prefers-color-scheme: dark)');
  const toggles = [...document.querySelectorAll('[data-theme-toggle]')];
  const themeColor = document.querySelector('meta[name="theme-color"]');

  function paintTheme() {
    const dark = (root.dataset.theme || (systemTheme.matches ? 'dark' : 'light')) === 'dark';
    for (const button of toggles) {
      button.querySelector('.tt__label').textContent = dark ? 'Papel' : 'Câmara escura';
      button.setAttribute('aria-label', dark ? 'Mudar para o modo claro' : 'Mudar para o modo escuro');
    }
    themeColor.content = dark ? '#0e0d0b' : '#ede7dc';
  }

  paintTheme();
  for (const button of toggles) {
    button.addEventListener('click', () => {
      const current = root.dataset.theme || (systemTheme.matches ? 'dark' : 'light');
      root.dataset.theme = current === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem('castle-theme', root.dataset.theme); } catch {}
      paintTheme();
    });
    button.hidden = false;
  }
  document.querySelector('.foot__theme').hidden = false;
  systemTheme.addEventListener('change', paintTheme);

  const nav = document.querySelector('.nav');
  const menu = nav.querySelector('.nav__mobile');
  const menuTrigger = menu.querySelector('summary');
  const hero = document.querySelector('.hero');

  function jumpTo(link) {
    const section = document.getElementById(link.hash.slice(1));
    const title = section.querySelector('h1, h2');
    if (location.hash !== link.hash) history.pushState(null, '', link.hash);
    section.scrollIntoView();
    title.tabIndex = -1;
    title.focus({ preventScroll: true });
  }

  menu.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    menu.open = false;
    jumpTo(link);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.open) {
      menu.open = false;
      menuTrigger.focus();
    }
  });
  document.addEventListener('click', event => {
    if (menu.open && !menu.contains(event.target)) menu.open = false;
  });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => nav.classList.toggle('is-hero', entry.isIntersecting), {
      rootMargin: '-68px 0px 0px'
    }).observe(hero);
  }

  try {
    if (!motion.matches && !location.hash && !sessionStorage.getItem('castle-intro')) {
      sessionStorage.setItem('castle-intro', '1');
      hero.classList.add('is-intro');
      setTimeout(() => hero.classList.remove('is-intro'), 800);
    }
  } catch {}

  const print = document.querySelector('.hero__print');
  const lensMedia = matchMedia('(min-width: 981px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
  let lensRequested = false;
  print.addEventListener('pointermove', event => {
    if (lensRequested || event.pointerType !== 'mouse' || !lensMedia.matches || navigator.connection?.saveData) return;
    lensRequested = true;
    const pointer = { clientX: event.clientX, clientY: event.clientY };
    import('./lens.js?v=20261130').then(({ attachLens }) => attachLens(print, lensMedia, pointer)).catch(() => {});
  }, { passive: true });

  const form = document.getElementById('form-reserva');
  const name = document.getElementById('f-nome');
  const error = document.getElementById('f-nome-err');
  const packageSelect = document.getElementById('f-pacote');
  const reference = form.querySelector('.book__reference');
  const referenceStatus = reference.querySelector('[role="status"]');
  let referenceNumber = '';

  function setReference(number) {
    referenceNumber = number;
    referenceStatus.textContent = number ? 'Foto ' + number + ' do portfólio' : '';
    reference.hidden = !number;
  }

  reference.querySelector('button').addEventListener('click', () => {
    setReference('');
    packageSelect.focus();
  });
  name.addEventListener('input', () => {
    if (!name.value.trim()) return;
    name.removeAttribute('aria-invalid');
    error.hidden = true;
  });
  form.addEventListener('submit', event => {
    const person = name.value.trim();
    if (!person) {
      event.preventDefault();
      name.setAttribute('aria-invalid', 'true');
      error.hidden = false;
      name.focus();
      return;
    }
    const place = document.getElementById('f-local').value;
    const time = document.getElementById('f-hora').value.toLocaleLowerCase('pt-BR');
    const details = 'Local: ' + place + '. Horário: ' + time + '.';
    const photo = referenceNumber ? ' Referência do portfólio: foto ' + referenceNumber + '.' : '';
    document.getElementById('f-text').value = 'Olá! Sou ' + person + '. Quero solicitar: ' +
      packageSelect.value + '. ' + details + photo + ' Pode me passar os dias disponíveis?';
  });
  form.hidden = false;

  /* the edit print follows the service being read; 'Arte digital' alternates its two pieces */
  const prints = [...document.querySelectorAll('.edit__print img')];
  let printTimer = 0;
  function showPrint(spec) {
    clearInterval(printTimer);
    const list = spec.split(',').map(Number);
    const set = n => prints.forEach((image, i) => image.classList.toggle('is-on', i === n));
    let k = 0;
    set(list[0]);
    if (list.length > 1 && !motion.matches) printTimer = setInterval(() => set(list[++k % list.length]), 1800);
  }
  const rows = [...document.querySelectorAll('.edit-list li[data-show]')];
  for (const row of rows) row.addEventListener('pointerenter', () => showPrint(row.dataset.show));
  if ('IntersectionObserver' in window) {
    const readRow = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) showPrint(entry.target.dataset.show);
    }, { rootMargin: '-45% 0px -45% 0px' });
    rows.forEach(row => readRow.observe(row));

    /* covers fan in once they reach the screen */
    const covers = document.querySelector('.covers');
    covers.classList.add('is-off');
    new IntersectionObserver(([entry], observer) => {
      if (!entry.isIntersecting) return;
      covers.classList.remove('is-off');
      observer.disconnect();
    }, { rootMargin: '0px 0px -20% 0px' }).observe(covers.querySelector('.covers__stage'));
  }

  /* the golden-hour band opens from a letterbox as it is scrolled through */
  const band = document.querySelector('.band');
  const bandFrame = band.querySelector('.band__frame');
  const bandMedia = matchMedia('(min-width: 981px) and (prefers-reduced-motion: no-preference)');
  let bandTick = 0;
  function paintBand() {
    bandTick = 0;
    if (!bandMedia.matches) { bandFrame.style.cssText = ''; return; }
    const box = band.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (innerHeight - box.top) / (box.height)));
    const k = Math.min(1, p * 1.5);
    bandFrame.style.setProperty('--bi', (18 * (1 - k)).toFixed(2) + '%');
    bandFrame.style.setProperty('--bx', (14 * (1 - k)).toFixed(2) + '%');
    bandFrame.style.setProperty('--bs', (1.16 - .16 * k).toFixed(3));
  }
  addEventListener('scroll', () => { if (!bandTick) bandTick = requestAnimationFrame(paintBand); }, { passive: true });
  addEventListener('resize', paintBand);
  paintBand();

  const gate = document.querySelector('.roll__gate');
  const frames = [...document.querySelectorAll('.roll__gate .frame, .covers .frame')];
  const filters = document.querySelector('.roll__filters');
  const arrows = document.querySelector('.roll__arrows');
  const [previousArrow, nextArrow] = arrows.querySelectorAll('button');
  let visibleFrames = frames;

  function paintArrows() {
    previousArrow.disabled = gate.scrollLeft <= 1;
    nextArrow.disabled = gate.scrollLeft + gate.clientWidth >= gate.scrollWidth - 1;
  }

  filters.addEventListener('click', event => {
    const filter = event.target.closest('[data-filter]');
    if (!filter) return;
    for (const button of filters.querySelectorAll('button')) {
      button.setAttribute('aria-pressed', String(button === filter));
    }
    for (const frame of frames) {
      frame.hidden = filter.dataset.filter !== 'all' && frame.dataset.category !== filter.dataset.filter;
    }
    visibleFrames = frames.filter(frame => !frame.hidden);
    document.getElementById('portfolio-status').textContent = visibleFrames.length + ' fotos no portfólio.';
    gate.scrollTo({ left: 0, behavior: 'instant' });
    paintArrows();
  });
  arrows.addEventListener('click', event => {
    const button = event.target.closest('[data-roll-step]');
    if (!button) return;
    gate.scrollBy({ left: Number(button.dataset.rollStep) * gate.clientWidth * .8, behavior: motion.matches ? 'instant' : 'smooth' });
  });
  gate.addEventListener('scroll', paintArrows, { passive: true });
  window.addEventListener('resize', paintArrows, { passive: true });
  filters.hidden = false;
  arrows.hidden = false;
  paintArrows();

  const dialog = document.querySelector('.lb');
  if (typeof dialog.showModal !== 'function') return;

  let image = dialog.querySelector('img');
  const caption = dialog.querySelector('.lb__caption');
  const imageError = dialog.querySelector('.lb__error');
  const original = dialog.querySelector('.lb__original');
  const useReference = dialog.querySelector('.lb__reference');
  const close = dialog.querySelector('.lb__close');
  const photo = dialog.querySelector('.lb__photo');
  let openingFrame;
  let current = 0;
  let returnToFrame = true;
  let touch;

  function displayPhoto(index) {
    current = (index + visibleFrames.length) % visibleFrames.length;
    const frame = visibleFrames[current];
    const source = frame.getAttribute('href');
    const description = frame.querySelector('img').alt;

    const nextImage = new Image();
    nextImage.alt = description;
    nextImage.addEventListener('error', () => {
      if (image !== nextImage) return;
      nextImage.hidden = true;
      imageError.hidden = false;
    }, { once: true });
    image.replaceWith(nextImage);
    image = nextImage;
    imageError.hidden = true;
    original.href = source;
    caption.textContent = 'Foto ' + frame.dataset.no + ' · ' + (current + 1) + ' de ' + visibleFrames.length;
    nextImage.src = source;
  }

  for (const frame of frames) frame.setAttribute('aria-haspopup', 'dialog');
  gate.addEventListener('click', event => {
    const frame = event.target.closest('.frame');
    if (!frame || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    openingFrame = frame;
    returnToFrame = true;
    displayPhoto(visibleFrames.indexOf(frame));
    dialog.showModal();
    close.focus();
  });

  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) {
      const bounds = dialog.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right ||
          event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
    }
    const button = event.target.closest('[data-photo-step]');
    if (button) displayPhoto(current + Number(button.dataset.photoStep));
  });
  dialog.addEventListener('close', () => {
    if (returnToFrame) openingFrame?.focus({ preventScroll: true });
  });

  useReference.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    setReference(visibleFrames[current].dataset.no);
    returnToFrame = false;
    dialog.close();
    jumpTo(useReference);
  });

  dialog.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      displayPhoto(current + (event.key === 'ArrowLeft' ? -1 : 1));
    }
    if (event.key === 'Tab' && (
      (event.shiftKey && document.activeElement === close) ||
      (!event.shiftKey && document.activeElement === useReference)
    )) {
      event.preventDefault();
      (event.shiftKey ? useReference : close).focus();
    }
  });

  photo.addEventListener('touchstart', event => {
    touch = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  photo.addEventListener('touchend', event => {
    if (!touch) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - touch.clientX;
    const dy = end.clientY - touch.clientY;
    touch = null;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      displayPhoto(current + (dx < 0 ? 1 : -1));
    }
  }, { passive: true });
  photo.addEventListener('touchcancel', () => { touch = null; });
})();
