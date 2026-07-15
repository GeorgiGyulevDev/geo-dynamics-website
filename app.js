const header = document.querySelector('[data-header]');
const nav = document.querySelector('[data-nav]');
const toggle = document.querySelector('[data-nav-toggle]');

/* =========================================================
   HEADER
========================================================= */

const onScroll = () => {
  header?.classList.toggle('is-scrolled', window.scrollY > 24);
};

window.addEventListener('scroll', onScroll);
onScroll();

/* =========================================================
   MOBILE NAVIGATION
========================================================= */

toggle?.addEventListener('click', () => {
  if (!nav) return;

  const isOpen = nav.classList.toggle('is-open');

  toggle.classList.toggle('is-open', isOpen);
  toggle.setAttribute('aria-expanded', String(isOpen));
});

document.querySelectorAll('.nav a').forEach((link) => {
  link.addEventListener('click', () => {
    nav?.classList.remove('is-open');
    toggle?.classList.remove('is-open');
    toggle?.setAttribute('aria-expanded', 'false');
  });
});

/* =========================================================
   REVEAL ANIMATIONS
========================================================= */

const revealItems = document.querySelectorAll('.reveal');

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    },
    {
      threshold: 0.12
    }
  );

  revealItems.forEach((item) => observer.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add('is-visible'));
}

/* =========================================================
   PARALLAX
========================================================= */

const parallaxLayers = document.querySelectorAll('[data-parallax]');

let mouseX = 0;
let mouseY = 0;
let ticking = false;

window.addEventListener('mousemove', (event) => {
  mouseX = (event.clientX / window.innerWidth - 0.5) * 2;
  mouseY = (event.clientY / window.innerHeight - 0.5) * 2;

  requestParallaxUpdate();
});

const updateParallax = () => {
  const scrollY = window.scrollY;

  parallaxLayers.forEach((layer) => {
    const type = layer.dataset.parallax;
    const section = layer.closest('section');

    if (!section) return;

    const rect = section.getBoundingClientRect();

    if (type === 'hero') {
      const scrollMove = scrollY * 0.32;
      const mouseMoveX = mouseX * 18;
      const mouseMoveY = mouseY * 12;

      layer.style.transform = `
        translate3d(${mouseMoveX}px, ${scrollMove + mouseMoveY}px, 0)
        scale(1.12)
      `;
    }

    if (type === 'cta') {
      const sectionProgress =
        (window.innerHeight - rect.top) /
        (window.innerHeight + rect.height);

      const clamped = Math.max(0, Math.min(1, sectionProgress));
      const scrollMove = (clamped - 0.5) * 90;
      const mouseMoveX = mouseX * 14;
      const mouseMoveY = mouseY * 10;

      layer.style.transform = `
        translate3d(${mouseMoveX}px, ${scrollMove + mouseMoveY}px, 0)
        scale(1.14)
      `;
    }
  });

  ticking = false;
};

function requestParallaxUpdate() {
  if (ticking) return;

  requestAnimationFrame(updateParallax);
  ticking = true;
}

window.addEventListener('scroll', requestParallaxUpdate);
window.addEventListener('resize', requestParallaxUpdate);

requestParallaxUpdate();

/* =========================================================
   CONTACT MODAL
========================================================= */

const contactModal = document.querySelector('[data-contact-modal]');
const openContact = document.querySelector('[data-open-contact]');
const closeContactButtons = document.querySelectorAll(
  '[data-close-contact]'
);

const openContactModal = () => {
  contactModal?.classList.add('is-open');
  contactModal?.setAttribute('aria-hidden', 'false');
  document.body.classList.add('modal-open');
};

const closeContactModal = () => {
  contactModal?.classList.remove('is-open');
  contactModal?.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('modal-open');
};

openContact?.addEventListener('click', openContactModal);

closeContactButtons.forEach((button) => {
  button.addEventListener('click', closeContactModal);
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    closeContactModal();
  }
});

/* =========================================================
   CONDITIONAL VENTURE FIELD
========================================================= */

const interestSelect = document.querySelector(
  '[data-interest-select]'
);

const ventureNameField = document.querySelector(
  '[data-venture-name]'
);

interestSelect?.addEventListener('change', () => {
  const shouldShow =
    interestSelect.value === 'New Venture Idea' ||
    interestSelect.value === 'Current Venture - Other';

  if (ventureNameField) {
    ventureNameField.hidden = !shouldShow;
  }
});

/* =========================================================
   CONTACT FORM VALIDATION
========================================================= */

const contactForm = document.querySelector('[data-contact-form]');
const formSuccess = document.querySelector('[data-form-success]');
const formError = document.querySelector('[data-form-error]');
const submitButton = contactForm?.querySelector('.contact-submit');

const validateContactForm = () => {
  if (!contactForm || !submitButton) return;

  const fields = contactForm.querySelectorAll(
    'input, select, textarea'
  );

  fields.forEach((field) => {
    const isCheckbox = field.type === 'checkbox';
    const isHidden = field.type === 'hidden';

    if (isCheckbox || isHidden) return;

    const hasValue = field.value.trim().length > 0;
    const isValid = field.checkValidity();

    field.classList.toggle('is-valid', hasValue && isValid);
  });

  submitButton.disabled = !contactForm.checkValidity();
};

contactForm?.addEventListener('input', validateContactForm);
contactForm?.addEventListener('change', validateContactForm);

/* =========================================================
   FAQ FORM
========================================================= */

const faqForm = document.querySelector('[data-faq-form]');
const faqSuccess = document.querySelector('[data-faq-success]');
const faqError = document.querySelector('[data-faq-error]');

/* =========================================================
   GENERIC FORMSPREE SUBMISSION
========================================================= */

const connectFormspreeForm = ({
  form,
  successElement,
  errorElement,
  resetCallback
}) => {
  if (!form) return;

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    form.classList.add('was-submitted');

    if (!form.checkValidity()) {
      form.reportValidity();
      validateContactForm();
      return;
    }

    const button = form.querySelector('button[type="submit"]');

    if (!button) return;

    const originalButtonContent = button.innerHTML;

    successElement?.setAttribute('hidden', '');
    errorElement?.setAttribute('hidden', '');

    button.disabled = true;
    button.innerHTML = 'Sending...';

    try {
      const response = await fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: {
          Accept: 'application/json'
        }
      });

      if (!response.ok) {
        const responseData = await response.json().catch(() => null);

        throw new Error(
          responseData?.error ||
          `Formspree returned status ${response.status}`
        );
      }

      form.reset();
      form.classList.remove('was-submitted');

      form
        .querySelectorAll('.is-valid')
        .forEach((field) => {
          field.classList.remove('is-valid');
        });

      resetCallback?.();

      successElement?.removeAttribute('hidden');

      setTimeout(() => {
        successElement?.setAttribute('hidden', '');
      }, 5000);
    } catch (error) {
      console.error('Form submission error:', error);

      errorElement?.removeAttribute('hidden');
    } finally {
      button.innerHTML = originalButtonContent;
      button.disabled = false;

      validateContactForm();
    }
  });
};

/* =========================================================
   INITIALIZE CONTACT FORM
========================================================= */

connectFormspreeForm({
  form: contactForm,
  successElement: formSuccess,
  errorElement: formError,
  resetCallback: () => {
    if (ventureNameField) {
      ventureNameField.hidden = true;
    }
  }
});

/* =========================================================
   INITIALIZE FAQ FORM
========================================================= */

connectFormspreeForm({
  form: faqForm,
  successElement: faqSuccess,
  errorElement: faqError
});

/* =========================================================
   INITIAL VALIDATION
========================================================= */

validateContactForm();