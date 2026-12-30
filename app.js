/**
 * Interactive modules for Adv. Preetam Mishra's informational chambers site.
 * Zero external runtime dependencies.
 */
(function () {
  "use strict";

  const DATA = window.CHAMBERS_DATA;
  if (!DATA) return;

  const STORAGE_KEYS = {
    bciAccepted: "pm_chambers_bci_accepted_v1",
    theme: "pm_chambers_theme_v1"
  };

  let activeCategory = "all";
  let searchQuery = "";
  let activeForumId = DATA.forums[0].id;
  let activeCredTab = "qualifications";
  let activeChecklistKey = Object.keys(DATA.checklists)[0];
  const checkedItems = new Map(); // key -> Set of indices
  let lastFocusedEl = null;
  let toastTimer = null;

  /* ------------------------------------------------------------------
     Helpers
  ------------------------------------------------------------------ */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function showToast(message) {
    const toast = $("#toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.remove("is-hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.add("is-hidden");
    }, 2800);
  }

  async function copyToClipboard(text, successMsg) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(successMsg);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
      showToast(successMsg);
    }
  }

  function buildWhatsAppUrl(text) {
    return `https://wa.me/${DATA.profile.whatsappNumber}?text=${encodeURIComponent(text)}`;
  }

  /* ------------------------------------------------------------------
     BCI Rule 36 Disclaimer Gate
  ------------------------------------------------------------------ */
  function initDisclaimerGate() {
    const modal = $("#bci-modal");
    const agreeBtn = $("#bci-agree-btn");
    const declineBtn = $("#bci-decline-btn");
    const declinedNote = $("#bci-declined-note");
    const reopenBtn = $("#reopen-disclaimer-btn");

    const openModal = () => {
      lastFocusedEl = document.activeElement;
      declinedNote.classList.add("is-hidden");
      modal.classList.remove("is-hidden");
      document.body.classList.add("modal-open");
      setTimeout(() => agreeBtn.focus(), 40);
    };

    const closeModal = () => {
      modal.classList.add("is-hidden");
      document.body.classList.remove("modal-open");
      if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
        lastFocusedEl.focus();
      }
    };

    let accepted = false;
    try {
      accepted = sessionStorage.getItem(STORAGE_KEYS.bciAccepted) === "yes";
    } catch {
      accepted = false;
    }

    if (!accepted) {
      openModal();
    }

    agreeBtn.addEventListener("click", () => {
      try {
        sessionStorage.setItem(STORAGE_KEYS.bciAccepted, "yes");
      } catch {
        // Ignore storage restrictions
      }
      closeModal();
    });

    declineBtn.addEventListener("click", () => {
      declinedNote.classList.remove("is-hidden");
    });

    if (reopenBtn) {
      reopenBtn.addEventListener("click", openModal);
    }
  }

  /* ------------------------------------------------------------------
     Theme Toggle (Archival Ivory / Evening Charcoal)
  ------------------------------------------------------------------ */
  function initThemeToggle() {
    const toggleBtn = $("#theme-toggle");
    const icon = $("#theme-icon");
    const label = $("#theme-label");

    const applyTheme = (theme) => {
      document.documentElement.setAttribute("data-theme", theme);
      const isEvening = theme === "evening";
      icon.textContent = isEvening ? "☀" : "☽";
      label.textContent = isEvening ? "Ivory" : "Evening";
      toggleBtn.setAttribute(
        "aria-label",
        isEvening ? "Switch to Ivory light theme" : "Switch to Evening dark theme"
      );
    };

    let savedTheme = "ivory";
    try {
      savedTheme = localStorage.getItem(STORAGE_KEYS.theme) || "ivory";
    } catch {
      savedTheme = "ivory";
    }
    applyTheme(savedTheme === "evening" ? "evening" : "ivory");

    toggleBtn.addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-theme");
      const next = current === "evening" ? "ivory" : "evening";
      applyTheme(next);
      try {
        localStorage.setItem(STORAGE_KEYS.theme, next);
      } catch {
        // Ignore storage restrictions
      }
    });
  }

  /* ------------------------------------------------------------------
     Scroll Progress, Scroll Spy & Reveal Animations
  ------------------------------------------------------------------ */
  function initScrollEnhancements() {
    const progressEl = $("#reading-progress");
    const navLinks = $$(".site-nav .nav-link");
    const sections = navLinks
      .map((link) => document.getElementById(link.dataset.section))
      .filter(Boolean);

    const updateProgress = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, (window.scrollY / docHeight) * 100) : 0;
      progressEl.style.width = `${pct.toFixed(1)}%`;
      if (window.scrollY < 260) {
        navLinks.forEach((link) => link.classList.remove("is-active"));
      }
    };

    window.addEventListener("scroll", updateProgress, { passive: true });
    updateProgress();

    // Scroll spy for sticky navigation
    if ("IntersectionObserver" in window && sections.length) {
      const spyObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              navLinks.forEach((link) => {
                link.classList.toggle("is-active", link.dataset.section === entry.target.id);
              });
            }
          });
        },
        { rootMargin: "-30% 0px -58% 0px", threshold: 0 }
      );
      sections.forEach((section) => spyObserver.observe(section));
    }

    // Reveal animations
    const reveals = $$(".reveal");
    if ("IntersectionObserver" in window) {
      const revealObserver = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
      );
      reveals.forEach((el) => revealObserver.observe(el));
    } else {
      reveals.forEach((el) => el.classList.add("is-visible"));
    }
  }

  /* ------------------------------------------------------------------
     Mobile Drawer
  ------------------------------------------------------------------ */
  function initMobileDrawer() {
    const openBtn = $("#mobile-menu-btn");
    const closeBtn = $("#mobile-drawer-close");
    const drawer = $("#mobile-drawer");

    const open = () => {
      drawer.classList.remove("is-hidden");
      drawer.setAttribute("aria-hidden", "false");
      openBtn.setAttribute("aria-expanded", "true");
      document.body.classList.add("modal-open");
    };

    const close = () => {
      drawer.classList.add("is-hidden");
      drawer.setAttribute("aria-hidden", "true");
      openBtn.setAttribute("aria-expanded", "false");
      document.body.classList.remove("modal-open");
    };

    openBtn.addEventListener("click", open);
    closeBtn.addEventListener("click", close);
    drawer.addEventListener("click", (e) => {
      if (e.target === drawer) close();
    });
    $$(".mobile-nav-link", drawer).forEach((link) => {
      link.addEventListener("click", close);
    });

    return { close, isOpen: () => !drawer.classList.contains("is-hidden") };
  }

  /* ------------------------------------------------------------------
     Practice Areas Filter, Search & Slide-Over Briefing Drawer
  ------------------------------------------------------------------ */
  function renderPracticeFilters() {
    const container = $("#practice-filters");
    container.innerHTML = DATA.practiceCategories
      .map(
        (cat) => `
        <button
          type="button"
          role="tab"
          class="filter-tab${cat.id === activeCategory ? " is-active" : ""}"
          aria-selected="${cat.id === activeCategory}"
          data-cat="${escapeHtml(cat.id)}"
        >
          ${escapeHtml(cat.label)}
        </button>
      `
      )
      .join("");

    $$(".filter-tab", container).forEach((btn) => {
      btn.addEventListener("click", () => {
        activeCategory = btn.dataset.cat;
        $$(".filter-tab", container).forEach((b) => {
          const isMatch = b.dataset.cat === activeCategory;
          b.classList.toggle("is-active", isMatch);
          b.setAttribute("aria-selected", String(isMatch));
        });
        renderPracticeGrid();
      });
    });
  }

  function renderPracticeGrid() {
    const grid = $("#practice-grid");
    const emptyEl = $("#practice-empty");
    const q = searchQuery.trim().toLowerCase();

    const filtered = DATA.practiceAreas.filter((item) => {
      const catMatch = activeCategory === "all" || item.category === activeCategory;
      if (!catMatch) return false;
      if (!q) return true;
      const haystack = [
        item.title,
        item.categoryLabel,
        item.shortDesc,
        item.statutes,
        item.overview,
        item.forums.join(" ")
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });

    if (!filtered.length) {
      grid.innerHTML = "";
      emptyEl.classList.remove("is-hidden");
      return;
    }

    emptyEl.classList.add("is-hidden");
    grid.innerHTML = filtered
      .map(
        (item) => `
        <button
          type="button"
          class="practice-card"
          data-practice-id="${escapeHtml(item.id)}"
          id="practice-card-${escapeHtml(item.id)}"
        >
          <div class="practice-card-top">
            <span class="practice-num">${escapeHtml(item.index)}</span>
            <span class="practice-cat">${escapeHtml(item.categoryLabel)}</span>
          </div>
          <h3 class="practice-title">${escapeHtml(item.title)}</h3>
          <p class="practice-desc">${escapeHtml(item.shortDesc)}</p>
          <span class="practice-link-row">
            View briefing <span class="practice-arrow" aria-hidden="true">→</span>
          </span>
        </button>
      `
      )
      .join("");

    $$(".practice-card", grid).forEach((card) => {
      card.addEventListener("click", () => {
        openPracticeDrawer(card.dataset.practiceId);
      });
    });
  }

  function openPracticeDrawer(practiceId) {
    const item = DATA.practiceAreas.find((p) => p.id === practiceId);
    if (!item) return;

    const drawer = $("#practice-drawer");
    const indexEl = $("#drawer-index");
    const bodyEl = $("#drawer-body");
    lastFocusedEl = document.activeElement;

    indexEl.textContent = `${item.index} · ${item.categoryLabel}`;

    const waDraft = `Hello Adv. Preetam Mishra, I would like to request a working-hours consultation regarding ${item.title}. (No confidential facts shared here.)`;

    bodyEl.innerHTML = `
      <h2 class="drawer-title" id="drawer-title">${escapeHtml(item.title)}</h2>
      <p class="drawer-overview">${escapeHtml(item.overview)}</p>

      <div class="drawer-section">
        <h3>Key Forums</h3>
        <div class="drawer-forums">
          ${item.forums.map((f) => `<span class="matter-tag">${escapeHtml(f)}</span>`).join("")}
        </div>
      </div>

      <div class="drawer-section">
        <h3>Relevant Statutory Framework</h3>
        <p>${escapeHtml(item.statutes)}</p>
      </div>

      <div class="drawer-section">
        <h3>Typical Stages of a Matter</h3>
        <ul class="drawer-list">
          ${item.stages.map((s) => `<li>${escapeHtml(s)}</li>`).join("")}
        </ul>
      </div>

      <div class="drawer-section">
        <h3>Helpful Documents for Initial Discussion</h3>
        <ul class="drawer-list">
          ${item.documents.map((d) => `<li>${escapeHtml(d)}</li>`).join("")}
        </ul>
      </div>

      <div class="drawer-cta">
        <a
          href="${escapeHtml(buildWhatsAppUrl(waDraft))}"
          target="_blank"
          rel="noopener noreferrer"
          class="btn btn-primary"
        >
          Inquire via WhatsApp ↗
        </a>
        <a href="tel:+${escapeHtml(DATA.profile.whatsappNumber)}" class="btn btn-outline">
          Call +91 95831 63388
        </a>
      </div>
    `;

    drawer.classList.remove("is-hidden");
    drawer.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    $("#drawer-close-btn").focus();
  }

  function closePracticeDrawer() {
    const drawer = $("#practice-drawer");
    if (drawer.classList.contains("is-hidden")) return;
    drawer.classList.add("is-hidden");
    drawer.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
    if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
      lastFocusedEl.focus();
    }
  }

  function initPracticeSection() {
    renderPracticeFilters();
    renderPracticeGrid();

    const searchInput = $("#practice-search");
    searchInput.addEventListener("input", (e) => {
      searchQuery = e.target.value;
      renderPracticeGrid();
    });

    $("#drawer-close-btn").addEventListener("click", closePracticeDrawer);
    $("#practice-drawer").addEventListener("click", (e) => {
      if (e.target.id === "practice-drawer") closePracticeDrawer();
    });
  }

  /* ------------------------------------------------------------------
     Courts & Tribunals Interactive Explorer
  ------------------------------------------------------------------ */
  function renderForums() {
    const list = $("#forums-list");
    const detail = $("#forum-detail");

    list.innerHTML = DATA.forums
      .map(
        (forum) => `
        <button
          type="button"
          role="tab"
          class="forum-tab${forum.id === activeForumId ? " is-active" : ""}"
          aria-selected="${forum.id === activeForumId}"
          data-forum-id="${escapeHtml(forum.id)}"
        >
          <span>
            <span class="forum-tab-title">${escapeHtml(forum.name)}</span>
            <span class="forum-tab-sub">${escapeHtml(forum.location)}</span>
          </span>
          <span class="forum-tab-arrow" aria-hidden="true">→</span>
        </button>
      `
      )
      .join("");

    const active = DATA.forums.find((f) => f.id === activeForumId) || DATA.forums[0];
    detail.innerHTML = `
      <p class="forum-detail-badge">${escapeHtml(active.badge)}</p>
      <h3 class="forum-detail-name">${escapeHtml(active.name)}</h3>
      <p class="forum-detail-location">${escapeHtml(active.location)}</p>
      <p class="forum-detail-summary">${escapeHtml(active.summary)}</p>
      <p class="forum-matters-label">Representative Matters</p>
      <div class="forum-matters">
        ${active.typicalMatters
          .map((m) => `<span class="matter-tag">${escapeHtml(m)}</span>`)
          .join("")}
      </div>
    `;

    $$(".forum-tab", list).forEach((btn) => {
      btn.addEventListener("click", () => {
        activeForumId = btn.dataset.forumId;
        renderForums();
      });
    });
  }

  /* ------------------------------------------------------------------
     Credentials Tabs
  ------------------------------------------------------------------ */
  function renderCredentials() {
    const panel = $("#credentials-panel");
    const rows = DATA.credentials[activeCredTab] || [];

    panel.innerHTML = rows
      .map((row) => {
        const isConfirmed = row.status === "confirmed";
        return `
          <div class="credential-row">
            <div>
              <span class="cred-status ${isConfirmed ? "is-confirmed" : "is-placeholder"}">
                ${isConfirmed ? "Verified" : "Awaiting Details"}
              </span>
            </div>
            <div>
              <h3 class="cred-title">${escapeHtml(row.title)}</h3>
              <p class="cred-detail${isConfirmed ? "" : " is-muted"}">${escapeHtml(row.detail)}</p>
            </div>
          </div>
        `;
      })
      .join("");
  }

  function initCredentialsTabs() {
    renderCredentials();
    $$("[data-cred-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeCredTab = btn.dataset.credTab;
        $$("[data-cred-tab]").forEach((b) => {
          const isMatch = b === btn;
          b.classList.toggle("is-active", isMatch);
          b.setAttribute("aria-selected", String(isMatch));
        });
        renderCredentials();
      });
    });
  }

  /* ------------------------------------------------------------------
     Interactive Consultation Preparation Checklist
  ------------------------------------------------------------------ */
  function getCheckedSet(key) {
    if (!checkedItems.has(key)) checkedItems.set(key, new Set());
    return checkedItems.get(key);
  }

  function updateChecklistProgress() {
    const current = DATA.checklists[activeChecklistKey];
    const set = getCheckedSet(activeChecklistKey);
    const total = current.items.length;
    const done = set.size;
    $("#checklist-count").textContent = `${done} of ${total} ready`;
    $("#checklist-fill").style.width = `${total ? Math.round((done / total) * 100) : 0}%`;
  }

  function renderChecklist() {
    const tabsEl = $("#checklist-tabs");
    const noteEl = $("#checklist-note");
    const itemsEl = $("#checklist-items");

    tabsEl.innerHTML = Object.entries(DATA.checklists)
      .map(
        ([key, val]) => `
        <button
          type="button"
          role="tab"
          class="chip-tab${key === activeChecklistKey ? " is-active" : ""}"
          aria-selected="${key === activeChecklistKey}"
          data-checklist-key="${escapeHtml(key)}"
        >
          ${escapeHtml(val.label)}
        </button>
      `
      )
      .join("");

    const current = DATA.checklists[activeChecklistKey];
    const set = getCheckedSet(activeChecklistKey);
    noteEl.textContent = current.note;

    itemsEl.innerHTML = current.items
      .map((text, idx) => {
        const isChecked = set.has(idx);
        return `
          <li class="checklist-item">
            <label class="checklist-label${isChecked ? " is-checked" : ""}">
              <input type="checkbox" data-item-idx="${idx}"${isChecked ? " checked" : ""} />
              <span>${escapeHtml(text)}</span>
            </label>
          </li>
        `;
      })
      .join("");

    updateChecklistProgress();

    $$(".chip-tab", tabsEl).forEach((btn) => {
      btn.addEventListener("click", () => {
        activeChecklistKey = btn.dataset.checklistKey;
        renderChecklist();
      });
    });

    $$("input[type='checkbox']", itemsEl).forEach((box) => {
      box.addEventListener("change", (e) => {
        const idx = Number(e.target.dataset.itemIdx);
        const label = e.target.closest(".checklist-label");
        if (e.target.checked) {
          set.add(idx);
          label.classList.add("is-checked");
        } else {
          set.delete(idx);
          label.classList.remove("is-checked");
        }
        updateChecklistProgress();
      });
    });
  }

  function initChecklistActions() {
    renderChecklist();

    $("#copy-checklist-btn").addEventListener("click", () => {
      const current = DATA.checklists[activeChecklistKey];
      const set = getCheckedSet(activeChecklistKey);
      const lines = [
        `Consultation Prep Checklist — ${current.label}`,
        `Adv. Preetam Mishra (+91 95831 63388)`,
        "",
        ...current.items.map((item, idx) => `${set.has(idx) ? "[x]" : "[ ]"} ${item}`)
      ];
      copyToClipboard(lines.join("\n"), "Checklist copied to clipboard.");
    });

    $("#reset-checklist-btn").addEventListener("click", () => {
      getCheckedSet(activeChecklistKey).clear();
      renderChecklist();
      showToast("Checklist reset.");
    });
  }

  /* ------------------------------------------------------------------
     Live IST Working Hours Indicator
  ------------------------------------------------------------------ */
  function initHoursIndicator() {
    const statusBox = $("#hours-status");
    const statusText = $("#status-text");

    try {
      const now = new Date();
      const parts = new Intl.DateTimeFormat("en-IN", {
        timeZone: "Asia/Kolkata",
        weekday: "short",
        hour: "numeric",
        minute: "numeric",
        hour12: false
      }).formatToParts(now);

      const weekday = parts.find((p) => p.type === "weekday")?.value || "";
      const hour = Number(parts.find((p) => p.type === "hour")?.value ?? 12);
      const minute = Number(parts.find((p) => p.type === "minute")?.value ?? 0);
      const isSunday = weekday.toLowerCase().startsWith("sun");
      const inWindow = !isSunday && hour >= 10 && hour < 18;

      const timeFormatted = `${String(hour % 12 || 12)}:${String(minute).padStart(2, "0")} ${
        hour >= 12 ? "PM" : "AM"
      } IST`;

      if (inWindow) {
        statusBox.classList.add("is-open");
        statusText.textContent = `Normal working hours · ${timeFormatted} (Mon–Sat, call ahead to confirm)`;
      } else {
        statusBox.classList.remove("is-open");
        statusText.textContent = `Outside indicative working hours · ${timeFormatted} (WhatsApp messages answered next working day)`;
      }
    } catch {
      statusText.textContent = "Contact during normal working hours (Mon–Sat, IST).";
    }
  }

  /* ------------------------------------------------------------------
     Consultation Request Builder & Address Copy
  ------------------------------------------------------------------ */
  function initContactSection() {
    const areaSelect = $("#inq-area");
    areaSelect.innerHTML =
      DATA.practiceAreas
        .map((p) => `<option value="${escapeHtml(p.title)}">${escapeHtml(p.title)}</option>`)
        .join("") + `<option value="General Legal Consultation">General Legal Consultation</option>`;

    $("#copy-address-btn").addEventListener("click", () => {
      copyToClipboard(DATA.profile.addressSingleLine, "Chamber address copied.");
    });

    const copyEmailBtn = $("#copy-email-btn");
    if (copyEmailBtn && DATA.profile.email) {
      copyEmailBtn.addEventListener("click", () => {
        copyToClipboard(DATA.profile.email, "Email address copied.");
      });
    }

    const form = $("#inquiry-form");
    const errorEl = $("#inq-error");

    const buildMessage = () => {
      const name = $("#inq-name").value.trim();
      const phone = $("#inq-phone").value.trim();
      const area = $("#inq-area").value;
      const language = $("#inq-lang").value;
      const modeEl = $("input[name='mode']:checked", form);
      const mode = modeEl ? modeEl.value : "In-person at Boudh Chamber";
      const note = $("#inq-note").value.trim();

      if (!name) {
        return { error: "Please enter your name before preparing the message." };
      }
      if (!phone || phone.replace(/\D/g, "").length < 8) {
        return { error: "Please enter a valid callback mobile number." };
      }

      const lines = [
        "Consultation Slot Request — Adv. Preetam Mishra",
        `Name: ${name}`,
        `Callback No.: ${phone}`,
        `Matter Area: ${area}`,
        `Preferred Language: ${language}`,
        `Mode: ${mode}`
      ];
      if (note) lines.push(`Note: ${note}`);
      lines.push("", "(No confidential facts shared prior to confirmed appointment.)");

      return { text: lines.join("\n"), area };
    };

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const res = buildMessage();
      if (res.error) {
        errorEl.textContent = res.error;
        errorEl.classList.remove("is-hidden");
        return;
      }
      errorEl.classList.add("is-hidden");
      window.open(buildWhatsAppUrl(res.text), "_blank", "noopener,noreferrer");
      showToast("Opening WhatsApp with your consultation draft.");
    });

    const inqEmailBtn = $("#inq-email-btn");
    if (inqEmailBtn && DATA.profile.email) {
      inqEmailBtn.addEventListener("click", () => {
        const res = buildMessage();
        if (res.error) {
          errorEl.textContent = res.error;
          errorEl.classList.remove("is-hidden");
          return;
        }
        errorEl.classList.add("is-hidden");
        const subject = `Consultation Slot Request — ${res.area}`;
        window.location.href = `mailto:${DATA.profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(res.text)}`;
        showToast("Opening email client with your draft.");
      });
    }

    $("#inq-copy-btn").addEventListener("click", () => {
      const res = buildMessage();
      if (res.error) {
        errorEl.textContent = res.error;
        errorEl.classList.remove("is-hidden");
        return;
      }
      errorEl.classList.add("is-hidden");
      copyToClipboard(res.text, "Consultation message copied.");
    });
  }

  /* ------------------------------------------------------------------
     Interactive Photo Lightbox
  ------------------------------------------------------------------ */
  function initLightbox() {
    const lightbox = $("#photo-lightbox");
    if (!lightbox || !Array.isArray(DATA.gallery) || !DATA.gallery.length) return;

    const imgEl = $("#lightbox-image");
    const eyebrowEl = $("#lightbox-eyebrow");
    const captionEl = $("#lightbox-caption");
    const prevBtn = $("#lightbox-prev");
    const nextBtn = $("#lightbox-next");
    const closeBtn = $("#lightbox-close");
    let currentIdx = 0;

    const renderSlide = (idx) => {
      const total = DATA.gallery.length;
      currentIdx = (idx + total) % total;
      const slide = DATA.gallery[currentIdx];
      imgEl.src = slide.src;
      imgEl.alt = slide.alt;
      eyebrowEl.textContent = `${slide.eyebrow} · ${currentIdx + 1} / ${total}`;
      captionEl.textContent = slide.caption;
    };

    const open = (idx) => {
      lastFocusedEl = document.activeElement;
      renderSlide(idx);
      lightbox.classList.remove("is-hidden");
      lightbox.setAttribute("aria-hidden", "false");
      document.body.classList.add("modal-open");
      closeBtn.focus();
    };

    const close = () => {
      if (lightbox.classList.contains("is-hidden")) return;
      lightbox.classList.add("is-hidden");
      lightbox.setAttribute("aria-hidden", "true");
      document.body.classList.remove("modal-open");
      if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
        lastFocusedEl.focus();
      }
    };

    $$("[data-lightbox-idx]").forEach((trigger) => {
      trigger.addEventListener("click", () => {
        open(Number(trigger.dataset.lightboxIdx) || 0);
      });
    });

    prevBtn.addEventListener("click", () => renderSlide(currentIdx - 1));
    nextBtn.addEventListener("click", () => renderSlide(currentIdx + 1));
    closeBtn.addEventListener("click", close);
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) close();
    });

    return {
      isOpen: () => !lightbox.classList.contains("is-hidden"),
      close,
      prev: () => renderSlide(currentIdx - 1),
      next: () => renderSlide(currentIdx + 1)
    };
  }

  /* ------------------------------------------------------------------
     Boot
  ------------------------------------------------------------------ */
  document.addEventListener("DOMContentLoaded", () => {
    const yearEl = $("#current-year");
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());

    initThemeToggle();
    initDisclaimerGate();
    initScrollEnhancements();
    const mobileDrawer = initMobileDrawer();
    const lightbox = initLightbox();
    initPracticeSection();
    renderForums();
    initCredentialsTabs();
    initChecklistActions();
    initHoursIndicator();
    initContactSection();

    document.addEventListener("keydown", (e) => {
      if (lightbox && lightbox.isOpen()) {
        if (e.key === "Escape") lightbox.close();
        if (e.key === "ArrowLeft") lightbox.prev();
        if (e.key === "ArrowRight") lightbox.next();
        return;
      }
      if (e.key === "Escape") {
        closePracticeDrawer();
        if (mobileDrawer.isOpen()) mobileDrawer.close();
      }
    });
  });
})();
