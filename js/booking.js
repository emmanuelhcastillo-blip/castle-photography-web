(() => {
  'use strict';

  const form = document.getElementById('form-reserva');
  if (!form) return;

  const nameField = form.querySelector('#f-nome');
  const nameError = form.querySelector('#f-nome-err');
  const packageField = form.querySelector('#f-pacote');
  const locationField = form.querySelector('#f-local');
  const timeField = form.querySelector('#f-hora');
  const messageField = form.querySelector('#f-text');
  const photoFields = Array.from(form.querySelectorAll('[data-photo-field]'));
  const quoteTemplates = {
    pt: 'Olá! Sou {nome}. Gostaria de um orçamento para {pacote}.',
    es: '¡Hola! Soy {nome}. Quisiera un presupuesto para {pacote}.',
    en: 'Hello! I am {nome}. I would like a quote for {pacote}.'
  };
  const defaultTemplate = 'Olá! Sou {nome}. Quero reservar: {pacote}. Local: {local}. Horário: {hora}. Pode me passar os dias disponíveis?';

  const isQuote = () => packageField.selectedOptions[0].hasAttribute('data-booking-quote');
  const selectedText = field => field.selectedOptions[0].text.trim();

  function updatePhotoFields() {
    const quote = isQuote();
    for (const field of photoFields) {
      field.hidden = quote;
      field.querySelector('select').disabled = quote;
    }
  }

  packageField.addEventListener('change', updatePhotoFields);
  updatePhotoFields();

  form.addEventListener('submit', event => {
    const name = nameField.value.trim();
    if (!name || name.length > 80 || /[\u0000-\u001f\u007f]/.test(name)) {
      event.preventDefault();
      nameField.setAttribute('aria-invalid', 'true');
      nameError.hidden = false;
      nameField.focus();
      return;
    }

    nameField.removeAttribute('aria-invalid');
    nameError.hidden = true;

    const locale = document.documentElement.dataset.lang || 'pt';
    const quote = isQuote();
    const photoTemplate = window.CASTLE_I18N?.t('_form') || defaultTemplate;
    const template = quote ? quoteTemplates[locale] || photoTemplate : photoTemplate;
    const fields = {
      nome: name.normalize('NFC'),
      pacote: selectedText(packageField),
      local: selectedText(locationField),
      hora: selectedText(timeField).toLowerCase()
    };
    messageField.value = template.replace(/\{(nome|pacote|local|hora)\}/g, (_, key) => fields[key]);
  });
})();
