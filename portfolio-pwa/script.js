/* OnePavan Portfolio — vanilla JS, no dependencies */
(() => {
  'use strict';

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  /* ---------- Year ---------- */
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Nav ---------- */
  const burger = $('#hamburger'), links = $('#nav-links');
  const setMenu = open => {
    burger.classList.toggle('open', open);
    links.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', String(open));
  };
  burger.addEventListener('click', () => setMenu(!links.classList.contains('open')));
  $$('.nav-link').forEach(l => l.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && links.classList.contains('open')) { setMenu(false); burger.focus(); }
  });

  /* ---------- Active link highlight ---------- */
  const navLinks = $$('.nav-link');
  const sectionObs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      navLinks.forEach(l => {
        const on = l.getAttribute('href') === '#' + entry.target.id;
        l.classList.toggle('active', on);
        on ? l.setAttribute('aria-current', 'true') : l.removeAttribute('aria-current');
      });
    });
  }, { rootMargin: '-40% 0px -55% 0px' });
  $$('main section[id]').forEach(s => sectionObs.observe(s));

  /* ---------- Install prompt ---------- */
  let deferredPrompt = null;
  const installBtn = $('#install-btn');
  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    deferredPrompt = e;
    if (installBtn) installBtn.hidden = false;
  });
  installBtn?.addEventListener('click', async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    deferredPrompt = null;
    installBtn.hidden = true;
  });
  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    if (installBtn) installBtn.hidden = true;
  });

  /* ---------- Service worker ---------- */
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => { /* fail silently */ });
    });
  }
})();

/* ---------- Contact form (global: referenced by onsubmit) ----------
 * Sent to Netlify Forms. The form in index.html carries data-netlify="true",
 * so Netlify registers it at deploy time and stores each submission; email
 * notifications are set in Netlify under Forms > Submission notifications.
 */
async function handleSubmit(event) {
  event.preventDefault();
  const form = event.target;
  const note = document.getElementById('form-note');
  const button = form.querySelector('button[type="submit"]');
  if (button) button.disabled = true;
  note.textContent = 'Sending...';
  try {
    const res = await fetch('/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams(new FormData(form)).toString()
    });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    note.textContent = "Thanks! Message sent. I'll respond within 24 hours.";
    form.reset();
    setTimeout(() => { note.textContent = ''; }, 6000);
  } catch (err) {
    note.textContent = "Sorry, that didn't send. Please email pavan@onepavan.com instead.";
  } finally {
    if (button) button.disabled = false;
  }
}

/* =====================================================================
   Theme, command menu and toast
   ===================================================================== */
(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const root = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const EMAIL = 'pavan@onepavan.com';
  const LINKEDIN = 'https://www.linkedin.com/in/pavan-banala/';

  /* ---------- Toast ---------- */
  const toastEl = $('#toast');
  let toastTimer;
  const toast = msg => {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2400);
  };

  /* ---------- Theme toggle ---------- */
  // #0d3970 and #f3f7fa are --color-paper on the blueprint and whiteprint sheets
  const themeMeta = $('meta[name="theme-color"]');
  const currentTheme = () => (root.dataset.theme === 'light' ? 'light' : 'dark');
  const syncMeta = () => themeMeta?.setAttribute('content', currentTheme() === 'light' ? '#f3f7fa' : '#0d3970');
  syncMeta();
  const toggleTheme = () => {
    // Transitions are off for the switch, or button fills would fade behind text that has already changed
    root.classList.add('switching');
    root.dataset.theme = currentTheme() === 'light' ? 'dark' : 'light';
    try { localStorage.setItem('theme', root.dataset.theme); } catch (e) { /* storage unavailable */ }
    syncMeta();
    getComputedStyle(root).color;
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('switching')));
  };
  $('#theme-toggle')?.addEventListener('click', toggleTheme);

  /* ---------- Command palette (Ctrl/Cmd + K, or "/") ---------- */
  const dlg = $('#cmdk'), input = $('#cmdk-input'), list = $('#cmdk-list');
  if (dlg && input && list) {
    const go = id => () => document.getElementById(id)?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
    const commands = [
      { label: 'Home', hint: 'section', run: go('home') },
      { label: 'About me', hint: 'section', run: go('about') },
      { label: 'Skills & expertise', hint: 'section', run: go('skills') },
      { label: 'Featured projects', hint: 'section', run: go('projects') },
      { label: 'Work experience', hint: 'section', run: go('experience') },
      { label: 'Certifications & education', hint: 'section', run: go('certs') },
      { label: 'Contact', hint: 'section', run: go('contact') },
      { label: 'Copy email address', hint: 'action', run: () => (navigator.clipboard ? navigator.clipboard.writeText(EMAIL).then(() => toast('Email copied to clipboard'), () => toast(EMAIL)) : toast(EMAIL)) },
      { label: 'Send an email', hint: 'action', run: () => { location.href = 'mailto:' + EMAIL; } },
      { label: 'Open LinkedIn profile', hint: 'link', run: () => window.open(LINKEDIN, '_blank', 'noopener') },
      { label: 'Toggle light / dark theme', hint: 'action', run: () => toggleTheme() },
    ];
    let filtered = commands, active = 0;
    const run = i => { const c = filtered[i]; if (!c) return; dlg.close(); setTimeout(c.run, 60); };
    const render = () => {
      list.textContent = '';
      input.removeAttribute('aria-activedescendant');
      if (!filtered.length) {
        const li = document.createElement('li'); li.className = 'cmdk-empty'; li.textContent = 'No matches'; li.setAttribute('role', 'presentation'); list.append(li);
        return;
      }
      filtered.forEach((c, i) => {
        const li = document.createElement('li');
        li.id = 'cmdk-opt-' + i;
        li.setAttribute('role', 'option');
        li.setAttribute('aria-selected', String(i === active));
        li.textContent = c.label;
        const sm = document.createElement('small'); sm.textContent = c.hint; li.append(sm);
        li.addEventListener('mousemove', () => { if (active !== i) { active = i; render(); } });
        li.addEventListener('click', () => run(i));
        list.append(li);
      });
      input.setAttribute('aria-activedescendant', 'cmdk-opt-' + active);
      list.children[active]?.scrollIntoView({ block: 'nearest' });
    };
    const open = () => {
      if (dlg.open) return;
      input.value = ''; filtered = commands; active = 0; render();
      dlg.showModal(); input.focus();
    };
    input.addEventListener('input', () => {
      const q = input.value.trim().toLowerCase();
      filtered = commands.filter(c => c.label.toLowerCase().includes(q) || c.hint.includes(q));
      active = 0; render();
    });
    input.addEventListener('keydown', e => {
      const n = Math.max(filtered.length, 1);
      if (e.key === 'ArrowDown') { e.preventDefault(); active = (active + 1) % n; render(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); active = (active - 1 + n) % n; render(); }
      else if (e.key === 'PageDown') { e.preventDefault(); active = n - 1; render(); }
      else if (e.key === 'PageUp') { e.preventDefault(); active = 0; render(); }
      else if (e.key === 'Enter') { e.preventDefault(); run(active); }
    });
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
    $('#cmdk-btn')?.addEventListener('click', open);
    // A shortcut means nothing on a touch screen, so the button says what it does instead
    if (matchMedia('(hover: none)').matches) $('#cmdk-key').textContent = 'Search';
    else if (/Mac/.test(navigator.platform)) $('#cmdk-key').textContent = '⌘\u00a0K';
    document.addEventListener('keydown', e => {
      const typing = /input|textarea/i.test(document.activeElement?.tagName || '');
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); dlg.open ? dlg.close() : open(); }
      else if (e.key === '/' && !dlg.open && !typing) { e.preventDefault(); open(); }
    });
  }
})();
