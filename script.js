const jobsList = document.getElementById('jobsList');
const selectedFiltersContainer = document.getElementById('selectedFilters');
const filterPanel = document.getElementById('filterPanel');
const clearFiltersButton = document.getElementById('clearFilters');
const searchInput = document.getElementById('jobSearch');
const resultCounter = document.getElementById('jobsCount');
const filterCounter = document.getElementById('filtersCount');
const emptyState = document.getElementById('emptyState');
const resetFromEmpty = document.getElementById('resetFromEmpty');
const filterToggle = document.getElementById('filterToggle');
const filterMenu = document.getElementById('filterMenu');
const clearMenuFilters = document.getElementById('clearMenuFilters');

let jobs = [];
let activeFilters = [];
let searchTerm = '';

async function loadJobs() {
  try {
    const response = await fetch('./data.json');
    jobs = await response.json();
    renderJobs();
  } catch (error) {
    jobsList.innerHTML = '<p class="empty-state">Unable to load job data. Please run this project with Live Server.</p>';
  }
}

function getJobTags(job) {
  return [job.role, job.level, ...job.languages, ...job.tools];
}

function jobMatchesSearch(job) {
  const searchableText = [job.company, job.position, job.role, job.level, job.contract, job.location, ...job.languages, ...job.tools].join(' ').toLowerCase();
  return searchableText.includes(searchTerm.toLowerCase());
}

function getFilteredJobs() {
  return jobs.filter(job => {
    const tags = getJobTags(job);
    const matchesFilters = activeFilters.every(filter => tags.includes(filter));
    return matchesFilters && jobMatchesSearch(job);
  });
}

function renderJobs() {
  const filteredJobs = getFilteredJobs();
  jobsList.innerHTML = '';

  filteredJobs.forEach(job => {
    const card = document.createElement('article');
    card.className = `job-card ${job.featured ? 'featured' : ''}`;
    card.innerHTML = `
      <img class="company-logo" src="${job.logo}" alt="${job.company} logo">
      <div class="job-info">
        <div class="company-row">
          <span class="company-name">${job.company}</span>
          ${job.new ? '<span class="badge new">New!</span>' : ''}
          ${job.featured ? '<span class="badge featured">Featured</span>' : ''}
        </div>
        <a href="#" class="position">${job.position}</a>
        <div class="meta">
          <span>${job.postedAt}</span>
          <span>${job.contract}</span>
          <span>${job.location}</span>
        </div>
      </div>
      <div class="job-tags">
        ${getJobTags(job).map(tag => `<button class="tag ${activeFilters.includes(tag) ? 'active' : ''}" type="button" data-tag="${tag}">${tag}</button>`).join('')}
      </div>
    `;
    jobsList.appendChild(card);
  });

  updateFiltersPanel();
  syncFilterMenuButtons();
  updateCounters(filteredJobs.length);
  emptyState.classList.toggle('hidden', filteredJobs.length !== 0);
}

function updateFiltersPanel() {
  filterPanel.classList.toggle('hidden', activeFilters.length === 0);
  selectedFiltersContainer.innerHTML = activeFilters.map(filter => `
    <div class="selected-filter">
      <span>${filter}</span>
      <button class="remove-filter" type="button" aria-label="Remove ${filter}" data-remove="${filter}">×</button>
    </div>
  `).join('');
}

function updateCounters(count) {
  resultCounter.textContent = `${count} ${count === 1 ? 'job' : 'jobs'} found`;
  filterCounter.textContent = `${activeFilters.length} active ${activeFilters.length === 1 ? 'filter' : 'filters'}`;
}

function addFilter(tag) {
  if (!activeFilters.includes(tag)) {
    activeFilters.push(tag);
    renderJobs();
  }
}

function removeFilter(tag) {
  activeFilters = activeFilters.filter(filter => filter !== tag);
  renderJobs();
}

function clearAllFilters() {
  activeFilters = [];
  searchTerm = '';
  searchInput.value = '';
  renderJobs();
}

function toggleFilter(filter) {
  if (!activeFilters.includes(filter)) {
    activeFilters.push(filter);
  } else {
    activeFilters = activeFilters.filter(item => item !== filter);
  }

  renderJobs();
}

function syncFilterMenuButtons() {
  document.querySelectorAll('.filter-menu [data-filter]').forEach(button => {
    button.classList.toggle('active', activeFilters.includes(button.dataset.filter));
  });
}

jobsList.addEventListener('click', event => {
  const tagButton = event.target.closest('[data-tag]');
  if (tagButton) addFilter(tagButton.dataset.tag);
});

selectedFiltersContainer.addEventListener('click', event => {
  const removeButton = event.target.closest('[data-remove]');
  if (removeButton) removeFilter(removeButton.dataset.remove);
});

clearFiltersButton.addEventListener('click', clearAllFilters);
resetFromEmpty.addEventListener('click', clearAllFilters);

searchInput.addEventListener('input', event => {
  searchTerm = event.target.value.trim();
  renderJobs();
});

if (filterToggle && filterMenu) {
  filterToggle.addEventListener('click', () => {
    filterMenu.classList.toggle('open');
  });
}

document.querySelectorAll('.filter-menu [data-filter]').forEach(button => {
  button.addEventListener('click', () => {
    toggleFilter(button.dataset.filter);
  });
});

if (clearMenuFilters) {
  clearMenuFilters.addEventListener('click', () => {
    activeFilters = [];
    renderJobs();
  });
}

document.addEventListener('click', event => {
  if (
    filterMenu &&
    filterToggle &&
    !filterMenu.contains(event.target) &&
    !filterToggle.contains(event.target)
  ) {
    filterMenu.classList.remove('open');
  }
});

loadJobs();
