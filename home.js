// HOME: draw a rectangle, then let a random work fill that space.
const area = document.getElementById('drawing-area');
const selection = document.getElementById('draw-selection');
const homeStatus = document.getElementById('home-status');
const maxWorks = 3;
let startX = 0;
let startY = 0;
let drawing = false;
let pointerID = null;
let windows = [];

// These are the same ideas as mouseX and mouseY in p5.js.
function mousePosition(event) {
  const bounds = area.getBoundingClientRect();
  return {
    x: Math.max(0, Math.min(area.clientWidth, event.clientX - bounds.left)),
    y: Math.max(0, Math.min(area.clientHeight, event.clientY - bounds.top))
  };
}

// min() and abs() let you draw in any direction.
function rectangle(x, y) {
  return {
    x: Math.min(startX, x),
    y: Math.min(startY, y),
    w: Math.abs(x - startX),
    h: Math.abs(y - startY)
  };
}

function place(element, rect) {
  // Percentages keep the position sensible if the browser is resized.
  element.style.left = rect.x / area.clientWidth * 100 + '%';
  element.style.top = rect.y / area.clientHeight * 100 + '%';
  element.style.width = rect.w / area.clientWidth * 100 + '%';
  element.style.height = rect.h / area.clientHeight * 100 + '%';
}

area.addEventListener('pointerdown', function (event) {
  if (event.button !== 0 || drawing || event.target.closest('.home-work')) return;
  const mouse = mousePosition(event);
  // Touch screens create a rectangle with one tap, not a drag.
  if (event.pointerType === 'touch' || matchMedia('(pointer: coarse)').matches) {
    const w = Math.min(240, area.clientWidth * .72);
    const h = Math.min(180, area.clientHeight * .85);
    createWork({ x: mouse.x - w / 2, y: mouse.y - h / 2, w: w, h: h });
    return;
  }
  startX = mouse.x;
  startY = mouse.y;
  drawing = true;
  pointerID = event.pointerId;
  area.setPointerCapture(pointerID);
  selection.hidden = false;
  place(selection, rectangle(mouse.x, mouse.y));
});

area.addEventListener('pointermove', function (event) {
  if (!drawing || event.pointerId !== pointerID) return;
  const mouse = mousePosition(event);
  place(selection, rectangle(mouse.x, mouse.y));
});

area.addEventListener('pointerup', function (event) {
  if (!drawing || event.pointerId !== pointerID) return;
  const mouse = mousePosition(event);
  const rect = rectangle(mouse.x, mouse.y);
  cancelDrawing();
  // A tiny accidental click should not create a project.
  if (rect.w >= 12 && rect.h >= 12) createWork(rect);
});

function cancelDrawing() {
  drawing = false;
  if (pointerID !== null && area.hasPointerCapture(pointerID)) area.releasePointerCapture(pointerID);
  pointerID = null;
  selection.hidden = true;
}
area.addEventListener('pointercancel', cancelDrawing);
area.addEventListener('lostpointercapture', cancelDrawing);

function createWork(rect) {
  // Projects that request permission on startup are marked manual in projects.js.
  let choices = projects.filter(project => !project.manual && !windows.some(item => item.project === project));
  if (!choices.length) choices = projects.filter(project => !project.manual);
  if (!choices.length) return;
  const project = choices[Math.floor(Math.random() * choices.length)];

  // Leave room for the title bar, even when the drawn rectangle is tiny.
  rect.w = Math.min(area.clientWidth, Math.max(140, rect.w));
  rect.h = Math.min(area.clientHeight, Math.max(110, rect.h));
  rect.x = Math.max(0, Math.min(rect.x, area.clientWidth - rect.w));
  rect.y = Math.max(0, Math.min(rect.y, area.clientHeight - rect.h));
  if (windows.length === maxWorks) removeWork(windows[0]);

  const card = document.createElement('article');
  card.className = 'home-work';
  const preview = document.createElement('div');
  preview.className = 'home-preview live-project';
  const footer = document.createElement('div');
  footer.className = 'home-work-footer';
  const link = document.createElement('a');
  link.href = project.link || projectURL(project);
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.textContent = project.title + ' ↗';
  const close = document.createElement('button');
  close.type = 'button';
  close.textContent = '×';
  close.setAttribute('aria-label', 'Close ' + project.title);
  footer.append(link, close);
  card.append(preview, footer);
  area.append(card);
  place(card, rect);
  const item = { card: card, project: project, cleanup: addLivePreview(project, preview) };
  windows.push(item);
  close.addEventListener('click', function () { removeWork(item); });
  updateHome();
  homeStatus.textContent = project.title + ' added';
}

function removeWork(item) {
  item.cleanup();
  item.card.remove();
  windows = windows.filter(work => work !== item);
  updateHome();
}

function updateHome() {
  // No visible instructions or tools: the interaction is discovered naturally.
}

function clearHome() {
  cancelDrawing();
  while (windows.length) removeWork(windows[0]);
}
// Keyboard users can create a work without using a pointer.
area.addEventListener('keydown', function (event) {
  if (event.target !== area || event.key !== 'Enter') return;
  event.preventDefault();
  const w = area.clientWidth * .58;
  const h = area.clientHeight * .7;
  createWork({ x: (area.clientWidth-w)/2, y: (area.clientHeight-h)/2, w: w, h: h });
});
