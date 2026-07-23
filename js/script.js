/**
 * script.js – Lógica Principal
 * Loader, Formulários, IMC, Toast, Modal, WhatsApp, Footer Year
 */

'use strict';

/* ============================================================
   LOADER
   ============================================================ */
const initLoader = () => {
  const loader = document.getElementById('loader');
  if (!loader) return;

  // Hide loader after assets load
  const hideLoader = () => {
    loader.classList.add('hidden');
    setTimeout(() => {
      loader.style.display = 'none';
      document.body.style.overflow = '';
    }, 700);
  };

  // Block scroll during load
  document.body.style.overflow = 'hidden';

  if (document.readyState === 'complete') {
    setTimeout(hideLoader, 1200);
  } else {
    window.addEventListener('load', () => {
      setTimeout(hideLoader, 800);
    });
  }

  // Failsafe: hide after 4s no matter what
  setTimeout(hideLoader, 4000);
};

/* ============================================================
   TOAST NOTIFICATION SYSTEM
   ============================================================ */
const Toast = (() => {
  const container = document.getElementById('toast-container');

  const show = (message, type = 'info', duration = 4000) => {
    if (!container) return;

    const iconMap = {
      success: '✅',
      error:   '❌',
      info:    '💡',
    };

    const toast = document.createElement('div');
    toast.classList.add('toast', `toast--${type}`);
    toast.innerHTML = `
      <span class="toast__icon" aria-hidden="true">${iconMap[type] || '💡'}</span>
      <span class="toast__message">${message}</span>
      <button class="toast__close" aria-label="Fechar notificação">×</button>
    `;

    container.appendChild(toast);

    const remove = () => {
      toast.classList.add('removing');
      toast.addEventListener('animationend', () => toast.remove(), { once: true });
    };

    toast.querySelector('.toast__close').addEventListener('click', remove);
    setTimeout(remove, duration);

    return toast;
  };

  return { show };
})();

/* ============================================================
   MODAL SYSTEM
   ============================================================ */
const Modal = (() => {
  const modal   = document.getElementById('modal');
  const body    = document.getElementById('modal-body');
  const closeBtn= document.getElementById('modal-close');
  const overlay = document.getElementById('modal-overlay');

  if (!modal) return { open: () => {}, close: () => {} };

  const open = (content) => {
    if (body) body.innerHTML = content;
    modal.removeAttribute('hidden');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    closeBtn?.focus();
  };

  const close = () => {
    modal.setAttribute('hidden', '');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  closeBtn?.addEventListener('click', close);
  overlay?.addEventListener('click', close);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.hasAttribute('hidden')) close();
  });

  return { open, close };
})();

/* ============================================================
   PHONE MASK
   ============================================================ */
const applyPhoneMask = (input) => {
  if (!input) return;

  const format = (value) => {
    // Remove non-digits
    const digits = value.replace(/\D/g, '').slice(0, 11);
    if (digits.length === 0) return '';
    if (digits.length <= 2)  return `(${digits}`;
    if (digits.length <= 7)  return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
    if (digits.length <= 10) return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  };

  input.addEventListener('input', () => {
    const prev  = input.value;
    const formatted = format(input.value);
    input.value = formatted;
  });

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Backspace') {
      // Let browser handle, reformat on input event
    }
  });
};

/* ============================================================
   FORM VALIDATION
   ============================================================ */
const validate = {
  required: (value) => value.trim().length > 0,
  email: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()),
  phone: (value) => value.replace(/\D/g, '').length >= 10,
  minLength: (value, min) => value.trim().length >= min,
};

const showError = (input, message) => {
  input.classList.add('error');
  input.classList.remove('success');
  const errorEl = document.getElementById(`${input.id}-error`);
  if (errorEl) {
    errorEl.textContent = message;
    errorEl.classList.add('visible');
  }
};

const showSuccess = (input) => {
  input.classList.remove('error');
  input.classList.add('success');
  const errorEl = document.getElementById(`${input.id}-error`);
  if (errorEl) {
    errorEl.textContent = '';
    errorEl.classList.remove('visible');
  }
};

const clearError = (input) => {
  input.classList.remove('error', 'success');
  const errorEl = document.getElementById(`${input.id}-error`);
  if (errorEl) {
    errorEl.textContent = '';
    errorEl.classList.remove('visible');
  }
};

/* ============================================================
   CONTACT FORM
   ============================================================ */
const initContactForm = () => {
  const form = document.getElementById('contact-form');
  if (!form) return;

  const nameInput  = document.getElementById('contact-name');
  const emailInput = document.getElementById('contact-email');
  const phoneInput = document.getElementById('contact-phone');
  const submitBtn  = document.getElementById('contact-submit');

  // Apply phone mask
  applyPhoneMask(phoneInput);

  // Real-time validation feedback
  [nameInput, emailInput, phoneInput].forEach(input => {
    if (!input) return;
    input.addEventListener('blur', () => validateField(input));
    input.addEventListener('input', () => {
      if (input.classList.contains('error')) validateField(input);
    });
  });

  const validateField = (input) => {
    if (!input) return false;
    const value = input.value;

    if (input.id === 'contact-name') {
      if (!validate.required(value)) {
        showError(input, 'Por favor, informe seu nome completo.');
        return false;
      }
      if (!validate.minLength(value, 3)) {
        showError(input, 'Nome muito curto.');
        return false;
      }
    }

    if (input.id === 'contact-email') {
      if (!validate.required(value)) {
        showError(input, 'Por favor, informe seu e-mail.');
        return false;
      }
      if (!validate.email(value)) {
        showError(input, 'E-mail inválido. Ex: seu@email.com');
        return false;
      }
    }

    if (input.id === 'contact-phone') {
      if (!validate.required(value)) {
        showError(input, 'Por favor, informe seu WhatsApp.');
        return false;
      }
      if (!validate.phone(value)) {
        showError(input, 'Número inválido. Ex: (11) 99999-9999');
        return false;
      }
    }

    showSuccess(input);
    return true;
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const nameOk  = validateField(nameInput);
    const emailOk = validateField(emailInput);
    const phoneOk = validateField(phoneInput);

    if (!nameOk || !emailOk || !phoneOk) {
      Toast.show('Por favor, corrija os campos indicados.', 'error');
      return;
    }

    // Simulate submission
    const btnText = submitBtn.querySelector('span');
    const btnOriginal = btnText?.textContent;
    if (btnText) btnText.textContent = 'Enviando...';
    submitBtn.disabled = true;

    await new Promise(resolve => setTimeout(resolve, 1800));

    // Success
    if (btnText) btnText.textContent = btnOriginal || 'Agendar';
    submitBtn.disabled = false;
    form.reset();
    [nameInput, emailInput, phoneInput].forEach(clearError);

    Toast.show('🎉 Mensagem enviada! Rodrigo entrará em contato em breve.', 'success', 6000);

    // Open confirmation modal
    Modal.open(`
      <div style="text-align: center; padding: 1rem;">
        <div style="font-size: 4rem; margin-bottom: 1rem;">🎯</div>
        <h3 style="font-family: 'Montserrat', sans-serif; font-size: 1.5rem; font-weight: 800; margin-bottom: 0.75rem;">
          Avaliação Agendada!
        </h3>
        <p style="color: rgba(255,255,255,0.7); line-height: 1.8; margin-bottom: 1.5rem;">
          Ótimo! Rodrigo irá analisar seu perfil e entrar em contato em até <strong style="color: #22FF88;">24 horas</strong> para confirmar sua avaliação gratuita.
        </p>
        <a
          href="https://wa.me/5511999999999?text=Olá%20Rodrigo!%20Acabei%20de%20preencher%20o%20formulário%20no%20site."
          target="_blank"
          rel="noopener noreferrer"
          style="display:inline-flex;align-items:center;gap:0.5rem;background:linear-gradient(135deg,#25D366,#128C7E);color:#fff;padding:0.875rem 2rem;border-radius:999px;font-weight:700;font-size:0.9rem;text-decoration:none;"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
          Confirmar via WhatsApp
        </a>
      </div>
    `);
  });
};

/* ============================================================
   IMC CALCULATOR
   ============================================================ */
const initIMC = () => {
  const form      = document.getElementById('imc-form');
  const resultEl  = document.getElementById('imc-result');
  const valueEl   = document.getElementById('imc-value');
  const catEl     = document.getElementById('imc-category');
  const barFillEl = document.getElementById('imc-bar-fill');
  const adviceEl  = document.getElementById('imc-advice');

  if (!form) return;

  const weightInput = document.getElementById('imc-weight');
  const heightInput = document.getElementById('imc-height');

  applyPhoneMask; // Not needed for IMC, just for reference

  const getIMCCategory = (imc) => {
    if (imc < 18.5) return {
      label: 'Abaixo do Peso',
      color: '#00CCFF',
      barWidth: `${(imc / 40) * 100}%`,
      advice: 'Seu IMC indica que você está abaixo do peso ideal. Um programa de ganho de massa muscular saudável pode ser muito benéfico para você.'
    };
    if (imc < 25) return {
      label: 'Peso Normal ✓',
      color: '#22FF88',
      barWidth: `${(imc / 40) * 100}%`,
      advice: 'Parabéns! Seu peso está na faixa saudável. Manter uma rotina de exercícios e alimentação equilibrada é fundamental para continuar assim.'
    };
    if (imc < 30) return {
      label: 'Sobrepeso',
      color: '#FFB800',
      barWidth: `${(imc / 40) * 100}%`,
      advice: 'Seu IMC indica sobrepeso. Com um programa de treinamento adequado e orientação nutricional, você pode alcançar o peso ideal de forma saudável.'
    };
    if (imc < 35) return {
      label: 'Obesidade Grau I',
      color: '#FF6B35',
      barWidth: `${Math.min((imc / 40) * 100, 90)}%`,
      advice: 'É importante iniciar um programa de emagrecimento supervisionado. Com o método certo, você pode transformar sua saúde e qualidade de vida.'
    };
    return {
      label: 'Obesidade Grau II+',
      color: '#FF4D4D',
      barWidth: '95%',
      advice: 'Recomendo fortemente uma consulta para elaborarmos um plano seguro e eficaz, com acompanhamento médico conjunto quando necessário.'
    };
  };

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const weight = parseFloat(weightInput.value);
    const heightCm = parseFloat(heightInput.value);

    // Validate
    let valid = true;

    if (!weight || weight < 30 || weight > 300) {
      showError(weightInput, 'Peso inválido (30–300 kg)');
      valid = false;
    } else {
      showSuccess(weightInput);
    }

    if (!heightCm || heightCm < 100 || heightCm > 250) {
      showError(heightInput, 'Altura inválida (100–250 cm)');
      valid = false;
    } else {
      showSuccess(heightInput);
    }

    if (!valid) return;

    const heightM = heightCm / 100;
    const imc     = weight / (heightM * heightM);
    const rounded = imc.toFixed(1);
    const cat     = getIMCCategory(imc);

    // Show result
    resultEl.removeAttribute('hidden');
    valueEl.textContent    = rounded;
    valueEl.style.color    = cat.color;
    catEl.textContent      = cat.label;
    catEl.style.color      = cat.color;
    barFillEl.style.width  = '0%';
    barFillEl.style.background = cat.color;
    adviceEl.textContent   = cat.advice;

    // Animate bar
    requestAnimationFrame(() => {
      setTimeout(() => {
        barFillEl.style.width = cat.barWidth;
      }, 100);
    });

    // Scroll to result
    resultEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

    // Suggest plan
    setTimeout(() => {
      Toast.show(`IMC calculado: ${rounded} – ${cat.label}. Clique em um plano para iniciar!`, 'info', 6000);
    }, 1000);
  });
};

/* ============================================================
   FOOTER YEAR
   ============================================================ */
const initFooterYear = () => {
  const el = document.getElementById('footer-year');
  if (el) el.textContent = new Date().getFullYear();
};

/* ============================================================
   LAZY LOADING IMAGES
   ============================================================ */
const initLazyLoad = () => {
  if ('loading' in HTMLImageElement.prototype) {
    // Native lazy loading supported – already set in HTML
    return;
  }

  // Fallback for older browsers
  const imgs = document.querySelectorAll('img[loading="lazy"]');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const img = entry.target;
        img.src = img.dataset.src || img.src;
        observer.unobserve(img);
      }
    });
  });
  imgs.forEach(img => observer.observe(img));
};

/* ============================================================
   WHATSAPP FLOAT PULSE
   ============================================================ */
const initWhatsappFloat = () => {
  const float = document.getElementById('whatsapp-float');
  if (!float) return;

  // Add pulse ring
  const ring = document.createElement('span');
  ring.style.cssText = `
    position: absolute;
    inset: -4px;
    border-radius: 50%;
    border: 2px solid rgba(37,211,102,0.5);
    animation: glow-pulse 2s ease-in-out infinite;
    pointer-events: none;
  `;
  float.style.position = 'fixed';
  float.appendChild(ring);
};

/* ============================================================
   KEYBOARD NAVIGATION HELPER
   ============================================================ */
const initKeyboardNav = () => {
  // Skip to content link
  const skipLink = document.createElement('a');
  skipLink.href = '#main-content';
  skipLink.textContent = 'Pular para o conteúdo principal';
  skipLink.className = 'skip-link';
  skipLink.style.cssText = `
    position: fixed;
    top: -100%;
    left: 50%;
    transform: translateX(-50%);
    background: var(--color-neon);
    color: var(--color-black);
    padding: 0.75rem 1.5rem;
    border-radius: 0 0 0.5rem 0.5rem;
    font-weight: 700;
    z-index: 9999;
    transition: top 0.3s;
  `;

  skipLink.addEventListener('focus', () => { skipLink.style.top = '0'; });
  skipLink.addEventListener('blur',  () => { skipLink.style.top = '-100%'; });

  document.body.prepend(skipLink);
};

/* ============================================================
   PERFORMANCE: Passive event listeners already applied
   ============================================================ */

/* ============================================================
   MAIN INIT
   ============================================================ */
const init = () => {
  initLoader();
  initContactForm();
  initIMC();
  initFooterYear();
  initLazyLoad();
  initWhatsappFloat();
  initKeyboardNav();
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
