// js/main.js
// Central orchestrator for EduHire JS

import { loadAllPartials } from './core/partials.js';
import {
  initThemeToggle,
  initMobileMenu,
  setActiveNavLink,
  initScrollAnimations,
  initSmoothScrolling,
  initScrollProgress,
  initCounters,           
  initLazyLoading,
  initScrollReveal,       
} from './core/layout.js';
import { initToastSystem } from './core/ui.js';
import { initHomePage } from './pages/home.js';
import { initJobsPage } from './pages/jobs.js';
import { initJobDetailPage } from './pages/job-detail.js';
import { initPostJobPage } from './pages/post-job.js';

// Import validation utility to ensure it's available globally if needed
import './core/validation.js';

async function initializeApp() {
  console.log('🚀 EduHire - Teacher Job Platform initializing...');

  console.log('📋 Checking loaded elements:');
  console.log('- Header nav:', document.getElementById('header-nav'));
  console.log('- Featured jobs container:', document.getElementById('featured-jobs-container'));
  console.log('- Footer:', document.querySelector('footer, .footer'));

  try {
    // Group 1: Core UI components (independent, can run in parallel)
    const coreUIInits = [
      initThemeToggle(),
      initMobileMenu(),
      initToastSystem(),
      setActiveNavLink()
    ];

    // Group 2: Behavioral components (independent, can run in parallel)
    const behavioralInits = [
      initScrollAnimations(),
      initSmoothScrolling(),
      initScrollProgress(),
      initLazyLoading(),
      initScrollReveal()
    ];

    // Group 3: Counters (can run independently)
    const counterInits = [
      initCounters()  
      
    ];

    // Execute all independent initializations in parallel
    await Promise.all([
      ...coreUIInits,
      ...behavioralInits,
      ...counterInits
    ]);

    // Page-specific initializations (run sequentially as they depend on DOM)
    // These check for specific elements and return immediately if not found
    initHomePage();
    initJobsPage();
    initJobDetailPage();
    initPostJobPage();

    console.log('✅ EduHire App initialized successfully');
  } catch (error) {
    console.error('❌ Error during initialization:', error);
    // Show user-friendly error message
    if (typeof showToast === 'function') {
      showToast('Failed to initialize application', 'error');
    }
  }
}

async function loadAllPartialsAndThenInit() {
  console.log('🔄 Loading partials...');

  try {
    await loadAllPartials();
  } catch (error) {
    console.error('❌ Critical error in partial loading:', error);
    // Continue with initialization even if partials fail
    console.log('⚠️ Continuing with partial initialization...');
  }

  await initializeApp();
}

// Global error logging (optional)
window.addEventListener('error', e => {
  console.error('Global error:', e.error || e.message);
});

window.addEventListener('unhandledrejection', e => {
  console.error('Unhandled promise rejection:', e.reason);
});

// Start the app when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', loadAllPartialsAndThenInit);
} else {
  loadAllPartialsAndThenInit();
}

console.log('🎯 EduHire main.js loaded');