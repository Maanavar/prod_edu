// js/pages/home.js
// Homepage-only features: featured jobs, FAQ accordion, testimonials, contact form, marquee, FAQ enhancements

import { mockJobs, hasJobs } from '../core/data-jobs.js';
import { showToast } from '../core/ui.js';

export function initHomePage() {
  // Only run on pages that have home-specific elements
  if (document.getElementById('featured-jobs-container')) {
    initFeaturedJobs();
  }

  if (document.getElementById('faq-accordion') || document.querySelector('.faq__question')) {
    initFAQAccordion();
    enhanceFAQ();
  }

  if (document.getElementById('testimonials-carousel')) {
    initTestimonialsCarousel();
  }

  if (document.getElementById('contact-form')) {
    initContactForm();
  }

  initMarqueeAnimation();
}

// === Featured Jobs ===
function initFeaturedJobs() {
  const container = document.getElementById('featured-jobs-container');

  if (!container) {
    console.log('[Home] Featured jobs container not found');
    return;
  }

  if (!hasJobs()) {
    container.innerHTML = `
      <div class="no-jobs-message" style="grid-column: 1 / -1; text-align: center; padding: var(--space-12);">
        <svg width="64" height="64" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style="margin-bottom: var(--space-4);">
          <path d="M21 21L16.514 16.506L21 21ZM19 10.5C19 15.194 15.194 19 10.5 19C5.806 19 2 15.194 2 10.5C2 5.806 5.806 2 10.5 2C15.194 2 19 5.806 19 10.5Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        <h3 style="margin-bottom: var(--space-2); color: var(--color-text);">No Jobs Available</h3>
        <p style="color: var(--color-text-light); margin-bottom: var(--space-6);">There are currently no teaching positions available.</p>
        <a href="post-job.html" class="btn btn--primary">Be the First to Post a Job</a>
      </div>
    `;
    return;
  }

  const featuredJobs = mockJobs.slice(0, 3);

  container.innerHTML = featuredJobs.map(job => `
    <article class="job-card animate-on-scroll" data-job-id="${job.id}">
      <header class="job-card__header">
        <h3 class="job-card__title">${job.title}</h3>
        <span class="job-card__type">${job.type}</span>
      </header>
      <p class="job-card__company">${job.company} • ${job.location}</p>
      <div class="job-card__details">
        <div class="job-card__detail">
          <span class="job-card__detail-label">Experience</span>
          <span class="job-card__detail-value">${job.experience}</span>
        </div>
        <div class="job-card__detail">
          <span class="job-card__detail-label">Salary</span>
          <span class="job-card__detail-value">${job.salary}</span>
        </div>
      </div>
      <footer class="job-card__footer">
        <a href="job-detail.html?id=${job.id}" class="btn btn--ghost">View details</a>
      </footer>
    </article>
  `).join('');
}

// === FAQ Accordion ===
function initFAQAccordion() {
  const faqItems = document.querySelectorAll('.faq__item');
  if (!faqItems.length) return;

  // Set initial state
  faqItems.forEach(item => {
    const question = item.querySelector('.faq__question');
    const answer = item.querySelector('.faq__answer');
    if (!question || !answer) return;

    // Base ARIA + keyboardability
    item.setAttribute('aria-expanded', 'false');
    question.setAttribute('role', 'button');
    question.setAttribute('tabindex', '0');
    question.setAttribute('aria-expanded', 'false');
    answer.setAttribute('aria-hidden', 'true');

    function toggle() {
      const isOpen = item.getAttribute('aria-expanded') === 'true';

      // Close all
      faqItems.forEach(other => {
        const q = other.querySelector('.faq__question');
        const a = other.querySelector('.faq__answer');
        other.setAttribute('aria-expanded', 'false');
        if (q) q.setAttribute('aria-expanded', 'false');
        if (a) a.setAttribute('aria-hidden', 'true');
      });

      // Open this one (if it was closed)
      if (!isOpen) {
        item.setAttribute('aria-expanded', 'true');
        question.setAttribute('aria-expanded', 'true');
        answer.setAttribute('aria-hidden', 'false');
      }
    }

    question.addEventListener('click', toggle);
    question.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggle();
      }
    });
  });
}


// Extra FAQ enhancements (e.g., icons, subtle animations)
function enhanceFAQ() {
  const questions = document.querySelectorAll('.faq__question');
  questions.forEach(q => {
    if (!q.querySelector('.faq__icon')) {
      const icon = document.createElement('span');
      icon.className = 'faq__icon';
      icon.setAttribute('aria-hidden', 'true');
      icon.innerHTML = '+';
      q.appendChild(icon);
    }
  });
}


// === Testimonials Carousel (track + prev/next) ===
function initTestimonialsCarousel() {
  const track = document.getElementById('testimonials-track');
  const prevBtn = document.getElementById('testimonials-prev');
  const nextBtn = document.getElementById('testimonials-next');

  if (!track) return;

  const slides = Array.from(track.querySelectorAll('.testimonial'));
  if (!slides.length) return;

  let currentIndex = 0;
  let autoInterval;

  function updateCarousel() {
    const translateX = -currentIndex * 100;
    track.style.transform = `translateX(${translateX}%)`;

    slides.forEach((slide, index) => {
      slide.setAttribute('aria-hidden', index !== currentIndex);
    });
  }

  function goNext() {
    currentIndex = (currentIndex + 1) % slides.length;
    updateCarousel();
  }

  function goPrev() {
    currentIndex = (currentIndex - 1 + slides.length) % slides.length;
    updateCarousel();
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      goPrev();
      resetAutoAdvance();
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      goNext();
      resetAutoAdvance();
    });
  }

  function startAutoAdvance() {
    autoInterval = setInterval(goNext, 5000);
  }

  function resetAutoAdvance() {
    if (autoInterval) clearInterval(autoInterval);
    startAutoAdvance();
  }

  // Optional: pause on hover
  [track, prevBtn, nextBtn].forEach(el => {
    if (!el) return;
    el.addEventListener('mouseenter', () => {
      if (autoInterval) clearInterval(autoInterval);
    });
    el.addEventListener('mouseleave', () => {
      startAutoAdvance();
    });
  });

  // Keyboard navigation
  const carousel = document.getElementById('testimonials-carousel');
  if (carousel) {
    carousel.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goPrev();
        resetAutoAdvance();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goNext();
        resetAutoAdvance();
      }
    });
  }

  // Init
  updateCarousel();
  startAutoAdvance();
}


// === Contact Form ===
function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  form.addEventListener('submit', e => {
    e.preventDefault();

    const name = form.querySelector('#contact-name');
    const email = form.querySelector('#contact-email');
    const subject = form.querySelector('#contact-subject');
    const message = form.querySelector('#contact-message');

    let valid = true;
    [name, email, subject, message].forEach(field => {
      if (!field) return;
      const value = field.value.trim();
      if (!value) {
        const label = field.closest('.form__group')?.querySelector('.form__label')?.textContent || 'This field';
        setContactError(field, `${label} is required`);
        valid = false;
      } else {
        clearContactError(field);
      }
    });

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
      setContactError(email, 'Please enter a valid email');
      valid = false;
    }

    if (!valid) return;

    showToast('Your message has been sent!', 'success');
    form.reset();
  });

  const inputs = form.querySelectorAll('input, textarea');
  inputs.forEach(input => {
    input.addEventListener('input', () => clearContactError(input));
  });
}

function setContactError(field, message) {
  const errorEl = document.getElementById(`${field.id}-error`);
  field.classList.add('error');
  if (errorEl) {
    errorEl.textContent = message;
    errorEl.classList.add('show');
  }
}

function clearContactError(field) {
  const errorEl = document.getElementById(`${field.id}-error`);
  field.classList.remove('error');
  if (errorEl) {
    errorEl.classList.remove('show');
  }
}

// === Marquee Animation ===
function initMarqueeAnimation() {
  // Let CSS handle the animation, just add class
  document.querySelectorAll('.clients__marquee').forEach(marquee => {
    marquee.classList.add('marquee--initialized');
  });
}
