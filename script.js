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

// Contact form: validates, then opens the visitor's email app
const form = document.getElementById('contactForm');
const status = document.getElementById('formStatus');
const MY_EMAIL = 'shivam22p@gmail.com'; // primary email: the contact form opens a message to this address

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = form.name.value.trim();
  const email = form.email.value.trim();
  const message = form.message.value.trim();
  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  if (!name || !message || !valid) {
    status.textContent = 'Please enter your name, a valid email and a message.';
    status.className = 'form-status error';
    return;
  }
  const subject = encodeURIComponent('Portfolio message from ' + name);
  const body = encodeURIComponent(message + '\n\nFrom: ' + name + ' (' + email + ')');
  window.location.href = `mailto:${MY_EMAIL}?subject=${subject}&body=${body}`;
  status.textContent = 'Thanks, ' + name + '. Your email app should open with the message ready to send.';
  status.className = 'form-status ok';
  form.reset();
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
