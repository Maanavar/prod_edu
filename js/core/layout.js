// js/core/layout.js
// Theme, mobile menu, nav active state, scroll animations, counters, scroll progress, lazy loading

// === Theme Toggle ===
export function initThemeToggle() {
  const themeToggle = document.getElementById('theme-toggle');
  if (!themeToggle) return;

  const stored = localStorage.getItem('theme');
  const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches;
  const initial = stored || (prefersDark ? 'dark' : 'light');

  document.documentElement.setAttribute('data-theme', initial);

  themeToggle.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme') || 'light';
    const next = current === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
  });
}

// === Mobile Menu ===
export function initMobileMenu() {
  const hamburger = document.getElementById('hamburger');
  const nav = document.getElementById('header-nav');

  if (!hamburger || !nav) {
    console.log('[MobileMenu] Elements not found');
    return;
  }

  function closeMenu() {
    nav.classList.remove('header__nav--open');
    hamburger.classList.remove('header__hamburger--open');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    const spans = hamburger.querySelectorAll('span');
    spans.forEach(span => {
      span.style.transform = 'none';
      span.style.opacity = '1';
    });
  }

  hamburger.addEventListener('click', e => {
    e.stopPropagation();
    const isOpen = nav.classList.contains('header__nav--open');

    nav.classList.toggle('header__nav--open');
    hamburger.classList.toggle('header__hamburger--open');
    hamburger.setAttribute('aria-expanded', (!isOpen).toString());
    document.body.style.overflow = isOpen ? '' : 'hidden';

    const spans = hamburger.querySelectorAll('span');
    if (!isOpen) {
      spans[0].style.transform = 'rotate(45deg) translate(6px, 6px)';
      spans[1].style.opacity = '0';
      spans[2].style.transform = 'rotate(-45deg) translate(6px, -6px)';
    } else {
      spans.forEach(span => {
        span.style.transform = 'none';
        span.style.opacity = '1';
      });
    }
  });

  const navLinks = nav.querySelectorAll('.header__nav-link');
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      closeMenu();
    });
  });

  document.addEventListener('click', e => {
    if (!nav.contains(e.target) && !hamburger.contains(e.target)) {
      if (nav.classList.contains('header__nav--open')) {
        closeMenu();
      }
    }
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('header__nav--open')) {
      closeMenu();
    }
  });
}

// === Active Nav Link ===
export function setActiveNavLink() {
  const path = window.location.pathname;
  const navLinks = document.querySelectorAll('.header__nav-link');

  navLinks.forEach(link => {
    const href = link.getAttribute('href') || '';
    link.classList.remove('header__nav-link--active');

    if (path.endsWith('index.html') || path === '/' || path === '') {
      if (href === 'index.html') link.classList.add('header__nav-link--active');
    } else if (path.endsWith('jobs.html')) {
      if (href === 'jobs.html') link.classList.add('header__nav-link--active');
    } else if (path.endsWith('post-job.html')) {
      if (href === 'post-job.html') link.classList.add('header__nav-link--active');
    } else if (path.endsWith('job-detail.html')) {
      if (href === 'jobs.html') link.classList.add('header__nav-link--active');
    }
  });
}

// === Scroll Animations ===
export function initScrollAnimations() {
  const animatedEls = document.querySelectorAll('.animate-on-scroll');
  if (!('IntersectionObserver' in window) || !animatedEls.length) return;

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('animate-on-scroll--visible');
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.15,
  });

  animatedEls.forEach(el => observer.observe(el));
}

// === Smooth Scrolling for anchor links ===
export function initSmoothScrolling() {
  const links = document.querySelectorAll('a[href^="#"]:not([href="#"])');

  links.forEach(link => {
    link.addEventListener('click', e => {
      const targetId = link.getAttribute('href')?.substring(1);
      const target = targetId ? document.getElementById(targetId) : null;
      if (!target) return;

      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
}

// === Scroll Reveal ===
export function initScrollReveal() {
    const scrollReveals = document.querySelectorAll('.scroll-reveal');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });

    scrollReveals.forEach(element => {
        observer.observe(element);
    });

    // Handle stagger groups
    const staggerGroups = document.querySelectorAll('.stagger-group');
    
    const staggerObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const children = entry.target.querySelectorAll('.stagger-item');
                children.forEach((child, index) => {
                    setTimeout(() => {
                        child.classList.add('revealed');
                    }, index * 100);
                });
                staggerObserver.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });

    staggerGroups.forEach(element => {
        staggerObserver.observe(element);
    });
}

// === Enhanced Counters (REPLACES the original initCounters) ===
export function initCounters() {
    const counters = document.querySelectorAll('[data-counter]');
    counters.forEach(counter => {
        const target = +counter.getAttribute('data-counter');
        const duration = 2000;
        const step = target / (duration / 16);
        let current = 0;
        
        const updateCounter = () => {
            current += step;
            if (current < target) {
                counter.textContent = Math.floor(current);
                requestAnimationFrame(updateCounter);
            } else {
                counter.textContent = target;
            }
        };
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    updateCounter();
                    observer.unobserve(entry.target);
                }
            });
        });
        
        observer.observe(counter);
    });
}

// === Scroll Progress Bar ===
export function initScrollProgress() {
  const progress = document.getElementById('scroll-progress');
  if (!progress) return;

  function update() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const height =
      document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const percent = height ? (scrollTop / height) * 100 : 0;
    progress.style.width = `${percent}%`;
  }

  window.addEventListener('scroll', update, { passive: true });
  update();
}

// === Lazy Loading ===
export function initLazyLoading() {
  if (!('IntersectionObserver' in window)) return;

  const lazyImages = document.querySelectorAll('img[data-src]');
  if (!lazyImages.length) return;

  const obs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const img = entry.target;
      img.src = img.dataset.src;
      img.removeAttribute('data-src');
      obs.unobserve(img);
    });
  });

  lazyImages.forEach(img => obs.observe(img));
}
