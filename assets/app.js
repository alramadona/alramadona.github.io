/* ==========================================================================
   Aditya Lia Ramadona, Ph.D. — Academic Website Interactions (2026)
   Vanilla JS · Theme Toggle · Mobile Nav · Scroll-Spy · Pub/Repo Filters · Copy
   ========================================================================== */

(function () {
  "use strict";

  const THEME_STORAGE_KEY = "alramadona-theme";

  /* ------------------------------------------------------------------------
     1. Accessible Toast Helper
     ------------------------------------------------------------------------ */
  const toastEl = document.getElementById("toast");
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    if (toastTimer) {
      window.clearTimeout(toastTimer);
    }
    toastTimer = window.setTimeout(function () {
      toastEl.classList.remove("is-visible");
    }, 2600);
  }

  async function copyToClipboard(text, successMessage) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        showToast(successMessage);
        return;
      } catch (_err) {
        // Fall through to legacy execCommand fallback
      }
    }

    try {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(textarea);
      if (ok) {
        showToast(successMessage);
        return;
      }
    } catch (_err) {
      // Fall through to manual copy message
    }

    showToast("Copy unavailable — please copy manually.");
  }

  /* ------------------------------------------------------------------------
     2. Theme Toggle (light / dark + prefers-color-scheme + localStorage)
     ------------------------------------------------------------------------ */
  const themeToggleBtn = document.getElementById("theme-toggle");
  const rootEl = document.documentElement;

  function getPreferredTheme() {
    try {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === "light" || saved === "dark") {
        return saved;
      }
    } catch (_err) {
      // Ignore storage errors in restricted contexts
    }
    return window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  }

  function applyTheme(theme) {
    rootEl.setAttribute("data-theme", theme);
    if (!themeToggleBtn) return;
    const isDark = theme === "dark";
    themeToggleBtn.setAttribute("aria-pressed", String(isDark));
    themeToggleBtn.setAttribute(
      "aria-label",
      isDark ? "Switch to light theme" : "Switch to dark theme"
    );
    const sunIcon = themeToggleBtn.querySelector("[data-icon='sun']");
    const moonIcon = themeToggleBtn.querySelector("[data-icon='moon']");
    if (sunIcon) sunIcon.style.display = isDark ? "block" : "none";
    if (moonIcon) moonIcon.style.display = isDark ? "none" : "block";
  }

  applyTheme(getPreferredTheme());

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener("click", function () {
      const current = rootEl.getAttribute("data-theme") === "dark" ? "dark" : "light";
      const next = current === "dark" ? "light" : "dark";
      applyTheme(next);
      try {
        window.localStorage.setItem(THEME_STORAGE_KEY, next);
      } catch (_err) {
        // Ignore storage errors
      }
    });
  }

  /* ------------------------------------------------------------------------
     3. Accessible Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  const menuToggleBtn = document.getElementById("menu-toggle");
  const mobileNav = document.getElementById("mobile-nav");
  const mobileNavLinks = document.querySelectorAll(".mobile-nav-link");

  function setMobileNavOpen(open) {
    if (!menuToggleBtn || !mobileNav) return;
    mobileNav.classList.toggle("is-open", open);
    mobileNav.setAttribute("aria-hidden", String(!open));
    menuToggleBtn.setAttribute("aria-expanded", String(open));
    document.body.style.overflow = open ? "hidden" : "";
  }

  if (menuToggleBtn && mobileNav) {
    menuToggleBtn.addEventListener("click", function () {
      const isOpen = mobileNav.classList.contains("is-open");
      setMobileNavOpen(!isOpen);
    });

    mobileNav.addEventListener("click", function (event) {
      if (event.target === mobileNav) {
        setMobileNavOpen(false);
      }
    });

    mobileNavLinks.forEach(function (link) {
      link.addEventListener("click", function () {
        setMobileNavOpen(false);
      });
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && mobileNav.classList.contains("is-open")) {
        setMobileNavOpen(false);
        menuToggleBtn.focus();
      }
    });
  }

  /* ------------------------------------------------------------------------
     4. Active Section Scroll-Spy
     ------------------------------------------------------------------------ */
  const navLinks = document.querySelectorAll(".nav-link, .mobile-nav-link");
  const sections = document.querySelectorAll("main section[id]");

  function setActiveNav(sectionId) {
    navLinks.forEach(function (link) {
      const isMatch = link.getAttribute("href") === "#" + sectionId;
      link.classList.toggle("is-active", isMatch);
      if (isMatch) {
        link.setAttribute("aria-current", "true");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  if ("IntersectionObserver" in window && sections.length > 0) {
    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            setActiveNav(entry.target.id);
          }
        });
      },
      {
        rootMargin: "-20% 0px -65% 0px",
        threshold: 0
      }
    );

    sections.forEach(function (section) {
      observer.observe(section);
    });
  }

  /* ------------------------------------------------------------------------
     5. Interactive Publication Filter, Live Search & Copy Citation / BibTeX
     ------------------------------------------------------------------------ */
  const pubFilterBtns = document.querySelectorAll("[data-pub-filter]");
  const pubSearchInput = document.getElementById("pub-search");
  const pubCards = document.querySelectorAll(".pub-card");
  const pubCountEl = document.getElementById("pub-count");
  const pubEmptyEl = document.getElementById("pub-empty");

  let activePubFilter = "all";

  function updatePublications() {
    const query = pubSearchInput ? pubSearchInput.value.trim().toLowerCase() : "";
    let visibleCount = 0;

    pubCards.forEach(function (card) {
      const tags = (card.getAttribute("data-tags") || "").split(/\s+/).filter(Boolean);
      const searchText = (card.textContent || "").toLowerCase();

      const matchesFilter =
        activePubFilter === "all" || tags.includes(activePubFilter);
      const matchesQuery = query === "" || searchText.includes(query);

      const isVisible = matchesFilter && matchesQuery;
      card.hidden = !isVisible;
      if (isVisible) visibleCount += 1;
    });

    if (pubCountEl) {
      pubCountEl.textContent =
        "Showing " + visibleCount + " of " + pubCards.length + " selected international articles";
    }
    if (pubEmptyEl) {
      pubEmptyEl.hidden = visibleCount > 0;
    }
  }

  pubFilterBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      activePubFilter = btn.getAttribute("data-pub-filter") || "all";
      pubFilterBtns.forEach(function (other) {
        const active = other === btn;
        other.classList.toggle("is-active", active);
        other.setAttribute("aria-pressed", String(active));
      });
      updatePublications();
    });
  });

  if (pubSearchInput) {
    pubSearchInput.addEventListener("input", updatePublications);
  }

  document.querySelectorAll("[data-copy-citation]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const citation = btn.getAttribute("data-copy-citation") || "";
      copyToClipboard(citation, "Citation copied to clipboard.");
    });
  });

  document.querySelectorAll("[data-copy-bibtex]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const bibtex = btn.getAttribute("data-copy-bibtex") || "";
      copyToClipboard(bibtex, "BibTeX entry copied to clipboard.");
    });
  });

  updatePublications();

  /* ------------------------------------------------------------------------
     6. Interactive Open-Source Repository Language Filter
     ------------------------------------------------------------------------ */
  const repoFilterBtns = document.querySelectorAll("[data-repo-filter]");
  const repoCards = document.querySelectorAll(".repo-card");
  const repoCountEl = document.getElementById("repo-count");

  function updateRepos(lang) {
    let visibleCount = 0;
    repoCards.forEach(function (card) {
      const cardLang = (card.getAttribute("data-lang") || "").toLowerCase();
      const isVisible = lang === "all" || cardLang === lang;
      card.hidden = !isVisible;
      if (isVisible) visibleCount += 1;
    });

    if (repoCountEl) {
      repoCountEl.textContent =
        "Showing " + visibleCount + " of " + repoCards.length + " original public repositories";
    }
  }

  repoFilterBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      const lang = (btn.getAttribute("data-repo-filter") || "all").toLowerCase();
      repoFilterBtns.forEach(function (other) {
        const active = other === btn;
        other.classList.toggle("is-active", active);
        other.setAttribute("aria-pressed", String(active));
      });
      updateRepos(lang);
    });
  });

  updateRepos("all");

  /* ------------------------------------------------------------------------
     7. Click-to-Copy Institutional Email & Dynamic Copyright Year
     ------------------------------------------------------------------------ */
  const copyEmailBtn = document.getElementById("copy-email-btn");
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener("click", function () {
      const email = copyEmailBtn.getAttribute("data-email") || "alramadona@ugm.ac.id";
      copyToClipboard(email, "Email address copied: " + email);
    });
  }

  const yearEl = document.getElementById("copyright-year");
  if (yearEl) {
    const currentYear = new Date().getFullYear();
    yearEl.textContent = currentYear >= 2026 ? String(currentYear) : "2026";
  }
})();
