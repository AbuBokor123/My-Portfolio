/**
 * Portfolio Interactivity Script
 * ------------------------------
 * 1. Dark / Light Theme Toggle (persisted in localStorage)
 * 2. Responsive Mobile Menu Drawer
 * 3. Active Navbar Link Highlighting on Scroll
 * 4. Subtle Scroll-Reveal Animations
 * 5. Contact Form Validation & Feedback
 * 6. Placeholder Demo Link Toast & Dynamic Footer Year
 */

document.addEventListener('DOMContentLoaded', () => {
  initThemeToggle();
  initMobileMenu();
  initHeroRoleRotator();
  initScrollSpy();
  initScrollReveal();
  initContactForm();
  initDemoPlaceholders();
  setCurrentYear();
});

/* ==========================================================================
   1. DARK / LIGHT THEME TOGGLE
   ========================================================================== */
function initThemeToggle() {
  const toggleBtn = document.getElementById('theme-toggle');
  const htmlEl = document.documentElement;

  if (!toggleBtn) return;

  // Keep aria-label accurate for screen readers
  const updateAriaLabel = () => {
    const isDark = htmlEl.classList.contains('dark');
    toggleBtn.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
  };

  updateAriaLabel();

  toggleBtn.addEventListener('click', () => {
    const isNowDark = htmlEl.classList.toggle('dark');
    localStorage.setItem('theme', isNowDark ? 'dark' : 'light');
    updateAriaLabel();
  });
}

/* ==========================================================================
   2. RESPONSIVE MOBILE MENU
   ========================================================================== */
function initMobileMenu() {
  const menuBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  const openIcon = document.getElementById('icon-menu-open');
  const closeIcon = document.getElementById('icon-menu-close');
  const mobileLinks = document.querySelectorAll('.mobile-nav-link');

  if (!menuBtn || !mobileMenu) return;

  const setMenuOpen = (isOpen) => {
    mobileMenu.classList.toggle('is-open', isOpen);
    openIcon?.classList.toggle('hidden', isOpen);
    closeIcon?.classList.toggle('hidden', !isOpen);
    menuBtn.setAttribute('aria-expanded', String(isOpen));
    menuBtn.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
  };

  menuBtn.addEventListener('click', () => {
    const isCurrentlyOpen = mobileMenu.classList.contains('is-open');
    setMenuOpen(!isCurrentlyOpen);
  });

  // Close the drawer automatically when a section link is clicked
  mobileLinks.forEach((link) => {
    link.addEventListener('click', () => setMenuOpen(false));
  });

  // Close the drawer on Escape key
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && mobileMenu.classList.contains('is-open')) {
      setMenuOpen(false);
      menuBtn.focus();
    }
  });
}

/* ==========================================================================
   2B. CLASSIC HERO ROLE TYPEWRITER ANIMATION
   ========================================================================== */
function initHeroRoleRotator() {
  const roleEl = document.getElementById('hero-role-text');
  if (!roleEl) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) return;

  const roles = [
    'Full-Stack Web Developer (Python & Django)',
    'B.Sc. CSE Student @ NEUB',
    'Applied Machine Learning Practitioner',
    'Clean & Maintainable Code Engineer',
  ];

  let roleIndex = 0;
  let charIndex = roles[0].length;
  let isDeleting = false;

  const tick = () => {
    const currentRole = roles[roleIndex];

    if (isDeleting) {
      charIndex -= 1;
      roleEl.textContent = currentRole.slice(0, charIndex);

      if (charIndex === 0) {
        isDeleting = false;
        roleIndex = (roleIndex + 1) % roles.length;
        setTimeout(tick, 350);
        return;
      }

      setTimeout(tick, 24);
    } else {
      charIndex += 1;
      roleEl.textContent = currentRole.slice(0, charIndex);

      if (charIndex === currentRole.length) {
        isDeleting = true;
        setTimeout(tick, 2600);
        return;
      }

      setTimeout(tick, 48);
    }
  };

  // Start cycling after the initial role settles cleanly on load
  setTimeout(() => {
    isDeleting = true;
    tick();
  }, 2800);
}

/* ==========================================================================
   3. ACTIVE NAVBAR LINK HIGHLIGHTING (SCROLL SPY)
   ========================================================================== */
function initScrollSpy() {
  const sections = document.querySelectorAll('main section[id]');
  const navLinks = document.querySelectorAll('.nav-link');

  if (!sections.length || !navLinks.length || !('IntersectionObserver' in window)) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        const activeId = entry.target.getAttribute('id');
        navLinks.forEach((link) => {
          const isMatch = link.getAttribute('href') === `#${activeId}`;
          link.classList.toggle('is-active', isMatch);
        });
      });
    },
    {
      // Trigger when a section occupies the middle band of the viewport
      rootMargin: '-30% 0px -55% 0px',
      threshold: 0,
    }
  );

  sections.forEach((section) => observer.observe(section));
}

/* ==========================================================================
   4. SUBTLE SCROLL REVEAL ANIMATIONS
   ========================================================================== */
function initScrollReveal() {
  const revealElements = document.querySelectorAll('.reveal');
  if (!revealElements.length) return;

  // Immediately reveal all content if IntersectionObserver isn't supported
  if (!('IntersectionObserver' in window)) {
    revealElements.forEach((el) => el.classList.add('is-visible'));
    document.querySelectorAll('.pillar-card').forEach((card) => card.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');

          // Stagger role cards cleanly without adding hover-out delay
          if (entry.target.classList.contains('pillars-grid')) {
            const cards = entry.target.querySelectorAll('.pillar-card');
            cards.forEach((card, index) => {
              setTimeout(() => card.classList.add('is-visible'), index * 130);
            });
          }

          obs.unobserve(entry.target); // Animate once per element
        }
      });
    },
    { threshold: 0.12 }
  );

  revealElements.forEach((el) => observer.observe(el));
}

/* ==========================================================================
   5. CONTACT FORM VALIDATION
   ========================================================================== */
function initContactForm() {
  const form = document.getElementById('contact-form');
  const nameInput = document.getElementById('name');
  const emailInput = document.getElementById('email');
  const messageInput = document.getElementById('message');
  const successBanner = document.getElementById('form-success');

  if (!form || !nameInput || !emailInput || !messageInput) return;

  // Standard email format check
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const showError = (input, errorMessage) => {
    const errorEl = document.getElementById(`${input.id}-error`);
    input.classList.add('input-error');
    input.setAttribute('aria-invalid', 'true');
    if (errorEl) {
      errorEl.textContent = errorMessage;
      errorEl.classList.add('is-visible');
    }
  };

  const clearError = (input) => {
    const errorEl = document.getElementById(`${input.id}-error`);
    input.classList.remove('input-error');
    input.removeAttribute('aria-invalid');
    if (errorEl) {
      errorEl.textContent = '';
      errorEl.classList.remove('is-visible');
    }
  };

  const validateField = (input) => {
    const value = input.value.trim();

    if (input === nameInput) {
      if (value.length < 2) {
        showError(input, 'Please enter your name (at least 2 characters).');
        return false;
      }
    }

    if (input === emailInput) {
      if (!emailPattern.test(value)) {
        showError(input, 'Please enter a valid email address.');
        return false;
      }
    }

    if (input === messageInput) {
      if (value.length < 10) {
        showError(input, 'Please enter a message of at least 10 characters.');
        return false;
      }
    }

    clearError(input);
    return true;
  };

  // Clear field errors live as the user types
  [nameInput, emailInput, messageInput].forEach((input) => {
    input.addEventListener('input', () => {
      if (input.classList.contains('input-error')) {
        validateField(input);
      }
    });
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    successBanner?.classList.remove('is-visible');

    const isNameValid = validateField(nameInput);
    const isEmailValid = validateField(emailInput);
    const isMessageValid = validateField(messageInput);

    if (!isNameValid || !isEmailValid || !isMessageValid) {
      // Focus the first invalid field for smooth keyboard accessibility
      const firstInvalid = [nameInput, emailInput, messageInput].find((el) =>
        el.classList.contains('input-error')
      );
      firstInvalid?.focus();
      return;
    }

    // Show confirmation state and reset the form
    if (successBanner) {
      successBanner.classList.add('is-visible');
    }
    form.reset();
  });
}

/* ==========================================================================
   6. PLACEHOLDER LIVE DEMO TOAST & FOOTER YEAR
   ========================================================================== */
function initDemoPlaceholders() {
  const demoLinks = document.querySelectorAll('[data-demo-placeholder]');
  const toast = document.getElementById('demo-toast');

  if (!demoLinks.length || !toast) return;

  let toastTimer = null;

  demoLinks.forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      const projectName = link.getAttribute('data-demo-placeholder');
      toast.textContent = `Live demo link placeholder for "${projectName}" — replace href in index.html.`;
      toast.classList.add('is-visible');

      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => {
        toast.classList.remove('is-visible');
      }, 3500);
    });
  });
}

function setCurrentYear() {
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
}
