// js/core/ui.js
// Toast system + form validation helpers (now using validation utility)

import { ValidationRules, validateField } from './validation.js';

// === Toast System ===
export function initToastSystem() {
  if (!document.getElementById('toast-container')) {
    const toastContainer = document.createElement('div');
    toastContainer.id = 'toast-container';
    toastContainer.className = 'toast-container';
    document.body.appendChild(toastContainer);
  }
}

export function showToast(message, type = 'info', duration = 3000) {
  const toastContainer = document.getElementById('toast-container');
  if (!toastContainer) return null;

  const toast = document.createElement('div');
  toast.className = `toast toast--${type}`;
  toast.setAttribute('role', 'alert');
  toast.setAttribute('aria-live', 'polite');

  const icon = type === 'success' ? '✓' : type === 'error' ? '✕' : 'ℹ';

  toast.innerHTML = `
    <div class="toast__icon">${icon}</div>
    <div class="toast__message">${message}</div>
    <button class="toast__close" aria-label="Close notification">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M6 6L18 18" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    </button>
  `;

  toastContainer.appendChild(toast);

  requestAnimationFrame(() => {
    toast.classList.add('toast--show');
  });

  const closeBtn = toast.querySelector('.toast__close');
  closeBtn.addEventListener('click', () => {
    hideToast(toast);
  });

  if (duration > 0) {
    setTimeout(() => {
      hideToast(toast);
    }, duration);
  }

  return toast;
}

export function hideToast(toast) {
  toast.classList.remove('toast--show');
  toast.classList.add('toast--hide');

  setTimeout(() => {
    if (toast.parentNode) {
      toast.parentNode.removeChild(toast);
    }
  }, 300);
}

// === Form Error Helpers ===
export function showError(field, message) {
  const errorElement = document.getElementById(`${field.id}-error`);
  const group = field.closest('.form-group, .form__group');

  field.classList.add('error');
  field.classList.add('animate-error');
  if (group) {
    group.classList.add('has-error');
  }

  if (errorElement) {
    errorElement.textContent = message;
    errorElement.classList.add('show');
  }

  setTimeout(() => {
    field.classList.remove('animate-error');
  }, 500);
}

export function clearError(field) {
  const errorElement = document.getElementById(`${field.id}-error`);
  const group = field.closest('.form-group, .form__group');

  field.classList.remove('error');
  if (group) {
    group.classList.remove('has-error');
  }

  if (errorElement) {
    // hide + clear text so nothing remains visible
    errorElement.classList.remove('show');
    errorElement.textContent = '';
  }
}

// Generic validators (now using validation utility)
export function validateEmail(field) {
  const result = ValidationRules.email(field.value);
  if (!result.isValid) {
    showError(field, result.message);
    return false;
  }
  clearError(field);
  return true;
}

export function validatePhone(field) {
  const result = ValidationRules.phone(field.value);
  if (!result.isValid) {
    showError(field, result.message);
    return false;
  }
  clearError(field);
  return true;
}

// Generic field validation using new utility
export function validateFormField(field) {
  const result = validateField(field);
  if (!result.isValid) {
    showError(field, result.message);
    return false;
  }
  clearError(field);
  return true;
}
