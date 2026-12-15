
// =====================================
// CareerSpace - Main JavaScript
// =====================================

// DEMO LOGIN
const DEMO_USERNAME = "harshita";
const DEMO_PASSWORD = "123456";

// LOCAL STORAGE KEYS
const KEYS = {
    profile: "cs_profile",
    skills: "cs_skills",
    projects: "cs_projects",
    certificates: "cs_certificates",
    resume: "cs_resume"
};

// DEFAULT PROFILE
const defaultProfile = {
    name: "Harshita Bhai Patil",
    title: "Final Year Computer Engineering Student",
    email: "",
    phone: "",
    about: "I am a final-year Computer Engineering student interested in web development and software development. I have completed a Full Stack Web Development course and worked on academic projects."
};

// DEFAULT SKILLS
const defaultSkills = [
    "HTML",
    "CSS",
    "JavaScript",
    "Bootstrap",
    "PHP",
    "MySQL",
    "Python",
    "React.js",
    "Node.js",
    "Git & GitHub"
];

// DEFAULT PROJECTS
const defaultProjects = [
    {
        id: 1,
        name: "CareerNova AI",
        tech: "HTML, CSS, JavaScript, Python, Flask, Machine Learning",
        description: "AI-powered multi-domain career recommendation system.",
        link: "https://career-nova-ai-multi-domain.vercel.app",
        instructions: "Start the Vite frontend and Flask backend before running."
    },
    {
        id: 2,
        name: "EasyBill - Invoice Generator",
        tech: "HTML, CSS, JavaScript",
        description: "A billing and invoice generator for creating professional invoices.",
        link: "projects/EasyBill/index.html",
        instructions: "Place the EasyBill project inside the projects/EasyBill folder."
    },
    {
        id: 3,
        name: "QR Attendance System",
        tech: "PHP, MySQL, HTML, CSS, JavaScript",
        description: "A QR-code-based student attendance management system.",
        link: "https://qr-attendance-system.great-site.net/index.php",
        instructions: "Open the live QR Attendance System website."
    },
    {
        id: 4,
        name: "Loan Defaulter Risk Predictor",
        tech: "Python, Flask, Pandas, Scikit-learn",
        description: "A machine learning project that predicts loan default risk.",
        link: "",
        instructions: "Start its Flask server and add the running frontend URL."
    }
];

// DEFAULT CERTIFICATES
const defaultCertificates = [
    {
        id: 1,
        name: "Full Stack Web Development",
        issuer: "Keerti",
        date: "August 2026"
    }
];

// =====================================
// STORAGE FUNCTIONS
// =====================================

function getData(key, fallback) {
    try {
        const saved = localStorage.getItem(key);
        return saved ? JSON.parse(saved) : fallback;
    } catch (error) {
        console.error("Storage read error:", error);
        return fallback;
    }
}

function saveData(key, data) {
    try {
        localStorage.setItem(key, JSON.stringify(data));
        return true;
    } catch (error) {
        showToast("Unable to save data. Browser storage may be full.");
        console.error("Storage save error:", error);
        return false;
    }
}

// Load profile
let profile = getData(KEYS.profile, defaultProfile);

// Load skills
let skills = getData(KEYS.skills, defaultSkills);

// Load projects and update older saved entries
let projects = getData(KEYS.projects, defaultProjects);

if (!Array.isArray(projects)) {
    projects = [...defaultProjects];
}

// Add missing default projects and repair known links
defaultProjects.forEach(defaultProject => {
    const existing = projects.find(
        project => project.name === defaultProject.name
    );

    if (!existing) {
        projects.push({ ...defaultProject });
        return;
    }

    // Always update QR Attendance System live link
    if (defaultProject.name === "QR Attendance System") {
        existing.link = defaultProject.link;
        existing.instructions = defaultProject.instructions;
    }

    // Repair old CareerNova localhost link
    else if (
        defaultProject.name === "CareerNova AI" &&
        String(existing.link || "").includes("localhost")
    ) {
        existing.link = defaultProject.link;
    }

    // Add missing links
    else if (!existing.link && defaultProject.link) {
        existing.link = defaultProject.link;
    }
});

projects = projects.map((project, index) => ({
    ...project,
    id: project.id || Date.now() + index,
    link: project.link || ""
}));

saveData(KEYS.projects, projects);

// Load certificates
let certificates = getData(KEYS.certificates, defaultCertificates);

// =====================================
// HELPER FUNCTIONS
// =====================================

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return entities[character];
    });
}

function showToast(message) {
    const toast = document.getElementById("toast");

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(showToast.timer);

    showToast.timer = setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);
}

function createId() {
    return Date.now() + Math.floor(Math.random() * 1000);
}

function getSafeProjectLink(link) {
    const value = String(link || "").trim();

    if (!value) return "";

    // Allow normal HTTP/HTTPS URLs and relative project paths.
    if (/^https?:\/\//i.test(value)) {
        try {
            const parsed = new URL(value);
            if (parsed.protocol === "http:" || parsed.protocol === "https:") {
                return parsed.href;
            }
        } catch (error) {
            return "";
        }
    }

    // Reject JavaScript and other unsafe URL schemes.
    if (/^[a-z][a-z0-9+.-]*:/i.test(value)) {
        return "";
    }

    if (value.startsWith("//") || value.startsWith("\\")) {
        return "";
    }

    return value;
}

// =====================================
// LOGIN AND LOGOUT
// =====================================

const loginScreen = document.getElementById("loginScreen");
const portal = document.getElementById("portal");

function showPortal() {
    loginScreen.classList.add("d-none");
    portal.classList.remove("d-none");

    loadProfile();
    renderSkills();
    renderProjects();
    renderCertificates();
    renderResume();
    updateDashboard();
}

document.getElementById("loginForm").addEventListener("submit", function (event) {
    event.preventDefault();

    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;
    const error = document.getElementById("loginError");

    if (username === DEMO_USERNAME && password === DEMO_PASSWORD) {
        sessionStorage.setItem("cs_logged_in", "true");
        error.textContent = "";
        showPortal();
        showToast("Login successful!");
    } else {
        error.textContent = "Invalid username or password.";
    }
});

document.getElementById("logoutBtn").addEventListener("click", function () {
    sessionStorage.removeItem("cs_logged_in");
    portal.classList.add("d-none");
    loginScreen.classList.remove("d-none");

    document.getElementById("loginForm").reset();
    showToast("You have logged out.");
});

// Restore current session
if (sessionStorage.getItem("cs_logged_in") === "true") {
    showPortal();
}

// =====================================
// NAVIGATION
// =====================================

const navLinks = document.querySelectorAll(".nav-link");
const pageSections = document.querySelectorAll(".page-section");
const pageTitle = document.getElementById("pageTitle");

const sectionTitles = {
    dashboard: "Dashboard",
    profile: "My Profile",
    education: "Education",
    skills: "My Skills",
    projects: "My Projects",
    certificates: "Certificates",
    resume: "My Resume",
    contact: "Contact"
};

function openSection(sectionName) {
    pageSections.forEach(section => {
        section.classList.remove("active-section");
    });

    const target = document.getElementById(sectionName);

    if (target) {
        target.classList.add("active-section");
    }

    navLinks.forEach(link => {
        link.classList.toggle(
            "active",
            link.dataset.section === sectionName
        );
    });

    pageTitle.textContent = sectionTitles[sectionName] || "Dashboard";

    document.getElementById("sidebar").classList.remove("open");
}

navLinks.forEach(link => {
    link.addEventListener("click", function (event) {
        event.preventDefault();
        openSection(this.dataset.section);
    });
});

document.querySelectorAll("[data-go]").forEach(button => {
    button.addEventListener("click", function () {
        openSection(this.dataset.go);
    });
});

// Mobile sidebar
document.getElementById("menuToggle").addEventListener("click", function () {
    document.getElementById("sidebar").classList.toggle("open");
});

// =====================================
// PROFILE
// =====================================

function loadProfile() {
    document.getElementById("profileName").value = profile.name || "";
    document.getElementById("profileTitle").value = profile.title || "";
    document.getElementById("profileEmail").value = profile.email || "";
    document.getElementById("profilePhone").value = profile.phone || "";
    document.getElementById("profileAbout").value = profile.about || "";

    document.getElementById("profileNameHeading").textContent =
        profile.name || "Your Name";

    document.getElementById("contactEmail").textContent =
        profile.email || "Add your email in My Profile";

    document.getElementById("contactPhone").textContent =
        profile.phone || "Add your phone number in My Profile";
}

document.getElementById("profileForm").addEventListener("submit", function (event) {
    event.preventDefault();

    profile = {
        name: document.getElementById("profileName").value.trim(),
        title: document.getElementById("profileTitle").value.trim(),
        email: document.getElementById("profileEmail").value.trim(),
        phone: document.getElementById("profilePhone").value.trim(),
        about: document.getElementById("profileAbout").value.trim()
    };

    if (saveData(KEYS.profile, profile)) {
        loadProfile();
        showToast("Profile updated successfully!");
    }
});

// =====================================
// SKILLS
// =====================================

function renderSkills() {
    const container = document.getElementById("skillsList");

    container.innerHTML = "";

    if (skills.length === 0) {
        container.innerHTML = '<div class="empty-state">No skills added yet.</div>';
    }

    skills.forEach((skill, index) => {
        const item = document.createElement("div");
        item.className = "skill-item";

        item.innerHTML = `
            <i class="bi bi-check-circle-fill" style="color:#55dfa7"></i>
            <span>${escapeHTML(skill)}</span>
            <button class="delete-small" data-delete-skill="${index}" title="Delete skill">
                <i class="bi bi-x-lg"></i>
            </button>
        `;

        container.appendChild(item);
    });

    document.getElementById("skillCount").textContent = skills.length;
}

document.getElementById("skillForm").addEventListener("submit", function (event) {
    event.preventDefault();

    const input = document.getElementById("skillInput");
    const value = input.value.trim();

    if (!value) return;

    if (skills.some(skill => skill.toLowerCase() === value.toLowerCase())) {
        showToast("This skill is already added.");
        return;
    }

    skills.push(value);
    saveData(KEYS.skills, skills);

    input.value = "";
    renderSkills();
    updateDashboard();
    showToast("Skill added successfully!");
});

document.getElementById("skillsList").addEventListener("click", function (event) {
    const button = event.target.closest("[data-delete-skill]");

    if (!button) return;

    const index = Number(button.dataset.deleteSkill);

    skills.splice(index, 1);
    saveData(KEYS.skills, skills);

    renderSkills();
    updateDashboard();
    showToast("Skill deleted.");
});

// =====================================
// PROJECTS
// =====================================

const projectModal = document.getElementById("projectModal");
const projectForm = document.getElementById("projectForm");

function openProjectModal(project = null) {
    projectForm.reset();

    if (project) {
        document.getElementById("projectModalTitle").textContent = "Edit Project";
        document.getElementById("projectId").value = project.id;
        document.getElementById("projectName").value = project.name || "";
        document.getElementById("projectTech").value = project.tech || "";
        document.getElementById("projectDescription").value = project.description || "";
        document.getElementById("projectLink").value = project.link || "";
    } else {
        document.getElementById("projectModalTitle").textContent = "Add Project";
        document.getElementById("projectId").value = "";
    }

    projectModal.classList.add("show");
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove("show");
}

document.getElementById("addProjectBtn").addEventListener("click", function () {
    openProjectModal();
});

projectForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const idValue = document.getElementById("projectId").value;

    const projectData = {
        id: idValue ? Number(idValue) : createId(),
        name: document.getElementById("projectName").value.trim(),
        tech: document.getElementById("projectTech").value.trim(),
        description: document.getElementById("projectDescription").value.trim(),
        link: getSafeProjectLink(document.getElementById("projectLink").value)
    };

    if (!projectData.name || !projectData.tech || !projectData.description) {
        showToast("Please fill all required project details.");
        return;
    }

    if (idValue) {
        projects = projects.map(project =>
            Number(project.id) === Number(idValue) ? projectData : project
        );

        showToast("Project updated successfully!");
    } else {
        projects.push(projectData);
        showToast("Project added successfully!");
    }

    if (!saveData(KEYS.projects, projects)) return;

    renderProjects();
    updateDashboard();
    closeModal("projectModal");
});

function renderProjectCard(project, compact = false) {
    const card = document.createElement("div");
    card.className = "project-card";

    const safeLink = getSafeProjectLink(project.link);

    const runButton = safeLink
        ? `<a class="run-btn" href="${escapeHTML(safeLink)}" target="_blank" rel="noopener noreferrer">
                <i class="bi bi-play-fill"></i> Run Project
           </a>`
        : `<button class="run-btn disabled" disabled title="Add a project URL first">
                <i class="bi bi-link-45deg"></i> URL Not Added
           </button>`;

    const instructions = project.instructions
        ? `<small class="muted d-block mt-2">${escapeHTML(project.instructions)}</small>`
        : "";

    card.innerHTML = `
        <div class="project-top">
            <div class="project-icon"><i class="bi bi-code-square"></i></div>
            <span class="tag">PROJECT</span>
        </div>

        <h4>${escapeHTML(project.name)}</h4>
        <p>${escapeHTML(project.description)}</p>
        <div class="project-tech">${escapeHTML(project.tech)}</div>

        ${instructions}

        <div class="project-actions">
            ${runButton}
            ${compact ? "" : `
                <button class="edit-btn" data-edit-project="${project.id}">
                    <i class="bi bi-pencil"></i> Edit
                </button>
                <button class="delete-btn" data-delete-project="${project.id}">
                    <i class="bi bi-trash"></i> Delete
                </button>
            `}
        </div>
    `;

    return card;
}

function renderProjects() {
    const container = document.getElementById("projectsList");
    const dashboardContainer = document.getElementById("dashboardProjects");

    container.innerHTML = "";
    dashboardContainer.innerHTML = "";

    if (projects.length === 0) {
        container.innerHTML = '<div class="empty-state">No projects added yet. Click Add Project.</div>';
        dashboardContainer.innerHTML = '<div class="empty-state">No projects added yet.</div>';
    }

    projects.forEach(project => {
        container.appendChild(renderProjectCard(project));
    });

    projects.slice(0, 2).forEach(project => {
        dashboardContainer.appendChild(renderProjectCard(project, true));
    });

    document.getElementById("projectCount").textContent = projects.length;
}

// Project edit/delete event delegation
document.getElementById("projectsList").addEventListener("click", function (event) {
    const editButton = event.target.closest("[data-edit-project]");
    const deleteButton = event.target.closest("[data-delete-project]");

    if (editButton) {
        const project = projects.find(
            item => Number(item.id) === Number(editButton.dataset.editProject)
        );

        if (project) openProjectModal(project);
    }

    if (deleteButton) {
        const id = Number(deleteButton.dataset.deleteProject);
        const project = projects.find(item => Number(item.id) === id);

        if (project && confirm(`Delete "${project.name}"?`)) {
            projects = projects.filter(item => Number(item.id) !== id);

            saveData(KEYS.projects, projects);
            renderProjects();
            updateDashboard();
            showToast("Project deleted.");
        }
    }
});

// =====================================
// CERTIFICATES
// =====================================

const certificateModal = document.getElementById("certificateModal");

document.getElementById("addCertificateBtn").addEventListener("click", function () {
    document.getElementById("certificateForm").reset();
    certificateModal.classList.add("show");
});

document.getElementById("certificateForm").addEventListener("submit", function (event) {
    event.preventDefault();

    const certificate = {
        id: createId(),
        name: document.getElementById("certificateName").value.trim(),
        issuer: document.getElementById("certificateIssuer").value.trim(),
        date: document.getElementById("certificateDate").value.trim()
    };

    certificates.push(certificate);

    if (!saveData(KEYS.certificates, certificates)) return;

    renderCertificates();
    updateDashboard();
    closeModal("certificateModal");
    showToast("Certificate added successfully!");
});

function renderCertificates() {
    const container = document.getElementById("certificatesList");
    container.innerHTML = "";

    if (certificates.length === 0) {
        container.innerHTML = '<div class="empty-state">No certificates added yet.</div>';
    }

    certificates.forEach(certificate => {
        const card = document.createElement("div");
        card.className = "certificate-card";

        card.innerHTML = `
            <div class="certificate-icon"><i class="bi bi-award"></i></div>
            <div style="flex:1">
                <h4>${escapeHTML(certificate.name)}</h4>
                <p>${escapeHTML(certificate.issuer)}</p>
                <small class="muted">${escapeHTML(certificate.date || "Date not specified")}</small>
                <div class="mt-2">
                    <button class="delete-btn" data-delete-certificate="${certificate.id}">
                        <i class="bi bi-trash"></i> Delete
                    </button>
                </div>
            </div>
        `;

        container.appendChild(card);
    });

    document.getElementById("certificateCount").textContent = certificates.length;
}

document.getElementById("certificatesList").addEventListener("click", function (event) {
    const button = event.target.closest("[data-delete-certificate]");

    if (!button) return;

    const id = Number(button.dataset.deleteCertificate);
    const certificate = certificates.find(item => Number(item.id) === id);

    if (certificate && confirm(`Delete "${certificate.name}"?`)) {
        certificates = certificates.filter(item => Number(item.id) !== id);

        saveData(KEYS.certificates, certificates);
        renderCertificates();
        updateDashboard();
        showToast("Certificate deleted.");
    }
});

// =====================================
// RESUME UPLOAD / DOWNLOAD / DELETE
// =====================================

const resumeInput = document.getElementById("resumeInput");

function renderResume() {
    const resume = getData(KEYS.resume, null);
    const container = document.getElementById("resumeDetails");

    if (!resume) {
        container.innerHTML = '<p class="muted mt-3">No resume uploaded yet.</p>';
        return;
    }

    container.innerHTML = `
        <div class="content-card mt-3">
            <p><i class="bi bi-file-pdf text-danger"></i> ${escapeHTML(resume.name)}</p>
            <div class="d-flex justify-content-center gap-2 flex-wrap">
                <button id="downloadResumeBtn" class="btn primary-btn">
                    <i class="bi bi-download"></i> Download PDF
                </button>
                <button id="deleteResumeBtn" class="btn btn-outline-danger">
                    <i class="bi bi-trash"></i> Delete
                </button>
            </div>
        </div>
    `;

    document.getElementById("downloadResumeBtn").addEventListener("click", function () {
        const link = document.createElement("a");
        link.href = resume.data;
        link.download = resume.name;
        document.body.appendChild(link);
        link.click();
        link.remove();
    });

    document.getElementById("deleteResumeBtn").addEventListener("click", function () {
        if (confirm("Delete your uploaded resume?")) {
            localStorage.removeItem(KEYS.resume);
            renderResume();
            showToast("Resume deleted.");
        }
    });
}

resumeInput.addEventListener("change", function () {
    const file = this.files[0];

    if (!file) return;

    if (file.type !== "application/pdf") {
        showToast("Please select a PDF file.");
        this.value = "";
        return;
    }

    if (file.size > 2 * 1024 * 1024) {
        showToast("File size must be less than 2 MB.");
        this.value = "";
        return;
    }

    const reader = new FileReader();

    reader.onload = function () {
        const resumeData = {
            name: file.name,
            data: reader.result
        };

        if (saveData(KEYS.resume, resumeData)) {
            renderResume();
            showToast("Resume uploaded successfully!");
        }

        resumeInput.value = "";
    };

    reader.onerror = function () {
        showToast("Unable to read the selected file.");
    };

    reader.readAsDataURL(file);
});

// =====================================
// DASHBOARD
// =====================================

function updateDashboard() {
    document.getElementById("skillCount").textContent = skills.length;
    document.getElementById("projectCount").textContent = projects.length;
    document.getElementById("certificateCount").textContent = certificates.length;
}

// =====================================
// MODAL CLOSE BUTTONS
// =====================================

document.querySelectorAll("[data-close]").forEach(button => {
    button.addEventListener("click", function () {
        closeModal(this.dataset.close);
    });
});

document.querySelectorAll(".custom-modal").forEach(modal => {
    modal.addEventListener("click", function (event) {
        if (event.target === modal) {
            modal.classList.remove("show");
        }
    });
});

// =====================================
// INITIAL SETUP
// =====================================

loadProfile();
renderSkills();
renderProjects();
renderCertificates();
renderResume();
updateDashboard();
