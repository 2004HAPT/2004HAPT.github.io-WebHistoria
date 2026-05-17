/* =============================================
   app.js — Recursos y Necesidades de México
============================================= */

// ─── CURSOR ───────────────────────────────────
const cursor = document.getElementById('cursor');
const trail  = document.getElementById('cursorTrail');
let mx = 0, my = 0, tx = 0, ty = 0;

document.addEventListener('mousemove', e => {
  mx = e.clientX; my = e.clientY;
  cursor.style.left = mx + 'px';
  cursor.style.top  = my + 'px';
});

// Trail lags behind
function animateTrail() {
  tx += (mx - tx) * 0.15;
  ty += (my - ty) * 0.15;
  trail.style.left = tx + 'px';
  trail.style.top  = ty + 'px';
  requestAnimationFrame(animateTrail);
}
animateTrail();

document.querySelectorAll('a, button').forEach(el => {
  el.addEventListener('mouseenter', () => {
    cursor.style.width  = '20px';
    cursor.style.height = '20px';
    cursor.style.background = 'var(--accent2)';
  });
  el.addEventListener('mouseleave', () => {
    cursor.style.width  = '12px';
    cursor.style.height = '12px';
    cursor.style.background = 'var(--accent1)';
  });
});

// ─── PROGRESS BAR ─────────────────────────────
const progressBar = document.getElementById('progressBar');
window.addEventListener('scroll', () => {
  const total = document.documentElement.scrollHeight - window.innerHeight;
  const pct   = (window.scrollY / total) * 100;
  progressBar.style.width = pct + '%';
});

// ─── SECTION TABS ─────────────────────────────
const tabs     = document.querySelectorAll('.stab');
const sections = document.querySelectorAll('.topic-section');

function activateSection(target) {
  sections.forEach(s => s.classList.remove('active'));
  tabs.forEach(t => t.classList.remove('active'));

  const sec = document.getElementById(target);
  const tab = document.querySelector(`.stab[data-target="${target}"]`);

  if (sec) sec.classList.add('active');
  if (tab) tab.classList.add('active');

  // Animate bars & charts after section is shown
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      animateBarsIn(sec);
    });
  });

  // Scroll to main content
  document.querySelector('.section-tabs').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

tabs.forEach(tab => {
  tab.addEventListener('click', () => {
    activateSection(tab.dataset.target);
  });
});

// Nav links
document.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', e => {
    e.preventDefault();
    const target = link.getAttribute('href').replace('#', '');
    activateSection(target);
  });
});

// ─── ANIMATE BARS (IntersectionObserver) ─────
function animateBarsIn(container) {
  if (!container) return;
  container.classList.add('animate-bars');
}

// Initial animate
const firstSection = document.querySelector('.topic-section.active');
if (firstSection) {
  setTimeout(() => animateBarsIn(firstSection), 300);
}

// ─── STAT CARDS COUNTER ───────────────────────
function animateCounter(el, end, prefix = '', suffix = '') {
  const duration = 1800;
  const startTime = performance.now();
  const isDecimal = String(end).includes('.');

  function update(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
    const current = eased * end;

    const numEl = el.querySelector('.stat-number');
    if (numEl) {
      if (isDecimal) {
        numEl.textContent = prefix + current.toFixed(2) + suffix;
      } else {
        numEl.textContent = prefix + Math.round(current).toLocaleString('es-MX') + suffix;
      }
    }

    if (progress < 1) requestAnimationFrame(update);
  }

  requestAnimationFrame(update);
}

// Observe stat cards
const statCards = document.querySelectorAll('.stat-card');
const cardObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting && !entry.target.dataset.animated) {
      entry.target.dataset.animated = 'true';
      const val    = parseFloat(entry.target.dataset.val);
      const prefix = entry.target.dataset.prefix || '';
      const suffix = entry.target.dataset.suffix || '';
      const label  = entry.target.dataset.label  || '';

      // Build inner HTML if not done
      if (!entry.target.querySelector('.stat-number')) {
        entry.target.innerHTML = `
          <div class="stat-number">${prefix}0${suffix}</div>
          <div class="stat-label-text">${label}</div>
        `;
      }

      animateCounter(entry.target, val, prefix, suffix);
    }
  });
}, { threshold: 0.4 });

statCards.forEach(c => cardObserver.observe(c));

// ─── KEYBOARD NAV ────────────────────────────
const tabOrder = ['comercio', 'balanza', 'gasto', 'inflacion'];
let currentTab = 0;

document.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
    currentTab = (currentTab + 1) % tabOrder.length;
    activateSection(tabOrder[currentTab]);
  }
  if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
    currentTab = (currentTab - 1 + tabOrder.length) % tabOrder.length;
    activateSection(tabOrder[currentTab]);
  }
});

// ─── HOVER GLOW ON CARDS ─────────────────────
document.querySelectorAll('.def-card, .big-stat, .chart-card, .info-card').forEach(card => {
  card.addEventListener('mousemove', e => {
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    card.style.setProperty('--mx', x + 'px');
    card.style.setProperty('--my', y + 'px');
  });
});

// ─── DEF CARD PULSE ──────────────────────────
document.querySelectorAll('.def-card').forEach((card, i) => {
  card.style.animationDelay = (i * 0.08) + 's';
});

// ─── HERO PARALLAX ────────────────────────────
const blobs = document.querySelectorAll('.hero-blob');
window.addEventListener('mousemove', e => {
  const x = (e.clientX / window.innerWidth  - 0.5) * 30;
  const y = (e.clientY / window.innerHeight - 0.5) * 30;
  blobs.forEach((blob, i) => {
    const factor = (i + 1) * 0.4;
    blob.style.transform = `translate(${x * factor}px, ${y * factor}px)`;
  });
});

// ─── TOOLTIP ON PRODUCTS ──────────────────────
// Add tooltip-style hover detail
document.querySelectorAll('.prod-item').forEach(item => {
  item.addEventListener('mouseenter', () => {
    item.style.paddingLeft = '1.25rem';
    item.style.transition = 'padding 0.2s';
  });
  item.addEventListener('mouseleave', () => {
    item.style.paddingLeft = '0.75rem';
  });
});

// ─── DETECT ACTIVE NAV SECTION ───────────────
// Highlight nav tabs based on scroll position is handled by click only
// since we use tab-based navigation, not scroll-based

// ─── SMOOTH STAGGER ON SECTION LOAD ─────────
function staggerCards(container) {
  const cards = container.querySelectorAll(
    '.big-stat, .chart-card, .info-card, .def-card, .comparison-card, .institutions-card'
  );
  cards.forEach((card, i) => {
    card.style.opacity = '0';
    card.style.transform = 'translateY(20px)';
    card.style.transition = `opacity 0.4s ${i * 0.06}s, transform 0.4s ${i * 0.06}s`;
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        card.style.opacity = '1';
        card.style.transform = 'translateY(0)';
      });
    });
  });
}

// Override activateSection to include stagger
const origActivate = activateSection;
function activateSection(target) {
  sections.forEach(s => s.classList.remove('active'));
  tabs.forEach(t => t.classList.remove('active'));

  const sec = document.getElementById(target);
  const tab = document.querySelector(`.stab[data-target="${target}"]`);

  if (sec) sec.classList.add('active');
  if (tab) tab.classList.add('active');

  requestAnimationFrame(() => {
    animateBarsIn(sec);
    staggerCards(sec);
  });

  document.querySelector('.section-tabs').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// Re-bind tabs with updated function
tabs.forEach(tab => {
  tab.replaceWith(tab.cloneNode(true));
});
document.querySelectorAll('.stab').forEach(tab => {
  tab.addEventListener('click', () => activateSection(tab.dataset.target));
});
document.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', e => {
    e.preventDefault();
    activateSection(link.getAttribute('href').replace('#', ''));
  });
});

// Keyboard re-bind
document.onkeydown = e => {
  if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
    currentTab = (currentTab + 1) % tabOrder.length;
    activateSection(tabOrder[currentTab]);
  }
  if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
    currentTab = (currentTab - 1 + tabOrder.length) % tabOrder.length;
    activateSection(tabOrder[currentTab]);
  }
};

// Initial load stagger
setTimeout(() => {
  const active = document.querySelector('.topic-section.active');
  if (active) staggerCards(active);
}, 400);

// ─── DECIL CHART INIT ─────────────────────────
// Make decil bars animate on load of gasto section
function observeDecils() {
  const chart = document.querySelector('.decil-chart');
  if (!chart) return;

  const obs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.querySelectorAll('.decil-bar').forEach((bar, i) => {
          bar.style.transition = `height 1s ${i * 0.07}s cubic-bezier(0.4,0,0.2,1)`;
        });
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.3 });

  obs.observe(chart);
}
observeDecils();

// ─── CONSOLE EASTER EGG ──────────────────────
console.log('%c📊 Recursos y Necesidades de México — UAC 2026', 'color: #4f8ef7; font-size: 1.1rem; font-weight: bold;');
console.log('%c Hugo Alberto Patiño Tun · Dr. Julio C. García Fajardo', 'color: #22d3a0;');
console.log('%c Navega con ← → para cambiar de tema.', 'color: #7a84a0;');