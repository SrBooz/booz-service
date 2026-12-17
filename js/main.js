(() => {
  const WA = '50761612693';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  $('#year').textContent = new Date().getFullYear();

  /* ---------- nav + progress + dock ---------- */
  const nav = $('#nav'), dock = $('#dock');
  const toggle = $('#navtoggle'), links = $('#navlinks');
  const closeMenu = () => { links.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); };
  toggle.addEventListener('click', () => toggle.setAttribute('aria-expanded', links.classList.toggle('open')));
  links.addEventListener('click', e => { if (e.target.closest('a')) closeMenu(); });

  let quoteVisible = false, ticking = false;
  const onScroll = () => {
    ticking = false;
    const y = scrollY;
    nav.classList.toggle('scrolled', y > 24);
    dock.classList.toggle('show', y > innerHeight * .7 && !quoteVisible);
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  new IntersectionObserver(([e]) => { quoteVisible = e.isIntersecting; onScroll(); }, { threshold: .15 }).observe($('#cotizar'));
  onScroll();

  /* ---------- hero network canvas ---------- */
  const cv = $('#net'), ctx = cv.getContext('2d');
  let W, H, nodes = [], visible = true, raf;
  const mouse = { x: -999, y: -999 };
  const init = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2), r = cv.parentElement.getBoundingClientRect();
    W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.min(80, Math.floor(W * H / (W < 700 ? 15000 : 17000)));
    nodes = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35 }));
  };
  const draw = () => {
    ctx.clearRect(0, 0, W, H);
    const D = W < 700 ? 95 : 130;
    for (const a of nodes) {
      a.x += a.vx; a.y += a.vy;
      if (a.x < 0 || a.x > W) a.vx *= -1;
      if (a.y < 0 || a.y > H) a.vy *= -1;
    }
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < D) { ctx.strokeStyle = `rgba(56,189,248,${(1 - d / D) * .28})`; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
      }
      const dm = Math.hypot(a.x - mouse.x, a.y - mouse.y);
      if (dm < 170) { ctx.strokeStyle = `rgba(0,212,255,${(1 - dm / 170) * .6})`; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke(); }
      ctx.fillStyle = 'rgba(56,189,248,.75)'; ctx.beginPath(); ctx.arc(a.x, a.y, 1.6, 0, 6.283); ctx.fill();
    }
    if (visible && !reduce) raf = requestAnimationFrame(draw);
  };
  init(); draw();
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { init(); if (reduce) draw(); }, 200); });
  const hero = $('.hero');
  hero.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; }, { passive: true });
  hero.addEventListener('pointerleave', () => { mouse.x = mouse.y = -999; });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !reduce) { cancelAnimationFrame(raf); draw(); } }).observe(hero);

  /* ---------- budget meter -> highlights a laptop tier ---------- */
  const range = $('#budget'), out = $('#budgetOut'), txt = $('#meterTxt'), laps = $$('.lap');
  const tierFor = v => v < 200 ? -1 : v < 280 ? 0 : v < 400 ? 1 : 2;
  const copy = [
    'Con este monto lo más sensato suele ser optimizar o reparar el equipo que ya tienes. Escríbeme y lo revisamos sin compromiso.',
    'Con este monto hay buenas opciones de entrada: ideales para estudio, oficina y uso diario.',
    'Con este monto entras en el rango de potencia: multitarea fluida y programas exigentes.',
    'Con este monto hablamos de equipos ejecutivos de alto rendimiento profesional.'
  ];
  const paint = () => {
    const v = +range.value, t = tierFor(v);
    out.textContent = '$' + v + (v >= 600 ? '+' : '');
    range.style.setProperty('--p', ((v - range.min) / (range.max - range.min) * 100) + '%');
    txt.textContent = copy[t + 1];
    laps.forEach(l => l.classList.toggle('match', +l.dataset.tier === t));
    $('#laptopCta').href = `https://wa.me/${WA}?text=` + encodeURIComponent(`Hola Booz Service, vi tu web. Mi presupuesto para una laptop es de aproximadamente $${v}${v >= 600 ? ' o más' : ''}. La usaría para ____. ¿Qué opciones me recomiendas?`);
  };
  range.addEventListener('input', paint);
  laps.forEach(l => l.addEventListener('click', () => { range.value = [220, 320, 430][+l.dataset.tier]; paint(); }));
  paint();

  /* ---------- quote form ---------- */
  const form = $('#quote'), bubble = $('#bubble'), qbar = $('#qbar');
  const val = n => (form.querySelector(`input[name=${n}]:checked`) || {}).value;
  const buildMessage = () => {
    const who = val('who'), need = val('need'), budget = val('budget'), note = $('#case').value.trim();
    const L = ['Hola Booz Service, vengo desde tu web y quiero hacer una consulta:', ''];
    L.push('• Soy: ' + (who || 'sin especificar'));
    L.push('• Necesito: ' + (need || 'sin especificar'));
    L.push('• Presupuesto aproximado: ' + (budget || 'sin especificar'));
    if (note) L.push('• Mi caso: ' + note);
    L.push('', '¿Me ayudas a encontrar la mejor opción para mi presupuesto? Gracias.');
    return L.join('\n');
  };
  const refresh = () => {
    bubble.textContent = buildMessage();
    qbar.style.width = ([val('who'), val('need'), val('budget'), $('#case').value.trim()].filter(Boolean).length * 25) + '%';
  };
  form.addEventListener('input', refresh);
  form.addEventListener('submit', e => {
    e.preventDefault();
    window.open(`https://wa.me/${WA}?text=${encodeURIComponent(buildMessage())}`, '_blank', 'noopener');
  });
  refresh();

  /* ---------- service buttons preselect the quote ---------- */
  $$('.consult').forEach(b => b.addEventListener('click', () => {
    const key = b.closest('[data-need]').dataset.need;
    const r = form.querySelector(`input[name=need][data-key=${key}]`);
    if (r) { r.checked = true; refresh(); }
    $('#cotizar').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  }));
})();
