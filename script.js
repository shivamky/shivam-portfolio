// Footer year
document.getElementById('year').textContent = new Date().getFullYear();

// Header style on scroll
const header = document.getElementById('header');
const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 20);
onScroll();
window.addEventListener('scroll', onScroll, { passive: true });

// Mobile menu
const toggle = document.getElementById('navToggle');
const nav = document.getElementById('nav');
const setMenu = (open) => {
  nav.classList.toggle('open', open);
  toggle.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', open);
  toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
};
toggle.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

// Pointer glow in hero
const hero = document.querySelector('.hero');
const glow = document.getElementById('glow');
if (window.matchMedia('(pointer: fine)').matches) {
  hero.addEventListener('pointermove', (e) => {
    const r = hero.getBoundingClientRect();
    glow.style.setProperty('--x', e.clientX - r.left + 'px');
    glow.style.setProperty('--y', e.clientY - r.top + 'px');
    glow.style.opacity = 1;
  });
  hero.addEventListener('pointerleave', () => { glow.style.opacity = 0; });
}

// Reveal on scroll + skill bars
const io = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add('visible');
    entry.target.querySelectorAll('.bar i').forEach((bar) => {
      bar.style.width = bar.dataset.level + '%';
    });
    io.unobserve(entry.target);
  });
}, { threshold: 0.15 });
document.querySelectorAll('.reveal').forEach((el) => io.observe(el));
// With reduced motion on, show skill bars filled right away
if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.querySelectorAll('.bar i').forEach((bar) => { bar.style.width = bar.dataset.level + '%'; });
}

// Contact form: validates, then sends to Formspree with fetch()
const form = document.getElementById('contactForm');
const status = document.getElementById('formStatus');
const submitBtn = form.querySelector('button[type="submit"]');
const submitLabel = submitBtn.textContent;

const setStatus = (text, type) => {
  status.textContent = text;
  status.className = 'form-status' + (type ? ' ' + type : '');
};

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const data = new FormData(form);
  const name = String(data.get('name') || '').trim();
  const email = String(data.get('email') || '').trim();
  const message = String(data.get('message') || '').trim();

  // 1. Validate before sending anything
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  let problem = null;
  if (!name) problem = { field: 'name', text: 'Please enter your name.' };
  else if (!emailOk) problem = { field: 'email', text: 'Please enter a valid email address.' };
  else if (message.length < 5) problem = { field: 'message', text: 'Please write a short message (at least 5 characters).' };
  if (problem) {
    setStatus(problem.text, 'error');
    form.elements[problem.field].focus();
    return;
  }

  // 2. Honeypot: real visitors never see this field. If it is filled, a bot did it.
  if (data.get('_gotcha')) {
    setStatus('Message sent successfully!', 'ok');
    form.reset();
    return;
  }

  // 3. Send to Formspree
  setStatus('Sending...', 'sending');
  submitBtn.disabled = true;
  submitBtn.textContent = 'Sending...';
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20000);

  try {
    const res = await fetch(form.action, {
      method: 'POST',
      body: data,
      headers: { Accept: 'application/json' },
      signal: controller.signal
    });
    if (res.ok) {
      setStatus('Message sent successfully!', 'ok');
      form.reset();
    } else {
      let detail = '';
      try {
        const body = await res.json();
        if (body && Array.isArray(body.errors)) detail = body.errors.map((x) => x.message).join(' ');
      } catch (_) { /* no JSON error details */ }
      setStatus((detail ? detail + ' ' : '') + 'Sorry, your message could not be sent. Your text is still here, so please try again, or reach me on WhatsApp or by email.', 'error');
    }
  } catch (err) {
    const timedOut = err && err.name === 'AbortError';
    setStatus((timedOut ? 'The request took too long. ' : 'Network problem. ') + 'Your message was not sent, but your text is still here. Please check your connection and try again, or reach me on WhatsApp or by email.', 'error');
  } finally {
    clearTimeout(timer);
    submitBtn.disabled = false;
    submitBtn.textContent = submitLabel;
  }
});


// Scroll progress bar + active nav link
const progress = document.getElementById('progress');
const updateProgress = () => {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.transform = 'scaleX(' + (max > 0 ? window.scrollY / max : 0) + ')';
};
updateProgress();
window.addEventListener('scroll', updateProgress, { passive: true });

const navLinks = [...nav.querySelectorAll('a:not(.nav-cta)')];
const spy = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    navLinks.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === '#' + entry.target.id));
  });
}, { rootMargin: '-45% 0px -50% 0px' });
document.querySelectorAll('main section[id]').forEach((sec) => spy.observe(sec));

// Typing effect for the profession line
const typed = document.getElementById('typed');
const phrases = ['Software Developer & Graphic Designer', 'Software Developer', 'Graphic Designer'];
if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  let p = 0, i = 0, deleting = false;
  typed.textContent = '';
  const tick = () => {
    const word = phrases[p];
    i += deleting ? -1 : 1;
    typed.textContent = word.slice(0, i);
    let delay = deleting ? 40 : 85;
    if (!deleting && i === word.length) { deleting = true; delay = 1800; }
    else if (deleting && i === 0) { deleting = false; p = (p + 1) % phrases.length; delay = 400; }
    setTimeout(tick, delay);
  };
  setTimeout(tick, 900);
}
