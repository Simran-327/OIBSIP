/* ==========================================================================
   David Allen — Wildlife Photographer Portfolio
   Navigation, Gallery, Subtle Reveal & Contact Form
   ========================================================================== */

(() => {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------------------
     Sorted Wildlife Photography Collection (26 Field Assets)
     ------------------------------------------------------------------------ */
  const WILDLIFE_PHOTOS = [
    // Mammals (15)
    { file: "Images/WhatsApp Image 2026-12-09 at 8.29.31 PM.jpeg", title: "Matriarch & Calf at Dusk", category: "mammals", categoryLabel: "Mammals", location: "Lower Zambezi Floodplain" },
    { file: "Images/WhatsApp Image 2026-12-09 at 8.29.31 PM (6).jpeg", title: "Riverbank Grizzly", category: "mammals", categoryLabel: "Mammals", location: "Tongass Riverbank, Alaska" },
    { file: "Images/WhatsApp Image 2026-12-09 at 8.39.01 PM.jpeg", title: "Acacia Dawn Leopard", category: "mammals", categoryLabel: "Mammals", location: "Sabi Sands Reserve" },
    { file: "Images/WhatsApp Image 2026-12-09 at 8.39.00 PM (1).jpeg", title: "Arctic Solitude", category: "mammals", categoryLabel: "Mammals", location: "Hudson Bay Shoreline" },
    { file: "Images/WhatsApp Image 2026-12-09 at 8.39.00 PM.jpeg", title: "Savanna Sentinel", category: "mammals", categoryLabel: "Mammals", location: "Laikipia Plateau, Kenya" },
    { file: "Images/WhatsApp Image 2026-12-09 at 8.38.58 PM.jpeg", title: "Mountain Lion Gaze", category: "mammals", categoryLabel: "Mammals", location: "Torres del Paine Foothills" },
    { file: "Images/WhatsApp Image 2026-12-09 at 8.38.58 PM (1).jpeg", title: "Desert Caracal", category: "mammals", categoryLabel: "Mammals", location: "Kgalagadi Dunes" },
    { file: "Images/WhatsApp Image 2026-12-09 at 8.38.59 PM.jpeg", title: "African Wild Dog", category: "mammals", categoryLabel: "Mammals", location: "Okavango Delta" },
    { file: "Images/WhatsApp Image 2026-12-09 at 8.29.31 PM (1).jpeg", title: "Fallow Deer Stag", category: "mammals", categoryLabel: "Mammals", location: "Ancient Beech Hollow" },
    { file: "Images/WhatsApp Image 2026-12-09 at 8.29.31 PM (3).jpeg", title: "Red Deer Portrait", category: "mammals", categoryLabel: "Mammals", location: "Highland Glen" },
    { file: "Images/WhatsApp Image 2026-12-09 at 8.29.31 PM (2).jpeg", title: "Golden Hour Rabbit", category: "mammals", categoryLabel: "Mammals", location: "Meadow Edge, Montana" },
    { file: "Images/WhatsApp Image 2026-12-09 at 8.29.31 PM (4).jpeg", title: "Ring-tailed Lemur", category: "mammals", categoryLabel: "Mammals", location: "Berenty Reserve" },
    { file: "Images/WhatsApp Image 2026-12-09 at 8.38.59 PM (1).jpeg", title: "River Otter", category: "mammals", categoryLabel: "Mammals", location: "Clearwater Creek" },
    { file: "Images/WhatsApp Image 2026-12-09 at 8.39.01 PM (1).jpeg", title: "Red Squirrel", category: "mammals", categoryLabel: "Mammals", location: "Caledonian Pinewood" },
    { file: "Images/WhatsApp Image 2026-12-09 at 8.39.02 PM.jpeg", title: "Canopy Fruit Bat", category: "mammals", categoryLabel: "Mammals", location: "Borneo Lowland Forest" },

    // Birds (3)
    { file: "Images/WhatsApp Image 2026-12-09 at 8.29.31 PM (5).jpeg", title: "Burrowing Owl", category: "birds", categoryLabel: "Birds", location: "Shortgrass Prairie" },
    { file: "Images/WhatsApp Image 2026-12-09 at 8.39.00 PM (2).jpeg", title: "Griffon Vulture", category: "birds", categoryLabel: "Birds", location: "Rift Escarpment" },
    { file: "Images/WhatsApp Image 2026-12-09 at 8.39.01 PM (2).jpeg", title: "Twilight Flamingo", category: "birds", categoryLabel: "Birds", location: "Salt Lagoon" },

    // Reptiles & Macro (8)
    { file: "Images/WhatsApp Image 2026-12-09 at 8.38.59 PM (2).jpeg", title: "Spiny Bush Viper", category: "macro", categoryLabel: "Reptiles & Macro", location: "Kakamega Canopy" },
    { file: "Images/WhatsApp Image 2026-12-09 at 8.42.01 PM (3).jpeg", title: "Green Tree Python", category: "macro", categoryLabel: "Reptiles & Macro", location: "Cloud Forest Understory" },
    { file: "Images/WhatsApp Image 2026-12-09 at 8.42.00 PM.jpeg", title: "Blue-winged Damselfly", category: "macro", categoryLabel: "Reptiles & Macro", location: "Willow Stream Bank" },
    { file: "Images/WhatsApp Image 2026-12-09 at 8.42.01 PM.jpeg", title: "Praying Mantis", category: "macro", categoryLabel: "Reptiles & Macro", location: "Oak Grove Edge" },
    { file: "Images/WhatsApp Image 2026-12-09 at 8.42.01 PM (1).jpeg", title: "Walking Leaf Insect", category: "macro", categoryLabel: "Reptiles & Macro", location: "Malaysian Rainforest" },
    { file: "Images/WhatsApp Image 2026-12-09 at 8.42.01 PM (2).jpeg", title: "Giant Centipede", category: "macro", categoryLabel: "Reptiles & Macro", location: "Forest Floor Study" },
    { file: "Images/WhatsApp Image 2026-12-09 at 8.42.02 PM.jpeg", title: "Black Wolf Spider", category: "macro", categoryLabel: "Reptiles & Macro", location: "Fern Understory" },
    { file: "Images/WhatsApp Image 2026-12-09 at 8.42.02 PM (1).jpeg", title: "Tiger Swallowtail", category: "macro", categoryLabel: "Reptiles & Macro", location: "Summer Meadow" }
  ];

  /* ------------------------------------------------------------------------
     0. Immediate Camera Viewfinder Capture Sequence (On Entry)
     ------------------------------------------------------------------------ */
  function initCameraIntro() {
    const intro = document.getElementById("camera-intro");
    const barrel = intro ? intro.querySelector(".lens-barrel") : null;
    const camFrame = intro ? intro.querySelector(".cam-frame") : null;
    const camPhoto = document.getElementById("cam-photo");
    const camFocus = document.getElementById("cam-focus-box");
    const camProgress = document.getElementById("cam-progress-fill");
    const camGuideCount = document.getElementById("cam-guide-count");
    const skipBtn = document.getElementById("cam-skip");

    if (!intro || !camFrame || !camPhoto) return;

    let shutterAudioCtx = null;

    function playShutterSound() {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!shutterAudioCtx) {
        shutterAudioCtx = new AudioCtx();
      }
      if (shutterAudioCtx.state === "suspended") {
        shutterAudioCtx.resume();
      }

      const now = shutterAudioCtx.currentTime;

      // Two-curtain mechanical DSLR shutter click
      [0, 0.055].forEach((offset, i) => {
        const dur = 0.028;
        const buf = shutterAudioCtx.createBuffer(1, Math.floor(shutterAudioCtx.sampleRate * dur), shutterAudioCtx.sampleRate);
        const data = buf.getChannelData(0);
        for (let k = 0; k < data.length; k++) {
          const env = Math.exp(-k / (data.length * 0.22));
          data[k] = (Math.random() * 2 - 1) * env;
        }

        const src = shutterAudioCtx.createBufferSource();
        src.buffer = buf;

        const filter = shutterAudioCtx.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.value = i === 0 ? 2200 : 1700;
        filter.Q.value = 1.1;

        const gain = shutterAudioCtx.createGain();
        gain.gain.value = i === 0 ? 0.55 : 0.38;

        src.connect(filter);
        filter.connect(gain);
        gain.connect(shutterAudioCtx.destination);
        src.start(now + offset);
      });
    }

    const shots = [
      {
        file: "Images/WhatsApp Image 2026-12-09 at 8.29.31 PM (6).jpeg",
        subject: "Riverbank Grizzly · Tongass River",
        pos: "center 35%"
      },
      {
        file: "Images/WhatsApp Image 2026-12-09 at 8.29.31 PM.jpeg",
        subject: "African Elephant & Calf · Zambezi",
        pos: "center 72%"
      },
      {
        file: "Images/WhatsApp Image 2026-12-09 at 8.29.31 PM (5).jpeg",
        subject: "Burrowing Owl · Shortgrass Prairie",
        pos: "center 32%"
      },
      {
        file: "Images/WhatsApp Image 2026-12-09 at 8.39.01 PM.jpeg",
        subject: "Acacia Dawn Leopard · Sabi Sands",
        pos: "62% 35%"
      }
    ];

    if (prefersReducedMotion) {
      intro.classList.add("is-done");
      document.body.classList.add("hero-revealed");
      return;
    }

    document.body.classList.add("intro-active");
    let currentShot = 0;
    let finished = false;
    let busy = false;

    function showShot(idx) {
      const shot = shots[idx];
      if (!shot) return;
      camPhoto.src = encodeURI(shot.file);
      camPhoto.alt = shot.subject;
      camPhoto.style.objectPosition = shot.pos || "center center";
      if (camFocus) camFocus.classList.remove("is-locked");
      if (camProgress) {
        camProgress.style.width = `${((idx + 1) / shots.length) * 100}%`;
      }
      if (camGuideCount) {
        camGuideCount.textContent = `${idx + 1} of ${shots.length}`;
      }
    }

    function finishIntro() {
      if (finished) return;
      finished = true;
      intro.classList.add("is-exiting");
      document.body.classList.remove("intro-active");
      document.body.classList.add("hero-revealed");
      setTimeout(() => {
        intro.classList.add("is-done");
      }, 650);
    }

    function triggerCaptureAndAdvance() {
      if (finished || busy) return;
      busy = true;

      // 1. Lock AF & rotate lens focus ring
      if (camFocus) camFocus.classList.add("is-locked");
      if (barrel) barrel.classList.add("is-shuttering");

      // 2. Snap mechanical shutter blades closed + play shutter sound
      setTimeout(() => {
        camFrame.classList.add("is-closed");
        playShutterSound();
      }, 90);

      // 3. Swap photo behind closed shutter, fire flash & snap shutter open
      setTimeout(() => {
        if (finished) return;
        currentShot += 1;
        if (currentShot >= shots.length) {
          camFrame.classList.remove("is-closed");
          camFrame.classList.add("is-flashing");
          setTimeout(finishIntro, 180);
          return;
        }
        showShot(currentShot);
        camFrame.classList.remove("is-closed");
        camFrame.classList.remove("is-flashing");
        void camFrame.offsetWidth;
        camFrame.classList.add("is-flashing");
        if (barrel) barrel.classList.remove("is-shuttering");
        setTimeout(() => {
          busy = false;
        }, 220);
      }, 250);
    }

    if (skipBtn) {
      skipBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        finishIntro();
      });
    }

    intro.addEventListener("click", triggerCaptureAndAdvance);

    document.addEventListener("keydown", (e) => {
      if (finished) return;
      if (e.key === "Escape") finishIntro();
      if (e.key === " " || e.key === "Enter" || e.key === "ArrowRight") {
        e.preventDefault();
        triggerCaptureAndAdvance();
      }
    });

    showShot(0);
  }

  /* ------------------------------------------------------------------------
     1. Navigation, Smooth Scroll & Mobile Menu
     ------------------------------------------------------------------------ */
  function initNavigation() {
    const header = document.getElementById("site-header");
    const progressBar = document.getElementById("scroll-progress-bar");
    const navToggle = document.getElementById("nav-toggle");
    const mobileMenu = document.getElementById("mobile-menu");
    const navLinks = document.querySelectorAll(".site-nav a");
    const sections = document.querySelectorAll("main section[id]");

    window.addEventListener("scroll", () => {
      if (header) header.classList.toggle("is-scrolled", window.scrollY > 36);
      if (progressBar) {
        const scrollTop = window.scrollY;
        const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
        const pct = maxScroll > 0 ? Math.min(100, (scrollTop / maxScroll) * 100) : 0;
        progressBar.style.width = `${pct}%`;
      }
    }, { passive: true });

    if (sections.length && navLinks.length) {
      const activeObserver = new IntersectionObserver(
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
      sections.forEach((sec) => activeObserver.observe(sec));
    }

    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener("click", (e) => {
        const targetId = anchor.getAttribute("href");
        if (!targetId || targetId === "#") return;
        const targetEl = document.querySelector(targetId);
        if (!targetEl) return;
        e.preventDefault();
        if (navToggle && mobileMenu && mobileMenu.classList.contains("is-open")) {
          navToggle.setAttribute("aria-expanded", "false");
          navToggle.classList.remove("is-open");
          mobileMenu.classList.remove("is-open");
          mobileMenu.setAttribute("aria-hidden", "true");
        }
        targetEl.scrollIntoView({
          behavior: prefersReducedMotion ? "auto" : "smooth",
          block: "start"
        });
      });
    });

    if (navToggle && mobileMenu) {
      navToggle.addEventListener("click", () => {
        const isOpen = mobileMenu.classList.toggle("is-open");
        navToggle.classList.toggle("is-open", isOpen);
        navToggle.setAttribute("aria-expanded", String(isOpen));
        mobileMenu.setAttribute("aria-hidden", String(!isOpen));
      });
    }
  }

  /* ------------------------------------------------------------------------
     2. Subtle Section Reveal on Scroll
     ------------------------------------------------------------------------ */
  function initReveal() {
    const items = document.querySelectorAll(".reveal");
    if (!items.length) return;

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    items.forEach((el) => observer.observe(el));
  }

  /* ------------------------------------------------------------------------
     3. Wildlife Photography Grid & Minimal Lightbox
     ------------------------------------------------------------------------ */
  function initGallery() {
    const grid = document.getElementById("photo-grid");
    const filterButtons = document.querySelectorAll(".filter-btn");
    const lightbox = document.getElementById("lightbox");
    const lbBackdrop = document.getElementById("lb-backdrop");
    const lbClose = document.getElementById("lb-close");
    const lbImage = document.getElementById("lb-image");
    const lbTitle = document.getElementById("lb-title");
    const lbMeta = document.getElementById("lb-meta");
    const lbPrev = document.getElementById("lb-prev");
    const lbNext = document.getElementById("lb-next");

    if (!grid || !lightbox) return;

    let activePhotos = WILDLIFE_PHOTOS;
    let currentIndex = 0;

    const tileObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          el.classList.add("is-captured");
          if (!prefersReducedMotion) {
            el.classList.add("is-flashing");
            setTimeout(() => el.classList.remove("is-flashing"), 600);
          }
          tileObserver.unobserve(el);
        });
      },
      { threshold: 0.12 }
    );

    function render(filter) {
      activePhotos =
        filter === "all"
          ? WILDLIFE_PHOTOS
          : WILDLIFE_PHOTOS.filter((item) => item.category === filter);

      grid.innerHTML = "";
      activePhotos.forEach((item, idx) => {
        const tile = document.createElement("figure");
        tile.className = "photo-tile";
        tile.tabIndex = 0;
        tile.setAttribute("role", "button");
        tile.setAttribute("aria-label", `View ${item.title} in ${item.location}`);
        tile.style.transitionDelay = `${(idx % 3) * 60}ms`;

        const img = document.createElement("img");
        img.src = encodeURI(item.file);
        img.alt = `${item.title} photographed in ${item.location}`;
        img.loading = idx < 6 ? "eager" : "lazy";

        const flash = document.createElement("div");
        flash.className = "capture-flash";
        flash.setAttribute("aria-hidden", "true");

        const reticle = document.createElement("div");
        reticle.className = "capture-reticle";
        reticle.setAttribute("aria-hidden", "true");
        reticle.innerHTML = "<span></span><span></span><span></span><span></span>";

        const label = document.createElement("figcaption");
        label.className = "photo-hover-label";
        label.innerHTML = `
          <span class="photo-hover-title">${item.title}</span>
          <span class="photo-hover-cat">${item.categoryLabel}</span>
        `;

        tile.appendChild(img);
        tile.appendChild(flash);
        tile.appendChild(reticle);
        tile.appendChild(label);

        tile.addEventListener("click", () => openLightbox(idx));
        tile.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            openLightbox(idx);
          }
        });

        grid.appendChild(tile);
        if (prefersReducedMotion) {
          tile.classList.add("is-captured");
        } else {
          tileObserver.observe(tile);
        }
      });
    }

    function updateLightbox() {
      const item = activePhotos[currentIndex];
      if (!item) return;
      const lbContent = lightbox.querySelector(".lb-content");
      if (lbContent && !prefersReducedMotion) {
        lbContent.classList.remove("is-capturing");
        void lbContent.offsetWidth;
        lbContent.classList.add("is-capturing");
      }
      lbImage.src = encodeURI(item.file);
      lbImage.alt = `${item.title} photographed in ${item.location}`;
      lbTitle.textContent = item.title;
      lbMeta.textContent = `${item.categoryLabel} · ${item.location}`;
    }

    function openLightbox(index) {
      currentIndex = index;
      updateLightbox();
      lightbox.hidden = false;
      document.body.classList.add("modal-open");
      lbClose.focus();
    }

    function closeLightbox() {
      lightbox.hidden = true;
      document.body.classList.remove("modal-open");
    }

    function stepLightbox(delta) {
      currentIndex = (currentIndex + delta + activePhotos.length) % activePhotos.length;
      updateLightbox();
    }

    filterButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        filterButtons.forEach((b) => {
          b.classList.remove("is-active");
          b.setAttribute("aria-selected", "false");
        });
        btn.classList.add("is-active");
        btn.setAttribute("aria-selected", "true");
        render(btn.dataset.filter || "all");
      });
    });

    lbClose.addEventListener("click", closeLightbox);
    lbBackdrop.addEventListener("click", closeLightbox);
    lbPrev.addEventListener("click", () => stepLightbox(-1));
    lbNext.addEventListener("click", () => stepLightbox(1));

    document.addEventListener("keydown", (e) => {
      if (lightbox.hidden) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") stepLightbox(-1);
      if (e.key === "ArrowRight") stepLightbox(1);
    });

    render("all");
  }

  /* ------------------------------------------------------------------------
     4. Contact Form Validation & Honest Demo Submission
     ------------------------------------------------------------------------ */
  function initContactForm() {
    const form = document.getElementById("contact-form");
    const status = document.getElementById("form-status");
    if (!form || !status) return;

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = form.elements.name.value.trim();
      const email = form.elements.email.value.trim();
      const message = form.elements.message.value.trim();

      const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      if (!name || !emailValid || !message) {
        status.textContent = "Please enter your name, a valid email address, and a message.";
        status.classList.add("is-error");
        return;
      }

      status.classList.remove("is-error");
      status.textContent = `Demo submission received for ${name}. No backend email service is connected yet—please use davidallen@example.com for direct messages.`;
      form.reset();
    });
  }

  /* ------------------------------------------------------------------------
     5. River Flowing Background Soundscape (with Mute Toggle)
     ------------------------------------------------------------------------ */
  function initRiverAudio() {
    const btn = document.getElementById("river-audio-btn");
    if (!btn) return;

    const label = btn.querySelector(".audio-label");
    let audioCtx = null;
    let masterGain = null;
    let isMuted = true;

    function buildAndStartRiver() {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;

      if (!audioCtx) {
        audioCtx = new AudioCtx();
        const bufferSize = audioCtx.sampleRate * 4;
        const noiseBuffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
        const data = noiseBuffer.getChannelData(0);

        let lastOut = 0;
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          data[i] = (lastOut + 0.025 * white) / 1.025;
          lastOut = data[i];
        }

        // Deep river current layer
        const srcLow = audioCtx.createBufferSource();
        srcLow.buffer = noiseBuffer;
        srcLow.loop = true;

        const lowFilter = audioCtx.createBiquadFilter();
        lowFilter.type = "lowpass";
        lowFilter.frequency.value = 340;

        // Babbling water surface layer modulated by gentle LFO
        const srcMid = audioCtx.createBufferSource();
        srcMid.buffer = noiseBuffer;
        srcMid.loop = true;

        const midFilter = audioCtx.createBiquadFilter();
        midFilter.type = "bandpass";
        midFilter.frequency.value = 920;
        midFilter.Q.value = 0.7;

        const lfo = audioCtx.createOscillator();
        lfo.frequency.value = 0.22;
        const lfoGain = audioCtx.createGain();
        lfoGain.gain.value = 260;
        lfo.connect(lfoGain);
        lfoGain.connect(midFilter.frequency);

        masterGain = audioCtx.createGain();
        masterGain.gain.value = 0.0001;

        const lowGain = audioCtx.createGain();
        lowGain.gain.value = 0.8;
        const midGain = audioCtx.createGain();
        midGain.gain.value = 0.25;

        srcLow.connect(lowFilter);
        lowFilter.connect(lowGain);
        lowGain.connect(masterGain);

        srcMid.connect(midFilter);
        midFilter.connect(midGain);
        midGain.connect(masterGain);

        masterGain.connect(audioCtx.destination);
        srcLow.start();
        srcMid.start();
        lfo.start();
      }

      if (audioCtx.state === "suspended") {
        audioCtx.resume();
      }
      masterGain.gain.cancelScheduledValues(audioCtx.currentTime);
      masterGain.gain.exponentialRampToValueAtTime(0.16, audioCtx.currentTime + 0.9);
    }

    function setMuted(mute) {
      isMuted = mute;
      btn.classList.toggle("is-muted", isMuted);
      btn.setAttribute("aria-pressed", String(!isMuted));
      if (label) label.textContent = isMuted ? "Muted" : "River Sound";

      if (isMuted && audioCtx && masterGain) {
        masterGain.gain.cancelScheduledValues(audioCtx.currentTime);
        masterGain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.35);
      } else if (!isMuted) {
        buildAndStartRiver();
      }
    }

    btn.addEventListener("click", () => {
      setMuted(!isMuted);
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initCameraIntro();
    initNavigation();
    initReveal();
    initGallery();
    initContactForm();
    initRiverAudio();
  });
})();
