/* js/script.js
   - Loads projects.json
   - Populates select and cards
   - Inline preview (iframe) show/close
   - Contact form posts to backend /contact
   - Theme toggle, nav toggle preserved
*/

const userThemeKey = 'modu_theme';
const navToggle = document.getElementById('navToggle');
const primaryNav = document.getElementById('primaryNav');

const projectSelect = document.getElementById('projectSelect');
const previewBtn = document.getElementById('previewBtn');
const openBtn = document.getElementById('openBtn');
const projectsGrid = document.getElementById('projectsGrid');

const projectPreview = document.getElementById('projectPreview');
const previewTitle = document.getElementById('previewTitle');
const previewFrame = document.getElementById('previewFrame');
const closePreview = document.getElementById('closePreview');

const contactForm = document.getElementById('contactForm');
const contactName = document.getElementById('contactName');
const contactEmail = document.getElementById('contactEmail');
const contactMessage = document.getElementById('contactMessage');

const yearEl = document.getElementById('year');
yearEl.textContent = new Date().getFullYear();

/* NAV */
navToggle?.addEventListener('click', () => {
  const expanded = navToggle.getAttribute('aria-expanded') === 'true';
  navToggle.setAttribute('aria-expanded', String(!expanded));
  if (!expanded) {
    primaryNav?.setAttribute('open', '');
  } else {
    primaryNav?.removeAttribute('open');
  }
});

/* LOAD PROJECTS */
async function loadProjects() {
  try {
    const res = await fetch('data/projects.json', {cache: 'no-store'});
    const data = await res.json();
    const projects = data.projects || data; // allow both array or object form

    // populate select
    projectSelect.innerHTML = '<option value="">Select a project...</option>';
    projects.forEach(p => {
      const opt = document.createElement('option');
      opt.value = p.id;
      opt.textContent = p.title;
      opt.dataset.demo = p.demoPath || p.demo || '';
      projectSelect.appendChild(opt);
    });

    // populate cards grid (summary)
    projectsGrid.innerHTML = '';
    projects.forEach(p => {
      const card = document.createElement('article');
      card.className = 'card';
      card.innerHTML = `
        <h3>${escapeHtml(p.title)}</h3>
        <p class="muted">${escapeHtml(p.category || '')}</p>
        <p>${escapeHtml(p.desc || p.description || '')}</p>
        <div style="display:flex;gap:0.5rem;margin-top:0.75rem">
          <button class="btn ghost btn-preview-inline" data-id="${p.id}" data-demo="${p.demoPath || p.demo || ''}">Preview</button>
          <a class="btn" href="${p.demoPath || p.demo || '#'}" target="_blank" rel="noopener">Open</a>
        </div>
      `;
      projectsGrid.appendChild(card);
    });

    // wire inline "Preview" buttons on cards
    document.querySelectorAll('.btn-preview-inline').forEach(btn => {
      btn.addEventListener('click', () => {
        const demo = btn.dataset.demo;
        showPreview(demo, getProjectTitleById(btn.dataset.id, projects));
      });
    });

    // when select changes, enable preview/open
    projectSelect.addEventListener('change', () => {
      const selected = projectSelect.selectedOptions[0];
      if (!selected || !selected.value) {
        previewBtn.setAttribute('aria-disabled', 'true');
        openBtn.setAttribute('aria-disabled', 'true');
        return;
      }
      const demo = selected.dataset.demo || '';
      if (demo) {
        previewBtn.removeAttribute('aria-disabled');
        openBtn.removeAttribute('aria-disabled');
      } else {
        previewBtn.setAttribute('aria-disabled', 'true');
        openBtn.setAttribute('aria-disabled', 'true');
      }
    });

    previewBtn.addEventListener('click', () => {
      const selected = projectSelect.selectedOptions[0];
      if (!selected || !selected.value) return;
      const demo = selected.dataset.demo;
      showPreview(demo, selected.textContent);
    });

    openBtn.addEventListener('click', () => {
      const selected = projectSelect.selectedOptions[0];
      if (!selected || !selected.value) return;
      const demo = selected.dataset.demo;
      if (demo) window.open(demo, '_blank', 'noopener');
    });

  } catch (err) {
    console.error('Failed to load projects.json', err);
  }
}

function getProjectTitleById(id, projects) {
  const p = projects.find(x => String(x.id) === String(id));
  return p ? p.title : 'Project preview';
}

function showPreview(demoPath, title = 'Project preview') {
  if (!demoPath) {
    alert('Demo not available for this project.');
    return;
  }
  previewTitle.textContent = title;
  previewFrame.src = demoPath;
  projectPreview.setAttribute('aria-hidden', 'false');
  previewFrame.focus();
  // smooth scroll into view
  projectPreview.scrollIntoView({ behavior: 'smooth' });
}

closePreview.addEventListener('click', () => {
  previewFrame.src = '';
  projectPreview.setAttribute('aria-hidden', 'true');
});

/* CONTACT FORM POST (calls backend) */
contactForm?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const name = contactName.value.trim();
  const email = contactEmail.value.trim();
  const message = contactMessage.value.trim();

  const errors = [];
  if (!name || name.length < 2) errors.push('Please enter your name (2+ chars).');
  if (!validateEmail(email)) errors.push('Please enter a valid email.');
  if (!message || message.length < 10) errors.push('Message must be at least 10 chars.');

  if (errors.length) {
    alert('Please fix:\n' + errors.join('\n'));
    return;
  }

  try {
    const res = await fetch('http://localhost:4000/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, message })
    });
    const data = await res.json();
    if (res.ok && data.success) {
      alert('Thanks! Your message was sent.');
      contactForm.reset();
    } else {
      alert('Failed to send message: ' + (data.error || 'Unknown error'));
    }
  } catch (err) {
    console.error(err);
    alert('Could not reach the server. Make sure backend is running on http://localhost:4000');
  }
});

function validateEmail(email){
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(String(email).toLowerCase());
}

function escapeHtml(str) {
  return String(str || '').replace(/[&<>"]/g, (m) => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;' }[m]));
}

/* Initial load */
loadProjects();
