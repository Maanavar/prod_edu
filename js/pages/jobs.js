// js/pages/jobs.js
// Jobs listing: filters, search, pagination, sorting

import { mockJobs, getSubjectFromTitle, checkExperience } from '../core/data-jobs.js';
import { showToast } from '../core/ui.js';

let currentPage = 1;
const jobsPerPage = 6;
let filteredJobs = [...mockJobs];

export function initJobsPage() {
  const jobsContainer = document.getElementById('jobs-container');
  if (!jobsContainer) return; // Not on jobs page

  console.log('[Jobs] Initializing jobs page');

  // start with all jobs
  filteredJobs = [...mockJobs];

  initJobFilters();
  initJobSearch();
  initJobSorting();
  initJobPagination();

  // initial render via pagination
  updatePagination();
}

// === Jobs Page Functions ===
function initJobFilters() {
  const filterForm = document.getElementById('job-filters');
  if (!filterForm) return;

  filterForm.addEventListener(
    'change',
    debounce(() => {
      filterJobs();
    }, 300)
  );

  const clearBtn = document.getElementById('clear-filters');
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      filterForm.reset();
      const searchInput = document.getElementById('search-input');
      if (searchInput) searchInput.value = '';
      filterJobs();
      showToast('Filters cleared', 'info');
    });
  }

  const resetEmptyStateBtn = document.getElementById('reset-filters');
  if (resetEmptyStateBtn) {
    resetEmptyStateBtn.addEventListener('click', () => {
      filterForm.reset();
      const searchInput = document.getElementById('search-input');
      if (searchInput) searchInput.value = '';
      filterJobs();
      showToast('Filters reset', 'info');
    });
  }
}

function initJobSearch() {
  const searchForm = document.getElementById('search-form');
  const searchInput = document.getElementById('search-input');

  if (searchForm && searchInput) {
    searchForm.addEventListener('submit', e => {
      e.preventDefault();
      filterJobs();
    });

    searchInput.addEventListener(
      'input',
      debounce(() => {
        filterJobs();
      }, 300)
    );
  }
}

function initJobPagination() {
  const prevBtn = document.getElementById('prev-page');
  const nextBtn = document.getElementById('next-page');

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      if (currentPage > 1) {
        goToPage(currentPage - 1);
      }
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      const totalPages = Math.ceil(filteredJobs.length / jobsPerPage);
      if (currentPage < totalPages) {
        goToPage(currentPage + 1);
      }
    });
  }
}

function initJobSorting() {
  const sortSelect = document.getElementById('sort-by');
  if (!sortSelect) return;

  sortSelect.addEventListener('change', () => {
    const sortBy = sortSelect.value || 'newest';
    sortJobs(sortBy);
    currentPage = 1;
    updatePagination();
  });
}

function filterJobs() {
  const currentSort = document.getElementById('sort-by')?.value || 'newest';
  filteredJobs = getFilteredJobs();
  sortJobs(currentSort);
  currentPage = 1;
  updatePagination();
}

function getFilteredJobs() {
  const locationFilter = document.getElementById('filter-location')?.value || '';
  const typeFilter = document.getElementById('filter-type')?.value || '';
  const subjectFilter = document.getElementById('filter-subject')?.value || '';
  const experienceFilter = document.getElementById('filter-experience')?.value || '';
  const searchTerm = document.getElementById('search-input')?.value.toLowerCase() || '';

  return mockJobs.filter(job => {
    if (locationFilter && !job.location.toLowerCase().includes(locationFilter.toLowerCase())) {
      return false;
    }
    if (typeFilter && job.type !== typeFilter) {
      return false;
    }
    if (subjectFilter) {
      const jobSubject = getSubjectFromTitle(job.title);
      if (jobSubject !== subjectFilter) {
        return false;
      }
    }
    if (experienceFilter && !checkExperience(job.experience, experienceFilter)) {
      return false;
    }
    if (searchTerm) {
      const searchable = `${job.title} ${job.company} ${job.location} ${job.description}`.toLowerCase();
      if (!searchable.includes(searchTerm)) {
        return false;
      }
    }
    return true;
  });
}

function sortJobs(sortBy) {
  if (!filteredJobs.length) return;

  const jobsCopy = [...filteredJobs];

  switch (sortBy) {
    case 'salary-high': // Salary: High to Low
      jobsCopy.sort((a, b) => extractMinSalary(b.salary) - extractMinSalary(a.salary));
      break;
    case 'salary-low': // Salary: Low to High
      jobsCopy.sort((a, b) => extractMinSalary(a.salary) - extractMinSalary(b.salary));
      break;
    case 'oldest':
      // Assuming current array order is newest -> oldest, reverse it
      jobsCopy.reverse();
      break;
    case 'relevance':
    case 'newest':
    default:
      // For static mock data, treat as default order
      break;
  }

  filteredJobs = jobsCopy;
}

function extractMinSalary(salaryText) {
  const match = salaryText.match(/(\d[\d,]*)/);
  if (!match) return 0;
  return parseInt(match[1].replace(/,/g, ''), 10);
}

function updatePagination() {
  const prevBtn = document.getElementById('prev-page');
  const nextBtn = document.getElementById('next-page');
  const pagesContainer = document.getElementById('pagination-pages');

  if (!prevBtn || !nextBtn || !pagesContainer) return;

  const totalPages = Math.ceil(filteredJobs.length / jobsPerPage);

  prevBtn.disabled = currentPage === 1;
  nextBtn.disabled = currentPage === totalPages || totalPages === 0;

  pagesContainer.innerHTML = '';

  if (totalPages > 0) {
    for (let i = 1; i <= totalPages; i++) {
      const button = document.createElement('button');
      button.className = 'pagination__button';
      button.textContent = i;
      if (i === currentPage) {
        button.classList.add('pagination__button--active');
        button.setAttribute('aria-current', 'page');
      }
      button.addEventListener('click', () => {
        goToPage(i);
      });
      pagesContainer.appendChild(button);
    }
  }

  renderJobsForPage();
}

function goToPage(page) {
  currentPage = page;
  updatePagination();
}

function renderJobsForPage() {
  const start = (currentPage - 1) * jobsPerPage;
  const end = start + jobsPerPage;
  const jobsToRender = filteredJobs.slice(start, end);
  renderJobs(jobsToRender);
  updateJobCount(jobsToRender.length);
}

function renderJobs(jobs) {
  const container = document.getElementById('jobs-container');
  const emptyState = document.getElementById('no-results');

  if (!container) return;

  if (!jobs.length) {
    container.innerHTML = '';
    if (emptyState) {
      emptyState.style.display = 'block';
    }
    return;
  }

  if (emptyState) {
    emptyState.style.display = 'none';
  }

  container.innerHTML = jobs
    .map(
      job => `
    <article class="job-card" data-job-id="${job.id}">
      <header class="job-card__header">
        <h2 class="job-card__title">
          <a href="job-detail.html?id=${job.id}">
            ${job.title}
          </a>
        </h2>
        <p class="job-card__company">${job.company} • ${job.location}</p>
      </header>
      <div class="job-card__meta">
        <span class="job-card__tag">${job.type}</span>
        <span class="job-card__tag">${job.experience}</span>
        <span class="job-card__tag job-card__tag--salary">${job.salary}</span>
      </div>
      <footer class="job-card__footer">
        <a href="job-detail.html?id=${job.id}" class="btn btn--ghost">View details</a>
      </footer>
    </article>
  `
    )
    .join('');
}

function updateJobCount(shownOnPage) {
  const shownEl = document.getElementById('jobs-shown');
  const totalEl = document.getElementById('jobs-total');

  if (totalEl) {
    totalEl.textContent = filteredJobs.length.toString();   // instead of mockJobs.length
  }

  if (shownEl) {
    shownEl.textContent = shownOnPage.toString();           // number on this page
  }
}


// === Small utility: debounce ===
function debounce(fn, wait) {
  let timeout;
  return (...args) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => fn(...args), wait);
  };
}
