/**
 * animations.js – Scroll Animations, Counters, Reveal
 * Intersection Observer, Counters, Scroll Progress, Navbar
 */

'use strict';

/* ============================================================
   SCROLL PROGRESS BAR
   ============================================================ */
const initScrollProgress = () => {
  const bar = document.getElementById('scroll-progress');
  if (!bar) return;

  const update = () => {
    const scrollTop  = document.documentElement.scrollTop  || document.body.scrollTop;
    const scrollH    = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const progress   = scrollH > 0 ? (scrollTop / scrollH) * 100 : 0;
    bar.style.width  = `${progress}%`;
  };

  window.addEventListener('scroll', update, { passive: true });
  update();
};

/* ============================================================
   NAVBAR SCROLL BEHAVIOR
   ============================================================ */
const initNavbar = () => {
  const navbar = document.getElementById('navbar');
  if (!navbar) return;

  const SCROLL_THRESHOLD = 80;

  const update = () => {
    if (window.scrollY > SCROLL_THRESHOLD) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  };

  window.addEventListener('scroll', update, { passive: true });
  update();
};

/* ============================================================
   SCROLL SPY
   ============================================================ */
const initScrollSpy = () => {
  const links    = document.querySelectorAll('.navbar__link[href^="#"]');
  const sections = [];

  links.forEach(link => {
    const id = link.getAttribute('href').slice(1);
    const section = document.getElementById(id);
    if (section) sections.push({ link, section });
  });

  if (!sections.length) return;

  const onScroll = () => {
    const scrollMid = window.scrollY + window.innerHeight / 2;

    sections.forEach(({ link, section }) => {
      const top    = section.offsetTop;
      const bottom = top + section.offsetHeight;
      if (scrollMid >= top && scrollMid < bottom) {
        links.forEach(l => l.classList.remove('active'));
        link.classList.add('active');
      }
    });
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
};

/* ============================================================
   REVEAL ON SCROLL (Intersection Observer)
   ============================================================ */
const initReveal = () => {
  const elements = document.querySelectorAll(
    '.reveal-up, .reveal-left, .reveal-right, .reveal-zoom, .reveal-fade'
  );

  if (!elements.length) return;

  // Stagger cards in grids
  const staggerGrid = (parent, selector, baseDelay = 0.1) => {
    const children = parent.querySelectorAll(selector);
    children.forEach((child, i) => {
      child.style.transitionDelay = `${baseDelay * i}s`;
    });
  };

  document.querySelectorAll('.benefits__grid').forEach(g =>
    staggerGrid(g, '.benefit-card'));
  document.querySelectorAll('.stats__grid').forEach(g =>
    staggerGrid(g, '.stats__card'));
  document.querySelectorAll('.plans__grid').forEach(g =>
    staggerGrid(g, '.plan-card', 0.15));
  document.querySelectorAll('.testimonials__grid').forEach(g =>
    staggerGrid(g, '.testimonial-card', 0.12));

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        // Unobserve after reveal for performance
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.12,
    rootMargin: '0px 0px -60px 0px'
  });

  elements.forEach(el => observer.observe(el));
};

/* ============================================================
   ANIMATED COUNTERS
   ============================================================ */
const initCounters = () => {
  const counters = document.querySelectorAll('.stats__number[data-target]');
  if (!counters.length) return;

  const easeOutQuart = (t) => 1 - Math.pow(1 - t, 4);

  const animateCounter = (el) => {
    const target   = parseInt(el.dataset.target, 10);
    const prefix   = el.dataset.prefix || '';
    const suffix   = el.dataset.suffix || '';
    const duration = 2000;
    const start    = performance.now();

    const update = (now) => {
      const elapsed  = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased    = easeOutQuart(progress);
      const value    = Math.floor(eased * target);

      el.textContent = `${prefix}${value}${suffix}`;
      el.setAttribute('aria-label', `${prefix}${value}${suffix}`);

      if (progress < 1) {
        requestAnimationFrame(update);
      } else {
        el.textContent = `${prefix}${target}${suffix}`;
      }
    };

    requestAnimationFrame(update);
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(counter => observer.observe(counter));
};

/* ============================================================
   BACK TO TOP BUTTON
   ============================================================ */
const initBackToTop = () => {
  const btn = document.getElementById('back-to-top');
  if (!btn) return;

  const SHOW_THRESHOLD = 500;

  const toggle = () => {
    if (window.scrollY > SHOW_THRESHOLD) {
      btn.removeAttribute('hidden');
    } else {
      btn.setAttribute('hidden', '');
    }
  };

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  window.addEventListener('scroll', toggle, { passive: true });
  toggle();
};

/* ============================================================
   RESULTS SLIDER
   ============================================================ */
const initSlider = () => {
  const track    = document.getElementById('results-track');
  const prevBtn  = document.getElementById('results-prev');
  const nextBtn  = document.getElementById('results-next');
  const dotsEl   = document.getElementById('results-dots');

  if (!track) return;

  const cards    = track.querySelectorAll('.result-card');
  const dots     = dotsEl ? dotsEl.querySelectorAll('.results__dot') : [];
  let current    = 0;
  let autoTimer  = null;

  const getVisibleCount = () => {
    if (window.innerWidth >= 1024) return 3;
    if (window.innerWidth >= 768)  return 2;
    return 1;
  };

  const getMaxIndex = () => Math.max(0, cards.length - getVisibleCount());

  const goTo = (idx) => {
    const max  = getMaxIndex();
    current    = Math.max(0, Math.min(idx, max));

    const cardWidth = cards[0].getBoundingClientRect().width;
    const gap       = 24; // var(--space-6)
    const offset    = current * (cardWidth + gap);
    track.style.transform = `translateX(-${offset}px)`;

    dots.forEach((dot, i) => {
      dot.classList.toggle('results__dot--active', i === current);
      dot.setAttribute('aria-selected', i === current);
    });
  };

  prevBtn?.addEventListener('click', () => {
    goTo(current - 1);
    resetAuto();
  });

  nextBtn?.addEventListener('click', () => {
    goTo(current < getMaxIndex() ? current + 1 : 0);
    resetAuto();
  });

  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => {
      goTo(i);
      resetAuto();
    });
  });

  // Auto-advance
  const startAuto = () => {
    autoTimer = setInterval(() => {
      goTo(current < getMaxIndex() ? current + 1 : 0);
    }, 4500);
  };

  const resetAuto = () => {
    clearInterval(autoTimer);
    startAuto();
  };

  startAuto();

  // Touch/swipe support
  let touchStartX = 0;
  track.addEventListener('touchstart', e => {
    touchStartX = e.touches[0].clientX;
  }, { passive: true });

  track.addEventListener('touchend', e => {
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) {
      goTo(diff > 0 ? current + 1 : current - 1);
      resetAuto();
    }
  }, { passive: true });

  window.addEventListener('resize', () => goTo(current), { passive: true });

  goTo(0);
};

/* ============================================================
   FAQ ACCORDION
   ============================================================ */
const initFAQ = () => {
  const items = document.querySelectorAll('.faq__item');

  items.forEach(item => {
    const btn    = item.querySelector('.faq__question');
    const answer = item.querySelector('.faq__answer');

    if (!btn || !answer) return;

    btn.addEventListener('click', () => {
      const isOpen = btn.getAttribute('aria-expanded') === 'true';

      // Close all
      items.forEach(i => {
        i.querySelector('.faq__question')?.setAttribute('aria-expanded', 'false');
        const ans = i.querySelector('.faq__answer');
        if (ans) {
          ans.setAttribute('hidden', '');
          ans.style.maxHeight = '0';
          ans.style.paddingBottom = '0';
        }
      });

      // Toggle current
      if (!isOpen) {
        btn.setAttribute('aria-expanded', 'true');
        answer.removeAttribute('hidden');
        // Force reflow
        answer.style.maxHeight = '0';
        answer.style.transition = 'max-height 0.4s cubic-bezier(0.4, 0, 0.2, 1), padding 0.4s ease';
        answer.style.overflow   = 'hidden';
        requestAnimationFrame(() => {
          answer.style.maxHeight   = `${answer.scrollHeight + 32}px`;
          answer.style.paddingBottom = '1.5rem';
        });
      }
    });

    // Initialize hidden state
    answer.setAttribute('hidden', '');
    answer.style.maxHeight   = '0';
    answer.style.overflow    = 'hidden';
    answer.style.transition  = 'max-height 0.4s cubic-bezier(0.4, 0, 0.2, 1), padding 0.4s ease';
    btn.setAttribute('aria-expanded', 'false');
  });
};

/* ============================================================
   MOBILE MENU
   ============================================================ */
const initMobileMenu = () => {
  const hamburger = document.getElementById('hamburger');
  const menu      = document.getElementById('mobile-menu');
  if (!hamburger || !menu) return;

  // Create overlay
  const overlay = document.createElement('div');
  overlay.classList.add('mobile-menu-overlay');
  document.body.appendChild(overlay);

  const open = () => {
    hamburger.classList.add('open');
    menu.classList.add('open');
    overlay.classList.add('active');
    menu.setAttribute('aria-hidden', 'false');
    hamburger.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  };

  const close = () => {
    hamburger.classList.remove('open');
    menu.classList.remove('open');
    overlay.classList.remove('active');
    menu.setAttribute('aria-hidden', 'true');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  };

  hamburger.addEventListener('click', () => {
    const isOpen = menu.classList.contains('open');
    isOpen ? close() : open();
  });

  overlay.addEventListener('click', close);

  // Close on link click
  menu.querySelectorAll('.mobile-menu__link').forEach(link => {
    link.addEventListener('click', close);
  });

  // Close on Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.classList.contains('open')) close();
  });
};

/* ============================================================
   SMOOTH SCROLL
   ============================================================ */
const initSmoothScroll = () => {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href');
      if (href === '#') return;

      const target = document.querySelector(href);
      if (!target) return;

      e.preventDefault();

      const navbarH = document.getElementById('navbar')?.offsetHeight || 80;
      const top     = target.getBoundingClientRect().top + window.scrollY - navbarH;

      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
};

/* ============================================================
   SHIMMER EFFECT ON CARDS
   ============================================================ */
const initShimmer = () => {
  document.querySelectorAll('.benefit-card, .stats__card, .plan-card').forEach(card => {
    card.classList.add('shimmer');
  });
};

/* ============================================================
   INIT ALL ANIMATIONS
   ============================================================ */
const initAnimations = () => {
  initScrollProgress();
  initNavbar();
  initScrollSpy();
  initReveal();
  initCounters();
  initBackToTop();
  initSlider();
  initFAQ();
  initMobileMenu();
  initSmoothScroll();
  initShimmer();
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initAnimations);
} else {
  initAnimations();
}
