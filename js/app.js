(() => {
  const WA = '50761612693';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  $('#year').textContent = new Date().getFullYear();

  // mobile menu
  const toggle = $('#navtoggle'), links = $('#navlinks');
  const closeMenu = () => { links.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); };
  toggle.addEventListener('click', () => {
    const open = links.classList.toggle('open');
    toggle.setAttribute('aria-expanded', open);
  });
  links.addEventListener('click', e => { if (e.target.closest('a')) closeMenu(); });

  // service tabs
  const tabs = $$('[role=tab]');
  const select = (tab, focus) => {
    tabs.forEach(t => {
      const on = t === tab;
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
      $('#' + t.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) tab.focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t));
    t.addEventListener('keydown', e => {
      const k = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (k) { e.preventDefault(); select(tabs[(i + k + tabs.length) % tabs.length], true); }
    });
  });

  // quote form
  const form = $('#quote'), preview = $('#preview');
  const val = n => (form.querySelector(`input[name=${n}]:checked`) || {}).value;

  const buildMessage = () => {
    const who = val('who'), need = val('need'), budget = val('budget');
    const note = $('#case').value.trim();
    const lines = ['Hola Booz Service, vengo desde tu web y quiero hacer una consulta:', ''];
    lines.push('• Soy: ' + (who || 'sin especificar'));
    lines.push('• Necesito: ' + (need || 'sin especificar'));
    lines.push('• Presupuesto aproximado: ' + (budget || 'sin especificar'));
    if (note) lines.push('• Mi caso: ' + note);
    lines.push('', '¿Me ayudas a encontrar la mejor opción para mi presupuesto? Gracias.');
    return lines.join('\n');
  };
  const url = () => `https://wa.me/${WA}?text=${encodeURIComponent(buildMessage())}`;

  form.addEventListener('submit', e => {
    e.preventDefault();
    window.open(url(), '_blank', 'noopener');
  });
  const refresh = () => { preview.textContent = (val('who') || val('need') || val('budget') || $('#case').value.trim()) ? buildMessage() : ''; };
  form.addEventListener('input', refresh);

  // preselect from service cards
  const needKey = { web: 'web', repair: 'repair', cctv: 'cctv', console: 'console' };
  $$('.consult').forEach(b => b.addEventListener('click', () => {
    const key = needKey[b.closest('.panel').dataset.need];
    const r = form.querySelector(`input[name=need][data-key=${key}]`);
    if (r) { r.checked = true; refresh(); }
    $('#cotizar').scrollIntoView({ behavior: 'smooth' });
  }));

  // laptops CTA -> WhatsApp with message
  $('#laptopCta').href = `https://wa.me/${WA}?text=${encodeURIComponent('Hola Booz Service, vi los ejemplos de laptops en tu web. Mi presupuesto es de $____ y la usaría para ____. ¿Qué opciones me recomiendas?')}`;

  // reveal on scroll
  const items = $$('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    }), { threshold: .15 });
    items.forEach(i => io.observe(i));
  } else items.forEach(i => i.classList.add('in'));
})();
