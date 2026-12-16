/* ==========================================================================
   Tempora — Precision Temperature Converter
   Exact Thermal Formulas, Validation, History, Theme & UI Interactions
   ========================================================================== */

(() => {
  "use strict";

  const STORAGE_KEYS = {
    theme: "tempora_theme",
    history: "tempora_history"
  };

  const ABS_ZERO = {
    C: -273.15,
    F: -459.67,
    K: 0
  };

  const UNIT_SYMBOLS = {
    C: "°C",
    F: "°F",
    K: "K"
  };

  const TEMPERATURE_FACTS = [
    "-40°C and -40°F are the exact same temperature—the only point where the Celsius and Fahrenheit scales intersect.",
    "Absolute zero (0 K / -273.15°C) is the theoretical limit where atomic thermal motion reaches its minimum energy.",
    "The core of the Sun reaches roughly 15,000,000 K (about 27,000,000°F), powered by nuclear fusion.",
    "Liquid nitrogen boils at -195.79°C (-320.42°F / 77.36 K) at standard atmospheric pressure.",
    "Daniel Gabriel Fahrenheit calibrated his scale in 1724, while Anders Celsius proposed his centigrade scale in 1742."
  ];

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------------------
     Safe Storage Helpers
     ------------------------------------------------------------------------ */
  function readStorage(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function writeStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage quota or private-mode restrictions
    }
  }

  /* ------------------------------------------------------------------------
     Exact Mathematical Conversions (No Intermediate Rounding)
     ------------------------------------------------------------------------ */
  function formatDisplay(num) {
    const rounded = Number(num.toFixed(4));
    const normalized = Object.is(rounded, -0) || Math.abs(rounded) < 1e-9 ? 0 : rounded;
    return String(normalized);
  }

  function convertAll(value, fromUnit) {
    let c;
    let f;
    let k;

    if (fromUnit === "C") {
      c = value;
      f = (value * 9) / 5 + 32;
      k = value + 273.15;
    } else if (fromUnit === "F") {
      f = value;
      c = ((value - 32) * 5) / 9;
      k = ((value - 32) * 5) / 9 + 273.15;
    } else {
      k = value;
      c = value - 273.15;
      f = ((value - 273.15) * 9) / 5 + 32;
    }

    return { C: c, F: f, K: k };
  }

  function validateInput(rawText, fromUnit) {
    const trimmed = rawText.trim();
    if (!trimmed) {
      return { valid: false, message: "Please enter a temperature value." };
    }

    // Strict numeric pattern allowing optional leading minus and decimal digits
    if (!/^-?(\d+(\.\d*)?|\.\d+)$/.test(trimmed)) {
      return { valid: false, message: "Please enter a valid numeric temperature." };
    }

    const num = Number(trimmed);
    if (!Number.isFinite(num)) {
      return { valid: false, message: "Please enter a valid numeric temperature." };
    }

    const minAllowed = ABS_ZERO[fromUnit];
    if (num < minAllowed) {
      const unitLabel =
        fromUnit === "C" ? "-273.15°C" : fromUnit === "F" ? "-459.67°F" : "0 K";
      return {
        valid: false,
        message: `Temperature cannot be below absolute zero (${unitLabel}).`
      };
    }

    return { valid: true, value: num };
  }

  /* ------------------------------------------------------------------------
     Toast Notification
     ------------------------------------------------------------------------ */
  let toastTimer = null;
  function showToast(message) {
    const toast = document.getElementById("toast");
    const msgEl = document.getElementById("toast-message");
    if (!toast || !msgEl) return;

    msgEl.textContent = message;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.hidden = true;
    }, 2600);
  }

  /* ------------------------------------------------------------------------
     Theme Toggle (Dark / Light Mode)
     ------------------------------------------------------------------------ */
  function initTheme() {
    const btn = document.getElementById("theme-toggle");
    const root = document.documentElement;
    const saved = readStorage(STORAGE_KEYS.theme, "light");
    const initial = saved === "dark" ? "dark" : "light";

    function applyTheme(theme) {
      root.setAttribute("data-theme", theme);
      if (btn) {
        btn.setAttribute("aria-pressed", String(theme === "dark"));
      }
      writeStorage(STORAGE_KEYS.theme, theme);
    }

    applyTheme(initial);

    if (btn) {
      btn.addEventListener("click", () => {
        const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
        applyTheme(next);
      });
    }
  }

  /* ------------------------------------------------------------------------
     Navigation, Mobile Drawer & Scroll Reveal
     ------------------------------------------------------------------------ */
  function initNavigation() {
    const menuBtn = document.getElementById("menu-toggle");
    const drawer = document.getElementById("mobile-drawer");
    const navLinks = document.querySelectorAll(".nav-link");
    const sections = document.querySelectorAll("main section[id]");

    function closeDrawer() {
      if (!menuBtn || !drawer) return;
      drawer.classList.remove("is-open");
      menuBtn.classList.remove("is-open");
      menuBtn.setAttribute("aria-expanded", "false");
      drawer.setAttribute("aria-hidden", "true");
    }

    if (menuBtn && drawer) {
      menuBtn.addEventListener("click", () => {
        const isOpen = drawer.classList.toggle("is-open");
        menuBtn.classList.toggle("is-open", isOpen);
        menuBtn.setAttribute("aria-expanded", String(isOpen));
        drawer.setAttribute("aria-hidden", String(!isOpen));
      });
    }

    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener("click", (e) => {
        const targetId = anchor.getAttribute("href");
        if (!targetId || targetId === "#") return;
        const targetEl = document.querySelector(targetId);
        if (!targetEl) return;
        e.preventDefault();
        closeDrawer();
        targetEl.scrollIntoView({
          behavior: prefersReducedMotion ? "auto" : "smooth",
          block: "start"
        });
      });
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeDrawer();
    });

    if (sections.length && navLinks.length && "IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const id = entry.target.getAttribute("id");
            navLinks.forEach((link) => {
              link.classList.toggle("is-active", link.getAttribute("href") === `#${id}`);
            });
          });
        },
        { rootMargin: "-35% 0px -55% 0px", threshold: 0 }
      );
      sections.forEach((sec) => observer.observe(sec));
    }

    const revealEls = document.querySelectorAll(".reveal");
    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      revealEls.forEach((el) => el.classList.add("is-visible"));
    } else {
      const revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.1 }
      );
      revealEls.forEach((el) => revealObserver.observe(el));
    }
  }

  /* ------------------------------------------------------------------------
     Main Converter, Presets, History & Facts
     ------------------------------------------------------------------------ */
  function initConverter() {
    const form = document.getElementById("converter-form");
    const inputEl = document.getElementById("temp-input");
    const inputWrap = document.getElementById("input-wrap");
    const unitBadge = document.getElementById("input-unit-badge");
    const validationBox = document.getElementById("validation-msg");
    const validationText = document.getElementById("validation-text");

    const fromSelect = document.getElementById("from-unit");
    const toSelect = document.getElementById("to-unit");
    const swapBtn = document.getElementById("swap-btn");
    const clearBtn = document.getElementById("clear-btn");
    const showAllToggle = document.getElementById("show-all-toggle");

    const resC = document.getElementById("res-c");
    const resF = document.getElementById("res-f");
    const resK = document.getElementById("res-k");
    const formulaC = document.getElementById("formula-c");
    const formulaF = document.getElementById("formula-f");
    const formulaK = document.getElementById("formula-k");
    const resultCards = document.querySelectorAll(".result-card");

    const heroC = document.getElementById("hero-c");
    const heroF = document.getElementById("hero-f");
    const heroK = document.getElementById("hero-k");
    const heroMercury = document.getElementById("hero-mercury");

    const historyList = document.getElementById("history-list");
    const clearHistoryBtn = document.getElementById("clear-history-btn");
    const nextFactBtn = document.getElementById("next-fact-btn");
    const factText = document.getElementById("fact-text");

    if (!form || !inputEl || !fromSelect || !toSelect) return;

    let history = readStorage(STORAGE_KEYS.history, []);
    let factIndex = 0;
    let lastValidResults = convertAll(25, "C");

    function updateUnitVisibility() {
      const showAll = showAllToggle ? showAllToggle.checked : true;
      const targetUnit = toSelect.value;

      resultCards.forEach((card) => {
        const unit = card.dataset.unit;
        card.classList.toggle("is-target", unit === targetUnit);
        card.classList.toggle("is-hidden", !showAll && unit !== targetUnit);
      });
    }

    function updateFormulas(fromUnit, rawVal) {
      const valStr = formatDisplay(rawVal);
      if (fromUnit === "C") {
        formulaC.textContent = "Input reference";
        formulaF.textContent = `(${valStr} × 9/5) + 32`;
        formulaK.textContent = `${valStr} + 273.15`;
      } else if (fromUnit === "F") {
        formulaC.textContent = `(${valStr} - 32) × 5/9`;
        formulaF.textContent = "Input reference";
        formulaK.textContent = `(${valStr} - 32) × 5/9 + 273.15`;
      } else {
        formulaC.textContent = `${valStr} - 273.15`;
        formulaF.textContent = `(${valStr} - 273.15) × 9/5 + 32`;
        formulaK.textContent = "Input reference";
      }
    }

    function renderResults(results, fromUnit, rawVal) {
      lastValidResults = results;
      const cText = formatDisplay(results.C);
      const fText = formatDisplay(results.F);
      const kText = formatDisplay(results.K);

      resC.textContent = cText;
      resF.textContent = fText;
      resK.textContent = kText;
      updateFormulas(fromUnit, rawVal);

      if (heroC) heroC.textContent = `${cText} °C`;
      if (heroF) heroF.textContent = `${fText} °F`;
      if (heroK) heroK.textContent = `${kText} K`;
      if (heroMercury) {
        const clamped = Math.max(4, Math.min(100, ((results.C + 273.15) / 373.15) * 100));
        heroMercury.style.width = `${clamped}%`;
      }
    }

    function setError(message) {
      if (inputWrap) inputWrap.classList.add("has-error");
      if (validationBox && validationText) {
        validationText.textContent = message;
        validationBox.hidden = false;
      }
      resC.textContent = "—";
      resF.textContent = "—";
      resK.textContent = "—";
      formulaC.textContent = "Awaiting valid input";
      formulaF.textContent = "Awaiting valid input";
      formulaK.textContent = "Awaiting valid input";
    }

    function clearError() {
      if (inputWrap) inputWrap.classList.remove("has-error");
      if (validationBox) validationBox.hidden = true;
    }

    function renderHistory() {
      if (!historyList) return;
      historyList.innerHTML = "";
      if (!history.length) {
        historyList.innerHTML = '<li class="history-empty">Your saved conversions will appear here.</li>';
        return;
      }

      history.slice(0, 5).forEach((item) => {
        const li = document.createElement("li");
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "history-item-btn";
        btn.innerHTML = `<span>${item.input} ${UNIT_SYMBOLS[item.from]} &rarr; ${item.output} ${UNIT_SYMBOLS[item.to]}</span><span>Reuse</span>`;
        btn.addEventListener("click", () => {
          inputEl.value = item.input;
          fromSelect.value = item.from;
          toSelect.value = item.to;
          if (unitBadge) unitBadge.textContent = UNIT_SYMBOLS[item.from];
          updateUnitVisibility();
          runConversion(false);
          showToast("Loaded conversion from history.");
        });
        li.appendChild(btn);
        historyList.appendChild(li);
      });
    }

    function saveHistoryEntry(val, fromUnit, results) {
      const toUnit = toSelect.value;
      const inputStr = formatDisplay(val);
      const outputStr = formatDisplay(results[toUnit]);
      const entry = { input: inputStr, from: fromUnit, output: outputStr, to: toUnit };

      const duplicate =
        history.length &&
        history[0].input === entry.input &&
        history[0].from === entry.from &&
        history[0].to === entry.to;

      if (!duplicate) {
        history.unshift(entry);
        history = history.slice(0, 8);
        writeStorage(STORAGE_KEYS.history, history);
        renderHistory();
      }
    }

    function runConversion(saveToHistory) {
      const fromUnit = fromSelect.value;
      if (unitBadge) unitBadge.textContent = UNIT_SYMBOLS[fromUnit];

      const check = validateInput(inputEl.value, fromUnit);
      if (!check.valid) {
        setError(check.message);
        return false;
      }

      clearError();
      const results = convertAll(check.value, fromUnit);
      renderResults(results, fromUnit, check.value);

      if (saveToHistory) {
        saveHistoryEntry(check.value, fromUnit, results);
      }
      return true;
    }

    // Input sanitization & live conversion
    inputEl.addEventListener("input", () => {
      // Strip disallowed characters while keeping leading '-' and decimal '.'
      const cleaned = inputEl.value.replace(/[^0-9.-]/g, "");
      if (cleaned !== inputEl.value) {
        inputEl.value = cleaned;
      }
      runConversion(false);
    });

    fromSelect.addEventListener("change", () => {
      if (unitBadge) unitBadge.textContent = UNIT_SYMBOLS[fromSelect.value];
      runConversion(false);
    });

    toSelect.addEventListener("change", updateUnitVisibility);

    if (showAllToggle) {
      showAllToggle.addEventListener("change", updateUnitVisibility);
    }

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      runConversion(true);
    });

    if (swapBtn) {
      swapBtn.addEventListener("click", () => {
        const temp = fromSelect.value;
        fromSelect.value = toSelect.value;
        toSelect.value = temp;
        swapBtn.classList.toggle("is-rotated");
        updateUnitVisibility();
        runConversion(false);
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        inputEl.value = "";
        fromSelect.value = "C";
        toSelect.value = "F";
        if (showAllToggle) showAllToggle.checked = true;
        if (unitBadge) unitBadge.textContent = "°C";
        clearError();
        updateUnitVisibility();
        resC.textContent = "—";
        resF.textContent = "—";
        resK.textContent = "—";
        formulaC.textContent = "Enter a temperature";
        formulaF.textContent = "Enter a temperature";
        formulaK.textContent = "Enter a temperature";
        inputEl.focus();
      });
    }

    // Presets & Reference Guide Row Clicks
    document.querySelectorAll(".preset-chip, .ref-row").forEach((el) => {
      const loadPreset = () => {
        const temp = el.dataset.temp;
        const unit = el.dataset.unit || "C";
        if (temp === undefined) return;
        inputEl.value = temp;
        fromSelect.value = unit;
        updateUnitVisibility();
        runConversion(true);
        if (el.classList.contains("ref-row")) {
          document.getElementById("converter")?.scrollIntoView({
            behavior: prefersReducedMotion ? "auto" : "smooth",
            block: "start"
          });
        }
      };

      el.addEventListener("click", loadPreset);
      if (el.classList.contains("ref-row")) {
        el.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            loadPreset();
          }
        });
      }
    });

    // Copy buttons with Clipboard API + fallback
    document.querySelectorAll(".copy-btn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const unit = btn.dataset.copy;
        if (!unit) return;
        const check = validateInput(inputEl.value, fromSelect.value);
        if (!check.valid) {
          showToast("Enter a valid temperature first.");
          return;
        }
        const formatted = `${formatDisplay(lastValidResults[unit])} ${UNIT_SYMBOLS[unit]}`;
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(formatted);
          } else {
            const ta = document.createElement("textarea");
            ta.value = formatted;
            ta.style.position = "fixed";
            ta.style.opacity = "0";
            document.body.appendChild(ta);
            ta.select();
            document.execCommand("copy");
            document.body.removeChild(ta);
          }
          showToast(`Copied ${formatted} to clipboard.`);
        } catch {
          showToast("Unable to access clipboard.");
        }
      });
    });

    if (clearHistoryBtn) {
      clearHistoryBtn.addEventListener("click", () => {
        history = [];
        writeStorage(STORAGE_KEYS.history, []);
        renderHistory();
        showToast("Conversion history cleared.");
      });
    }

    if (nextFactBtn && factText) {
      nextFactBtn.addEventListener("click", () => {
        factIndex = (factIndex + 1) % TEMPERATURE_FACTS.length;
        factText.textContent = TEMPERATURE_FACTS[factIndex];
      });
    }

    // Initialize default 25°C state
    inputEl.value = "25";
    updateUnitVisibility();
    runConversion(false);
    renderHistory();
  }

  /* ------------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------------ */
  document.addEventListener("DOMContentLoaded", () => {
    const yearEl = document.getElementById("current-year");
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());

    initTheme();
    initNavigation();
    initConverter();
  });
})();
