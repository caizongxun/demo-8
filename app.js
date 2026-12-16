/* ==========================================================================
   Brightpath Academy — Interactive Studio Engine
   Zero external dependencies | file:// & single-file safe
   ========================================================================== */
(function () {
  "use strict";

  const THEME_KEY = "brightpath_theme";
  const THEMES = ["sage", "clay", "ink"];
  const THEME_LABELS = { sage: "Sage", clay: "Clay", ink: "Ink" };
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* 1. Theme Switching + Persistence */
  function applyTheme(theme) {
    const safe = THEMES.includes(theme) ? theme : "sage";
    document.documentElement.setAttribute("data-theme", safe);
    try {
      window.localStorage.setItem(THEME_KEY, safe);
    } catch (_e) {
      /* Storage may be unavailable in strict sandbox previews */
    }
    document.querySelectorAll("[data-set-theme]").forEach((btn) => {
      const active = btn.getAttribute("data-set-theme") === safe;
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
    const mobileLbl = document.getElementById("mobileThemeLabel");
    if (mobileLbl) mobileLbl.textContent = THEME_LABELS[safe];
  }

  let initialTheme = document.documentElement.getAttribute("data-theme") || "sage";
  try {
    const saved = window.localStorage.getItem(THEME_KEY);
    if (saved && THEMES.includes(saved)) initialTheme = saved;
  } catch (_e) {
    /* ignore */
  }
  applyTheme(initialTheme);

  document.querySelectorAll("[data-set-theme]").forEach((btn) => {
    btn.addEventListener("click", () => {
      applyTheme(btn.getAttribute("data-set-theme"));
    });
  });

  const mobileCycleBtn = document.getElementById("mobileThemeCycle");
  if (mobileCycleBtn) {
    mobileCycleBtn.addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-theme") || "sage";
      const next = THEMES[(THEMES.indexOf(current) + 1) % THEMES.length];
      applyTheme(next);
    });
  }

  /* 2. Hero Entrance Trigger */
  window.requestAnimationFrame(() => {
    document.body.classList.add("is-ready");
  });

  /* 3. Mobile Popover Drawer */
  const menuToggle = document.getElementById("menuToggle");
  const menuClose = document.getElementById("menuClose");
  const drawer = document.getElementById("mobileDrawer");
  const backdrop = document.getElementById("drawerBackdrop");

  function setDrawer(open) {
    if (!drawer || !backdrop || !menuToggle) return;
    drawer.classList.toggle("is-open", open);
    backdrop.classList.toggle("is-open", open);
    drawer.setAttribute("aria-hidden", open ? "false" : "true");
    menuToggle.setAttribute("aria-expanded", open ? "true" : "false");
  }

  if (menuToggle) menuToggle.addEventListener("click", () => setDrawer(!drawer.classList.contains("is-open")));
  if (menuClose) menuClose.addEventListener("click", () => setDrawer(false));
  if (backdrop) backdrop.addEventListener("click", () => setDrawer(false));
  document.querySelectorAll("[data-drawer-link]").forEach((link) => {
    link.addEventListener("click", () => setDrawer(false));
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setDrawer(false);
  });

  /* 4. Scroll-Driven Reading Thread + Pencil-Underline Manifesto + Capstone Parallax */
  const progressThread = document.getElementById("progressThread");
  const manifestoZone = document.getElementById("manifesto");
  const clauses = Array.from(document.querySelectorAll(".manifesto-clause"));
  const readingPct = document.getElementById("readingPct");
  const capstonePlate = document.getElementById("capstonePlate");

  let ticking = false;
  function updateScrollEffects() {
    ticking = false;
    const doc = document.documentElement;
    const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
    const globalRatio = Math.min(1, Math.max(0, window.scrollY / maxScroll));

    if (progressThread) {
      progressThread.style.transform = `scaleX(${globalRatio.toFixed(4)})`;
    }

    if (manifestoZone && clauses.length) {
      const rect = manifestoZone.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const start = vh * 0.82;
      const span = Math.max(260, rect.height + vh * 0.28);
      const localProgress = Math.min(1, Math.max(0, (start - rect.top) / span));

      if (readingPct) {
        readingPct.textContent = `${Math.round(localProgress * 100)}%`;
      }

      if (!prefersReduced) {
        const count = clauses.length;
        clauses.forEach((clause, idx) => {
          const segStart = idx / count;
          const segEnd = (idx + 0.85) / count;
          const t = Math.min(1, Math.max(0, (localProgress - segStart) / Math.max(0.08, segEnd - segStart)));
          const opacity = 0.24 + t * 0.76;
          const shift = (1 - t) * 10;
          clause.style.setProperty("--clause-opacity", opacity.toFixed(3));
          clause.style.setProperty("--clause-shift", `${shift.toFixed(1)}px`);
          clause.querySelectorAll(".pencil-mark").forEach((mark) => {
            const fill = Math.min(100, Math.max(0, Math.round(t * 100)));
            mark.style.setProperty("--underline-fill", `${fill}%`);
          });
        });
      }
    }

    if (capstonePlate && !prefersReduced) {
      const rect = capstonePlate.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const vis = Math.min(1, Math.max(0, (vh - rect.top) / (vh + rect.height)));
      const scale = 1.045 - vis * 0.045;
      const shiftY = (0.5 - vis) * 14;
      capstonePlate.style.setProperty("--plate-scale", scale.toFixed(4));
      capstonePlate.style.setProperty("--plate-y", `${shiftY.toFixed(1)}px`);
    }
  }

  function requestScrollTick() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(updateScrollEffects);
    }
  }

  window.addEventListener("scroll", requestScrollTick, { passive: true });
  window.addEventListener("resize", requestScrollTick, { passive: true });
  updateScrollEffects();

  /* 5. Soft Reveal Observer */
  const revealEls = document.querySelectorAll(".reveal-soft");
  if ("IntersectionObserver" in window && !prefersReduced) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-in"));
  }

  /* 6. Curriculum Track Switcher & 4-Week Studio Syllabus */
  const TRACK_DATA = {
    product: {
      title: "Product Craft & Visual Storytelling",
      desc: "Shape calm, legible interfaces from first pencil wireframe to shipped case study with weekly mentor critiques.",
      duration: "8 Weeks",
      hours: "6 hrs / week",
      seats: "4 seats left",
      baseHours: 48,
      baseTuition: 1180,
      weeks: [
        { num: "Phase 01", title: "Problem Framing & Paper Flows", desc: "Map real user friction on paper before touching a screen, trimming unnecessary steps.", foot: "Deliverable: Annotated flow notebook" },
        { num: "Phase 02", title: "Hierarchy, Rhythm & Soft Type", desc: "Pair readable type scales with calm spacing ladders and accessible color tokens.", foot: "Deliverable: Living type specimen" },
        { num: "Phase 03", title: "Interactive Prototypes & States", desc: "Design empty, loading, and error states alongside responsive mobile breakpoints.", foot: "Deliverable: Tested mobile prototype" },
        { num: "Phase 04", title: "Capstone Critique & Case Study", desc: "Present your finished product narrative live to practitioners and peers.", foot: "Deliverable: Published portfolio study" }
      ]
    },
    systems: {
      title: "Design Systems & Token Architecture",
      desc: "Build maintainable multi-theme component libraries that designers and frontend engineers actually enjoy using.",
      duration: "10 Weeks",
      hours: "7 hrs / week",
      seats: "6 seats left",
      baseHours: 64,
      baseTuition: 1340,
      weeks: [
        { num: "Phase 01", title: "Audit & Primitive Foundations", desc: "Inventory existing patterns and establish semantic spacing, radius, and surface ramps.", foot: "Deliverable: 3-layer token schema" },
        { num: "Phase 02", title: "Accessible Core Components", desc: "Engineer focus rings, keyboard flows, and touch-safe controls across light and dark modes.", foot: "Deliverable: 12 audited UI primitives" },
        { num: "Phase 03", title: "Documentation That Gets Read", desc: "Write concise do/don't guidance and live interactive usage examples.", foot: "Deliverable: Team handbook portal" },
        { num: "Phase 04", title: "Governance & Adoption Rituals", desc: "Run calm office hours, version releases, and contribution reviews.", foot: "Deliverable: System rollout playbook" }
      ]
    },
    code: {
      title: "Creative Frontend & Motion Craft",
      desc: "Bridge visual sensibility and modern HTML, CSS, and JavaScript to craft tactile, responsive web experiences.",
      duration: "10 Weeks",
      hours: "8 hrs / week",
      seats: "3 seats left",
      baseHours: 72,
      baseTuition: 1420,
      weeks: [
        { num: "Phase 01", title: "Modern Layout & Fluid Grids", desc: "Master CSS Grid, container queries, and intrinsic responsive typography.", foot: "Deliverable: Fluid editorial layout" },
        { num: "Phase 02", title: "Physics-Inspired UI Motion", desc: "Choreograph scroll progress, gentle eases, and reduced-motion fallbacks.", foot: "Deliverable: Motion study microsite" },
        { num: "Phase 03", title: "Interactive State & Micro-Tools", desc: "Build calculators, filters, and live feedback loops with clean vanilla JS.", foot: "Deliverable: Interactive studio widget" },
        { num: "Phase 04", title: "Performance & Real-Device QA", desc: "Audit Core Web Vitals, 360px viewports, and zero-error accessibility.", foot: "Deliverable: Production showcase" }
      ]
    },
    research: {
      title: "Editorial Research & UX Writing",
      desc: "Turn complex technical subjects into clear, warm human narratives, onboarding flows, and trustworthy product copy.",
      duration: "6 Weeks",
      hours: "5 hrs / week",
      seats: "5 seats left",
      baseHours: 36,
      baseTuition: 960,
      weeks: [
        { num: "Phase 01", title: "Listening Interviews & Synthesis", desc: "Conduct calm qualitative sessions and distill patterns into sharp insights.", foot: "Deliverable: Research insight brief" },
        { num: "Phase 02", title: "Voice, Tone & Microcopy", desc: "Craft clear buttons, helpful error recovery, and uncluttered empty states.", foot: "Deliverable: Product voice guide" },
        { num: "Phase 03", title: "Long-Form Narrative Structure", desc: "Organize essays, product launches, and guides so busy readers finish.", foot: "Deliverable: Editorial launch piece" },
        { num: "Phase 04", title: "Peer Editing & Publication", desc: "Refine drafts through line-by-line studio workshopping.", foot: "Deliverable: Final writing folio" }
      ]
    }
  };

  const trackTabs = document.querySelectorAll("[data-track-tab]");
  const syllabusRail = document.getElementById("syllabusRail");
  const trackTitle = document.getElementById("trackSummaryTitle");
  const trackDesc = document.getElementById("trackSummaryDesc");
  const trackDur = document.getElementById("trackMetaDuration");
  const trackHrs = document.getElementById("trackMetaHours");
  const trackSeats = document.getElementById("trackMetaSeats");

  function renderTrack(key, animate) {
    const data = TRACK_DATA[key] || TRACK_DATA.product;
    trackTabs.forEach((btn) => {
      const active = btn.getAttribute("data-track-tab") === key;
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });

    const paint = () => {
      if (trackTitle) trackTitle.textContent = data.title;
      if (trackDesc) trackDesc.textContent = data.desc;
      if (trackDur) trackDur.textContent = data.duration;
      if (trackHrs) trackHrs.textContent = data.hours;
      if (trackSeats) trackSeats.textContent = data.seats;
      if (syllabusRail) {
        syllabusRail.innerHTML = data.weeks
          .map(
            (w) => `
          <article class="week-card">
            <span class="week-num">${w.num}</span>
            <h3 class="week-title">${w.title}</h3>
            <p class="week-desc">${w.desc}</p>
            <div class="week-foot">${w.foot}</div>
          </article>`
          )
          .join("");
        syllabusRail.classList.remove("is-switching");
      }
    };

    if (animate && syllabusRail && !prefersReduced) {
      syllabusRail.classList.add("is-switching");
      window.setTimeout(paint, 140);
    } else {
      paint();
    }
  }

  trackTabs.forEach((btn) => {
    btn.addEventListener("click", () => {
      renderTrack(btn.getAttribute("data-track-tab"), true);
    });
  });
  renderTrack("product", false);

  /* 7. Interactive Study Pace & Cohort Readiness Planner */
  const plannerTrack = document.getElementById("plannerTrack");
  const plannerHours = document.getElementById("plannerHours");
  const plannerHoursVal = document.getElementById("plannerHoursVal");
  const formatBtns = document.querySelectorAll("[data-format-btn]");
  const addonCritique = document.getElementById("addonCritique");
  const addonCareer = document.getElementById("addonCareer");

  const outPaceBadge = document.getElementById("outPaceBadge");
  const outWeeks = document.getElementById("outWeeks");
  const outTuition = document.getElementById("outTuition");
  const outMonthly = document.getElementById("outMonthly");
  const outFinishNote = document.getElementById("outFinishNote");

  const barCritique = document.getElementById("barCritique");
  const barPractice = document.getElementById("barPractice");
  const barCapstone = document.getElementById("barCapstone");
  const lblCritique = document.getElementById("lblCritique");
  const lblPractice = document.getElementById("lblPractice");
  const lblCapstone = document.getElementById("lblCapstone");

  const syncPlanBtn = document.getElementById("syncPlanBtn");
  const plannerSyncNote = document.getElementById("plannerSyncNote");

  let selectedFormat = "cohort";
  const FORMAT_MULT = { cohort: 1.0, async: 0.78, mentored: 1.38 };
  const FORMAT_LABELS = {
    cohort: "Live Studio Cohort",
    async: "Guided Async",
    mentored: "1-on-1 Mentored"
  };

  function computePlan() {
    const key = plannerTrack ? plannerTrack.value : "product";
    const info = TRACK_DATA[key] || TRACK_DATA.product;
    const hrs = plannerHours ? Number(plannerHours.value) : 6;
    if (plannerHoursVal) plannerHoursVal.textContent = `${hrs} hrs / week`;

    const weeks = Math.max(4, Math.ceil(info.baseHours / hrs));
    let tuition = Math.round(info.baseTuition * (FORMAT_MULT[selectedFormat] || 1));
    if (addonCritique && addonCritique.checked) tuition += 220;
    if (addonCareer && addonCareer.checked) tuition += 180;
    const monthly = Math.round(tuition / 3);

    let paceLabel = "Balanced Studio Pace";
    if (hrs <= 4) paceLabel = "Unhurried Evening Pace";
    else if (hrs >= 10) paceLabel = "Focused Intensive Pace";

    if (outPaceBadge) outPaceBadge.textContent = paceLabel;
    if (outWeeks) outWeeks.textContent = `${weeks} weeks`;
    if (outFinishNote) outFinishNote.textContent = `${info.baseHours} studio hours total`;
    if (outTuition) outTuition.textContent = `$${tuition.toLocaleString("en-US")}`;
    if (outMonthly) outMonthly.textContent = `or 3 × $${monthly.toLocaleString("en-US")} interest-free`;

    const critiqueHrs = selectedFormat === "async" ? 0.8 : selectedFormat === "mentored" ? 2.0 : 1.5;
    const practiceHrs = Math.max(1, Number((hrs * 0.48).toFixed(1)));
    const capstoneHrs = Math.max(0.8, Number((hrs - critiqueHrs - practiceHrs).toFixed(1)));

    const cPct = Math.min(100, Math.round((critiqueHrs / hrs) * 100));
    const pPct = Math.min(100, Math.round((practiceHrs / hrs) * 100));
    const kPct = Math.min(100, Math.max(12, 100 - cPct - pPct));

    if (barCritique) barCritique.style.width = `${cPct}%`;
    if (barPractice) barPractice.style.width = `${pPct}%`;
    if (barCapstone) barCapstone.style.width = `${kPct}%`;
    if (lblCritique) lblCritique.textContent = `${critiqueHrs.toFixed(1)} hrs`;
    if (lblPractice) lblPractice.textContent = `${practiceHrs.toFixed(1)} hrs`;
    if (lblCapstone) lblCapstone.textContent = `${capstoneHrs.toFixed(1)} hrs`;

    return {
      trackName: info.title,
      formatLabel: FORMAT_LABELS[selectedFormat],
      hrs,
      weeks,
      tuition
    };
  }

  formatBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedFormat = btn.getAttribute("data-format-btn") || "cohort";
      formatBtns.forEach((b) => {
        b.setAttribute("aria-pressed", b === btn ? "true" : "false");
      });
      computePlan();
    });
  });

  [plannerTrack, plannerHours, addonCritique, addonCareer].forEach((el) => {
    if (el) el.addEventListener("input", computePlan);
    if (el) el.addEventListener("change", computePlan);
  });

  computePlan();

  if (syncPlanBtn) {
    syncPlanBtn.addEventListener("click", () => {
      const plan = computePlan();
      const applyTrack = document.getElementById("applyTrack");
      const applyNote = document.getElementById("applyNote");
      if (applyTrack && plannerTrack) applyTrack.value = plannerTrack.value;
      if (applyNote) {
        applyNote.value = `Study Plan: ${plan.trackName} · ${plan.formatLabel} · ${plan.hrs} hrs/wk (${plan.weeks} weeks, est. $${plan.tuition.toLocaleString("en-US")}).`;
      }
      if (plannerSyncNote) {
        plannerSyncNote.textContent = `Synced to your application: ${plan.trackName} (${plan.weeks} weeks · $${plan.tuition.toLocaleString("en-US")}).`;
      }
      const applySection = document.getElementById("apply");
      if (applySection) applySection.scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth" });
    });
  }

  /* 8. Smooth FAQ Accordion */
  document.querySelectorAll(".faq-trigger").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const item = trigger.closest(".faq-item");
      const open = trigger.getAttribute("aria-expanded") === "true";
      trigger.setAttribute("aria-expanded", open ? "false" : "true");
      if (item) item.classList.toggle("is-open", !open);
    });
  });

  /* 9. Admissions Form Inline Validation & Calm Feedback */
  const applyForm = document.getElementById("admissionsForm");
  const formStatus = document.getElementById("formStatus");
  if (applyForm && formStatus) {
    applyForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const nameVal = (document.getElementById("applyName")?.value || "").trim();
      const emailVal = (document.getElementById("applyEmail")?.value || "").trim();
      const trackSel = document.getElementById("applyTrack");
      const trackLabel = trackSel ? trackSel.options[trackSel.selectedIndex].text : "Product Craft";

      if (nameVal.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
        formStatus.className = "form-status is-visible is-error";
        formStatus.textContent = "Please enter your full name and a valid email address so we can send the syllabus packet.";
        return;
      }

      formStatus.className = "form-status is-visible is-ok";
      formStatus.textContent = `Thank you, ${nameVal}. Your ${trackLabel} syllabus packet and Spring 2027 studio seat guide have been prepared for ${emailVal}.`;
    });
  }
})();
