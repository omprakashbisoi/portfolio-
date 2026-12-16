(() => {
  const CANDIDATE_JSON = {
    name: "Om Prakash Bisoi",
    role: "Backend Developer | Software Engineer",
    location: "Bhubaneswar, Odisha, India",
    seeking: "Backend / Software Engineering Internships",
    education: {
      university: "Veer Surendra Sai University of Technology (VSSUT), Burla",
      degree: "B.Tech in Production Engineering",
      duration: "2024 - 2028",
      cgpa: 8.5,
      fourth_sem_sgpa: 9.16
    },
    experience: [
      {
        company: "Maruti Suzuki India Limited (MSIL)",
        team: "Digital Enterprise - AOS",
        location: "Gurugram, Haryana",
        role: "Backend Developer Intern",
        period: "May 2026 - Jul 2026",
        project: "iServe Knowledge-Based Chatbot APIs",
        stack: ["Python", "FastAPI", "Pydantic", "OpenAPI", "MySQL", "Git"]
      }
    ],
    skills: {
      languages: ["Python", "C++", "Go", "SQL"],
      backend: ["FastAPI", "Django", "Django REST Framework", "REST APIs", "JWT", "Pydantic"],
      databases: ["MySQL"],
      web_and_tools: ["JavaScript", "HTML5", "CSS3", "Git", "GitHub"],
      exploring: ["Machine Learning", "Deep Learning", "LLMs"]
    },
    problem_solving: {
      platform: "LeetCode",
      problems_solved: "300+",
      primary_language: "C++",
      profile: "https://leetcode.com/u/omprakash200345/"
    },
    links: {
      github: "https://github.com/omprakashbisoi",
      linkedin: "https://www.linkedin.com/in/om-prakash-bisoi/",
      email: "omprakashbisoi5@gmail.com"
    }
  };

  const PROJECT_DETAILS = {
    carlelo: {
      badge: "Python · Django · MySQL",
      title: "CarLelo (B2C) — Used Car Marketplace",
      status: "redevelopment",
      summary:
        "Full-stack marketplace built around role-separated buyer, seller, and super-admin workflows, backed by a normalized MySQL schema and location-aware discovery. Currently in a redevelopment phase.",
      flow: "Client Browser -> Django Views & Auth -> Role Guards (Buyer/Seller/Admin) -> MySQL Schema (Users, Listings, Bookings, Orders)",
      modules: [
        "Email-based authentication with OTP password reset workflow",
        "Latitude/longitude-based car discovery for location-relevant listings",
        "Seller dashboard with complete CRUD capabilities for vehicle listings",
        "Buyer wishlist, profile management, booking flow, and order tracking",
        "Super Admin dashboard with full CRUD oversight across all modules",
        "Planned: Django REST Framework (DRF) API layer for decoupled clients"
      ],
      repoUrl: "https://github.com/omprakashbisoi/project_car_lelo",
      cloneCmd: "git clone https://github.com/omprakashbisoi/project_car_lelo.git"
    },
    "golang-auth": {
      badge: "Golang · Session Auth",
      title: "Modular Authentication System (Golang)",
      summary:
        "Lightweight, framework-independent authentication backend built in Go to handle user lifecycle and session state cleanly without heavy framework lock-in.",
      flow: "HTTP Client -> Go Handlers & Middleware -> Password Hashing & Session Store -> Protected Routes",
      modules: [
        "Secure user signup and login request handling",
        "Session creation, validation, and clean logout invalidation",
        "Modular package structure separating routing, auth logic, and templates",
        "Framework-independent design for straightforward integration"
      ],
      repoUrl: "https://github.com/omprakashbisoi/Project-golang-login-signup-",
      cloneCmd: "git clone https://github.com/omprakashbisoi/Project-golang-login-signup-.git"
    },
    "django-blog": {
      badge: "Python · Django · RBAC",
      title: "Blog Website with Role-Based Access Control",
      summary:
        "Publishing platform built in Django demonstrating strict authorization rules across three operational roles—Admin, Editor, and Manager.",
      flow: "User Request -> Django Auth -> RBAC Permission Checks (Admin / Editor / Manager) -> Posts & Users DB",
      modules: [
        "Three distinct roles: Admin, Editor, and Manager with scoped capabilities",
        "Authentication and authorization guards for content creation, editing, and publishing",
        "Structured post lifecycle and user permission management"
      ],
      repoUrl: "https://github.com/omprakashbisoi/django-blog",
      cloneCmd: "git clone https://github.com/omprakashbisoi/django-blog.git"
    },
    itplacementx: {
      badge: "In Progress · Django · JWT",
      title: "ITPlacementX — Career Acceleration Platform",
      summary:
        "Backend architecture for a career mentorship and hiring-network platform connecting trainees, trainers, companies, and administrators.",
      flow: "Client (Next.js Planned) -> Django REST API + JWT Auth -> Email OTP Service -> MySQL (Profiles & Mentorship)",
      modules: [
        "Role-based architecture for Trainee, Trainer, Company, and Admin accounts",
        "Stateless JWT authentication for protected API routes",
        "Email OTP verification and structured registration workflow",
        "Mentorship scheduling and trainer profile modules",
        "Planned: Public GitHub release and React/Next.js frontend"
      ],
      repoUrl: null,
      cloneCmd: null
    }
  };

  // Shared with playground.js (API playground)
  window.PORTFOLIO_DATA = { candidate: CANDIDATE_JSON, projects: PROJECT_DETAILS };

  // DOM helpers
  function createEl(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
  }

  // Toast helper
  const toastEl = document.getElementById("toast");
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2600);
  }

  async function copyText(text, successMsg) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const temp = document.createElement("textarea");
        temp.value = text;
        temp.style.position = "fixed";
        temp.style.opacity = "0";
        document.body.appendChild(temp);
        temp.select();
        document.execCommand("copy");
        document.body.removeChild(temp);
      }
      showToast(successMsg);
    } catch {
      showToast("Copy failed — please copy manually.");
    }
  }

  // Mobile navigation
  const navToggle = document.getElementById("navToggle");
  const primaryNav = document.getElementById("primaryNav");

  if (navToggle && primaryNav) {
    navToggle.addEventListener("click", () => {
      const isOpen = primaryNav.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });

    primaryNav.querySelectorAll("a, button").forEach((item) => {
      item.addEventListener("click", () => {
        primaryNav.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Experience tabs
  const expTabButtons = document.querySelectorAll("[data-exp-tab]");
  const expPanels = {
    responsibilities: document.getElementById("exp-panel-responsibilities"),
    architecture: document.getElementById("exp-panel-architecture")
  };

  expTabButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.getAttribute("data-exp-tab");
      expTabButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("active", active);
        b.setAttribute("aria-selected", String(active));
      });
      Object.entries(expPanels).forEach(([key, panel]) => {
        if (!panel) return;
        const show = key === target;
        panel.hidden = !show;
        panel.classList.toggle("active", show);
      });
    });
  });

  // Combined Project Filtering & Live Search
  const filterButtons = document.querySelectorAll(".filter-btn");
  const projectCards = document.querySelectorAll(".project-card");
  const projectSearch = document.getElementById("projectSearch");
  const emptyProjects = document.getElementById("emptyProjects");
  const resetFiltersBtn = document.getElementById("resetFiltersBtn");

  let activeFilter = "all";
  let searchQuery = "";

  function applyProjectFilters() {
    let visibleCount = 0;
    const query = searchQuery.trim().toLowerCase();

    projectCards.forEach((card) => {
      const categories = (card.getAttribute("data-category") || "").split(/\s+/);
      const matchesCategory = activeFilter === "all" || categories.includes(activeFilter);
      const matchesSearch = !query || card.textContent.toLowerCase().includes(query);
      const visible = matchesCategory && matchesSearch;

      card.classList.toggle("is-hidden", !visible);
      if (visible) visibleCount += 1;
    });

    if (emptyProjects) {
      emptyProjects.hidden = visibleCount > 0;
    }
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeFilter = btn.getAttribute("data-filter") || "all";
      filterButtons.forEach((b) => b.classList.toggle("active", b === btn));
      applyProjectFilters();
    });
  });

  if (projectSearch) {
    projectSearch.addEventListener("input", (e) => {
      searchQuery = e.target.value;
      applyProjectFilters();
    });
  }

  if (resetFiltersBtn) {
    resetFiltersBtn.addEventListener("click", () => {
      activeFilter = "all";
      searchQuery = "";
      if (projectSearch) projectSearch.value = "";
      filterButtons.forEach((b) => b.classList.toggle("active", b.getAttribute("data-filter") === "all"));
      applyProjectFilters();
    });
  }

  // Copy email buttons
  document.querySelectorAll(".copy-email-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const email = btn.getAttribute("data-email") || "omprakashbisoi5@gmail.com";
      copyText(email, `Copied ${email} to clipboard`);
    });
  });

  // Project Architecture Modal
  const archModal = document.getElementById("archModal");
  const modalBadge = document.getElementById("modalBadge");
  const modalTitle = document.getElementById("modalTitle");
  const modalBody = document.getElementById("modalBody");
  const modalFooter = document.getElementById("modalFooter");
  const modalClose = document.getElementById("modalClose");
  let lastFocusedEl = null;

  function openArchModal(projectKey) {
    const data = PROJECT_DETAILS[projectKey];
    if (!data || !archModal) return;

    lastFocusedEl = document.activeElement;
    modalBadge.textContent = data.badge;
    modalTitle.textContent = data.title;

    modalBody.innerHTML = "";
    modalFooter.innerHTML = "";

    const summaryP = createEl("p", "", data.summary);
    summaryP.style.margin = "0";
    modalBody.appendChild(summaryP);

    const flowSection = createEl("div");
    flowSection.appendChild(createEl("h4", "modal-section-title", "System Flow"));
    flowSection.appendChild(createEl("div", "modal-flow", data.flow));
    modalBody.appendChild(flowSection);

    const modSection = createEl("div");
    modSection.appendChild(createEl("h4", "modal-section-title", "Key Modules & Implementation"));
    const ul = createEl("ul", "clean-list");
    ul.style.marginBottom = "0";
    data.modules.forEach((item) => {
      ul.appendChild(createEl("li", "", item));
    });
    modSection.appendChild(ul);
    modalBody.appendChild(modSection);

    if (data.cloneCmd) {
      const cloneSection = createEl("div");
      cloneSection.appendChild(createEl("h4", "modal-section-title", "Clone Repository"));
      const box = createEl("div", "clone-box");
      box.appendChild(createEl("code", "", data.cloneCmd));
      const copyCmdBtn = createEl("button", "inline-copy-btn", "Copy");
      copyCmdBtn.type = "button";
      copyCmdBtn.addEventListener("click", () => copyText(data.cloneCmd, "Git clone command copied"));
      box.appendChild(copyCmdBtn);
      cloneSection.appendChild(box);
      modalBody.appendChild(cloneSection);
    }

    const closeBtn = createEl("button", "btn btn-secondary btn-sm", "Close");
    closeBtn.type = "button";
    closeBtn.addEventListener("click", closeAllModals);
    modalFooter.appendChild(closeBtn);

    if (data.repoUrl) {
      const repoLink = createEl("a", "btn btn-primary btn-sm", "Open on GitHub");
      repoLink.href = data.repoUrl;
      repoLink.target = "_blank";
      repoLink.rel = "noopener noreferrer";
      modalFooter.appendChild(repoLink);
    }

    archModal.hidden = false;
    document.body.style.overflow = "hidden";
    modalClose.focus();
  }

  document.querySelectorAll(".open-arch-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      openArchModal(btn.getAttribute("data-project"));
    });
  });

  // Developer JSON View Modal with safe syntax highlighting
  const jsonModal = document.getElementById("jsonModal");
  const jsonViewer = document.getElementById("jsonViewer");
  const openJsonBtn = document.getElementById("openJsonBtn");
  const jsonModalClose = document.getElementById("jsonModalClose");
  const jsonModalDone = document.getElementById("jsonModalDone");
  const copyJsonBtn = document.getElementById("copyJsonBtn");

  function renderHighlightedJson(container, obj) {
    container.innerHTML = "";
    const formatted = JSON.stringify(obj, null, 2);
    const tokenRegex = /("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?)/g;
    let lastIndex = 0;

    for (const match of formatted.matchAll(tokenRegex)) {
      if (match.index > lastIndex) {
        container.appendChild(document.createTextNode(formatted.slice(lastIndex, match.index)));
      }
      const token = match[0];
      let cls = "json-num";
      if (token.startsWith('"')) {
        cls = token.endsWith(":") ? "json-key" : "json-str";
      }
      container.appendChild(createEl("span", cls, token));
      lastIndex = match.index + token.length;
    }

    if (lastIndex < formatted.length) {
      container.appendChild(document.createTextNode(formatted.slice(lastIndex)));
    }
  }

  function openJsonModal() {
    if (!jsonModal || !jsonViewer) return;
    lastFocusedEl = document.activeElement;
    renderHighlightedJson(jsonViewer, CANDIDATE_JSON);
    jsonModal.hidden = false;
    document.body.style.overflow = "hidden";
    if (jsonModalClose) jsonModalClose.focus();
  }

  if (openJsonBtn) {
    openJsonBtn.addEventListener("click", openJsonModal);
  }

  if (copyJsonBtn) {
    copyJsonBtn.addEventListener("click", () => {
      copyText(JSON.stringify(CANDIDATE_JSON, null, 2), "Candidate JSON copied to clipboard");
    });
  }

  // Command Palette (Ctrl+K / Cmd+K)
  const cmdModal = document.getElementById("cmdModal");
  const cmdInput = document.getElementById("cmdInput");
  const cmdList = document.getElementById("cmdList");
  const cmdPaletteTrigger = document.getElementById("cmdPaletteTrigger");

  const COMMANDS = [
    { label: "Jump to Experience (Maruti Suzuki)", hint: "#experience", action: () => navigateTo("#experience") },
    { label: "Jump to Projects", hint: "#projects", action: () => navigateTo("#projects") },
    { label: "Jump to Skills & DSA", hint: "#skills", action: () => navigateTo("#skills") },
    { label: "Jump to Education (VSSUT)", hint: "#education", action: () => navigateTo("#education") },
    { label: "Jump to Contact", hint: "#contact", action: () => navigateTo("#contact") },
    { label: "Inspect CarLelo Architecture", hint: "Modal", action: () => openArchModal("carlelo") },
    { label: "Inspect Golang Auth Architecture", hint: "Modal", action: () => openArchModal("golang-auth") },
    { label: "Inspect Django Blog RBAC Architecture", hint: "Modal", action: () => openArchModal("django-blog") },
    { label: "View Developer Profile as JSON", hint: "API", action: openJsonModal },
    { label: "Jump to Live GitHub & LeetCode Stats", hint: "#activity", action: () => navigateTo("#activity") },
    { label: "Open API Playground", hint: "#playground", action: () => navigateTo("#playground") },
    { label: "Read CarLelo Case Study", hint: "Page", action: () => (window.location.href = "case-studies/carlelo.html") },
    { label: "Read Golang Auth Case Study", hint: "Page", action: () => (window.location.href = "case-studies/golang-auth.html") },
    { label: "Read Django Blog Case Study", hint: "Page", action: () => (window.location.href = "case-studies/django-blog.html") },
    { label: "Toggle Dark / Light Theme", hint: "Theme", action: () => window.toggleTheme && window.toggleTheme() },
    {
      label: "Copy Email Address (omprakashbisoi5@gmail.com)",
      hint: "Clipboard",
      action: () => copyText("omprakashbisoi5@gmail.com", "Copied omprakashbisoi5@gmail.com")
    },
    {
      label: "Open Resume PDF",
      hint: "PDF",
      action: () => window.open("assets/Om_Prakash_Bisoi_Resume.pdf", "_blank", "noopener")
    },
    {
      label: "Open GitHub Profile",
      hint: "External",
      action: () => window.open("https://github.com/omprakashbisoi", "_blank", "noopener")
    },
    {
      label: "Open LeetCode Profile (300+ Solved)",
      hint: "External",
      action: () => window.open("https://leetcode.com/u/omprakash200345/", "_blank", "noopener")
    }
  ];

  let filteredCommands = [...COMMANDS];
  let selectedCmdIndex = 0;

  function navigateTo(hash) {
    const target = document.querySelector(hash);
    if (target) target.scrollIntoView({ behavior: "smooth" });
  }

  function renderCommands() {
    if (!cmdList) return;
    cmdList.innerHTML = "";

    if (filteredCommands.length === 0) {
      const emptyLi = createEl("li");
      const msg = createEl("div", "cmd-item", "No matching commands");
      emptyLi.appendChild(msg);
      cmdList.appendChild(emptyLi);
      return;
    }

    filteredCommands.forEach((cmd, index) => {
      const li = createEl("li");
      const btn = createEl("button", `cmd-item${index === selectedCmdIndex ? " is-selected" : ""}`);
      btn.type = "button";
      btn.setAttribute("role", "option");
      btn.setAttribute("aria-selected", String(index === selectedCmdIndex));
      btn.appendChild(createEl("span", "", cmd.label));
      btn.appendChild(createEl("span", "cmd-hint", cmd.hint));
      btn.addEventListener("click", () => {
        closeAllModals();
        cmd.action();
      });
      li.appendChild(btn);
      cmdList.appendChild(li);
    });
  }

  function openCmdPalette() {
    if (!cmdModal || !cmdInput) return;
    lastFocusedEl = document.activeElement;
    cmdInput.value = "";
    filteredCommands = [...COMMANDS];
    selectedCmdIndex = 0;
    renderCommands();
    cmdModal.hidden = false;
    document.body.style.overflow = "hidden";
    cmdInput.focus();
  }

  if (cmdPaletteTrigger) {
    cmdPaletteTrigger.addEventListener("click", openCmdPalette);
  }

  if (cmdInput) {
    cmdInput.addEventListener("input", (e) => {
      const q = e.target.value.trim().toLowerCase();
      filteredCommands = COMMANDS.filter(
        (c) => c.label.toLowerCase().includes(q) || c.hint.toLowerCase().includes(q)
      );
      selectedCmdIndex = 0;
      renderCommands();
    });

    cmdInput.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        if (filteredCommands.length) {
          selectedCmdIndex = (selectedCmdIndex + 1) % filteredCommands.length;
          renderCommands();
        }
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        if (filteredCommands.length) {
          selectedCmdIndex = (selectedCmdIndex - 1 + filteredCommands.length) % filteredCommands.length;
          renderCommands();
        }
      } else if (e.key === "Enter" && filteredCommands[selectedCmdIndex]) {
        e.preventDefault();
        const chosen = filteredCommands[selectedCmdIndex];
        closeAllModals();
        chosen.action();
      }
    });
  }

  function closeAllModals() {
    [archModal, jsonModal, cmdModal].forEach((m) => {
      if (m) m.hidden = true;
    });
    document.body.style.overflow = "";
    if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
      lastFocusedEl.focus();
      lastFocusedEl = null;
    }
  }

  [modalClose, jsonModalClose, jsonModalDone].forEach((btn) => {
    if (btn) btn.addEventListener("click", closeAllModals);
  });

  [archModal, jsonModal, cmdModal].forEach((m) => {
    if (m) {
      m.addEventListener("click", (e) => {
        if (e.target === m) closeAllModals();
      });
    }
  });

  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (cmdModal && cmdModal.hidden) {
        openCmdPalette();
      } else {
        closeAllModals();
      }
    } else if (e.key === "Escape") {
      closeAllModals();
    }
  });

  // Quick contact form -> opens pre-filled email client
  const contactForm = document.getElementById("contactForm");
  if (contactForm) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("senderName").value.trim();
      const org = document.getElementById("senderOrg").value.trim();
      const message = document.getElementById("senderMessage").value.trim();

      const subject = org
        ? `Portfolio Inquiry from ${name} (${org})`
        : `Portfolio Inquiry from ${name}`;
      const body = `${message}\n\n—\n${name}${org ? ` (${org})` : ""}`;

      window.location.href = `mailto:omprakashbisoi5@gmail.com?subject=${encodeURIComponent(
        subject
      )}&body=${encodeURIComponent(body)}`;
      showToast("Opening your email client...");
    });
  }

  // Reveal on scroll (also reveals elements above/at current scroll on anchor jumps)
  const revealEls = document.querySelectorAll(".reveal");

  function revealVisibleElements() {
    const triggerBottom = window.innerHeight - 20;
    revealEls.forEach((el) => {
      if (!el.classList.contains("is-visible") && el.getBoundingClientRect().top < triggerBottom) {
        el.classList.add("is-visible");
      }
    });
  }

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  // Scroll progress, Back-to-Top, and Active Nav Link
  const scrollProgress = document.getElementById("scrollProgress");
  const backToTop = document.getElementById("backToTop");
  const sections = document.querySelectorAll("main section[id]");
  const navLinks = document.querySelectorAll(".primary-nav .nav-link");

  function onScroll() {
    revealVisibleElements();
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (scrollProgress && docHeight > 0) {
      const pct = Math.min(100, Math.max(0, (scrollTop / docHeight) * 100));
      scrollProgress.style.width = `${pct}%`;
    }

    if (backToTop) {
      backToTop.hidden = scrollTop < 420;
    }

    const scrollPos = scrollTop + 120;
    let currentId = "";
    sections.forEach((sec) => {
      if (scrollPos >= sec.offsetTop) {
        currentId = sec.getAttribute("id");
      }
    });
    navLinks.forEach((link) => {
      const href = link.getAttribute("href");
      link.classList.toggle("active", href === `#${currentId}`);
    });
  }

  if (backToTop) {
    backToTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Dynamic footer year
  const yearEl = document.getElementById("currentYear");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();

// Card spotlight (mouse and trackpad only)
(function () {
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

  document
    .querySelectorAll(".figma-exp-card, .figma-glass-box, .highlight-card, .profile-card, .live-card")
    .forEach((card) => {
      card.classList.add("spotlight");
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${e.clientX - r.left}px`);
        card.style.setProperty("--my", `${e.clientY - r.top}px`);
      });
      card.addEventListener("pointerleave", () => {
        card.style.removeProperty("--mx");
        card.style.removeProperty("--my");
      });
    });
})();

// Hero Typing Role Effect + Interactive Orbital Language Map
(function () {
  const typedEl = document.getElementById("typedRole");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const roles = ["Backend Developer", "Software Engineer", "FastAPI & Django Architect", "Problem Solver"];

  if (typedEl && !reduced) {
    let roleIdx = 0;
    let charIdx = roles[0].length;
    let deleting = true;

    function tick() {
      const current = roles[roleIdx];
      if (deleting) {
        charIdx -= 1;
        typedEl.textContent = current.slice(0, charIdx);
        if (charIdx <= 0) {
          deleting = false;
          roleIdx = (roleIdx + 1) % roles.length;
          setTimeout(tick, 320);
          return;
        }
        setTimeout(tick, 45);
      } else {
        charIdx += 1;
        typedEl.textContent = current.slice(0, charIdx);
        if (charIdx >= current.length) {
          deleting = true;
          setTimeout(tick, 2000);
          return;
        }
        setTimeout(tick, 85);
      }
    }
    setTimeout(tick, 1800);
  }

  const SKILL_MAP = {
    python: {
      badge: "Language · Advanced",
      title: "Python",
      desc: "Core backend language used in FastAPI microservices at Maruti Suzuki and full-stack Django platforms (CarLelo, Blog RBAC)."
    },
    cpp: {
      badge: "Language · Advanced",
      title: "C++",
      desc: "Primary language for Data Structures & Algorithms — 300+ problems solved on LeetCode with STL optimization."
    },
    go: {
      badge: "Language · Intermediate",
      title: "Golang",
      desc: "Built a modular, framework-independent authentication service using Go's net/http stdlib, crypto/rand sessions, and MySQL."
    },
    sql: {
      badge: "Language · Querying & Schema",
      title: "SQL",
      desc: "Relational schema design, indexing, joins, and prepared statements across MySQL-backed production and academic systems."
    },
    js: {
      badge: "Web · Interactive Frontend",
      title: "JavaScript",
      desc: "DOM manipulation, client-side routing (API Playground), WebGL enhancements, and interactive dashboards in CarLelo."
    },
    fastapi: {
      badge: "Framework · MSIL Internship",
      title: "FastAPI",
      desc: "Developed REST APIs at Maruti Suzuki India Limited for the iServe Knowledge-Based Chatbot with async routing and OpenAPI."
    },
    django: {
      badge: "Framework · Production Apps",
      title: "Django",
      desc: "Built multi-role marketplaces (CarLelo), RBAC publishing platforms (Blog), and career workflows (ITPlacementX)."
    },
    drf: {
      badge: "API Layer · Django REST",
      title: "Django REST Framework",
      desc: "Configured serializers, permissions, filtering, search, and ordering across 33 REST endpoints in CarLelo."
    },
    mysql: {
      badge: "Database · Relational",
      title: "MySQL",
      desc: "Designed normalized 10-table schemas (CarLelo), prepared Go SQL queries, and analyzed MSIL SR/Incident ticket datasets."
    },
    jwt: {
      badge: "Security · Auth & OTP",
      title: "JWT & Email OTP",
      desc: "Stateless token authentication and 6-digit expiring Email OTP verification/password-reset workflows."
    },
    openapi: {
      badge: "API Contracts · Swagger",
      title: "Swagger / OpenAPI",
      desc: "Interactive API specification, payload validation with Pydantic, and endpoint verification during the MSIL internship."
    },
    git: {
      badge: "Workflow · Version Control",
      title: "Git & GitHub",
      desc: "Branch-based collaboration, clean commit history, and open-source project hosting across backend repositories."
    }
  };

  const orbMap = document.getElementById("orbitalMap");
  if (!orbMap) return;
  const nodes = orbMap.querySelectorAll(".orb-node");
  const wires = orbMap.querySelectorAll(".orb-wire");
  const badgeEl = document.getElementById("orbBadge");
  const descEl = document.getElementById("orbDesc");

  function selectSkill(key) {
    const info = SKILL_MAP[key];
    if (!info) return;

    nodes.forEach((n) => {
      const active = n.getAttribute("data-skill") === key;
      n.classList.toggle("is-active", active);
      n.setAttribute("aria-pressed", String(active));
    });

    wires.forEach((w) => {
      const targets = (w.getAttribute("data-for") || "").split(/\s+/);
      w.classList.toggle("is-hot", targets.includes(key));
    });

    if (badgeEl) badgeEl.textContent = info.badge;
    if (descEl) {
      descEl.textContent = "";
      const strong = document.createElement("strong");
      strong.textContent = `${info.title}: `;
      descEl.append(strong, document.createTextNode(info.desc));
    }
  }

  nodes.forEach((node) => {
    const key = node.getAttribute("data-skill");
    node.addEventListener("pointerenter", () => selectSkill(key));
    node.addEventListener("click", () => selectSkill(key));
  });

  selectSkill("python");
})();
