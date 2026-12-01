// Тексты интерфейса на языке страницы (<html lang>)
const DE = document.documentElement.lang === 'de';
const TXT = DE ? {
  menuOpen: 'Menü öffnen', menuClose: 'Menü schließen', rail: 'Abschnitte der Seite',
  picked: (p) => `„${p}“ ausgewählt — schon im Anfrageformular eingetragen`,
  addon: (p) => `${p} hinzugefügt — wählen Sie dazu ein Paket im Formular`,
  success: 'Danke! Wir melden uns innerhalb eines Werktags bei Ihnen.',
  invalid: 'Bitte Name und Kontakt angeben und der Datenverarbeitung zustimmen.',
  sending: 'Wird gesendet…', sent: 'Anfrage gesendet — wir melden uns bald',
  failed: 'Senden hat nicht geklappt. Schreiben Sie uns per WhatsApp oder E-Mail.',
} : {
  menuOpen: 'Открыть меню', menuClose: 'Закрыть меню', rail: 'Разделы страницы',
  picked: (p) => `«${p}» выбран — он уже в форме заявки`,
  addon: (p) => `${p} добавлен — выберите к нему тариф в форме`,
  success: 'Спасибо! Мы свяжемся с вами в течение рабочего дня.',
  invalid: 'Заполните имя, контакт и подтвердите согласие на обработку данных.',
  sending: 'Отправляем…', sent: 'Заявка отправлена — скоро ответим',
  failed: 'Не получилось отправить. Напишите нам в WhatsApp или на почту.',
};
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const clamp = (v, a, b) => Math.min(Math.max(v, a), b);

/* ---------- Шапка: прячется при прокрутке вниз ---------- */
const hdr = document.querySelector('.hdr');
let lastY = window.scrollY;

/* ---------- Мобильное меню ---------- */
const toggle = document.querySelector('.nav-toggle');
const nav = document.getElementById('nav');
function setMenu(open) {
  nav.classList.toggle('is-open', open);
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? TXT.menuClose : TXT.menuOpen);
}
toggle.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

/* ---------- Появление ---------- */
const reveals = document.querySelectorAll('.reveal');
if (!('IntersectionObserver' in window)) {
  reveals.forEach((el) => el.classList.add('in'));
} else {
  const io = new IntersectionObserver((entries) => {
    entries.filter((e) => !e.isIntersecting && e.boundingClientRect.bottom < 0).forEach((e) => {
      e.target.classList.add('in'); io.unobserve(e.target);
    });
    entries.filter((e) => e.isIntersecting)
      .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left)
      .forEach((e, i) => {
        e.target.style.setProperty('--d', `${Math.min(i * 0.09, 0.6)}s`);
        e.target.classList.add('in');
        io.unobserve(e.target);
      });
  }, { threshold: 0.15, rootMargin: '0px 0px -5% 0px' });
  reveals.forEach((el) => io.observe(el));
}

/* ---------- Процесс: горизонтальная прокрутка ---------- */
// Поддерживает ли браузер анимации, привязанные к прокрутке (CSS animation-timeline)
const SDA = !!(window.CSS && CSS.supports && CSS.supports('animation-timeline: view()'));
const hs = document.querySelector('.hscroll');
const hsTrack = hs && hs.querySelector('.hscroll__track');
const hsBar = hs && hs.querySelector('.hscroll__bar');
let hsDistance = 0;
function setupHScroll() {
  if (!hs) return;
  // Горизонтальная лента: на компьютере всегда, на сенсорных экранах — только если её двигает
  // сам браузер (scroll-driven animations), иначе она отставала бы от пальца
  const on = !reduceMotion && window.innerWidth > 1000 && (finePointer || SDA);
  hs.classList.toggle('hscroll--on', on);
  hs.classList.toggle('hscroll--sda', on && SDA);
  if (!on) {
    hs.style.height = '';
    hsTrack.style.transform = '';
    hsDistance = 0;
    return;
  }
  hsDistance = Math.max(0, hsTrack.scrollWidth - window.innerWidth);
  hs.style.height = `${hsDistance + window.innerHeight}px`;
  hsTrack.style.setProperty('--hs-d', `${hsDistance}px`);
  updateHScroll();
}
function updateHScroll() {
  if (!hsDistance || SDA) return; // при SDA ленту двигает CSS
  const top = hs.getBoundingClientRect().top;
  const p = clamp(-top / hsDistance, 0, 1);
  hsTrack.style.transform = `translate3d(${-p * hsDistance}px, 0, 0)`;
  hsBar.style.setProperty('--p', p.toFixed(4));
}

/* ---------- Подсветка текущего раздела ---------- */
const navLinks = [...nav.querySelectorAll('a[href^="#"]:not(.btn)')];
const navTargets = navLinks.map((a) => document.querySelector(a.getAttribute('href')));
function updateNav() {
  const mid = window.innerHeight * 0.45;
  let current = null;
  navTargets.forEach((s, i) => {
    if (!s) return;
    const r = s.getBoundingClientRect();
    if (r.top <= mid && r.bottom > mid) current = navLinks[i];
  });
  navLinks.forEach((a) => a.classList.toggle('is-current', a === current));
}

/* ---------- Полоса прогресса и навигатор по разделам ---------- */
const progressEl = document.createElement('div');
progressEl.className = 'progress';
progressEl.setAttribute('aria-hidden', 'true');
document.body.appendChild(progressEl);
const railSections = [...document.querySelectorAll('main section[id]:not(#top)')]
  .map((sec) => {
    const lab = sec.querySelector('.label--sec');
    return lab ? { sec, name: lab.textContent.replace(/^\d+\s*—\s*/, '') } : null;
  })
  .filter(Boolean);
const rail = document.createElement('nav');
rail.className = 'rail';
rail.setAttribute('aria-label', TXT.rail);
railSections.forEach((r) => {
  const a = document.createElement('a');
  a.href = `#${r.sec.id}`;
  const span = document.createElement('span');
  span.textContent = r.name;
  a.append(span, document.createElement('i'));
  rail.appendChild(a);
  r.link = a;
});
document.body.appendChild(rail);
function updateRail() {
  const doc = document.documentElement;
  const max = doc.scrollHeight - window.innerHeight;
  if (!SDA) progressEl.style.transform = `scaleX(${max > 0 ? Math.min(window.scrollY / max, 1) : 0})`;
  const mid = window.innerHeight * 0.45;
  let cur = null;
  railSections.forEach((r) => {
    const b = r.sec.getBoundingClientRect();
    if (b.top <= mid && b.bottom > mid) cur = r;
  });
  railSections.forEach((r) => r.link.classList.toggle('is-on', r === cur));
  const inHScroll = cur && cur.sec === hs && hs.classList.contains('hscroll--on');
  rail.classList.toggle('is-shown', window.scrollY > window.innerHeight * 0.6 && !inHScroll);
}

/* ---------- Процесс: активный шаг и свет за курсором ---------- */
const steps = [...document.querySelectorAll('.step')];
function updateSteps() {
  if (!steps.length || !hs) return;
  const hr = hs.getBoundingClientRect();
  if (hr.bottom < 0 || hr.top > window.innerHeight) return; // раздел далеко — не считаем
  const horizontal = hs && hs.classList.contains('hscroll--on');
  let cx = window.innerWidth * 0.55;
  const cy = window.innerHeight * 0.5;
  // Лента упирается в правый край раньше, чем последний шаг доезжает до 55% экрана,
  // поэтому точка «фокуса» едет вправо вместе с прокруткой и в конце стоит на центре последнего шага
  if (horizontal && hsDistance) {
    const p = clamp(-hr.top / hsDistance, 0, 1);
    const lr = steps[steps.length - 1].getBoundingClientRect();
    const lastEnd = lr.left + lr.width / 2 - (1 - p) * hsDistance; // центр последнего шага в конце прокрутки
    cx += (lastEnd - cx) * p;
  }
  let best = null;
  let bestD = Infinity;
  steps.forEach((st) => {
    const r = st.getBoundingClientRect();
    if (r.bottom < 0 || r.top > window.innerHeight) return;
    const d = horizontal ? Math.abs(r.left + r.width / 2 - cx) : Math.abs(r.top + r.height / 2 - cy);
    if (d < bestD) { bestD = d; best = st; }
  });
  steps.forEach((st) => st.classList.toggle('is-active', st === best));
}
if (finePointer) {
  steps.forEach((st) => st.addEventListener('pointermove', (e) => {
    const r = st.getBoundingClientRect();
    st.style.setProperty('--mx', `${e.clientX - r.left}px`);
    st.style.setProperty('--my', `${e.clientY - r.top}px`);
  }));
}

/* ---------- Анимации вне экрана — на паузу ---------- */
if ('IntersectionObserver' in window) {
  const offIO = new IntersectionObserver((entries) => entries.forEach((e) => {
    e.target.classList.toggle('anim-off', !e.isIntersecting);
  }), { rootMargin: '100px 0px' });
  document.querySelectorAll('.hero, .hscroll, .work').forEach((el) => offIO.observe(el));
}

/* ---------- Общий обработчик прокрутки ---------- */
let ticking = false;
function onScroll() {
  const y = window.scrollY;
  hdr.classList.toggle('is-scrolled', y > 20);
  if (!nav.classList.contains('is-open')) hdr.classList.toggle('is-hidden', y > lastY && y > 400);
  lastY = y;
  updateHScroll();
  updateNav();
  updateRail();
  updateSteps();
  ticking = false;
}
window.addEventListener('scroll', () => {
  if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
}, { passive: true });
let lastWidth = window.innerWidth;
window.addEventListener('resize', () => {
  if (window.innerWidth === lastWidth) return;
  lastWidth = window.innerWidth;
  setupHScroll();
});
window.addEventListener('load', setupHScroll);
setupHScroll();
onScroll();

/* ---------- Эффекты для мыши ---------- */
if (finePointer) {
  // Свечение за курсором в услугах
  const svc = document.querySelector('[data-orb]');
  const orb = document.querySelector('.orb');
  if (svc && orb) {
    const section = svc.closest('.section');
    let ox = 0, oy = 0, tx = 0, ty = 0, raf = 0;
    const loop = () => {
      ox += (tx - ox) * 0.12; oy += (ty - oy) * 0.12;
      orb.style.transform = `translate3d(${ox}px, ${oy}px, 0)`;
      raf = Math.abs(tx - ox) + Math.abs(ty - oy) > 0.5 ? requestAnimationFrame(loop) : 0;
    };
    svc.addEventListener('pointerenter', () => orb.classList.add('is-on'));
    svc.addEventListener('pointerleave', () => orb.classList.remove('is-on'));
    svc.addEventListener('pointermove', (e) => {
      const r = section.getBoundingClientRect();
      tx = e.clientX - r.left; ty = e.clientY - r.top;
      if (!raf) raf = requestAnimationFrame(loop);
    });
  }

  // 3D-наклон карточек тарифов с бликом
  document.querySelectorAll('.tilt').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      card.style.transition = 'transform .15s ease-out, border-color .4s';
      card.style.transform = `rotateX(${(0.5 - y) * 10}deg) rotateY(${(x - 0.5) * 12}deg) translateZ(0)`;
      card.style.setProperty('--gx', `${x * 100}%`);
      card.style.setProperty('--gy', `${y * 100}%`);
    });
    card.addEventListener('pointerleave', () => {
      card.style.transition = '';
      card.style.transform = '';
    });
  });

  // «Магнитные» кнопки
  document.querySelectorAll('.magnetic').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const x = e.clientX - (r.left + r.width / 2);
      const y = e.clientY - (r.top + r.height / 2);
      el.style.transform = `translate(${x * 0.25}px, ${y * 0.35}px)`;
    });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
  });

  // Кольцо-курсор
  const cursor = document.createElement('div');
  cursor.className = 'cursor is-hidden';
  cursor.setAttribute('aria-hidden', 'true');
  document.body.appendChild(cursor);
  let cx = -100, cy = -100, mx = -100, my = -100;
  let following = false;
  // Кадры рисуем только пока кольцо догоняет мышь, а не постоянно
  const follow = () => {
    cx += (mx - cx) * 0.2; cy += (my - cy) * 0.2;
    cursor.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
    if (Math.abs(mx - cx) > 0.3 || Math.abs(my - cy) > 0.3) requestAnimationFrame(follow);
    else following = false;
  };
  window.addEventListener('pointermove', (e) => {
    mx = e.clientX; my = e.clientY;
    if (!following) { following = true; requestAnimationFrame(follow); }
    cursor.classList.remove('is-hidden');
    cursor.classList.toggle('is-link', !!e.target.closest('a, button, label, summary'));
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => cursor.classList.add('is-hidden'));
}

/* ---------- Счётчики ---------- */
function countUp(el) {
  const target = parseFloat(el.dataset.count);
  const start = performance.now();
  const step = (now) => {
    const t = Math.min((now - start) / 1800, 1);
    el.textContent = String(Math.round(target * (1 - Math.pow(1 - t, 4))));
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
if ('IntersectionObserver' in window) {
  const cio = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) { countUp(e.target); cio.unobserve(e.target); }
  }), { threshold: 0.6 });
  document.querySelectorAll('[data-count]').forEach((el) => cio.observe(el));
}

/* ---------- Уведомление ---------- */
let toastEl, toastTimer;
function notify(text) {
  if (!toastEl) {
    toastEl = document.createElement('div');
    toastEl.className = 'toast';
    toastEl.setAttribute('role', 'status');
    toastEl.innerHTML = '<span class="toast__dot" aria-hidden="true"></span><span class="toast__text"></span>';
    document.body.appendChild(toastEl);
  }
  toastEl.querySelector('.toast__text').textContent = text;
  requestAnimationFrame(() => toastEl.classList.add('is-shown'));
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('is-shown'), 3600);
}

/* ---------- «Рабочие столы» в первом экране: окна листаются по кругу ---------- */
(() => {
  const desk = document.querySelector('.desk');
  if (!desk) return;
  const wins = [...desk.querySelectorAll('.win')];
  const dots = [...desk.querySelectorAll('.desk__dots i')];
  let order = wins.map((_, i) => i); // order[0] — окно спереди
  let timer = 0;
  let active = true;
  const paint = () => {
    order.forEach((w, pos) => { wins[w].dataset.pos = String(pos); });
    dots.forEach((d, i) => d.classList.toggle('is-on', i === order[0]));
  };
  const next = () => {
    const front = wins[order[0]];
    front.classList.add('is-out');               // окно уезжает вправо
    setTimeout(() => {
      order = [...order.slice(1), order[0]];
      front.classList.add('no-anim');
      front.classList.remove('is-out');
      paint();                                   // и встаёт в конец стопки
      void front.offsetWidth;
      front.classList.remove('no-anim');
    }, 600);
  };
  const loop = () => { clearTimeout(timer); if (active && !document.hidden) timer = setTimeout(() => { next(); loop(); }, 3800); };
  // На широких экранах ставим стопку ровно посередине между словом «Сайты» и правым краем экрана
  const hero = desk.closest('.hero');
  const word = hero && hero.querySelector('.hero__word');
  const place = () => {
    if (!word || window.innerWidth <= 1000) { desk.style.left = ''; desk.style.right = ''; return; }
    const hr = hero.getBoundingClientRect();
    const mid = (word.getBoundingClientRect().right - hr.left + hr.width) / 2;
    desk.style.left = `${Math.round(mid - desk.offsetWidth / 2)}px`;
    desk.style.right = 'auto';
  };
  place();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(place);
  window.addEventListener('resize', place);
  paint();
  loop();
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => { active = e.isIntersecting; loop(); }).observe(desk);
  }
  document.addEventListener('visibilitychange', loop);
})();

/* ---------- Дополнение AI+ → форма ---------- */
document.querySelectorAll('[data-addon]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const box = document.querySelector(`input[name="addon"][value="${btn.dataset.addon}"]`);
    if (box) box.checked = true;
    notify(TXT.addon(btn.dataset.addon));
  });
});

/* ---------- Тариф → форма ---------- */
document.querySelectorAll('[data-plan]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const radio = document.querySelector(`input[name="plan"][value="${btn.dataset.plan}"]`);
    if (radio) radio.checked = true;
    notify(TXT.picked(btn.dataset.plan));
  });
});

/* ---------- Форма заявки ----------
   Сейчас данные никуда не отправляются: подключите Formspree или свой бэкенд
   в функции sendForm (и добавьте адрес сервиса в Content-Security-Policy: connect-src).

   Защита от спама здесь — только первый фильтр против простых ботов. Сервис или бэкенд,
   который принимает заявку, обязан сам проверять и ограничивать данные (длина, частота
   запросов), и никогда не вставлять их в HTML без экранирования. */
const form = document.getElementById('contact-form');
const statusEl = form.querySelector('.form__status');
const formOpenedAt = Date.now();
const MIN_FILL_TIME_MS = 3000; // человек не заполнит форму быстрее 3 секунд
const SUCCESS = TXT.success;

async function sendForm(data) {
  // Пример для Formspree:
  // return fetch('https://formspree.io/f/ВАШ_ID', {
  //   method: 'POST',
  //   headers: { Accept: 'application/json' },
  //   body: data,
  // });
  console.log('Заявка:', Object.fromEntries(data));
  return { ok: true };
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  // Бот: заполнил скрытое поле или отправил форму мгновенно.
  // Делаем вид, что всё прошло успешно, но ничего не отправляем.
  const isBot = form.elements.website.value !== '' || Date.now() - formOpenedAt < MIN_FILL_TIME_MS;
  if (isBot) {
    form.reset();
    statusEl.textContent = SUCCESS;
    return;
  }

  let valid = true;
  form.querySelectorAll('[required]').forEach((field) => {
    const empty = field.type === 'checkbox' ? !field.checked : !field.value.trim();
    field.setAttribute('aria-invalid', String(empty));
    if (empty) valid = false;
  });
  if (!valid) {
    statusEl.textContent = TXT.invalid;
    return;
  }

  const data = new FormData(form);
  data.delete('website');

  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  statusEl.textContent = TXT.sending;
  try {
    const res = await sendForm(data);
    if (!res.ok) throw new Error();
    form.reset();
    statusEl.textContent = SUCCESS;
    notify(TXT.sent);
  } catch {
    statusEl.textContent = TXT.failed;
  } finally {
    button.disabled = false;
  }
});
form.addEventListener('input', (e) => {
  if (e.target.getAttribute('aria-invalid') === 'true') e.target.removeAttribute('aria-invalid');
});

/* ---------- Год ---------- */
document.getElementById('year').textContent = new Date().getFullYear();
