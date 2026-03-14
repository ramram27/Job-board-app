const REGEX = {
    email:
        /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*\.[a-zA-Z]{2,}$/,

    phone: /^[+]?[(]?[0-9]{1,4}[)]?[-\s./0-9]{6,14}[0-9]$/,

    url: /^https?:\/\/(www\.)?[-a-zA-Z0-9@:%._+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_+.~#?&//=]*)$/,
};

function initApplyForm(jobId) {
    const form = document.getElementById("apply-form");
    if (!form) return;

    const resumeInput = document.getElementById("resume");
    const fileNameDisplay = document.getElementById("file-name-display");
    const fileUploadArea = document.getElementById("file-upload-area");

    if (resumeInput && fileNameDisplay) {
        resumeInput.addEventListener("change", (e) => {
            const file = e.target.files[0];
            if (file) {
                showFileName(file.name, fileNameDisplay);
                clearFieldError("resume");
            }
        });
    }

    if (fileUploadArea) {
        fileUploadArea.addEventListener("dragover", (e) => {
            e.preventDefault();
            fileUploadArea.classList.add("drag-over");
        });

        fileUploadArea.addEventListener("dragleave", () => {
            fileUploadArea.classList.remove("drag-over");
        });

        fileUploadArea.addEventListener("drop", (e) => {
            e.preventDefault();
            fileUploadArea.classList.remove("drag-over");
            const file = e.dataTransfer.files[0];
            if (file && resumeInput && fileNameDisplay) {
                const dataTransfer = new DataTransfer();
                dataTransfer.items.add(file);
                resumeInput.files = dataTransfer.files;
                showFileName(file.name, fileNameDisplay);
                clearFieldError("resume");
            }
        });
    }

    const inputs = form.querySelectorAll(".form-input, .form-textarea");
    inputs.forEach((input) => {
        input.addEventListener("blur", () => {
            validateField(input);
        });
        input.addEventListener("input", () => {
            if (input.classList.contains("error")) {
                clearFieldError(input.name || input.id);
                input.classList.remove("error");
            }
        });
    });

    form.addEventListener("submit", (e) => {
        e.preventDefault();
        handleFormSubmit(form, jobId);
    });
}

function showFileName(fileName, displayEl) {
    displayEl.style.display = "flex";
    displayEl.innerHTML = `
    <div class="file-name-display">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <polyline points="20 6 9 17 4 12"></polyline>
      </svg>
      ${escapeHtml(fileName)}
    </div>
  `;
}

function handleFormSubmit(form, jobId) {
    let isValid = true;
    form.querySelectorAll(".form-input, .form-textarea").forEach((input) => {
        input.classList.remove("error");
    });
    form.querySelectorAll(".form-error").forEach((el) => (el.textContent = ""));

    const firstName = form.querySelector("#first-name");
    const lastName = form.querySelector("#last-name");
    const email = form.querySelector("#email");
    const phone = form.querySelector("#phone");
    const portfolio = form.querySelector("#portfolio");
    const resume = form.querySelector("#resume");

    if (!firstName.value.trim()) {
        showFieldError("first-name", "First name is required.");
        isValid = false;
    } else if (firstName.value.trim().length < 2) {
        showFieldError("first-name", "Must be at least 2 characters.");
        isValid = false;
    }

    if (!lastName.value.trim()) {
        showFieldError("last-name", "Last name is required.");
        isValid = false;
    } else if (lastName.value.trim().length < 2) {
        showFieldError("last-name", "Must be at least 2 characters.");
        isValid = false;
    }

    if (!email.value.trim()) {
        showFieldError("email", "Email address is required.");
        isValid = false;
    } else if (!REGEX.email.test(email.value.trim())) {
        showFieldError("email", "Please enter a valid email address.");
        isValid = false;
    }

    if (!phone.value.trim()) {
        showFieldError("phone", "Phone number is required.");
        isValid = false;
    } else if (!REGEX.phone.test(phone.value.trim())) {
        showFieldError("phone", "Please enter a valid phone number.");
        isValid = false;
    }

    if (
        portfolio &&
        portfolio.value.trim() &&
        !REGEX.url.test(portfolio.value.trim())
    ) {
        showFieldError("portfolio", "Please enter a valid URL (include https://).");
        isValid = false;
    }

    if (!resume || !resume.files || resume.files.length === 0) {
        showFieldError("resume", "Please upload your resume.");
        isValid = false;
    }

    if (!isValid) {
        const firstError = form.querySelector(
            ".form-input.error, .form-textarea.error",
        );
        if (firstError) {
            firstError.scrollIntoView({ behavior: "smooth", block: "center" });
            firstError.focus();
        }
        return;
    }

    const submitBtn = document.getElementById("submit-btn");
    if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Submitting…";
    }

    setTimeout(() => {
        showSuccessState(jobId);
    }, 1200);
}

function validateField(input) {
    const name = input.name || input.id;
    const value = input.value.trim();

    const isRequired =
        input.hasAttribute("required") ||
        input.getAttribute("aria-required") === "true";
    if (!isRequired && !value) return true;

    if (isRequired && !value) {
        showFieldError(
            name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`),
            `${getFieldLabel(name)} is required.`,
        );
        input.classList.add("error");
        return false;
    }

    if (input.type === "email" && !REGEX.email.test(value)) {
        showFieldError("email", "Please enter a valid email address.");
        input.classList.add("error");
        return false;
    }

    input.classList.remove("error");
    return true;
}

function showFieldError(fieldId, message) {
    const errorEl = document.getElementById(`error-${fieldId}`);
    if (errorEl) {
        errorEl.innerHTML = `
      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true">
        <circle cx="12" cy="12" r="10"></circle>
        <line x1="12" y1="8" x2="12" y2="12"></line>
        <line x1="12" y1="16" x2="12.01" y2="16"></line>
      </svg>
      ${escapeHtml(message)}
    `;
    }

    const input = document.getElementById(fieldId);
    if (input) input.classList.add("error");
}

function clearFieldError(fieldId) {
    const errorEl = document.getElementById(`error-${fieldId}`);
    if (errorEl) errorEl.textContent = "";

    const input = document.getElementById(fieldId);
    if (input) input.classList.remove("error");
}

function getFieldLabel(name) {
    const labels = {
        firstName: "First name",
        lastName: "Last name",
        email: "Email",
        phone: "Phone",
        portfolio: "Portfolio URL",
        resume: "Resume",
        coverNote: "Cover note",
    };
    return labels[name] || name;
}

function showSuccessState(jobId) {
    const job = jobsData.find((j) => j.id === jobId);
    const jobTitle = job ? job.title : "this position";
    const company = job ? job.company : "";

    const modal = document.getElementById("apply-form-modal");
    if (!modal) return;

    modal.innerHTML = `
    <div class="success-modal-inner" role="status" aria-live="polite" aria-label="Application submitted successfully">
      <div class="success-icon" aria-hidden="true">
        <svg width="56" height="56" viewBox="0 0 56 56" fill="none" xmlns="http://www.w3.org/2000/svg"><rect width="56" height="56" rx="12" fill="#4CAF50"/><polyline points="14,28 24,38 42,18" stroke="white" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </div>
      <h2 class="success-title">Application Sent! 🎉</h2>
      <p class="success-text">
        Your application has been submitted successfully.The <br>
        hiring team will be in touch within 5-7 business days.
      </p>
      <button class="btn-primary" onclick="closeModal('apply-form-overlay')" style="margin-top:8px;width:350px">
        Back To Jobs
      </button>
    </div>
  `;
}

function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
}
