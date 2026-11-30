/* Modo simples: services, prices and direct links in Portuguese, Spanish or English. */
(() => {
  const T = {
    pt: { skip: 'Pular para o conteúdo', h1: 'Fotógrafo de retratos em Boa Vista, Roraima', lead: 'Retratos com luz de cinema. Fotos editadas em até 48 horas. Atendimento em português e espanhol.', full: 'Ver o site completo →',
      sess: 'Sessões de fotos', mini: 'Mini sessão', miniD: '30 min · 1 local · 1 look · 10 fotos editadas', full2: 'Sessão completa', fullD: '1 hora · 2 locais · 2 looks · 25 fotos editadas', extra: 'Foto extra', extraD: 'Além das fotos do pacote',
      edi: 'Editorial, marcas e capas', ediD: 'Direção, fotografia e arte final', book: 'Reservar', ask: 'Pedir orçamento', pay: 'Reserva com 50% de sinal no Pix. Se chover, a sessão é remarcada sem custo.',
      post: 'Edição', e1: 'Edição de fotos', e1d: 'Cor de cinema, arte digital, colorização e restauração', e2: 'Edição de vídeos e Reels', e2d: 'Cortes no ritmo, cor de cinema e legendas, em 9:16',
      more: 'Mais', c1: 'Publicidade no Instagram', c1d: 'Colaborações pagas para o seu negócio · +23 mil seguidores', dm: 'Mandar DM', w1: 'Sites para negócios', w1d: 'Um site como este para o seu negócio ou projeto', b1: 'Meu livro', amz: 'Ver na Amazon',
      contact: 'Contato', priv: 'Privacidade', terms: 'Termos', title: 'Castle Photography · Modo simples',
      waMini: 'Olá! Quero a Mini sessão de R$ 127. Pode me passar os dias disponíveis?', waFull: 'Olá! Quero a Sessão completa de R$ 255. Pode me passar os dias disponíveis?', waEdi: 'Olá! Quero conversar sobre um editorial ou campanha.',
      waEdit: 'Olá! Quero um orçamento de edição de fotos.', waReel: 'Olá! Quero um orçamento de edição de Reels.', waWeb: 'Olá, Emmanuel! Vi o site da Castle Photography e quero um site assim para o meu negócio ou projeto. Podemos conversar?', waHi: 'Olá! Vim pelo site da Castle Photography.' },
    es: { skip: 'Saltar al contenido', h1: 'Fotógrafo de retratos en Boa Vista, Roraima', lead: 'Retratos con luz de cine. Fotos editadas en hasta 48 horas. Atención en portugués y español.', full: 'Ver el sitio completo →',
      sess: 'Sesiones de fotos', mini: 'Mini sesión', miniD: '30 min · 1 lugar · 1 look · 10 fotos editadas', full2: 'Sesión completa', fullD: '1 hora · 2 lugares · 2 looks · 25 fotos editadas', extra: 'Foto extra', extraD: 'Además de las fotos del paquete',
      edi: 'Editorial, marcas y portadas', ediD: 'Dirección, fotografía y arte final', book: 'Reservar', ask: 'Pedir presupuesto', pay: 'Reserva con un 50% de seña por Pix. Si llueve, la sesión se reprograma sin costo.',
      post: 'Edición', e1: 'Edición de fotos', e1d: 'Color de cine, arte digital, colorización y restauración', e2: 'Edición de videos y Reels', e2d: 'Cortes al ritmo, color de cine y subtítulos, en 9:16',
      more: 'Más', c1: 'Publicidad en Instagram', c1d: 'Colaboraciones pagadas para tu negocio · +23 mil seguidores', dm: 'Enviar DM', w1: 'Webs para negocios', w1d: 'Una web como esta para tu negocio o proyecto', b1: 'Mi libro', amz: 'Ver en Amazon',
      contact: 'Contacto', priv: 'Privacidad', terms: 'Términos', title: 'Castle Photography · Modo simple',
      waMini: '¡Hola! Quiero la Mini sesión de R$ 127. ¿Me pasas los días disponibles?', waFull: '¡Hola! Quiero la Sesión completa de R$ 255. ¿Me pasas los días disponibles?', waEdi: '¡Hola! Quiero hablar sobre un editorial o una campaña.',
      waEdit: '¡Hola! Quiero un presupuesto de edición de fotos.', waReel: '¡Hola! Quiero un presupuesto de edición de Reels.', waWeb: '¡Hola, Emmanuel! Vi la web de Castle Photography y quiero una web así para mi negocio o proyecto. ¿Podemos hablar?', waHi: '¡Hola! Vengo del sitio de Castle Photography.' },
    en: { skip: 'Skip to content', h1: 'Portrait photographer in Boa Vista, Roraima', lead: 'Portraits in cinema light. Edited photos within 48 hours. Service in Portuguese and Spanish.', full: 'See the full website →',
      sess: 'Photo sessions', mini: 'Mini session', miniD: '30 min · 1 location · 1 look · 10 edited photos', full2: 'Full session', fullD: '1 hour · 2 locations · 2 looks · 25 edited photos', extra: 'Extra photo', extraD: 'On top of the package photos',
      edi: 'Editorial, brands and covers', ediD: 'Direction, photography and final artwork', book: 'Book', ask: 'Ask for a quote', pay: 'Booking with a 50% deposit by Pix. If it rains, the session is rescheduled at no cost.',
      post: 'Editing', e1: 'Photo editing', e1d: 'Cinema colour, digital art, colourisation and restoration', e2: 'Video and Reels editing', e2d: 'Cuts on the beat, cinema colour and captions, in 9:16',
      more: 'More', c1: 'Instagram promotion', c1d: 'Paid collaborations for your business · 23K+ followers', dm: 'Send a DM', w1: 'Websites for businesses', w1d: 'A website like this one for your business or project', b1: 'My book', amz: 'See on Amazon',
      contact: 'Contact', priv: 'Privacy', terms: 'Terms', title: 'Castle Photography · Simple mode',
      waMini: "Hi! I'd like the R$ 127 Mini session. Could you send me the available days?", waFull: "Hi! I'd like the R$ 255 Full session. Could you send me the available days?", waEdi: "Hi! I'd like to talk about an editorial or a campaign.",
      waEdit: "Hi! I'd like a quote for photo editing.", waReel: "Hi! I'd like a quote for Reels editing.", waWeb: "Hi, Emmanuel! I saw the Castle Photography website and I'd like one like it for my business or project. Can we talk?", waHi: 'Hi! I found the Castle Photography website.' }
  };
  let L = null;
  try { L = new URLSearchParams(location.search).get('lang') || localStorage.getItem('castle-lang'); } catch (e) {}
  if (!T[L]) { L = (navigator.language || 'pt').slice(0, 2).toLowerCase(); if (!T[L]) L = 'pt'; }
  try { localStorage.setItem('castle-lang', L); } catch (e) {}
  const d = T[L];
  document.documentElement.lang = L === 'pt' ? 'pt-BR' : L;
  document.title = d.title;
  document.querySelectorAll('[data-s]').forEach(el => { const v = d[el.dataset.s]; if (v) el.textContent = v; });
  document.querySelectorAll('[data-w]').forEach(a => { a.href = 'https://wa.me/5595991476397?text=' + encodeURIComponent(d[a.dataset.w]); });
  document.querySelectorAll('[data-l]').forEach(a => a.setAttribute('aria-current', String(a.dataset.l === L)));
  document.querySelectorAll('a.full, a.brand').forEach(a => { a.href = './?lang=' + L; });
})();
