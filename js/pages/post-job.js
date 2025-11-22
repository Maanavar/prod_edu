// js/pages/post-job.js
// Post Job form: multi-step flow, strict validation, word counters, accessible modal
// Now using centralized validation utility

import { showToast, showError, clearError } from '../core/ui.js';
import { validateField, validateSalaryRange as validateSalaryRangeUtil, FieldValidations, countWords } from '../core/validation.js';

let currentFormStep = 1;
let formSections = [];
let progressSteps = [];
let lastFocusedElement = null;

// === Entry point ===
export function initPostJobPage() {
  const form = document.getElementById('post-job-form');
  if (!form) return; // not on post-job page

  const successModal = document.getElementById('success-modal');
  const modalClose = document.getElementById('modal-close');

  setupMultiStepForm();
  setupValidation(form);
  setupSalaryValidation();
  setupApplicationDeadlineLimits();
  setupWordCounters();
  setupSuccessModal(successModal, modalClose);

  form.addEventListener('submit', e => {
    e.preventDefault();
    if (validatePostJobForm()) {
      submitJobPosting();
    }
  });

  console.log('[PostJob] Page initialized');
}

// =========================
// Multi-step flow
// =========================

function setupMultiStepForm() {
  formSections = Array.from(document.querySelectorAll('.form-section'));
  progressSteps = Array.from(document.querySelectorAll('.progress-step'));

  const nextBtns = document.querySelectorAll('.btn-next');
  const prevBtns = document.querySelectorAll('.btn-prev');

  if (!formSections.length) return;

  nextBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const currentSection = btn.closest('.form-section');
      if (!currentSection) return;

      // validate required fields in current step using centralized validation
      const requiredFields = currentSection.querySelectorAll(
        'input[required], select[required], textarea[required]'
      );
      let valid = true;
      requiredFields.forEach(field => {
        if (!validatePostJobField(field)) valid = false;
      });
      if (!valid) return;

      const index = formSections.indexOf(currentSection);
      const nextStep = index + 2; // sections are 0-based, steps are 1-based
      showFormStep(nextStep);
    });
  });

  prevBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      showFormStep(currentFormStep - 1);
    });
  });

  showFormStep(currentFormStep);
}

function showFormStep(step) {
  if (!formSections.length) return;

  const maxStep = formSections.length;
  currentFormStep = Math.max(1, Math.min(step, maxStep));

  formSections.forEach((section, idx) => {
    const isActive = idx === currentFormStep - 1;

    if (isActive) {
      section.classList.add('active');
      section.classList.add('form-section--animating');
      setTimeout(() => {
        section.classList.remove('form-section--animating');
      }, 250);
    } else {
      section.classList.remove('active');
      section.classList.remove('form-section--animating');
    }
  });

  progressSteps.forEach((stepEl, idx) => {
    const s = idx + 1;
    stepEl.classList.toggle('active', s === currentFormStep);
    stepEl.classList.toggle('completed', s < currentFormStep);
  });

  if (currentFormStep === maxStep) {
    updateReviewSummary();
  }

  const card = document.querySelector('.post-job-card');
  if (card) {
    card.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

function updateReviewSummary() {
  const form = document.getElementById('post-job-form');
  if (!form) return;

  const schoolSummary = document.getElementById('review-school');
  const jobSummary = document.getElementById('review-job');
  const descSummary = document.getElementById('review-description');
  const contactSummary = document.getElementById('review-contact');

  const getVal = id => form.querySelector(`#${id}`)?.value.trim() || '';

  if (schoolSummary) {
    schoolSummary.innerHTML = `
      <strong>${getVal('school-name') || '—'}</strong><br>
      ${getVal('school-address') || ''}<br>
      ${getVal('school-city') || ''} ${
        getVal('school-district') ? '• ' + getVal('school-district') : ''
      }
    `;
  }

  if (jobSummary) {
    const min = getVal('salary-min');
    const max = getVal('salary-max');
    const salaryText = min && max ? `₹${min} - ₹${max}` : '—';

    jobSummary.innerHTML = `
      <strong>${getVal('job-title') || '—'}</strong><br>
      ${getVal('job-type') || ''} • ${getVal('subject') || ''} • ${
        getVal('grade-level') || ''
      }<br>
      Experience: ${getVal('experience') || '—'} • Vacancies: ${
        getVal('vacancies') || '—'
      }<br>
      Salary: ${salaryText}
    `;
  }

  if (descSummary) {
    descSummary.innerHTML = `
      <strong>Description</strong><br>
      ${getVal('job-description') || '—'}<br><br>
      <strong>Requirements</strong><br>
      ${getVal('requirements') || '—'}<br><br>
      <strong>Benefits</strong><br>
      ${getVal('benefits') || '—'}
    `;
  }

  if (contactSummary) {
    contactSummary.innerHTML = `
      <strong>${getVal('contact-name') || '—'}</strong> • ${
      getVal('contact-position') || ''
    }<br>
      ${getVal('contact-email') || ''}<br>
      ${getVal('contact-phone') || ''}
    `;
  }
}

// =========================
// Field-level validation (using centralized utility)
// =========================

function setupValidation(form) {
  const fields = form.querySelectorAll(
    'input[required], select[required], textarea[required]'
  );

  fields.forEach(field => {
    const runValidation = () => {
      validatePostJobField(field);
    };

    // Always validate on blur (classic UX)
    field.addEventListener('blur', runValidation);

    // Live validation while user is interacting
    if (
      field.tagName === 'SELECT' ||
      field.type === 'checkbox' ||
      field.type === 'radio'
    ) {
      // For selects/checkboxes/radios, use `change`
      field.addEventListener('change', runValidation);
    } else {
      // For text/email/number/textarea, use `input`
      field.addEventListener('input', runValidation);
    }
  });

  // Special case: terms checkbox error should disappear as soon as it’s checked
  const terms = document.getElementById('terms-agreement');
  if (terms) {
    terms.addEventListener('change', () => {
      if (terms.checked) {
        clearError(terms);
      }
    });
  }
}

function validatePostJobForm() {
  const form = document.getElementById('post-job-form');
  if (!form) return false;

  let valid = true;
  const requiredFields = form.querySelectorAll('input[required], select[required], textarea[required]');

  requiredFields.forEach(field => {
    if (!validatePostJobField(field)) valid = false;
  });

  // Validate salary range
  const salaryValid = checkSalaryRange();
  if (!salaryValid) valid = false;

  const terms = document.getElementById('terms-agreement');
  if (terms && !terms.checked) {
    showError(terms, 'You must agree to the terms before posting.');
    valid = false;
  }

  return valid;
}

function validatePostJobField(field) {
  if (!field) return true;

  // Use centralized validation utility
  const result = validateField(field);
  
  if (!result.isValid) {
    showError(field, result.message);
    return false;
  }

  clearError(field);
  return true;
}

// =========================
// Salary validation (using centralized utility)
// =========================

function setupSalaryValidation() {
  const salaryMin = document.getElementById('salary-min');
  const salaryMax = document.getElementById('salary-max');
  if (!salaryMin || !salaryMax) return;

  const handler = () => checkSalaryRange();
  salaryMin.addEventListener('input', handler);
  salaryMax.addEventListener('input', handler);
}

// Renamed to avoid conflict with imported function
function checkSalaryRange() {
  const salaryMin = document.getElementById('salary-min');
  const salaryMax = document.getElementById('salary-max');
  const salaryError = document.getElementById('salary-error');
  if (!salaryMin || !salaryMax) return true;

  const result = validateSalaryRangeUtil(salaryMin, salaryMax);

  if (!result.isValid) {
    if (salaryError) {
      salaryError.textContent = result.message;
      salaryError.style.display = 'block';
    }
    showError(salaryMin, result.message);
    return false;
  }

  if (salaryError) {
    salaryError.textContent = '';
    salaryError.style.display = '';
  }
  clearError(salaryMin);
  clearError(salaryMax);
  return true;
}

// =========================
// Application deadline (today…+60 days)
// =========================

function setupApplicationDeadlineLimits() {
  const deadlineInput = document.getElementById('application-deadline');
  if (!deadlineInput) return;

  const today = new Date();
  const maxDate = new Date();
  maxDate.setDate(today.getDate() + 60);

  const toISO = d => d.toISOString().split('T')[0];

  deadlineInput.min = toISO(today);
  deadlineInput.max = toISO(maxDate);
}

// =========================
// Word counters (Description & Requirements)
// =========================

function setupWordCounters() {
  const desc = document.getElementById('job-description');
  const req = document.getElementById('requirements');

  if (desc) attachWordCounter(desc, 100, 400);
  if (req) attachWordCounter(req, 50, 300);
}

function attachWordCounter(textarea, minWords, maxWords) {
  const counter = document.createElement('div');
  counter.className = 'form-help form-help--counter';
  counter.dataset.minWords = String(minWords);
  counter.dataset.maxWords = String(maxWords);

  textarea.insertAdjacentElement('afterend', counter);

  const update = () => {
    const words = countWords(textarea.value);
    let text = `${words} / ${maxWords} words`;

    if (words < minWords) {
      text += ` (min ${minWords})`;
      counter.classList.add('form-help--counter-warning');
      counter.classList.remove('form-help--counter-ok', 'form-help--counter-max');
    } else if (words > maxWords) {
      text += ` (over max)`;
      counter.classList.add('form-help--counter-max');
      counter.classList.remove('form-help--counter-ok', 'form-help--counter-warning');
    } else {
      counter.classList.add('form-help--counter-ok');
      counter.classList.remove('form-help--counter-warning', 'form-help--counter-max');
    }

    counter.textContent = text;
  };

  textarea.addEventListener('input', update);
  update();
}

// =========================
// Success modal (accessible)
// =========================

function setupSuccessModal(successModal, modalClose) {
  if (!successModal) return;

  const overlay = successModal.querySelector('.modal__overlay');

  const handleKeydown = e => {
    if (successModal.getAttribute('aria-hidden') === 'true') return;

    if (e.key === 'Escape') {
      closeModal(successModal, handleKeydown);
    } else if (e.key === 'Tab') {
      trapFocus(e, successModal);
    }
  };

  if (modalClose) {
    modalClose.addEventListener('click', () => {
      closeModal(successModal, handleKeydown);
    });
  }

  if (overlay) {
    overlay.addEventListener('click', e => {
      if (e.target === overlay) {
        closeModal(successModal, handleKeydown);
      }
    });
  }

  successModal._keyHandler = handleKeydown;
}

function openModal(modal) {
  if (!modal) return;

  lastFocusedElement = document.activeElement;

  modal.setAttribute('aria-hidden', 'false');
  modal.classList.add('modal--open');

  const focusable = getFocusableElements(modal);
  if (focusable.length) {
    focusable[0].focus();
  }

  if (modal._keyHandler) {
    document.addEventListener('keydown', modal._keyHandler);
  }
}

function closeModal(modal, keyHandler) {
  if (!modal) return;

  modal.setAttribute('aria-hidden', 'true');
  modal.classList.remove('modal--open');

  if (keyHandler) {
    document.removeEventListener('keydown', keyHandler);
  }

  if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
    lastFocusedElement.focus();
  }
}

function getFocusableElements(container) {
  return Array.from(
    container.querySelectorAll(
      'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'
    )
  );
}

function trapFocus(e, modal) {
  const focusable = getFocusableElements(modal);
  if (!focusable.length) return;

  const first = focusable[0];
  const last = focusable[focusable.length - 1];

  if (e.shiftKey) {
    if (document.activeElement === first) {
      e.preventDefault();
      last.focus();
    }
  } else {
    if (document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }
}

// =========================
// Submit (fake async)
// =========================

function submitJobPosting() {
  const form = document.getElementById('post-job-form');
  const submitBtn = document.getElementById('submit-job');
  const successModal = document.getElementById('success-modal');

  if (!form || !submitBtn) return;

  const btnText = submitBtn.querySelector('.btn__text');
  const btnLoading = submitBtn.querySelector('.btn__loading');

  submitBtn.disabled = true;
  submitBtn.classList.add('btn--loading');
  if (btnText) btnText.style.display = 'none';
  if (btnLoading) btnLoading.style.display = 'inline-flex';

  // Simulated async call
  setTimeout(() => {
    submitBtn.disabled = false;
    submitBtn.classList.remove('btn--loading');
    if (btnText) btnText.style.display = '';
    if (btnLoading) btnLoading.style.display = 'none';

    form.reset();
    currentFormStep = 1;
    showFormStep(1);

    if (successModal) {
      openModal(successModal);
    }

    showToast('Job posted successfully!', 'success');
  }, 900);
}