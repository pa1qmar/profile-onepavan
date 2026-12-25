/* OnePavan Portfolio — vanilla JS, no dependencies */
(() => {
  'use strict';

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouch = window.matchMedia('(hover: none)').matches;

  /* ---------- Loader ---------- */
  window.addEventListener('load', () => {
    setTimeout(() => {
      $('#loader')?.classList.add('hidden');
      document.documentElement.classList.add('is-ready');
    }, 800);
  });

  /* ---------- Year ---------- */
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Particle canvas ---------- */
  const canvas = $('#bg-canvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    const colors = ['124,92,255', '76,201,240'];
    const mouse = { x: -9999, y: -9999 };
    let w, h, dpr, particles = [];

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth; h = window.innerHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.floor(Math.min(80, (w * h) / 18000));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.4, vy: (Math.random() - 0.5) * 0.4,
        r: Math.random() * 1.8 + 0.8,
        c: colors[Math.random() < 0.5 ? 0 : 1]
      }));
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      // soft radial purple glow
      const g = ctx.createRadialGradient(w * 0.7, h * 0.3, 0, w * 0.7, h * 0.3, Math.max(w, h) * 0.6);
      g.addColorStop(0, 'rgba(124,92,255,0.10)');
      g.addColorStop(1, 'rgba(124,92,255,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      for (const p of particles) {
        if (!reduceMotion) {
          const dx = p.x - mouse.x, dy = p.y - mouse.y;
          const d = Math.hypot(dx, dy);
          if (d < 140 && d > 0) {
            const f = (140 - d) / 140;
            p.x += (dx / d) * f * 3;
            p.y += (dy / d) * f * 3;
          }
          p.x += p.vx; p.y += p.vy;
          if (p.x < 0) p.x = w; else if (p.x > w) p.x = 0;
          if (p.y < 0) p.y = h; else if (p.y > h) p.y = 0;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.c},0.8)`;
        ctx.fill();
      }

      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const a = particles[i], b = particles[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < 130) {
            ctx.strokeStyle = `rgba(${a.c},${(1 - d / 130) * 0.35})`;
            ctx.lineWidth = 0.6;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
      }
      if (!reduceMotion) requestAnimationFrame(draw);
    };

    window.addEventListener('resize', () => { resize(); if (reduceMotion) draw(); });
    window.addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });
    window.addEventListener('mouseout', e => { if (!e.relatedTarget) mouse.x = mouse.y = -9999; });
    resize();
    draw();
  }

  /* ---------- Custom cursor ---------- */
  if (!isTouch) {
    const ring = $('.cursor-ring'), dot = $('.cursor-dot');
    let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
    window.addEventListener('mousemove', e => {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = `translate(${mx}px,${my}px) translate(-50%,-50%)`;
    });
    const loop = () => {
      rx += (mx - rx) * 0.18; ry += (my - ry) * 0.18;
      ring.style.transform = `translate(${rx}px,${ry}px) translate(-50%,-50%)`;
      requestAnimationFrame(loop);
    };
    loop();
    const hoverSel = 'a, button, input, textarea, .tilt';
    document.addEventListener('mouseover', e => { if (e.target.closest(hoverSel)) ring.classList.add('hover'); });
    document.addEventListener('mouseout', e => { if (e.target.closest(hoverSel)) ring.classList.remove('hover'); });
  }

  /* ---------- Nav ---------- */
  const nav = $('#nav');
  const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 50);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const burger = $('#hamburger'), links = $('#nav-links');
  const setMenu = open => {
    burger.classList.toggle('open', open);
    links.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', String(open));
  };
  burger.addEventListener('click', () => setMenu(!links.classList.contains('open')));
  $$('.nav-link').forEach(l => l.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  /* ---------- Active link highlight ---------- */
  const navLinks = $$('.nav-link');
  const sectionObs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      navLinks.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + entry.target.id));
    });
  }, { rootMargin: '-40% 0px -55% 0px' });
  $$('main section[id]').forEach(s => sectionObs.observe(s));

  /* ---------- Reveal on scroll ---------- */
  const revealObs = new IntersectionObserver((entries, obs) => {
    entries.filter(e => e.isIntersecting).forEach((entry, i) => {
      const el = entry.target;
      el.style.transitionDelay = `${i * 80}ms`;
      el.classList.add('visible');
      setTimeout(() => { el.style.transitionDelay = ''; }, 900 + i * 80);
      obs.unobserve(el);
    });
  }, { threshold: 0.12 });
  $$('.reveal').forEach(el => revealObs.observe(el));

  /* ---------- Typewriter ---------- */
  const tw = $('#typewriter');
  if (tw) {
    const roles = ['Integration & Solution Architect', 'MuleSoft Certified Integration Architect',
      'Claude Certified Architect', 'API-Led Connectivity Specialist', 'AI Integration & MCP Builder',
      'Java & Spring Boot Engineer'];
    if (reduceMotion) {
      tw.textContent = roles[0];
    } else {
      let r = 0, c = 0, deleting = false;
      const tick = () => {
        const word = roles[r];
        c += deleting ? -1 : 1;
        tw.textContent = word.slice(0, c);
        let delay = deleting ? 40 : 85;
        if (!deleting && c === word.length) { deleting = true; delay = 1800; }
        else if (deleting && c === 0) { deleting = false; r = (r + 1) % roles.length; delay = 400; }
        setTimeout(tick, delay);
      };
      setTimeout(tick, 1000);
    }
  }

  /* ---------- Stat counters ---------- */
  const counterObs = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target, target = +el.dataset.target;
      obs.unobserve(el);
      if (reduceMotion) { el.textContent = target; return; }
      const dur = 1800, start = performance.now();
      const step = now => {
        const t = Math.min((now - start) / dur, 1);
        el.textContent = Math.round(target * (1 - Math.pow(1 - t, 3)));
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }, { threshold: 0.5 });
  $$('.stat-num').forEach(el => counterObs.observe(el));

  /* ---------- 3D tilt ---------- */
  if (!isTouch && !reduceMotion) {
    $$('.tilt').forEach(el => {
      el.addEventListener('mousemove', e => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        el.style.transition = 'transform .1s ease-out, border-color .3s, box-shadow .3s';
        el.style.transform = `perspective(1000px) rotateX(${(0.5 - py) * 24}deg) rotateY(${(px - 0.5) * 24}deg) translateZ(10px)`;
        el.style.setProperty('--mx', `${px * 100}%`);
        el.style.setProperty('--my', `${py * 100}%`);
      });
      el.addEventListener('mouseleave', () => {
        el.style.transition = 'transform .5s ease, border-color .3s, box-shadow .3s';
        el.style.transform = '';
      });
    });
  }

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
   v2 motion & UX layer
   ===================================================================== */
(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const root = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouch = window.matchMedia('(hover: none)').matches;
  const EMAIL = 'pavan@onepavan.com';
  const LINKEDIN = 'https://www.linkedin.com/in/pavan-banala/';

  // Safety net: reveal the hero even if `load` is slow (e.g. blocked fonts)
  setTimeout(() => { root.classList.add('is-ready'); $('#loader')?.classList.add('hidden'); }, 4000);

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

  /* ---------- Scroll progress + timeline fill (one rAF-throttled handler) ---------- */
  const timeline = $('.timeline');
  const tlItems = $$('.tl-item');
  let ticking = false;
  const onScroll = () => {
    ticking = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    root.style.setProperty('--p', max > 0 ? (scrollY / max).toFixed(4) : 0);
    if (timeline) {
      const r = timeline.getBoundingClientRect();
      const anchor = innerHeight * 0.6;
      const prog = Math.min(1, Math.max(0, (anchor - r.top) / r.height));
      timeline.style.setProperty('--tl', prog.toFixed(4));
      tlItems.forEach(it => it.classList.toggle('lit', it.getBoundingClientRect().top + 30 < anchor));
    }
  };
  const requestTick = () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } };
  addEventListener('scroll', requestTick, { passive: true });
  addEventListener('resize', requestTick);
  onScroll();

  /* ---------- Magnetic buttons ---------- */
  if (!isTouch && !reduceMotion) {
    $$('.magnetic, .nav-cta, .to-top, .icon-btn').forEach(el => {
      el.addEventListener('mousemove', e => {
        const r = el.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
        el.style.transition = 'transform .15s ease-out';
        el.style.transform = `translate(${dx * 0.25}px, ${dy * 0.35}px)`;
      });
      el.addEventListener('mouseleave', () => {
        el.style.transition = 'transform .5s cubic-bezier(.2,.8,.2,1)';
        el.style.transform = '';
      });
    });
  }

  /* ---------- Theme toggle with circular View Transition ---------- */
  const themeMeta = $('meta[name="theme-color"]');
  const currentTheme = () => (root.dataset.theme === 'light' ? 'light' : 'dark');
  const syncMeta = () => themeMeta?.setAttribute('content', currentTheme() === 'light' ? '#f5f5fb' : '#0a0a0f');
  syncMeta();
  const setTheme = (next, x = innerWidth / 2, y = 0) => {
    const apply = () => {
      root.dataset.theme = next;
      try { localStorage.setItem('theme', next); } catch (e) { /* storage unavailable */ }
      syncMeta();
    };
    if (!document.startViewTransition || reduceMotion) return apply();
    const t = document.startViewTransition(apply);
    t.ready.then(() => {
      const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
        { duration: 650, easing: 'cubic-bezier(.2,.7,.2,1)', pseudoElement: '::view-transition-new(root)' }
      );
    }).catch(() => {});
  };
  const toggleTheme = (x, y) => setTheme(currentTheme() === 'light' ? 'dark' : 'light', x, y);
  $('#theme-toggle')?.addEventListener('click', e => {
    const r = e.currentTarget.getBoundingClientRect();
    toggleTheme(r.left + r.width / 2, r.top + r.height / 2);
  });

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
      if (!filtered.length) {
        const li = document.createElement('li'); li.className = 'cmdk-empty'; li.textContent = 'No matches'; list.append(li);
        return;
      }
      filtered.forEach((c, i) => {
        const li = document.createElement('li');
        li.setAttribute('role', 'option');
        li.setAttribute('aria-selected', String(i === active));
        li.textContent = c.label;
        const sm = document.createElement('small'); sm.textContent = c.hint; li.append(sm);
        li.addEventListener('mousemove', () => { if (active !== i) { active = i; render(); } });
        li.addEventListener('click', () => run(i));
        list.append(li);
      });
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
      else if (e.key === 'Enter') { e.preventDefault(); run(active); }
    });
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
    $('#cmdk-btn')?.addEventListener('click', open);
    document.addEventListener('keydown', e => {
      const typing = /input|textarea/i.test(document.activeElement?.tagName || '');
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); dlg.open ? dlg.close() : open(); }
      else if (e.key === '/' && !dlg.open && !typing) { e.preventDefault(); open(); }
    });
  }
})();
