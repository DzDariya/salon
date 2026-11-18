(function () {
  'use strict';

  const header = document.querySelector('.header');
  const updateHeader = () => header.classList.toggle('scrolled', window.scrollY > 30);
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  // Первый экран показываем сразу, без ожидания скролла
  document.querySelectorAll('.hero .reveal-wipe, .hero .reveal-slide').forEach((el, i) => {
    setTimeout(() => el.classList.add('is-visible'), 260 + i * 130);
  });

  const items = document.querySelectorAll('.reveal-wipe, .reveal-slide, .reveal-clip, .reveal-row, .reveal-tag');
  if ('IntersectionObserver' in window) {
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          if (e.target.classList.contains('reveal-row')) {
            const siblings = Array.from(e.target.parentElement.children).filter(el => el.classList.contains('reveal-row'));
            siblings.forEach((el, i) => setTimeout(() => el.classList.add('is-visible'), i * 90));
          } else {
            e.target.classList.add('is-visible');
          }
          obs.unobserve(e.target);
        }
      });
    }, { threshold: .12, rootMargin: '0px 0px -40px 0px' });
    items.forEach((el) => obs.observe(el));
  } else {
    items.forEach((el) => el.classList.add('is-visible'));
  }

  // Фолбэк для clip-path-блоков: IntersectionObserver не всегда их видит
  const clips = document.querySelectorAll('.reveal-clip');
  const checkClips = () => {
    clips.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight - 60 && r.bottom > 0) el.classList.add('is-visible');
    });
  };
  window.addEventListener('scroll', checkClips, { passive: true });
  checkClips();

  const burger = document.getElementById('burger');
  const nav = document.getElementById('nav');
  burger.addEventListener('click', () => {
    const open = burger.getAttribute('aria-expanded') === 'true';
    burger.setAttribute('aria-expanded', String(!open));
    nav.classList.toggle('open', !open);
  });
  nav.addEventListener('click', (e) => {
    if (e.target.closest('a')) { nav.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); }
  });

  const form = document.getElementById('requestForm');
  const success = document.getElementById('success');
  const reset = document.getElementById('reset');

  function setErr(name, msg) {
    const input = form.elements[name];
    const err = form.querySelector('[data-error="' + name + '"]');
    if (input && input.classList) input.classList.toggle('invalid', !!msg);
    if (err) err.textContent = msg || '';
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = form.elements.name.value.trim();
    const phone = form.elements.phone.value.trim();
    const consent = form.elements.consent.checked;
    let ok = true;
    if (name.length < 2) { setErr('name', 'Укажите имя'); ok = false; } else setErr('name', '');
    if (phone.length < 5) { setErr('phone', 'Укажите телефон или Telegram'); ok = false; } else setErr('phone', '');
    if (!consent) { setErr('consent', 'Нужно согласие на обработку данных'); ok = false; } else setErr('consent', '');
    if (!ok) return;
    try {
      const saved = JSON.parse(localStorage.getItem('salon_demo_requests') || '[]');
      saved.push({ name, phone, service: form.elements.service.value, date: new Date().toLocaleString('ru-RU') });
      localStorage.setItem('salon_demo_requests', JSON.stringify(saved));
    } catch (err) {}
    form.hidden = true;
    success.hidden = false;
  });

  ['name', 'phone'].forEach((n) => form.elements[n].addEventListener('input', () => setErr(n, '')));
  form.elements.consent.addEventListener('change', () => setErr('consent', ''));
  reset.addEventListener('click', () => {
    form.reset();
    ['name', 'phone', 'consent'].forEach(setErr);
    success.hidden = true;
    form.hidden = false;
  });
})();
