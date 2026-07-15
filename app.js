const header = document.querySelector('[data-header]');
const nav = document.querySelector('[data-nav]');
const toggle = document.querySelector('[data-nav-toggle]');

const onScroll = () => {
  header.classList.toggle('is-scrolled', window.scrollY > 24);
};

window.addEventListener('scroll', onScroll);
onScroll();

toggle?.addEventListener('click', () => {
  const isOpen = nav.classList.toggle('is-open');

  toggle.classList.toggle('is-open', isOpen);
  toggle.setAttribute('aria-expanded', String(isOpen));
});

document.querySelectorAll('.nav a').forEach((link) => {
  link.addEventListener('click', () => {
    nav.classList.remove('is-open');
    toggle?.classList.remove('is-open');
    toggle?.setAttribute('aria-expanded', 'false');
  });
});

const revealItems = document.querySelectorAll('.reveal');

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;

    entry.target.classList.add('is-visible');
    observer.unobserve(entry.target);
  });
}, {
  threshold: 0.12
});

revealItems.forEach((item) => observer.observe(item));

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
        (window.innerHeight - rect.top) / (window.innerHeight + rect.height);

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

const requestParallaxUpdate = () => {
  if (!ticking) {
    requestAnimationFrame(updateParallax);
    ticking = true;
  }
};

window.addEventListener('scroll', requestParallaxUpdate);
window.addEventListener('resize', requestParallaxUpdate);

requestParallaxUpdate();

const contactModal = document.querySelector('[data-contact-modal]');
const openContact = document.querySelector('[data-open-contact]');
const closeContactButtons = document.querySelectorAll('[data-close-contact]');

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
  if (event.key === 'Escape') closeContactModal();
});

const interestSelect = document.querySelector('[data-interest-select]');
const ventureNameField = document.querySelector('[data-venture-name]');

interestSelect?.addEventListener('change', () => {
  const shouldShow = interestSelect.value === 'New Venture Idea';

  if (ventureNameField) {
    ventureNameField.hidden = !shouldShow;
  }
});

const contactForm = document.querySelector('[data-contact-form]');
const formSuccess = document.querySelector('[data-form-success]');
const submitButton = contactForm?.querySelector('.contact-submit');

const validateContactForm = () => {
  if (!contactForm || !submitButton) return;

  const fields = contactForm.querySelectorAll('input, select, textarea');

  fields.forEach((field) => {
    const isCheckbox = field.type === 'checkbox';

    if (isCheckbox) return;

    if (field.value.trim() && field.checkValidity()) {
      field.classList.add('is-valid');
    } else {
      field.classList.remove('is-valid');
    }
  });

  submitButton.disabled = !contactForm.checkValidity();
};

contactForm?.addEventListener('input', validateContactForm);
contactForm?.addEventListener('change', validateContactForm);

contactForm?.addEventListener('submit', (event) => {
  event.preventDefault();

  contactForm.classList.add('was-submitted');

  if (!contactForm.checkValidity()) {
    contactForm.reportValidity();
    validateContactForm();
    return;
  }

  formSuccess.hidden = false;

  setTimeout(() => {
    formSuccess.hidden = true;
    contactForm.reset();
    contactForm.classList.remove('was-submitted');

    contactForm
      .querySelectorAll('.is-valid')
      .forEach((field) => field.classList.remove('is-valid'));

    if (ventureNameField) {
      ventureNameField.hidden = true;
    }

    validateContactForm();
  }, 2800);
});

validateContactForm();