// SITE: simple navigation, O cursor, and a small gravity experiment.
const homeName = document.getElementById('home-name');
const cursor = document.getElementById('custom-cursor');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const pages = ['home', 'about', 'work'];
let currentPage = '';

// 1. The name is HTML text. These variables are just like a p5.js bounce.
let y = 0;
let speed = 0;
let squash = 0;
let animation = 0;
const gravity = 0.5;
const bounce = 0.65;
function drawName() {
  if (y < 0 || speed !== 0) {
    speed += gravity;
    y += speed;
  }
  if (y >= 0 && speed > 0) {
    y = 0;
    squash = Math.min(0.16, Math.abs(speed) * 0.012);
    speed *= -bounce;
    if (Math.abs(speed) < 1) speed = 0;
  }
  squash *= 0.8;
  homeName.style.transform = 'translateY(' + y + 'px) scaleY(' + (1 - squash) + ')';
  if (y !== 0 || speed !== 0 || squash > 0.002) animation = requestAnimationFrame(drawName);
  else {
    homeName.style.transform = '';
    animation = 0;
  }
}
function jumpName(drop = false) {
  if (reducedMotion.matches || currentPage !== 'home') return;
  cancelAnimationFrame(animation);
  if (drop) y = -Math.min(110, area.clientHeight / 3);
  speed = drop ? 0 : -7;
  animation = requestAnimationFrame(drawName);
}
homeName.addEventListener('pointerdown', function () { jumpName(); });
homeName.addEventListener('pointerenter', function (event) {
  if (event.pointerType === 'mouse' && !animation) jumpName();
});

// 2. The O follows the mouse. CSS controls its shape and nav state.
function hideCursor() {
  document.body.classList.remove('custom-cursor-active', 'cursor-on-nav', 'cursor-on-word');
}
document.addEventListener('pointermove', function (event) {
  if (event.pointerType !== 'mouse' || event.target.closest('.live-project')) {
    hideCursor();
    return;
  }
  cursor.style.left = event.clientX + 'px';
  cursor.style.top = event.clientY + 'px';
  document.body.classList.add('custom-cursor-active');
  document.body.classList.toggle('cursor-on-nav', !!event.target.closest('.site-header'));
  document.body.classList.toggle('cursor-on-word', !!event.target.closest('.word-link'));
});
document.documentElement.addEventListener('pointerleave', hideCursor);
document.addEventListener('keydown', hideCursor);
window.addEventListener('blur', hideCursor);

// 3. Show one HTML section at a time. Links still work with Back/Forward.
function showPage(page = location.hash.slice(1) || 'home') {
  if (!pages.includes(page)) page = 'home';
  if (currentPage === page) return;
  if (currentPage === 'home') clearHome();
  if (currentPage === 'work') closeWorkPage();
  cancelAnimationFrame(animation);
  animation = 0;
  y = 0;
  speed = 0;
  squash = 0;
  homeName.style.transform = '';
  currentPage = page;
  for (const name of pages) document.getElementById(name + '-page').hidden = name !== page;
  for (const link of document.querySelectorAll('[data-page]')) {
    if (link.dataset.page === page) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  document.body.classList.toggle('is-home-page', page === 'home');
  document.title = page === 'home' ? 'Sarah Kim — Portfolio' : page[0].toUpperCase() + page.slice(1) + ' — Sarah Kim';
  window.scrollTo(0, 0);
  if (page === 'home') jumpName(true);
  if (page === 'work') setupWorkPage();
  updateScrollFade();
}
function updateScrollFade() {
  const remaining = document.documentElement.scrollHeight - scrollY - innerHeight;
  document.getElementById('scroll-fade').classList.toggle('is-visible', remaining > 12);
}
for (const link of document.querySelectorAll('[data-page]')) {
  link.addEventListener('click', function (event) {
    event.preventDefault();
    showPage(link.dataset.page);
    // Some embedded previews restrict URL changes.
    try { location.hash = link.dataset.page; } catch (error) { /* page is already visible */ }
  });
}
window.addEventListener('hashchange', function () { showPage(); });
window.addEventListener('scroll', updateScrollFade);
window.addEventListener('resize', updateScrollFade);
window.addEventListener('load', updateScrollFade);
setupAboutPage();
showPage();
