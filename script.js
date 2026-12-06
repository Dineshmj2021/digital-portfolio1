(() => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Dark / Light Theme Toggle
  const root = document.documentElement;
  const themeBtn = document.getElementById('theme-toggle');
  const savedTheme = localStorage.getItem('portfolio-theme');
  const initialTheme = savedTheme || (window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    if (themeBtn) {
      const icon = themeBtn.querySelector('.theme-icon');
      const isLight = theme === 'light';
      if (icon) icon.textContent = isLight ? '🌙' : '☀';
      themeBtn.setAttribute('aria-label', isLight ? 'Switch to dark theme' : 'Switch to light theme');
    }
  }

  applyTheme(initialTheme);

  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      localStorage.setItem('portfolio-theme', next);
      applyTheme(next);
    });
  }

  // 2. Mobile Navigation Toggle
  const navToggle = document.querySelector('.nav-toggle');
  const navLinks = document.getElementById('nav-links');

  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      const expanded = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!expanded));
      navLinks.classList.toggle('is-open');
    });

    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navToggle.setAttribute('aria-expanded', 'false');
        navLinks.classList.remove('is-open');
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navLinks.classList.contains('is-open')) {
        navToggle.setAttribute('aria-expanded', 'false');
        navLinks.classList.remove('is-open');
        navToggle.focus();
      }
    });
  }

  // 3. Scroll Reveal via IntersectionObserver
  const revealEls = document.querySelectorAll('.reveal');
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('is-revealed'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: '0px 0px -40px 0px' }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  }

  // 4. Active Chapter Sync (Top Nav + Sticky Side Timeline)
  const chapters = document.querySelectorAll('.chapter[data-chapter]');
  const railDots = document.querySelectorAll('.rail-dot');
  const topNavLinks = document.querySelectorAll('.nav-links a[href^="#"]');

  function setActiveChapter(id) {
    railDots.forEach((dot) => {
      dot.classList.toggle('is-active', dot.dataset.step === id);
    });
    topNavLinks.forEach((link) => {
      link.classList.toggle('is-active', link.getAttribute('href') === `#${id}`);
    });
  }

  if ('IntersectionObserver' in window) {
    const chapterObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveChapter(entry.target.dataset.chapter);
          }
        });
      },
      { threshold: 0.45 }
    );
    chapters.forEach((ch) => chapterObserver.observe(ch));
  }

  // 5. Timeline Progress Fill, Back-to-Top, and Subtle Parallax
  const railFill = document.getElementById('rail-fill');
  const backToTop = document.getElementById('back-to-top');
  const parallaxItems = document.querySelectorAll('[data-parallax]');
  let ticking = false;

  function updateOnScroll() {
    const scrollTop = window.scrollY;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const progress = maxScroll > 0 ? Math.min(100, Math.max(0, (scrollTop / maxScroll) * 100)) : 0;

    if (railFill) {
      railFill.style.height = `${progress}%`;
    }

    if (backToTop) {
      backToTop.classList.toggle('is-visible', scrollTop > 450);
    }

    if (!prefersReducedMotion) {
      parallaxItems.forEach((el) => {
        const speed = parseFloat(el.dataset.parallax) || 0;
        const rect = el.parentElement.getBoundingClientRect();
        const offset = rect.top * speed;
        el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
      });
    }

    ticking = false;
  }

  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        window.requestAnimationFrame(updateOnScroll);
        ticking = true;
      }
    },
    { passive: true }
  );

  updateOnScroll();
})();
