(function () {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Year ---------- */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Sticky nav: scroll state + hide on scroll down ---------- */
  const nav = document.getElementById('nav');
  const progress = nav ? nav.querySelector('.nav__progress') : null;
  let lastY = 0;
  let ticking = false;

  function onScroll() {
    const y = window.scrollY;
    if (!nav) return;

    nav.classList.toggle('is-scrolled', y > 20);

    // hide on scroll down past hero, show on scroll up
    if (y > 300 && y > lastY + 6) {
      nav.classList.add('is-hidden');
    } else if (y < lastY - 6) {
      nav.classList.remove('is-hidden');
    }
    lastY = y;

    // progress bar
    if (progress) {
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docH > 0 ? Math.min(100, (y / docH) * 100) : 0;
      progress.style.width = pct + '%';
    }

    ticking = false;
  }

  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(onScroll);
      ticking = true;
    }
  }, { passive: true });

  /* ---------- Mobile drawer ---------- */
  const toggle = document.querySelector('.nav__toggle');
  const drawer = document.getElementById('mobile-menu');

  function setDrawer(open) {
    if (!toggle || !drawer) return;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'סגירת תפריט' : 'פתיחת תפריט');
    drawer.classList.toggle('is-open', open);
    drawer.setAttribute('aria-hidden', String(!open));
    document.body.style.overflow = open ? 'hidden' : '';
  }

  if (toggle && drawer) {
    toggle.addEventListener('click', () => {
      const open = toggle.getAttribute('aria-expanded') !== 'true';
      setDrawer(open);
    });
    drawer.addEventListener('click', (e) => {
      if (e.target.matches('a')) setDrawer(false);
      if (e.target === drawer) setDrawer(false);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') setDrawer(false);
    });
  }

  /* ---------- Reveal on scroll ---------- */
  const reveals = document.querySelectorAll('[data-reveal]');
  if (reveals.length) {
    if ('IntersectionObserver' in window && !reduceMotion) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
      reveals.forEach((el, i) => {
        // stagger siblings within the same parent
        if (!el.style.getPropertyValue('--delay')) {
          el.style.setProperty('--delay', (Math.min(i, 6) * 0.06) + 's');
        }
        io.observe(el);
      });
    } else {
      reveals.forEach((el) => el.classList.add('is-in'));
    }
  }

  /* ---------- Hero parallax ---------- */
  const heroPhoto = document.querySelector('.hero__photo');
  const heroPlate = document.querySelector('.hero__plate .plate');
  if (heroPhoto && !reduceMotion) {
    window.addEventListener('scroll', () => {
      const y = window.scrollY;
      if (y > window.innerHeight) return;
      heroPhoto.style.transform = `scale(1.08) translateY(${y * 0.18}px)`;
      if (heroPlate) heroPlate.style.transform = `rotateZ(${y * 0.06}deg)`;
    }, { passive: true });
  }

  /* ---------- Counters ---------- */
  const counters = document.querySelectorAll('[data-counter]');
  if (counters.length) {
    const animate = (el) => {
      const target = parseInt(el.getAttribute('data-counter'), 10) || 0;
      if (reduceMotion) { el.textContent = target.toLocaleString('he-IL') + (target >= 100 ? '+' : ''); return; }
      const duration = 1600;
      const start = performance.now();
      const fmt = (n) => n.toLocaleString('he-IL') + (target >= 100 ? '+' : '');
      function tick(now) {
        const t = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - t, 3);
        el.textContent = fmt(Math.floor(eased * target));
        if (t < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    };
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animate(entry.target);
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.4 });
      counters.forEach((el) => io.observe(el));
    } else {
      counters.forEach(animate);
    }
  }

  /* ---------- 3D tilt on cards ---------- */
  const tilts = document.querySelectorAll('.card, .service, .process__step');
  if (!reduceMotion && window.matchMedia('(hover: hover)').matches) {
    tilts.forEach((el) => {
      let rect = null;
      const enter = () => { rect = el.getBoundingClientRect(); };
      const move = (e) => {
        if (!rect) rect = el.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        el.style.transform = `perspective(900px) rotateX(${(-y * 4).toFixed(2)}deg) rotateY(${(x * 5).toFixed(2)}deg) translateY(-4px)`;
      };
      const leave = () => { el.style.transform = ''; rect = null; };
      el.addEventListener('mouseenter', enter);
      el.addEventListener('mousemove', move);
      el.addEventListener('mouseleave', leave);
    });
  }

  /* ---------- Testimonials carousel ---------- */
  const quotesRoot = document.getElementById('quotes');
  if (quotesRoot) {
    const quotes = Array.from(quotesRoot.querySelectorAll('.quote'));
    const prev = document.querySelector('[data-quote-prev]');
    const next = document.querySelector('[data-quote-next]');
    const dotsRoot = document.getElementById('quotes-dots');
    let idx = 0;
    let timer = null;

    function go(n) {
      idx = (n + quotes.length) % quotes.length;
      quotes.forEach((q, i) => q.classList.toggle('is-active', i === idx));
      if (dotsRoot) {
        Array.from(dotsRoot.children).forEach((d, i) => {
          d.setAttribute('aria-selected', String(i === idx));
        });
      }
    }

    if (dotsRoot) {
      quotes.forEach((_, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('role', 'tab');
        b.setAttribute('aria-label', `המלצה ${i + 1}`);
        b.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
        b.addEventListener('click', () => { go(i); restart(); });
        dotsRoot.appendChild(b);
      });
    }

    if (prev) prev.addEventListener('click', () => { go(idx - 1); restart(); });
    if (next) next.addEventListener('click', () => { go(idx + 1); restart(); });

    function start() { if (!reduceMotion) timer = setInterval(() => go(idx + 1), 6500); }
    function restart() { clearInterval(timer); start(); }
    start();

    // pause on hover
    quotesRoot.addEventListener('mouseenter', () => clearInterval(timer));
    quotesRoot.addEventListener('mouseleave', restart);

    // swipe
    let startX = 0;
    quotesRoot.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; }, { passive: true });
    quotesRoot.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 40) { go(dx > 0 ? idx - 1 : idx + 1); restart(); } // RTL: right-swipe = previous
    });
  }

  /* ---------- Form fake-submit ---------- */
  const form = document.querySelector('.form');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const success = form.querySelector('.form__success');
      const required = form.querySelectorAll('[required]');
      let ok = true;
      required.forEach((el) => {
        if (!el.value.trim()) { ok = false; el.style.borderColor = 'var(--ember)'; }
        else { el.style.borderColor = ''; }
      });
      if (!ok) return;
      form.querySelectorAll('input,select,textarea').forEach((el) => { if (el.type !== 'submit') el.value = ''; });
      if (success) {
        success.hidden = false;
        setTimeout(() => { success.hidden = true; }, 6000);
      }
    });
  }

  /* ---------- Smooth scroll w/ nav offset ---------- */
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (id.length < 2) return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const navH = nav ? nav.offsetHeight : 0;
      const top = target.getBoundingClientRect().top + window.scrollY - navH + 1;
      window.scrollTo({ top, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  });

})();
