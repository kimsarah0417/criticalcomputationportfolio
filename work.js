// A local HTML path takes priority when you have the project files.
function projectURL(project) {
  return project.html;
}

// Shared by the home page and the Work page.
function addLivePreview(project, box, eager = true) {
  const frame = document.createElement('iframe');
  frame.className = 'live-project-frame fixed-size-preview';
  frame.title = project.title + ' — interactive preview';
  frame.loading = eager ? 'eager' : 'lazy';
  frame.allow = project.allowCamera ? 'camera; microphone; serial; fullscreen' : "camera 'none'; microphone 'none'; fullscreen";
  frame.allowFullscreen = true;
  const loading = document.createElement('div');
  loading.className = 'question-grid';
  loading.setAttribute('aria-hidden', 'true');
  const status = document.createElement('span');
  status.className = 'sr-only';
  status.setAttribute('role', 'status');
  status.textContent = 'Loading ' + project.title;

  function fit() {
    const w = box.clientWidth;
    const h = box.clientHeight;
    if (!w || !h) return;
    // Keep the original canvas proportions; no stretching.
    const scale = Math.min(w / project.canvasWidth, h / project.canvasHeight);
    frame.style.width = project.canvasWidth + 'px';
    frame.style.height = project.canvasHeight + 'px';
    frame.style.transform = 'translate(-50%, -50%) scale(' + scale + ')';
    // Fill the rectangle with a regular question-mark pattern.
    const columns = Math.ceil(w / 12) + 2;
    const rows = Math.ceil(h / 30) + 2;
    loading.textContent = ('?'.repeat(columns) + '\n').repeat(rows);
  }

  let timeout;
  function ready() {
    if (loading.hidden) return;
    clearTimeout(timeout);
    loading.hidden = true;
    status.textContent = project.title + ' preview loaded';
  }

  // Local HTML pages can signal that their first sketch frame is ready.
  // A local sketch can opt into a precise first-frame signal (see README).
  frame.addEventListener('load', function () {
    if (!project.readySignal) ready();
  });
  function onMessage(event) {
    if (event.source === frame.contentWindow && event.data === 'project-ready') ready();
  }
  if (project.readySignal) window.addEventListener('message', onMessage);
  timeout = setTimeout(function () {
    if (loading.hidden) return;
    loading.hidden = true;
    status.textContent = "Preview not ready. Open the project directly.";
    const error = document.createElement("a");
    error.className = "preview-error";
    error.href = projectURL(project);
    error.target = "_blank";
    error.rel = "noopener";
    error.textContent = "Open project ↗";
    box.append(error);
  }, 20000);
  frame.src = projectURL(project);
  box.append(frame, loading, status);
  const observer = new ResizeObserver(fit);
  observer.observe(box);
  fit();

  // Clean up when a project is removed or its page is closed.
  return function removePreview() {
    clearTimeout(timeout);
    observer.disconnect();
    box.querySelector(".preview-error")?.remove();
    window.removeEventListener('message', onMessage);
    frame.remove();
    loading.remove();
    status.remove();
  };
}

let workCleanups = [];
function setupWorkPage() {
  const grid = document.getElementById('project-grid');
  const template = document.getElementById('project-template');
  grid.replaceChildren();
  for (let i = 0; i < projects.length; i++) {
    const project = projects[i];
    const card = template.content.cloneNode(true);
    const box = card.querySelector('.project-thumbnail');
    const description = card.querySelector('.project-description');
    const link = card.querySelector('.project-link');
    card.querySelector('.project-title').textContent = project.title;
    description.textContent = project.description || '';
    description.hidden = !project.description;
    card.querySelector('.project-number').textContent = String(i + 1).padStart(2, '0');
    card.querySelector('.project-card').style.maxWidth = project.canvasWidth + 'px';
    box.style.aspectRatio = project.canvasWidth + ' / ' + project.canvasHeight;
    box.classList.add('live-project');
    link.href = project.link || projectURL(project);
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.hidden = false;
    card.querySelector('.project-number').hidden = true;
    if (project.manual) {
      // Do not request camera permission simply because someone visits Work.
      const start = document.createElement('button');
      start.className = 'camera-start';
      start.textContent = project.allowCamera ? 'Open interactive preview ↗' : 'Open preview ↗';
      start.addEventListener('click', function () {
        start.remove();
        workCleanups.push(addLivePreview(project, box));
      });
      box.append(start);
    } else {
      workCleanups.push(addLivePreview(project, box, false));
    }
    grid.append(card);
  }
}

function closeWorkPage() {
  for (const cleanup of workCleanups) cleanup();
  workCleanups = [];
  document.getElementById('project-grid').replaceChildren();
}
