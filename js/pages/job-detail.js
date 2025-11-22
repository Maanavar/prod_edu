// js/pages/job-detail.js
// Job detail page: load job by ID, apply, save, share

import { findJobById } from '../core/data-jobs.js';
import { showToast } from '../core/ui.js';

export function initJobDetailPage() {
  // More specific check for job detail page
  const jobDetailMain = document.querySelector('.job-detail-main');
  const jobTitle = document.getElementById('job-title');
  
  // Only run on actual job detail pages
  if (!jobDetailMain || !jobTitle) {
    console.log('[JobDetail] Not on job detail page, skipping initialization');
    return;
  }

  const params = new URLSearchParams(window.location.search);
  const jobId = params.get('id');

  // Validate job ID
  if (!jobId) {
    showJobNotFoundError('No job ID provided in URL');
    return;
  }

  const job = findJobById(jobId);
  if (!job) {
    showJobNotFoundError(`Job with ID "${jobId}" not found`);
    return;
  }

  populateJobDetail(job);
  initJobDetailInteractions(job);
}

function showJobNotFoundError(message) {
  console.warn('[JobDetail]', message);
  
  // Show user-friendly error message
  showToast('Job not found. Redirecting to jobs page...', 'error');
  
  // Update UI to show error state
  const container = document.querySelector('.job-detail-main');
  if (container) {
    container.innerHTML = `
      <div class="error-state" style="text-align: center; padding: var(--space-16);">
        <svg width="64" height="64" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style="margin-bottom: var(--space-6); color: var(--color-gray-400);">
          <path d="M21 21L16.514 16.506L21 21ZM19 10.5C19 15.194 15.194 19 10.5 19C5.806 19 2 15.194 2 10.5C2 5.806 5.806 2 10.5 2C15.194 2 19 5.806 19 10.5Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        <h2 style="margin-bottom: var(--space-4); color: var(--color-text);">Job Not Found</h2>
        <p style="margin-bottom: var(--space-6); color: var(--color-text-light);">The job you're looking for doesn't exist or has been removed.</p>
        <div style="display: flex; gap: var(--space-4); justify-content: center; flex-wrap: wrap;">
          <a href="jobs.html" class="btn btn--primary">Browse All Jobs</a>
          <a href="index.html" class="btn btn--secondary">Return Home</a>
        </div>
      </div>
    `;
  }
  
  // Optional: Redirect after delay
  setTimeout(() => {
    window.location.href = 'jobs.html';
  }, 5000);
}

function populateJobDetail(job) {
  const jobTitle = document.getElementById('job-title');
  const jobCompany = document.getElementById('job-company');
  const jobLocation = document.getElementById('job-location');
  const jobType = document.getElementById('job-type');
  const jobSalary = document.getElementById('job-salary');
  const jobExperience = document.getElementById('job-experience');
  const jobDescription = document.getElementById('job-description');
  const jobRequirements = document.getElementById('job-requirements');
  const jobBenefits = document.getElementById('job-benefits');
  const breadcrumbCurrent = document.getElementById('breadcrumb-current');

  // Safe element population with fallbacks
  try {
    if (jobTitle) jobTitle.textContent = job.title || 'Untitled Position';
    if (jobCompany) jobCompany.textContent = job.company || 'Unknown School';
    if (jobLocation) jobLocation.textContent = job.location || 'Location not specified';
    if (jobType) jobType.textContent = job.type || 'Full-time';
    if (jobSalary) jobSalary.textContent = job.salary || 'Salary not specified';
    if (jobExperience) jobExperience.textContent = job.experience || 'Experience not specified';
    if (jobDescription) jobDescription.textContent = job.description || 'No description available.';

    if (jobRequirements) {
      jobRequirements.innerHTML = (job.requirements || ['No requirements listed'])
        .map(req => `<li>${req}</li>`)
        .join('');
    }

    if (jobBenefits) {
      jobBenefits.innerHTML = (job.benefits || ['No benefits listed'])
        .map(benefit => `<li>${benefit}</li>`)
        .join('');
    }

    if (breadcrumbCurrent) {
      breadcrumbCurrent.textContent = job.title || 'Job Details';
    }
  } catch (error) {
    console.error('[JobDetail] Error populating job details:', error);
    showToast('Error loading job details', 'error');
  }
}

function initJobDetailInteractions(job) {
  // Apply button - fixed selector
  const applyBtn = document.querySelector('a[href="#apply"]');
  if (applyBtn) {
    applyBtn.addEventListener('click', (e) => {
      console.log('Apply button clicked for job:', job.title);
    });
  }

  // Save job
  const saveJobBtn = document.getElementById('save-job');
  if (saveJobBtn) {
    try {
      const savedJobs = JSON.parse(localStorage.getItem('savedJobs') || '[]');
      const isSaved = savedJobs.includes(job.id);
      if (isSaved) {
        saveJobBtn.classList.add('saved');
        saveJobBtn.innerHTML = `
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
            <path d="M19 21L12 16L5 21V5C5 4.46957 5.21071 3.96086 5.58579 3.58579C5.96086 3.21071 6.46957 3 7 3H17C17.5304 3 18.0391 3.21071 18.4142 3.58579C18.7893 3.96086 19 4.46957 19 5V21Z"/>
          </svg>
          Saved
        `;
      }

      saveJobBtn.addEventListener('click', function () {
        try {
          const savedJobsLocal = JSON.parse(localStorage.getItem('savedJobs') || '[]');
          const alreadySaved = savedJobsLocal.includes(job.id);

          if (alreadySaved) {
            const index = savedJobsLocal.indexOf(job.id);
            savedJobsLocal.splice(index, 1);
            this.classList.remove('saved');
            this.innerHTML = `
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M19 21L12 16L5 21V5C5 4.46957 5.21071 3.96086 5.58579 3.58579C5.96086 3.21071 6.46957 3 7 3H17C17.5304 3 18.0391 3.21071 18.4142 3.58579C18.7893 3.96086 19 4.46957 19 5V21Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
              Save Job
            `;
            showToast('Job removed from saved jobs', 'info');
          } else {
            savedJobsLocal.push(job.id);
            this.classList.add('saved');
            this.innerHTML = `
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
                <path d="M19 21L12 16L5 21V5C5 4.46957 5.21071 3.96086 5.58579 3.58579C5.96086 3.21071 6.46957 3 7 3H17C17.5304 3 18.0391 3.21071 18.4142 3.58579C18.7893 3.96086 19 4.46957 19 5V21Z"/>
              </svg>
              Saved
            `;
            showToast('Job saved successfully', 'success');
          }

          localStorage.setItem('savedJobs', JSON.stringify(savedJobsLocal));
        } catch (error) {
          console.error('[JobDetail] Error saving job:', error);
          showToast('Error saving job', 'error');
        }
      });
    } catch (error) {
      console.error('[JobDetail] Error initializing save job:', error);
    }
  }

  // Share job
  const shareJobBtn = document.getElementById('share-job');
  if (shareJobBtn) {
    shareJobBtn.addEventListener('click', () => {
      try {
        if (navigator.share) {
          navigator.share({
            title: `${job.title} - ${job.company}`,
            text: job.description,
            url: window.location.href,
          }).catch(err => {
            console.log('Share cancelled:', err);
          });
        } else if (navigator.clipboard) {
          navigator.clipboard.writeText(window.location.href).then(() => {
            showToast('Link copied to clipboard', 'success');
          }).catch(err => {
            console.error('Clipboard error:', err);
            showToast('Failed to copy link', 'error');
          });
        } else {
          showToast('Sharing is not supported in this browser', 'info');
        }
      } catch (error) {
        console.error('[JobDetail] Error sharing job:', error);
        showToast('Error sharing job', 'error');
      }
    });
  }
}