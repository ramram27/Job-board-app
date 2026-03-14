function getLogoColor(logo) {
  const colors = ["teal", "indigo", "coral", "accent", "purple", "green"];
  const index =
    ((logo.charCodeAt(0) || 0) + (logo.charCodeAt(1) || 0)) % colors.length;
  return colors[index];
}

function renderCard(job, viewMode = "list") {
  const tags = (job.tags || [])
    .map((s) => `<span class="tag">${s}</span>`)
    .join("");
  const lc = getLogoColor(job.logo || "XX");
  return `<article class="job-card ${viewMode === "grid" ? "grid-view" : "list-view"}" data-id="${job.id}" role="article" aria-label="${job.title} at ${job.company}">
${job.featured ? `<span class="job-card__featured">FEATURED</span>` : ""}
<div class="job-card__inner">
<div class="job-card__top">
<div class="job-card__left">
<div class="job-card__logo job-card__logo--${lc}" aria-hidden="true">${job.logo || "??"}</div>
<div class="job-card__info">
<span class="job-card__company">${job.company}</span>
<h2 class="job-card__title">${job.title}</h2>
</div>
</div>
<button class="job-card__bookmark" aria-label="Save ${job.title}" data-job-id="${job.id}" onclick="toggleBookmark(event,${job.id})">
<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path></svg>
</button>
</div>
<div class="job-card__meta">
<span class="job-card__meta-item">
<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
${job.location}
</span>
<span class="job-card__meta-item">
<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
${job.type}
</span>
<span class="job-card__meta-item">
<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line></svg>
${job.level}
</span>
</div>
<div class="job-card__tags">${tags}</div>
<div class="job-card__divider"></div>
<div class="job-card__footer">
<div class="job-card__salary-block">
<span class="job-card__salary">${job.salary}</span>
<span class="job-card__salary-period">/ year</span>
</div>
<div class="job-card__footer-right">
<span class="job-card__date">${job.posted}</span>
<button class="job-card__apply-btn" onclick="handleApplyClick(event,${job.id})" aria-label="Apply for ${job.title}">Apply</button>
</div>
</div>
</div>
</article>`;
}

function renderJobs(jobsList, viewMode = "list") {
  const container = document.getElementById("jobs-container");
  if (!container) return;

  container.className = viewMode === "grid" ? "view-grid" : "";

  if (jobsList.length === 0) {
    renderEmptyState();
    return;
  }

  container.innerHTML = jobsList
    .map((job, index) => {
      const card = renderCard(job, viewMode);
      const delay = Math.min(index * 0.04, 0.3);
      return card.replace(
        'class="job-card',
        `class="job-card" style="animation-delay:${delay}s"`,
      );
    })
    .join("");

  restoreBookmarkState();
  container.querySelectorAll(".job-card").forEach((card) => {
    card.addEventListener("click", (e) => {
      if (
        e.target.closest(".job-card__bookmark") ||
        e.target.closest(".job-card__apply-btn")
      )
        return;
      const id = parseInt(card.dataset.id);
      openJobDetail(id);
    });
  });
}

function renderEmptyState() {
  const container = document.getElementById("jobs-container");
  if (!container) return;

  container.innerHTML = `
    <div class="empty-state" role="status" aria-live="polite">
      <div class="empty-state__icon" aria-hidden="true">🔍</div>
      <h3 class="empty-state__title">No jobs found</h3>
      <p class="empty-state__text">
        Try adjusting your search or filters to find what you're looking for.
      </p>
      <button class="empty-state__btn" onclick="clearAllFilters()">
        Clear all filters
      </button>
    </div>
  `;
}

function updateResultsCount(count, total) {
  const el = document.getElementById("results-count");
  if (!el) return;
  el.innerHTML = `Showing <strong>${count}</strong> of <strong>${total}</strong> jobs`;
}

function restoreBookmarkState() {
  const saved = getSavedJobs();
  saved.forEach((id) => {
    const btn = document.querySelector(
      `.job-card__bookmark[data-job-id="${id}"]`,
    );
    if (btn) btn.classList.add("saved");
  });
}

function getSavedJobs() {
  try {
    return JSON.parse(sessionStorage.getItem("savedJobs") || "[]");
  } catch {
    return [];
  }
}

function toggleBookmark(e, jobId) {
  e.stopPropagation();
  const btn = e.currentTarget;
  const saved = getSavedJobs();
  const idx = saved.indexOf(jobId);

  if (idx === -1) {
    saved.push(jobId);
    btn.classList.add("saved");
  } else {
    saved.splice(idx, 1);
    btn.classList.remove("saved");
  }

  try {
    sessionStorage.setItem("savedJobs", JSON.stringify(saved));
  } catch { }
}

function handleApplyClick(e, jobId) {
  e.stopPropagation();
  openApplyForm(jobId);
}

function renderPagination(currentPage, totalPages) {
  const container = document.getElementById("pagination");
  if (!container) return;

  if (totalPages <= 1) {
    container.innerHTML = "";
    return;
  }

  let html = "";

  html += `
    <button class="pagination__btn" onclick="goToPage(${currentPage - 1})"
      ${currentPage === 1 ? "disabled" : ""} aria-label="Previous page">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true">
        <polyline points="15 18 9 12 15 6"></polyline>
      </svg>
    </button>
  `;

  const range = getPageRange(currentPage, totalPages, 5);
  range.forEach((page) => {
    if (page === "...") {
      html += `<span class="pagination__ellipsis" aria-hidden="true">…</span>`;
    } else {
      html += `
        <button class="pagination__btn${page === currentPage ? " active" : ""}"
          onclick="goToPage(${page})" aria-label="Page ${page}"
          aria-current="${page === currentPage ? "page" : "false"}">
          ${page}
        </button>
      `;
    }
  });

  html += `
    <button class="pagination__btn" onclick="goToPage(${currentPage + 1})"
      ${currentPage === totalPages ? "disabled" : ""} aria-label="Next page">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true">
        <polyline points="9 18 15 12 9 6"></polyline>
      </svg>
    </button>
  `;

  container.innerHTML = html;
}

function getPageRange(current, total, maxVisible) {
  if (total <= maxVisible) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const half = Math.floor(maxVisible / 2);
  let start = Math.max(1, current - half);
  let end = Math.min(total, start + maxVisible - 1);
  if (end - start < maxVisible - 1) start = Math.max(1, end - maxVisible + 1);

  const range = [];
  if (start > 1) {
    range.push(1);
    if (start > 2) range.push("...");
  }
  for (let i = start; i <= end; i++) range.push(i);
  if (end < total) {
    if (end < total - 1) range.push("...");
    range.push(total);
  }
  return range;
}
