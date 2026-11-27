// Resume Builder: form on the left, live A4 preview on the right.
// All data is kept in one `state` object and saved to localStorage.

const STORAGE_KEY = 'resume-builder-v1';
const LISTS = ['education', 'experience', 'projects'];

const blank = () => ({
  name: '', title: '', email: '', phone: '', location: '', link: '', github: '',
  summary: '', skills: '', languages: '', certifications: '', achievements: '',
  photo: '', template: 'classic', accent: '#2563eb',
  education: [{}], experience: [{}], projects: [{}],
});

const sample = {
  name: 'Rahul Sharma',
  title: 'Full Stack Developer',
  email: 'rahul.sharma@email.com',
  phone: '+91 98765 43210',
  location: 'Lucknow, India',
  link: 'linkedin.com/in/rahulsharma',
  github: 'github.com/rahulsharma',
  summary: 'Final-year B.Tech Computer Science student who enjoys building web apps end to end. Comfortable with JavaScript, React and Node.js, and looking for a software developer role where I can ship real products.',
  education: [
    { degree: 'B.Tech, Computer Science & Engineering', school: 'ABC Institute of Technology', year: '2022 – 2026', score: '8.4 CGPA' },
    { degree: 'Class XII (CBSE)', school: 'City Montessori School', year: '2022', score: '91%' },
  ],
  experience: [
    { role: 'Web Development Intern', company: 'TechNova Solutions', duration: 'Jun 2025 – Aug 2025', place: 'Remote',
      points: 'Built 6 reusable React components used across the client dashboard\nCut page load time by 35% by lazy-loading images and routes\nWrote REST APIs in Node.js and Express with MongoDB' },
  ],
  projects: [
    { pname: 'Resume Builder', tech: 'HTML, CSS, JavaScript', plink: 'github.com/rahulsharma/resume-builder',
      desc: 'Web app that turns a simple form into a printable A4 resume\nThree templates, custom colours, auto-save and one-click PDF download' },
    { pname: 'Campus Lost & Found', tech: 'React, Firebase', plink: '',
      desc: 'Students post lost or found items with photos and get notified on matches\nUsed by 400+ students in the first month' },
  ],
  skills: 'JavaScript, React, Node.js, Express, MongoDB, SQL, Python, Git, HTML, CSS',
  languages: 'English, Hindi',
  certifications: 'Responsive Web Design – freeCodeCamp\nPython for Everybody – Coursera',
  achievements: 'Winner, college hackathon "CodeSprint 2025"\nSolved 300+ problems on LeetCode',
  photo: '', template: 'classic', accent: '#2563eb',
};

let state = load();

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved) return { ...blank(), ...saved };
  } catch (e) { /* storage blocked or corrupt: start fresh */ }
  return blank();
}

function save() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
}

// ---------- helpers ----------
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

const esc = (s = '') => String(s).replace(/[&<>"']/g, c => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
));
const lines = s => (s || '').split('\n').map(x => x.trim()).filter(Boolean);
const commas = s => (s || '').split(',').map(x => x.trim()).filter(Boolean);
const filled = obj => Object.values(obj || {}).some(v => String(v).trim());
const bullets = arr => arr.length ? `<ul>${arr.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '';

// ---------- form ----------
function fillForm() {
  $$('[data-field]').forEach(el => { el.value = state[el.dataset.field] || ''; });
  $('#template').value = state.template;
  $('#accent').value = state.accent;
  LISTS.forEach(renderList);
}

function renderList(name) {
  const box = $(`[data-list="${name}"]`);
  box.innerHTML = '';
  state[name].forEach((entry, i) => {
    const node = $(`#tpl-${name}`).content.firstElementChild.cloneNode(true);
    $$('[data-k]', node).forEach(el => {
      el.value = entry[el.dataset.k] || '';
      el.addEventListener('input', () => {
        state[name][i][el.dataset.k] = el.value;
        update();
      });
    });
    $('.remove', node).addEventListener('click', () => {
      state[name].splice(i, 1);
      renderList(name);
      update();
    });
    box.appendChild(node);
  });
}

$$('[data-field]').forEach(el => el.addEventListener('input', () => {
  state[el.dataset.field] = el.value;
  update();
}));

$$('[data-add]').forEach(btn => btn.addEventListener('click', () => {
  state[btn.dataset.add].push({});
  renderList(btn.dataset.add);
  update();
}));

$('#template').addEventListener('change', e => { state.template = e.target.value; update(); });
$('#accent').addEventListener('input', e => { state.accent = e.target.value; update(); });

$('#photoInput').addEventListener('change', e => {
  const file = e.target.files[0];
  if (!file) return;
  // Shrink the photo so it fits comfortably in localStorage.
  const img = new Image();
  img.onload = () => {
    const size = 240;
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const s = Math.min(img.width, img.height);
    c.getContext('2d').drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, size, size);
    state.photo = c.toDataURL('image/jpeg', 0.85);
    update();
  };
  img.src = URL.createObjectURL(file);
});

$('#sampleBtn').addEventListener('click', () => {
  state = JSON.parse(JSON.stringify(sample));
  fillForm();
  update();
});

$('#resetBtn').addEventListener('click', () => {
  if (!confirm('Clear all details?')) return;
  state = blank();
  $('#photoInput').value = '';
  fillForm();
  update();
});

$('#downloadBtn').addEventListener('click', () => {
  const old = document.title;
  document.title = (state.name || 'resume').trim().replace(/\s+/g, '_') + '_Resume';
  window.print(); // choose "Save as PDF" in the print dialog
  document.title = old;
});

// ---------- preview ----------
function sectionHTML(title, body) {
  return body ? `<section><h2>${title}</h2>${body}</section>` : '';
}

function buildParts() {
  const s = state;
  const contact = [s.email, s.phone, s.location, s.link, s.github]
    .filter(Boolean).map(x => `<span>${esc(x)}</span>`).join('');

  const edu = s.education.filter(filled).map(e => `
    <div class="entry">
      <div class="row"><b>${esc(e.degree)}</b><span class="date">${esc(e.year)}</span></div>
      <div class="row sub"><span>${esc(e.school)}</span><span>${esc(e.score)}</span></div>
    </div>`).join('');

  const exp = s.experience.filter(filled).map(e => `
    <div class="entry">
      <div class="row"><b>${esc(e.role)}${e.company ? ' — ' + esc(e.company) : ''}</b><span class="date">${esc(e.duration)}</span></div>
      ${e.place ? `<div class="sub">${esc(e.place)}</div>` : ''}
      ${bullets(lines(e.points))}
    </div>`).join('');

  const proj = s.projects.filter(filled).map(p => `
    <div class="entry">
      <div class="row"><b>${esc(p.pname)}</b><span class="date">${esc(p.plink)}</span></div>
      ${p.tech ? `<div class="sub">${esc(p.tech)}</div>` : ''}
      ${bullets(lines(p.desc))}
    </div>`).join('');

  const tags = arr => arr.length ? `<div class="tags">${arr.map(x => `<span class="tag">${esc(x)}</span>`).join('')}</div>` : '';

  return {
    photo: s.photo ? `<img class="photo" src="${s.photo}" alt="">` : '',
    name: `<h1>${esc(s.name)}</h1>${s.title ? `<div class="role">${esc(s.title)}</div>` : ''}`,
    contact: contact ? `<div class="contact">${contact}</div>` : '',
    summary: sectionHTML('Summary', s.summary ? `<p style="margin:0">${esc(s.summary)}</p>` : ''),
    education: sectionHTML('Education', edu),
    experience: sectionHTML('Experience', exp),
    projects: sectionHTML('Projects', proj),
    skills: sectionHTML('Skills', tags(commas(s.skills))),
    languages: sectionHTML('Languages', tags(commas(s.languages))),
    certifications: sectionHTML('Certifications', bullets(lines(s.certifications))),
    achievements: sectionHTML('Achievements', bullets(lines(s.achievements))),
  };
}

function update() {
  const r = $('#resume');
  const p = buildParts();
  r.className = `resume ${state.template}`;
  r.style.setProperty('--a', state.accent);
  document.documentElement.style.setProperty('--accent', state.accent);

  const textFields = ['name', 'title', 'email', 'phone', 'location', 'link', 'github', 'summary',
    'skills', 'languages', 'certifications', 'achievements'];
  const hasContent = state.photo || textFields.some(k => (state[k] || '').trim())
    || LISTS.some(k => state[k].some(filled));
  if (!hasContent) {
    r.innerHTML = '<p class="empty">Start typing on the left, or click <b>Fill sample</b> to see an example.</p>';
  } else if (state.template === 'modern') {
    r.innerHTML = `
      <aside class="side">${p.photo}${p.name}${p.contact}${p.skills}${p.languages}${p.certifications}</aside>
      <div class="main">${p.summary}${p.experience}${p.projects}${p.education}${p.achievements}</div>`;
  } else {
    r.innerHTML = `
      <div class="head">${p.photo}<div>${p.name}${p.contact}</div></div>
      ${p.summary}${p.education}${p.experience}${p.projects}${p.skills}${p.certifications}${p.achievements}${p.languages}`;
  }
  save();
}

fillForm();
update();
