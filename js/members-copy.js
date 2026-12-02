(() => {
  'use strict';

  const copy = {
    nav: [
      "O Castelo",
      "El Castillo",
      "The Castle"
    ],
    navAccess: [
      "Conheça o Castelo",
      "Conoce el Castillo",
      "Discover the Castle"
    ],
    gateTitle: [
      "Nem todo projeto precisa começar do zero.",
      "No todo proyecto debería empezar desde cero.",
      "Not every project needs to start from scratch."
    ],
    gateLead: [
      "Fotografia, vídeo, design e sites. Uma direção criativa para quem quer continuidade.",
      "Fotografía, vídeo, diseño y webs. Una dirección creativa para quienes buscan continuidad.",
      "Photography, video, design and websites. One creative direction for those who value continuity."
    ],
    gateCTA: [
      "Conhecer as assinaturas",
      "Descubrir las membresías",
      "Explore memberships"
    ],
    gateBenefits: [
      "Produção recorrente · Condições por plano · Prioridade de atendimento",
      "Producción recurrente · Condiciones según plan · Atención prioritaria",
      "Ongoing production · Plan-specific terms · Priority support"
    ],
    gateNote: [
      "Assinaturas em preparação. Sem cobrança.",
      "Suscripciones en preparación. Sin cobros.",
      "Memberships in preparation. No charges."
    ],
    previewBack: [
      "Voltar ao portfólio",
      "Volver al portafolio",
      "Back to the portfolio"
    ],
    previewNotice: [
      "Conheça a proposta sem compromisso. Cadastro, assinaturas e pagamentos ainda não estão disponíveis.",
      "Conoce la propuesta sin compromiso. Registro, suscripciones y pagos aún no están disponibles.",
      "Explore the offer without commitment. Registration, subscriptions and payments are not yet available."
    ],
    gateKicker: [
      "CASTLE / MEMBROS",
      "CASTLE / MIEMBROS",
      "CASTLE / MEMBERS"
    ],
    gateFAQ: [
      "O que é Castle Members?",
      "¿Qué es Castle Members?",
      "What is Castle Members?"
    ],
    gateAnswer: [
      "Uma proposta de parceria criativa contínua, com entregas e condições definidas por plano. Você pode conhecer a proposta e conversar comigo sem compromisso.",
      "Una propuesta de colaboración creativa continua, con entregas y condiciones definidas según el plan. Puedes conocerla y conversar conmigo sin compromiso.",
      "An ongoing creative partnership, with deliverables and terms defined by plan. Explore the offer and get in touch without commitment."
    ],
    gateFAQ2: [
      "Já posso assinar?",
      "¿Ya puedo suscribirme?",
      "Can I subscribe now?"
    ],
    gateAnswer2: [
      "Ainda não. O clube está em preparação; se tiver interesse, fale comigo pelo WhatsApp.",
      "Todavía no. El club está en preparación; si te interesa, escríbeme por WhatsApp.",
      "Not yet. Membership is in preparation; contact me on WhatsApp if interested."
    ],
    interestCTA: [
      "Tenho interesse nas assinaturas",
      "Me interesan las membresías",
      "I'm interested in membership"
    ],
    interestMessage: [
      "Olá! Tenho interesse nas futuras assinaturas Castle Members. Gostaria de conhecer as opções.",
      "¡Hola! Me interesan las futuras membresías Castle Members. Quisiera conocer las opciones.",
      "Hello! I'm interested in the upcoming Castle Members memberships. I'd like to learn about the options."
    ]
  };
  const localeIndex = { pt: 0, es: 1, en: 2 };
  const root = document.documentElement;

  function sync() {
    const rawLanguage = root.dataset.lang || root.lang.slice(0, 2);
    const language = Object.hasOwn(localeIndex, rawLanguage) ? rawLanguage : 'pt';
    const index = localeIndex[language];

    for (const element of document.querySelectorAll('[data-member-copy]')) {
      const translation = copy[element.dataset.memberCopy];
      if (Array.isArray(translation)) element.textContent = translation[index];
    }
    for (const link of document.querySelectorAll('[data-member-interest]')) {
      const url = new URL('https://wa.me/5595991476397');
      url.searchParams.set('text', copy.interestMessage[index]);
      link.href = url.href;
    }
    for (const link of document.querySelectorAll('[data-member-link]')) {
      const url = new URL(link.href, location.href);
      url.searchParams.set('lang', language);
      link.href = url.href;
    }
  }

  sync();
  new MutationObserver(sync).observe(root, {
    attributes: true,
    attributeFilter: ['lang', 'data-lang']
  });
})();
