function getLogoColor(logo) {
  const colors = ["teal", "indigo", "coral", "accent", "purple", "green"];
  const index =
    ((logo.charCodeAt(0) || 0) + (logo.charCodeAt(1) || 0)) % colors.length;
  return colors[index];
}

function openJobDetail(jobId) {
  const job = jobsData.find((j) => j.id === jobId);
  if (!job) return;

  const overlay = document.getElementById("job-detail-overlay");
  const modal = document.getElementById("job-detail-modal");
  if (!overlay || !modal) return;

  const logoColor = getLogoColor(job.logo || "XX");

  const responsibilitiesHTML = (job.responsibilities || [])
    .map((r) => `<li class="modal__list-item">${r}</li>`)
    .join("");

  const requirementsHTML = (job.requirements || [])
    .map((r) => `<li class="modal__list-item">${r}</li>`)
    .join("");

  const techTagsHTML = (job.tags || [])
    .map((t) => `<span class="tag">${t}</span>`)
    .join("");

  const chips = [
    { icon: locationIcon(), label: job.location },
    { icon: briefcaseIcon(), label: job.type },
    { icon: globeIcon(), label: job.mode },
    { icon: barChartIcon(), label: job.level },
    { icon: gridIcon(), label: job.category },
  ];
  const chipsHTML = chips
    .map(
      (c) => `
    <span class="modal__chip">${c.icon} ${c.label}</span>
  `,
    )
    .join("");

  modal.innerHTML = `
    <div class="modal__handle" aria-hidden="true"></div>
    <button class="modal__close" onclick="closeModal('job-detail-overlay')" aria-label="Close job details">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true">
        <line x1="18" y1="6" x2="6" y2="18"></line>
        <line x1="6" y1="6" x2="18" y2="18"></line>
      </svg>
    </button>

    <header class="modal__header">
      <div class="modal__company-row">
        <div class="modal__logo job-card__logo--${logoColor}" aria-hidden="true">
          ${job.logo || "??"}
        </div>
        <div>
          <h2 class="modal__title">${job.title}</h2>
          <p class="modal__company">${job.company}</p>
        </div>
      </div>
      <div class="modal__chips" role="list" aria-label="Job details">
        ${chipsHTML}
      </div>
    </header>

    <div class="modal__body">
      <section class="modal__section">
        <h3 class="modal__section-title">About the Role</h3>
        <p>${job.description || ""}</p>
      </section>

      <section class="modal__section">
        <h3 class="modal__section-title">Responsibilities</h3>
        <ul class="modal__list" role="list">${responsibilitiesHTML}</ul>
      </section>

      <section class="modal__section">
        <h3 class="modal__section-title">Requirements</h3>
        <ul class="modal__list" role="list">${requirementsHTML}</ul>
      </section>

      <section class="modal__section">
        <h3 class="modal__section-title">Tech Stack</h3>
        <div class="modal__tech-tags" role="list">${techTagsHTML}</div>
      </section>
    </div>

    <footer class="modal__footer">
      <div class="modal__salary-block">
        <p class="label">Salary</p>
        <p class="amount">${job.salary}</p>
        <p class="period">per year</p>
      </div>
      <div style="display:flex;gap:12px;flex-wrap:wrap;">
        <button class="btn-secondary" onclick="closeModal('job-detail-overlay')">Back</button>
        <button class="btn-primary" onclick="closeModal('job-detail-overlay'); openApplyForm(${job.id});">
          Apply Now →
        </button>
      </div>
    </footer>
  `;

  openOverlay(overlay);
  overlay.setAttribute("aria-hidden", "false");
  modal.setAttribute("role", "dialog");
  modal.setAttribute("aria-modal", "true");
  modal.setAttribute("aria-label", `${job.title} at ${job.company}`);
}

function openApplyForm(jobId) {
  const job = jobsData.find((j) => j.id === jobId);
  if (!job) return;

  const overlay = document.getElementById("apply-form-overlay");
  const modal = document.getElementById("apply-form-modal");
  if (!overlay || !modal) return;

  const logoColor = getLogoColor(job.logo || "XX");

  modal.innerHTML = `
    <div class="modal__handle" aria-hidden="true"></div>
    <button class="modal__close" onclick="closeModal('apply-form-overlay')" aria-label="Close application form">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true">
        <line x1="18" y1="6" x2="6" y2="18"></line>
        <line x1="6" y1="6" x2="18" y2="18"></line>
      </svg>
    </button>

    <header class="modal__header">
      <div class="modal__company-row">
        <div class="modal__logo job-card__logo--${logoColor}" aria-hidden="true">
          ${job.logo || "??"}
        </div>
        <div>
          <h2 class="modal__title">Apply for ${job.title}</h2>
          <p class="modal__company">${job.company} · ${job.location}</p>
        </div>
      </div>
    </header>

    <form class="apply-form" id="apply-form" novalidate aria-label="Job application form">
      <div class="form-row two-col">
        <div class="form-group">
          <label class="form-label" for="first-name">
            First Name <span class="required" aria-label="required">*</span>
          </label>
          <input type="text" id="first-name" name="firstName" class="form-input"
            placeholder="Jane" autocomplete="given-name" aria-required="true">
          <span class="form-error" id="error-first-name" role="alert" aria-live="assertive"></span>
        </div>
        <div class="form-group">
          <label class="form-label" for="last-name">
            Last Name <span class="required" aria-label="required">*</span>
          </label>
          <input type="text" id="last-name" name="lastName" class="form-input"
            placeholder="Smith" autocomplete="family-name" aria-required="true">
          <span class="form-error" id="error-last-name" role="alert" aria-live="assertive"></span>
        </div>
      </div>

      <div class="form-row two-col">
        <div class="form-group">
          <label class="form-label" for="email">
            Email <span class="required" aria-label="required">*</span>
          </label>
          <input type="email" id="email" name="email" class="form-input"
            placeholder="jane@example.com" autocomplete="email" aria-required="true">
          <span class="form-error" id="error-email" role="alert" aria-live="assertive"></span>
        </div>
        <div class="form-group">
          <label class="form-label" for="phone">
            Phone <span class="required" aria-label="required">*</span>
          </label>
          <input type="tel" id="phone" name="phone" class="form-input"
            placeholder="+1 (555) 000-0000" autocomplete="tel" aria-required="true">
          <span class="form-error" id="error-phone" role="alert" aria-live="assertive"></span>
        </div>
      </div>

      <div class="form-row">
        <div class="form-group">
          <label class="form-label" for="portfolio">Portfolio / LinkedIn URL</label>
          <input type="url" id="portfolio" name="portfolio" class="form-input"
            placeholder="https://linkedin.com/in/yourname" autocomplete="url">
          <span class="form-error" id="error-portfolio" role="alert" aria-live="assertive"></span>
        </div>
      </div>

      <div class="form-row">
        <div class="form-group">
          <label class="form-label" for="resume">
            Resume <span class="required" aria-label="required">*</span>
          </label>
          <div class="file-upload-area" id="file-upload-area">
            <input type="file" id="resume" name="resume" accept=".pdf,.doc,.docx"
              aria-required="true" aria-label="Upload resume">
            <div class="file-upload-area__icon" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                <polyline points="17 8 12 3 7 8"></polyline>
                <line x1="12" y1="3" x2="12" y2="15"></line>
              </svg>
            </div>
            <p class="file-upload-area__text"><span>Click to upload</span> or drag and drop</p>
            <p class="file-upload-area__hint">PDF, DOC, DOCX up to 10MB</p>
          </div>
          <div id="file-name-display" style="display:none"></div>
          <span class="form-error" id="error-resume" role="alert" aria-live="assertive"></span>
        </div>
      </div>

      <div class="form-row">
        <div class="form-group">
          <label class="form-label" for="cover-note">Cover Note</label>
          <textarea id="cover-note" name="coverNote" class="form-textarea"
            placeholder="Tell us why you're a great fit for this role..." rows="4"></textarea>
        </div>
      </div>

      <div class="form-footer">
        <button type="button" class="btn-secondary" onclick="closeModal('apply-form-overlay')">Cancel</button>
        <button type="submit" class="btn-primary" id="submit-btn">Submit Application</button>
      </div>
    </form>
  `;

  openOverlay(overlay);
  overlay.setAttribute("aria-hidden", "false");
  modal.setAttribute("role", "dialog");
  modal.setAttribute("aria-modal", "true");
  modal.setAttribute("aria-label", `Apply for ${job.title}`);

  initApplyForm(jobId);
}

function openOverlay(overlay) {
  overlay.classList.add("open");
  document.body.style.overflow = "hidden";
  const modal = overlay.querySelector(".modal");
  setTimeout(() => {
    const focusable = modal.querySelector(
      "button, input, select, textarea, [tabindex]",
    );
    if (focusable) focusable.focus();
  }, 350);
}

function closeModal(overlayId) {
  const overlay = document.getElementById(overlayId);
  if (!overlay) return;
  overlay.classList.remove("open");
  overlay.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

function initModals() {
  document.querySelectorAll(".modal-overlay").forEach((overlay) => {
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) closeModal(overlay.id);
    });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      document
        .querySelectorAll(".modal-overlay.open")
        .forEach((overlay) => closeModal(overlay.id));
    }
  });
}

function locationIcon() {
  return `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>`;
}
function briefcaseIcon() {
  return `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="2" y="7" width="20" height="14" rx="2"></rect><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path></svg>`;
}
function globeIcon() {
  return `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg>`;
}
function barChartIcon() {
  return `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line></svg>`;
}
function gridIcon() {
  return `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>`;
}
