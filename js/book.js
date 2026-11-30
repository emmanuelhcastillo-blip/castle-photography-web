/* The book: opens as it arrives, rests on a spread whose pages carry the description,
   in Portuguese, Spanish or English. */
(() => {
  const sec = document.getElementById('livro');
  if (!sec) return;
  const T = {
    pt: {
      kicker: 'O livro', h1: 'Escrevi o que a', h2: 'câmera viu', sub: 'Uma anatomia do controle',
      meta: 'Livro em espanhol', q: '“Eu tinha vinte e quatro anos quando entendi que o meu país tinha o teto baixo demais.”', buy: 'Comprar na Amazon',
      p1: 'Eu tinha vinte e quatro anos quando entendi que o meu país tinha o teto baixo demais. Este livro nasceu dessa caminhada com uma câmera no ombro, fotografando paredes descascadas e crianças com cara de adulto, tentando entender por que crescer em Cuba parecia bater, de novo e de novo, contra algo invisível.\n\nO que encontrei foi um método. Nada de destino histórico nem de azar coletivo: mecanismos concretos, com nome e sobrenome. O experimento de Asch, que explica por que duvidamos do que vemos quando todos ao redor dizem o contrário. As multidões de Le Bon, que dissolvem o indivíduo dentro do aplauso de um milhão.',
      p2: 'E sobretudo Edward Bernays, o sobrinho de Freud que em 1928 escreveu o manual com que meio século de propaganda, incluída a cubana, aprendeu a fabricar consentimento sem que ninguém sentisse que o estavam fabricando.\n\nOs mesmos mecanismos que sustentaram sessenta anos de sistema não desapareceram. Trocaram de roupa. Hoje vivem num algoritmo, numa marca, num influencer que faz exatamente o que fazia uma praça cheia de gente em 1962.\n\nEscrevi este livro de dentro da ilha, não da distância confortável de quem já foi embora. É um acerto de contas e também uma carta de amor às pessoas que continuam lá, aprendendo a ver.'
    },
    es: {
      kicker: 'El libro', h1: 'Escribí lo que la', h2: 'cámara vio', sub: 'Una anatomía del control',
      meta: 'Libro en español', q: '“Tenía veinticuatro años cuando entendí que mi país tenía el techo demasiado bajo.”', buy: 'Comprar en Amazon',
      p1: 'Tenía veinticuatro años cuando entendí que mi país tenía el techo demasiado bajo. Este libro nació de esa caminata con una cámara al hombro, fotografiando paredes descascaradas y niños con cara de adultos, tratando de entender por qué crecer en Cuba se sentía como chocar contra algo invisible una y otra vez.\n\nLo que encontré fue un método. Nada de destino histórico ni de mala suerte colectiva: mecanismos concretos, con nombre y apellido. El experimento de Asch, que explica por qué dudamos de lo que vemos cuando todos a nuestro alrededor dicen lo contrario. Las multitudes de Le Bon, que disuelven al individuo dentro del aplauso de un millón.',
      p2: 'Y sobre todo Edward Bernays, el sobrino de Freud que en 1928 escribió el manual con el que medio siglo de propaganda, incluida la cubana, aprendió a fabricar consentimiento sin que nadie sintiera que lo estaban fabricando.\n\nLos mismos mecanismos que sostuvieron sesenta años de sistema no desaparecieron. Cambiaron de traje. Hoy viven en un algoritmo, en una marca, en un influencer que hace exactamente lo que hacía una plaza llena de gente en 1962.\n\nEscribí este libro desde dentro de la isla, no desde la distancia cómoda del que ya se fue. Es un ajuste de cuentas y también una carta de amor a la gente que sigue ahí, aprendiendo a ver.'
    },
    en: {
      kicker: 'The book', h1: 'I wrote what the', h2: 'camera saw', sub: 'An anatomy of control',
      meta: 'Book in Spanish', q: '“I was twenty-four when I understood that my country had a ceiling far too low.”', buy: 'Buy on Amazon',
      p1: 'I was twenty-four when I understood that my country had a ceiling far too low. This book was born on that walk with a camera on my shoulder, photographing peeling walls and children with adult faces, trying to understand why growing up in Cuba felt like hitting something invisible, over and over again.\n\nWhat I found was a method. No historical destiny, no collective bad luck: concrete mechanisms, with first and last names. Asch\'s experiment, which explains why we doubt what we see when everyone around us says otherwise. Le Bon\'s crowds, which dissolve the individual inside the applause of a million.',
      p2: 'And above all Edward Bernays, Freud\'s nephew, who in 1928 wrote the manual from which half a century of propaganda, the Cuban kind included, learned to manufacture consent without anyone feeling it was being manufactured.\n\nThe same mechanisms that held up sixty years of a system did not disappear. They changed clothes. Today they live in an algorithm, in a brand, in an influencer doing exactly what a square full of people did in 1962.\n\nI wrote this book from inside the island, not from the comfortable distance of someone who already left. It is a reckoning, and also a love letter to the people still there, learning to see.'
    }
  };
  const html = t => t.split('\n\n').map(p => `<span class="para">${p}</span>`).join('');
  const btns = sec.querySelectorAll('[data-lang]');
  function setLang(l) {
    const d = T[l] || T.pt;
    sec.querySelectorAll('[data-i18n]').forEach(el => {
      const k = el.dataset.i18n; if (!(k in d)) return;
      if (k === 'p1' || k === 'p2') el.innerHTML = html(d[k]); else el.textContent = d[k];
    });
    sec.setAttribute('lang', l === 'pt' ? 'pt-BR' : l);
    btns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === l)));
    try { localStorage.setItem('castle-book-lang', l); } catch (e) {}
  }
  let start = 'pt';
  try { start = localStorage.getItem('castle-book-lang') || ''; } catch (e) {}
  if (!T[start]) { const n = (navigator.language || 'pt').slice(0, 2).toLowerCase(); start = T[n] ? n : 'pt'; }
  setLang(start);
  btns.forEach(b => b.addEventListener('click', () => {
    const pages = sec.querySelectorAll('.pg__txt, .pg__q');
    if (window.gsap && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.to(pages, { opacity: 0, duration: .25, onComplete: () => { setLang(b.dataset.lang); gsap.to(pages, { opacity: 1, duration: .45 }); } });
    } else setLang(b.dataset.lang);
  }));

  /* opening */
  const book = sec.querySelector('.tome');
  const leaves = [...sec.querySelectorAll('.leaf')].reverse(); // cover first
  const open = () => { book.classList.add('is-open'); leaves.forEach(l => l.classList.add('is-flipped')); };
  if (!window.gsap || matchMedia('(prefers-reduced-motion: reduce)').matches) { open(); return; }
  leaves.forEach((l, i) => gsap.set(l, { rotateY: 0, z: (leaves.length - i) * .8, transformOrigin: '0% 50%' }));
  const tl = gsap.timeline({ paused: true })
    .fromTo(book, { rotateX: 24, rotateZ: -6, xPercent: -25, scale: .92 }, { rotateX: 12, rotateZ: 0, xPercent: 0, scale: 1, duration: 1.3, ease: 'power3.inOut' }, 0)
    .add(() => book.classList.add('is-open'), .4);
  leaves.forEach((l, i) => tl.to(l, { rotateY: -180, z: -(leaves.length - i) * .8, duration: i === 0 ? 1.4 : .9, ease: i === 0 ? 'power2.inOut' : 'power1.inOut' }, .35 + (i === 0 ? 0 : .55 + i * .28)));
  tl.fromTo(sec.querySelectorAll('.pg__txt, .pg__title, .pg__sub, .pg__q'), { opacity: 0 }, { opacity: 1, duration: .8, stagger: .1 }, '-=.2');
  if (window.ScrollTrigger) ScrollTrigger.create({ trigger: '.bookstage', start: 'top 82%', once: true, onEnter: () => tl.play() });
  else tl.play();
})();
