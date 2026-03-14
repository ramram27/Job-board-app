const filterState = {
    keyword: "",
    location: "",
    types: [],
    modes: [],
    levels: [],
    categories: [],
    salaryMax: 300000,
    sort: "recent",
};

const paginationState = {
    currentPage: 1,
    jobsPerPage: 6,
};

let currentViewMode = "list";

let currentFilteredJobs = [...jobsData];

function initFilters() {
    const searchInput = document.getElementById("search-input");
    if (searchInput) {
        searchInput.addEventListener(
            "input",
            debounce((e) => {
                filterState.keyword = e.target.value.trim().toLowerCase();
                resetPagination();
                applyFilters();
            }, 250),
        );
    }

    const searchBtn = document.getElementById("search-btn");
    if (searchBtn) {
        searchBtn.addEventListener("click", () => applyFilters());
    }

    const locationSelect = document.getElementById("location-select");
    if (locationSelect) {
        locationSelect.addEventListener("change", (e) => {
            filterState.location = e.target.value;
            resetPagination();
            applyFilters();
        });
    }

    const sortSelect = document.getElementById("sort-select");
    if (sortSelect) {
        sortSelect.addEventListener("change", (e) => {
            filterState.sort = e.target.value;
            applyFilters();
        });
    }

    const viewBtns = document.querySelectorAll(".view-toggle__btn");
    viewBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
            viewBtns.forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");
            currentViewMode = btn.dataset.view;
            renderJobs(getPaginatedJobs(), currentViewMode);
        });
    });

    document.querySelectorAll(".sidebar-checkbox").forEach((cb) => {
        cb.addEventListener("change", () => {
            syncCheckboxFilters();
            resetPagination();
            applyFilters();
        });
    });

    const salaryRange = document.getElementById("salary-range");
    if (salaryRange) {
        salaryRange.addEventListener("input", (e) => {
            filterState.salaryMax = parseInt(e.target.value);
            updateSalaryLabel();
            resetPagination();
            applyFilters();
        });
        updateSalaryLabel();
    }

    const sidebarToggle = document.getElementById("sidebar-toggle");
    const sidebarBody = document.getElementById("sidebar-body");
    if (sidebarToggle && sidebarBody) {
        sidebarToggle.addEventListener("click", () => {
            sidebarBody.classList.toggle("collapsed");
            sidebarToggle.setAttribute(
                "aria-expanded",
                !sidebarBody.classList.contains("collapsed"),
            );
        });
    }

    document.querySelectorAll(".filter-group__label").forEach((label) => {
        label.addEventListener("click", () => {
            label.closest(".filter-group").classList.toggle("collapsed");
        });
    });

    applyFilters();
}

function syncCheckboxFilters() {
    filterState.types = getCheckedValues("filter-type");
    filterState.modes = getCheckedValues("filter-mode");
    filterState.levels = getCheckedValues("filter-level");
    filterState.categories = getCheckedValues("filter-cat");
}

function getCheckedValues(name) {
    return Array.from(
        document.querySelectorAll(`input[name="${name}"]:checked`),
    ).map((cb) => cb.value);
}

function applyFilters() {
    let result = [...jobsData];

    if (filterState.keyword) {
        const kw = filterState.keyword;
        result = result.filter(
            (job) =>
                job.title.toLowerCase().includes(kw) ||
                job.company.toLowerCase().includes(kw) ||
                (job.tags || []).some((t) => t.toLowerCase().includes(kw)) ||
                (job.category || "").toLowerCase().includes(kw),
        );
    }

    if (filterState.location) {
        if (filterState.location === "Remote") {
            result = result.filter((job) => job.mode === "Remote");
        } else {
            result = result.filter((job) =>
                job.location.toLowerCase().includes(filterState.location.toLowerCase()),
            );
        }
    }

    if (filterState.types.length > 0) {
        result = result.filter((job) => filterState.types.includes(job.type));
    }

    if (filterState.modes.length > 0) {
        result = result.filter((job) => filterState.modes.includes(job.mode));
    }

    if (filterState.levels.length > 0) {
        result = result.filter((job) => filterState.levels.includes(job.level));
    }

    if (filterState.categories.length > 0) {
        result = result.filter((job) =>
            filterState.categories.includes(job.category),
        );
    }

    if (filterState.salaryMax < 300000) {
        result = result.filter(
            (job) => (job.salaryMin || 0) <= filterState.salaryMax,
        );
    }

    switch (filterState.sort) {
        case "salary":
            result.sort((a, b) => (b.salaryMax || 0) - (a.salaryMax || 0));
            break;
        case "relevance":
            result.sort((a, b) => {
                if (a.featured && !b.featured) return -1;
                if (!a.featured && b.featured) return 1;
                return 0;
            });
            break;
        case "recent":
        default:
            break;
    }

    currentFilteredJobs = result;

    updateResultsCount(result.length, jobsData.length);
    renderActiveFilterChips();
    renderJobs(getPaginatedJobs(), currentViewMode);

    const totalPages = Math.ceil(
        currentFilteredJobs.length / paginationState.jobsPerPage,
    );
    renderPagination(paginationState.currentPage, totalPages);
}

function getPaginatedJobs() {
    const { currentPage, jobsPerPage } = paginationState;
    const start = (currentPage - 1) * jobsPerPage;
    return currentFilteredJobs.slice(start, start + jobsPerPage);
}

function goToPage(page) {
    const totalPages = Math.ceil(
        currentFilteredJobs.length / paginationState.jobsPerPage,
    );
    if (page < 1 || page > totalPages) return;
    paginationState.currentPage = page;
    renderJobs(getPaginatedJobs(), currentViewMode);
    renderPagination(page, totalPages);
    document
        .querySelector(".content-area")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function resetPagination() {
    paginationState.currentPage = 1;
}

function clearAllFilters() {
    filterState.keyword = "";
    filterState.location = "";
    filterState.types = [];
    filterState.modes = [];
    filterState.levels = [];
    filterState.categories = [];
    filterState.salaryMax = 300000;
    filterState.sort = "recent";

    const searchInput = document.getElementById("search-input");
    if (searchInput) searchInput.value = "";

    const locationSelect = document.getElementById("location-select");
    if (locationSelect) locationSelect.value = "";

    const sortSelect = document.getElementById("sort-select");
    if (sortSelect) sortSelect.value = "recent";

    document
        .querySelectorAll(".sidebar-checkbox:checked")
        .forEach((cb) => (cb.checked = false));

    const salaryRange = document.getElementById("salary-range");
    if (salaryRange) {
        salaryRange.value = salaryRange.max;
        updateSalaryLabel();
    }

    resetPagination();
    applyFilters();
}

function removeFilterChip(type, value) {
    switch (type) {
        case "keyword":
            filterState.keyword = "";
            const si = document.getElementById("search-input");
            if (si) si.value = "";
            break;
        case "location":
            filterState.location = "";
            const ls = document.getElementById("location-select");
            if (ls) ls.value = "";
            break;
        case "type":
            filterState.types = filterState.types.filter((v) => v !== value);
            uncheckCheckbox("filter-type", value);
            break;
        case "mode":
            filterState.modes = filterState.modes.filter((v) => v !== value);
            uncheckCheckbox("filter-mode", value);
            break;
        case "level":
            filterState.levels = filterState.levels.filter((v) => v !== value);
            uncheckCheckbox("filter-level", value);
            break;
        case "cat":
            filterState.categories = filterState.categories.filter(
                (v) => v !== value,
            );
            uncheckCheckbox("filter-cat", value);
            break;
        case "salary":
            filterState.salaryMax = 300000;
            const sr = document.getElementById("salary-range");
            if (sr) {
                sr.value = sr.max;
                updateSalaryLabel();
            }
            break;
    }
    resetPagination();
    applyFilters();
}

function uncheckCheckbox(name, value) {
    const cb = document.querySelector(`input[name="${name}"][value="${value}"]`);
    if (cb) cb.checked = false;
}

function renderActiveFilterChips() {
    const container = document.getElementById("active-filters");
    if (!container) return;

    const chips = [];
    if (filterState.keyword)
        chips.push({
            type: "keyword",
            value: filterState.keyword,
            label: `"${filterState.keyword}"`,
        });
    if (filterState.location)
        chips.push({
            type: "location",
            value: filterState.location,
            label: filterState.location,
        });
    filterState.types.forEach((v) =>
        chips.push({ type: "type", value: v, label: v }),
    );
    filterState.modes.forEach((v) =>
        chips.push({ type: "mode", value: v, label: v }),
    );
    filterState.levels.forEach((v) =>
        chips.push({ type: "level", value: v, label: v }),
    );
    filterState.categories.forEach((v) =>
        chips.push({ type: "cat", value: v, label: v }),
    );
    if (filterState.salaryMax < 300000)
        chips.push({
            type: "salary",
            value: "salary",
            label: `Under $${Math.round(filterState.salaryMax / 1000)}k`,
        });

    if (chips.length === 0) {
        container.innerHTML = "";
        return;
    }

    const chipHTML = chips
        .map(
            (chip) => `
    <span class="filter-chip" role="status">
      ${chip.label}
      <button class="filter-chip__remove"
        onclick="removeFilterChip('${chip.type}', '${chip.value}')"
        aria-label="Remove filter: ${chip.label}">
        <svg width="8" height="8" viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true">
          <line x1="1" y1="1" x2="9" y2="9"></line>
          <line x1="9" y1="1" x2="1" y2="9"></line>
        </svg>
      </button>
    </span>
  `,
        )
        .join("");

    container.innerHTML =
        chipHTML +
        `
    <button class="clear-all-btn" onclick="clearAllFilters()" aria-label="Clear all filters">
      Clear all
    </button>
  `;
}

function updateSalaryLabel() {
    const salaryRange = document.getElementById("salary-range");
    const salaryValue = document.getElementById("salary-value");
    if (!salaryRange || !salaryValue) return;

    const val = parseInt(salaryRange.value);
    salaryValue.textContent =
        val >= 300000 ? "Any salary" : `Up to $${Math.round(val / 1000)}k`;

    const pct =
        ((val - salaryRange.min) / (salaryRange.max - salaryRange.min)) * 100;
    salaryRange.style.setProperty("--pct", `${pct}%`);
}

function debounce(fn, delay) {
    let timer;
    return function (...args) {
        clearTimeout(timer);
        timer = setTimeout(() => fn.apply(this, args), delay);
    };
}
