// js/core/validation.js
// Consolidated validation utilities for the entire application

// Validation Rules
export const ValidationRules = {
  // Email validation
  email: (value) => {
    if (!value) return { isValid: false, message: 'Email is required' };
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const isValid = emailRegex.test(value);
    return {
      isValid,
      message: isValid ? '' : 'Please enter a valid email address'
    };
  },

  // Phone validation (Indian numbers)
  phone: (value) => {
    if (!value) return { isValid: false, message: 'Phone number is required' };
    
    // Clean the phone number
    let cleanPhone = value.replace(/[\s\-\(\)]/g, '');
    
    // Remove country code if present
    if (cleanPhone.startsWith('+91')) {
      cleanPhone = cleanPhone.substring(3);
    } else if (cleanPhone.startsWith('91')) {
      cleanPhone = cleanPhone.substring(2);
    } else if (cleanPhone.startsWith('0')) {
      cleanPhone = cleanPhone.substring(1);
    }

    // Validate the cleaned 10-digit number
    const isValid = /^[6-9][0-9]{9}$/.test(cleanPhone);
    return {
      isValid,
      message: isValid ? '' : 'Please enter a valid 10-digit Indian phone number'
    };
  },

  // Required field validation
  required: (value, fieldName = 'This field') => {
    const isValid = value && value.trim().length > 0;
    return {
      isValid,
      message: isValid ? '' : `${fieldName} is required`
    };
  },

  // Minimum length validation
  minLength: (value, min, fieldName = 'This field') => {
    const isValid = value && value.length >= min;
    return {
      isValid,
      message: isValid ? '' : `${fieldName} must be at least ${min} characters`
    };
  },

  // Maximum length validation
  maxLength: (value, max, fieldName = 'This field') => {
    const isValid = !value || value.length <= max;
    return {
      isValid,
      message: isValid ? '' : `${fieldName} must not exceed ${max} characters`
    };
  },

  // Word count validation
  wordCount: (value, minWords, maxWords, fieldName = 'This field') => {
    const words = value ? value.trim().split(/\s+/).filter(Boolean).length : 0;
    const isValid = words >= minWords && words <= maxWords;
    
    let message = '';
    if (words < minWords) {
      message = `${fieldName} must be at least ${minWords} words (currently ${words})`;
    } else if (words > maxWords) {
      message = `${fieldName} must not exceed ${maxWords} words (currently ${words})`;
    }

    return { isValid, message };
  },

  // Letters and spaces only (for names, cities, etc.)
  lettersSpacesOnly: (value, fieldName = 'This field') => {
    if (!value) return { isValid: true, message: '' };
    const isValid = /^[A-Za-z\s.]+$/.test(value);
    return {
      isValid,
      message: isValid ? '' : `${fieldName} can only contain letters, spaces, and dots`
    };
  },

  // Contains letters (not just numbers)
  hasLettersNotOnlyDigits: (value, fieldName = 'This field') => {
    if (!value) return { isValid: true, message: '' };
    const hasLetter = /[A-Za-z]/.test(value);
    const onlyDigits = /^[0-9\s]+$/.test(value);
    const isValid = hasLetter && !onlyDigits;
    return {
      isValid,
      message: isValid ? '' : `${fieldName} should include letters, not just numbers`
    };
  },

  // Numeric range validation
  numberRange: (value, min, max, fieldName = 'This field') => {
    const num = parseInt(value, 10);
    const isValid = !isNaN(num) && num >= min && num <= max;
    return {
      isValid,
      message: isValid ? '' : `${fieldName} must be between ${min} and ${max}`
    };
  },

  // Positive integer validation
  positiveInteger: (value, fieldName = 'This field') => {
    const num = parseInt(value, 10);
    const isValid = Number.isInteger(num) && num > 0;
    return {
      isValid,
      message: isValid ? '' : `${fieldName} must be a whole number greater than 0`
    };
  },

  // Date range validation (with invalid-date guard)
  dateRange: (value, minDate, maxDate, fieldName = 'This field') => {
    if (!value) return { isValid: true, message: '' };

    const selected = new Date(value + 'T00:00:00');
    if (Number.isNaN(selected.getTime())) {
      return {
        isValid: false,
        message: `${fieldName} is not a valid date`
      };
    }

    const min = minDate ? new Date(minDate + 'T00:00:00') : null;
    const max = maxDate ? new Date(maxDate + 'T00:00:00') : null;

    let isValid = true;
    let message = '';

    if (min && selected < min) {
      isValid = false;
      message = `${fieldName} cannot be earlier than ${min.toLocaleDateString()}`;
    } else if (max && selected > max) {
      isValid = false;
      message = `${fieldName} cannot be later than ${max.toLocaleDateString()}`;
    }

    return { isValid, message };
  },

  // Salary range validation
  // - Minimum is required and must be >= 10,000
  // - Maximum is OPTIONAL, but if present must be a valid number and >= min
  salaryRange: (minValue, maxValue) => {
    const errors = [];

    const hasMin = typeof minValue === 'string'
      ? minValue.trim() !== ''
      : minValue != null;

    const hasMax = typeof maxValue === 'string'
      ? maxValue.trim() !== ''
      : maxValue != null;

    let min = null;
    let max = null;

    // Minimum salary is required and must be at least 10,000
    if (!hasMin) {
      errors.push('Minimum salary should be at least ₹10,000');
    } else {
      min = parseInt(minValue, 10);
      if (!Number.isFinite(min) || min < 10000) {
        errors.push('Minimum salary should be at least ₹10,000');
      }
    }

    // Maximum salary is optional, but if present it must be valid and >= min
    if (hasMax) {
      max = parseInt(maxValue, 10);
      if (!Number.isFinite(max)) {
        errors.push('Maximum salary must be a valid number');
      } else if (min !== null && Number.isFinite(min) && max < min) {
        errors.push('Maximum salary should be greater than or equal to minimum salary');
      }
    }

    return {
      isValid: errors.length === 0,
      message: errors.join(' ')
    };
  }
};

// Field-specific validation configurations
export const FieldValidations = {
  // School information validations
  schoolName: (value) => ValidationRules.required(value, 'School name'),

  schoolAddress: (value) => {
    const required = ValidationRules.required(value, 'School address');
    if (!required.isValid) return required;
    
    const minLength = ValidationRules.minLength(value, 10, 'School address');
    if (!minLength.isValid) return minLength;
    
    const hasLetters = ValidationRules.hasLettersNotOnlyDigits(value, 'School address');
    return hasLetters;
  },

  schoolCity: (value) => {
    const required = ValidationRules.required(value, 'City');
    if (!required.isValid) return required;

    const lettersOnly = ValidationRules.lettersSpacesOnly(value, 'City');
    if (!lettersOnly.isValid) return lettersOnly;
    
    return ValidationRules.minLength(value, 3, 'City');
  },

  // Job information validations
  jobTitle: (value) => {
    const required = ValidationRules.required(value, 'Job title');
    if (!required.isValid) return required;
    
    const lettersOnly = ValidationRules.lettersSpacesOnly(value, 'Job title');
    if (!lettersOnly.isValid) return lettersOnly;
    
    return ValidationRules.minLength(value, 3, 'Job title');
  },

  vacancies: (value) => {
    const required = ValidationRules.required(value, 'Number of vacancies');
    if (!required.isValid) return required;

    return ValidationRules.positiveInteger(value, 'Number of vacancies');
  },

  applicationDeadline: (value) => {
    // Application deadline must be from today up to 60 days ahead
    const today = new Date();
    const minDate = today.toISOString().split('T')[0];

    const maxDateObj = new Date(today);
    maxDateObj.setDate(maxDateObj.getDate() + 60);
    const maxDate = maxDateObj.toISOString().split('T')[0];

    return ValidationRules.dateRange(value, minDate, maxDate, 'Application deadline');
  },

  // Contact information validations
  contactName: (value) => {
    const required = ValidationRules.required(value, 'Contact name');
    if (!required.isValid) return required;
    
    const lettersOnly = ValidationRules.lettersSpacesOnly(value, 'Contact name');
    if (!lettersOnly.isValid) return lettersOnly;
    
    return ValidationRules.minLength(value, 3, 'Contact name');
  },

  contactPosition: (value) => {
    const required = ValidationRules.required(value, 'Position');
    if (!required.isValid) return required;
    
    const lettersOnly = ValidationRules.lettersSpacesOnly(value, 'Position');
    if (!lettersOnly.isValid) return lettersOnly;
    
    return ValidationRules.minLength(value, 3, 'Position');
  },

  contactEmail: (value) => ValidationRules.email(value),
  contactPhone: (value) => ValidationRules.phone(value),

  // Content validations
  jobDescription: (value) =>
    ValidationRules.wordCount(value, 100, 400, 'Job description'),

  requirements: (value) =>
    ValidationRules.wordCount(value, 50, 300, 'Requirements'),
};

// Main validation function
export function validateField(field, customRules = null) {
  if (!field) return { isValid: true, message: '' };

  const fieldName = field.getAttribute('name') || field.id;
  const value = field.value || '';

  let rule = customRules;

  // If no custom rule passed in, try to use FieldValidations map
  if (!rule && FieldValidations[fieldName]) {
    rule = FieldValidations[fieldName];
  }

  // If we have a rule (function or array of functions), apply it
  if (rule) {
    if (typeof rule === 'function') {
      return rule(value, field);
    }

    if (Array.isArray(rule)) {
      for (const fn of rule) {
        const result = fn(value, field);
        if (!result.isValid) return result;
      }
      return { isValid: true, message: '' };
    }
  }

  // Fallback: if field is required but no specific rule, use generic required()
  if (field.hasAttribute('required')) {
    return ValidationRules.required(value, field.dataset.label || fieldName);
  }

  return { isValid: true, message: '' };
}

// Validate a whole form
export function validateForm(form, fieldConfigs = {}) {
  if (!form) return { isValid: true, errors: [] };

  const errors = [];
  let isValid = true;

  // Validate all fields that have [data-validate] or [required]
  const requiredFields = form.querySelectorAll('[data-validate], [required]');
  
  requiredFields.forEach((field) => {
    const fieldName = field.getAttribute('name') || field.id;
    const customRule = fieldConfigs[fieldName];
    const result = validateField(field, customRule);
    
    if (!result.isValid) {
      isValid = false;
      errors.push({ field, message: result.message });
    }
  });

  // Also validate fields that are in fieldConfigs but not [required]
  Object.keys(fieldConfigs).forEach((fieldName) => {
    const field =
      form.querySelector(`[name="${fieldName}"]`) ||
      document.getElementById(fieldName);

    if (field && !field.hasAttribute('required')) {
      const result = validateField(field, fieldConfigs[fieldName]);
      if (!result.isValid) {
        isValid = false;
        errors.push({ field, message: result.message });
      }
    }
  });

  return { isValid, errors };
}

// Utility function to count words
export function countWords(text) {
  return text ? text.trim().split(/\s+/).filter(Boolean).length : 0;
}

// Salary validation helper
export function validateSalaryRange(minField, maxField) {
  const minValue = minField?.value || '';
  const maxValue = maxField?.value || '';
  return ValidationRules.salaryRange(minValue, maxValue);
}
