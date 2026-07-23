/**
 * effects.js – Efeitos Visuais Avançados
 * Cursor Glow, Partículas Canvas, Parallax, Magnético
 */

'use strict';

/* ============================================================
   CURSOR GLOW
   ============================================================ */
const initCursorGlow = () => {
  const cursor = document.getElementById('cursor-glow');
  if (!cursor || window.matchMedia('(pointer: coarse)').matches) return;

  let mouseX = 0;
  let mouseY = 0;
  let curX = 0;
  let curY = 0;

  const lerp = (a, b, t) => a + (b - a) * t;

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  const animate = () => {
    curX = lerp(curX, mouseX, 0.08);
    curY = lerp(curY, mouseY, 0.08);
    cursor.style.left = `${curX}px`;
    cursor.style.top  = `${curY}px`;
    requestAnimationFrame(animate);
  };

  animate();

  // Grow on interactive elements
  document.querySelectorAll('a, button, .benefit-card, .stats__card, .testimonial-card, .plan-card').forEach(el => {
    el.addEventListener('mouseenter', () => {
      cursor.style.transform = 'translate(-50%, -50%) scale(1.8)';
      cursor.style.background = 'radial-gradient(circle, rgba(34,255,136,0.12) 0%, transparent 70%)';
    });
    el.addEventListener('mouseleave', () => {
      cursor.style.transform = 'translate(-50%, -50%) scale(1)';
      cursor.style.background = 'radial-gradient(circle, rgba(34,255,136,0.06) 0%, transparent 70%)';
    });
  });
};

/* ============================================================
   PARTICLES CANVAS
   ============================================================ */
const initParticles = () => {
  const canvas = document.getElementById('particles-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let particles = [];
  let animId;

  const resize = () => {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
  };
  resize();
  window.addEventListener('resize', resize, { passive: true });

  // Particle class
  class Particle {
    constructor() {
      this.reset();
    }

    reset() {
      this.x     = Math.random() * canvas.width;
      this.y     = Math.random() * canvas.height;
      this.size  = Math.random() * 2 + 0.5;
      this.speedX = (Math.random() - 0.5) * 0.4;
      this.speedY = (Math.random() - 0.5) * 0.4 - 0.2;
      this.opacity = Math.random() * 0.5 + 0.1;
      this.color  = Math.random() > 0.7
        ? 'rgba(34, 255, 136,'
        : 'rgba(0, 204, 255,';
    }

    update() {
      this.x += this.speedX;
      this.y += this.speedY;
      this.opacity -= 0.0005;

      if (this.opacity <= 0 || this.y < -10 || this.x < -10 || this.x > canvas.width + 10) {
        this.reset();
        this.y = canvas.height + 10;
        this.opacity = Math.random() * 0.4 + 0.1;
      }
    }

    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = `${this.color}${this.opacity})`;
      ctx.fill();
    }
  }

  // Initialize particles
  const PARTICLE_COUNT = window.innerWidth < 768 ? 40 : 80;
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    particles.push(new Particle());
  }

  // Connections between particles
  const drawConnections = () => {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 120) {
          const alpha = (1 - dist / 120) * 0.08;
          ctx.beginPath();
          ctx.strokeStyle = `rgba(34, 255, 136, ${alpha})`;
          ctx.lineWidth = 0.5;
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
        }
      }
    }
  };

  const render = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => {
      p.update();
      p.draw();
    });
    drawConnections();
    animId = requestAnimationFrame(render);
  };

  render();

  // Pause when hero is not visible
  const hero = document.getElementById('hero');
  if (hero) {
    const obs = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) {
        if (!animId) render();
      } else {
        cancelAnimationFrame(animId);
        animId = null;
      }
    });
    obs.observe(hero);
  }
};

/* ============================================================
   PARALLAX BACKGROUND
   ============================================================ */
const initParallax = () => {
  const heroBg = document.querySelector('.hero__bg-img');
  const decos  = document.querySelectorAll('.hero__deco');

  if (!heroBg) return;

  let ticking = false;

  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const scrollY = window.scrollY;
      // Subtle parallax on hero background
      heroBg.style.transform = `translateY(${scrollY * 0.3}px)`;
      // Decoratives move faster
      decos.forEach((deco, i) => {
        const factor = 0.15 + i * 0.05;
        deco.style.transform = `translateY(${scrollY * factor}px)`;
      });
      ticking = false;
    });
  };

  window.addEventListener('scroll', onScroll, { passive: true });
};

/* ============================================================
   MOUSE PARALLAX (Image depth effect)
   ============================================================ */
const initMouseParallax = () => {
  const container = document.querySelector('.about__image-container');
  if (!container || window.matchMedia('(pointer: coarse)').matches) return;

  const img = container.querySelector('.about__image');
  if (!img) return;

  container.addEventListener('mousemove', (e) => {
    const rect = container.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top)  / rect.height - 0.5;

    img.style.transform = `scale(1.03) translate(${x * 10}px, ${y * 6}px)`;
  });

  container.addEventListener('mouseleave', () => {
    img.style.transform = '';
  });
};

/* ============================================================
   MAGNETIC BUTTONS
   ============================================================ */
const initMagneticButtons = () => {
  if (window.matchMedia('(pointer: coarse)').matches) return;

  const buttons = document.querySelectorAll('.btn--primary, .btn--outline');

  buttons.forEach(btn => {
    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width  / 2;
      const y = e.clientY - rect.top  - rect.height / 2;
      const strength = 0.25;

      btn.style.transform = `translate(${x * strength}px, ${y * strength}px)`;
    });

    btn.addEventListener('mouseleave', () => {
      btn.style.transform = '';
    });
  });
};

/* ============================================================
   RIPPLE EFFECT
   ============================================================ */
const initRipple = () => {
  document.querySelectorAll('.btn--ripple').forEach(btn => {
    btn.addEventListener('click', function (e) {
      const ripple = document.createElement('span');
      const rect   = this.getBoundingClientRect();
      const size   = Math.max(rect.width, rect.height) * 2;
      const x = e.clientX - rect.left - size / 2;
      const y = e.clientY - rect.top  - size / 2;

      ripple.classList.add('ripple');
      ripple.style.cssText = `
        width: ${size}px;
        height: ${size}px;
        left: ${x}px;
        top: ${y}px;
      `;
      this.appendChild(ripple);

      ripple.addEventListener('animationend', () => ripple.remove());
    });
  });
};

/* ============================================================
   TYPEWRITER EFFECT
   ============================================================ */
const initTypewriter = () => {
  const target = document.getElementById('typewriter-text');
  if (!target) return;

  const words  = ['transformação.', 'performance.', 'evolução.', 'resultado.'];
  let wordIdx  = 0;
  let charIdx  = 0;
  let deleting = false;
  let paused   = false;

  const cursor = document.createElement('span');
  cursor.classList.add('typewriter-cursor');
  target.parentNode.insertBefore(cursor, target.nextSibling);

  const type = () => {
    if (paused) return;

    const currentWord = words[wordIdx];

    if (!deleting) {
      charIdx++;
      target.textContent = currentWord.slice(0, charIdx);

      if (charIdx === currentWord.length) {
        paused = true;
        setTimeout(() => {
          paused   = false;
          deleting = true;
        }, 2200);
        return;
      }
      setTimeout(type, 80 + Math.random() * 40);
    } else {
      charIdx--;
      target.textContent = currentWord.slice(0, charIdx);

      if (charIdx === 0) {
        deleting = false;
        wordIdx  = (wordIdx + 1) % words.length;
        setTimeout(type, 400);
        return;
      }
      setTimeout(type, 40);
    }
  };

  setTimeout(type, 1000);
};

/* ============================================================
   INIT ALL EFFECTS
   ============================================================ */
const initEffects = () => {
  initCursorGlow();
  initParticles();
  initParallax();
  initMouseParallax();
  initMagneticButtons();
  initRipple();
  initTypewriter();
};

// Run after DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initEffects);
} else {
  initEffects();
}
