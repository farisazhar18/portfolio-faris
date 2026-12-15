/* ==========================================================================
   Warm Editorial Craft — Portfolio Interactive Controller (Vanilla JS)
   ========================================================================== */

(() => {
  'use strict';

  /* ------------------------------------------------------------------------
     1. Subtle Desktop Cursor Ring (Never hides or alters touch cursors)
     ------------------------------------------------------------------------ */
  const supportsHoverFine = window.matchMedia('(hover: hover) and (pointer: fine)');
  const cursorEl = document.querySelector('.custom-cursor');

  if (cursorEl && supportsHoverFine.matches) {
    document.addEventListener('mousemove', (e) => {
      cursorEl.classList.add('visible');
      cursorEl.style.left = `${e.clientX}px`;
      cursorEl.style.top = `${e.clientY}px`;
    });

    document.addEventListener('mouseleave', () => {
      cursorEl.classList.remove('visible');
    });

    const interactiveSelector = 'a, button, .skill-pill, .project-card, .bento-card, input, textarea';
    document.addEventListener('mouseover', (e) => {
      if (e.target.closest(interactiveSelector)) {
        cursorEl.classList.add('hovering');
      }
    });
    document.addEventListener('mouseout', (e) => {
      if (e.target.closest(interactiveSelector)) {
        cursorEl.classList.remove('hovering');
      }
    });
  }

  /* ------------------------------------------------------------------------
     2. Real-Time Bandung (WIB / Asia/Jakarta) Digital Clock
     ------------------------------------------------------------------------ */
  const clockEl = document.getElementById('wib-clock');
  if (clockEl) {
    const wibFormatter = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Jakarta',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });

    const updateClock = () => {
      clockEl.textContent = `${wibFormatter.format(new Date())} WIB`;
    };

    updateClock();
    setInterval(updateClock, 1000);
  }

  /* ------------------------------------------------------------------------
     3. Floating Dock Indicator, Scroll Spy & Progress Bar
     ------------------------------------------------------------------------ */
  const dockItems = Array.from(document.querySelectorAll('.dock-item'));
  const dockIndicator = document.querySelector('.dock-indicator');
  const sections = Array.from(document.querySelectorAll('main section[id]'));
  const scrollProgress = document.querySelector('.scroll-progress');

  function positionDockIndicator(activeItem) {
    if (!dockIndicator || !activeItem) return;
    dockIndicator.style.width = `${activeItem.offsetWidth}px`;
    dockIndicator.style.transform = `translateX(${activeItem.offsetLeft}px)`;
  }

  function setActiveDockSection(sectionId) {
    let matched = null;
    dockItems.forEach((item) => {
      const isMatch = item.dataset.section === sectionId;
      item.classList.toggle('active', isMatch);
      if (isMatch) matched = item;
    });
    if (matched) positionDockIndicator(matched);
  }

  const initialActive = document.querySelector('.dock-item.active') || dockItems[0];
  if (initialActive) {
    requestAnimationFrame(() => positionDockIndicator(initialActive));
  }

  window.addEventListener('resize', () => {
    const currentActive = document.querySelector('.dock-item.active');
    if (currentActive) positionDockIndicator(currentActive);
  });

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      const currentActive = document.querySelector('.dock-item.active');
      if (currentActive) positionDockIndicator(currentActive);
    });
  }

  function handleScroll() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;

    if (scrollProgress && docHeight > 0) {
      scrollProgress.style.width = `${Math.min(100, (scrollTop / docHeight) * 100)}%`;
    }

    // Activate last section if near bottom of page
    if (scrollTop + window.innerHeight >= document.documentElement.scrollHeight - 40 && sections.length > 0) {
      setActiveDockSection(sections[sections.length - 1].id);
      return;
    }

    const offset = scrollTop + 180;
    let activeId = sections[0]?.id || 'home';
    for (const sec of sections) {
      if (offset >= sec.offsetTop) {
        activeId = sec.id;
      }
    }
    setActiveDockSection(activeId);
  }

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  /* ------------------------------------------------------------------------
     4. Scroll Reveal Observer
     ------------------------------------------------------------------------ */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -32px 0px' }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  /* ------------------------------------------------------------------------
     5. Project View Mode Toggle ("UI Preview" vs. "System Flow")
     ------------------------------------------------------------------------ */
  document.querySelectorAll('.project-card').forEach((card) => {
    const toggleBtns = card.querySelectorAll('.toggle-btn');
    const panels = card.querySelectorAll('.preview-panel');
    const viewport = card.querySelector('.browser-viewport');
    const zoomBtn = card.querySelector('.browser-zoom-btn');

    toggleBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetView = btn.dataset.view;

        toggleBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('active', active);
          b.setAttribute('aria-selected', String(active));
        });

        panels.forEach((panel) => {
          const show = panel.dataset.panel === targetView;
          panel.hidden = !show;
          panel.classList.toggle('active', show);
        });

        if (viewport) {
          viewport.classList.toggle('is-flow-mode', targetView === 'flow');
        }

        if (zoomBtn) {
          zoomBtn.style.visibility = targetView === 'ui' ? 'visible' : 'hidden';
        }
      });
    });
  });

  /* ------------------------------------------------------------------------
     6. Click-Controlled Carousels + Touch Swipe + Lightbox Integration
     ------------------------------------------------------------------------ */
  const carouselRegistry = {};

  document.querySelectorAll('.carousel').forEach((carousel) => {
    const id = carousel.dataset.carousel;
    const slides = Array.from(carousel.querySelectorAll('.carousel-slide'));
    const dots = Array.from(carousel.querySelectorAll('.dot'));
    const counterEl = carousel.querySelector('.carousel-counter');
    const prevBtn = carousel.querySelector('.carousel-btn.prev');
    const nextBtn = carousel.querySelector('.carousel-btn.next');

    let currentIndex = 0;

    const goToSlide = (index) => {
      currentIndex = (index + slides.length) % slides.length;
      slides.forEach((slide, i) => slide.classList.toggle('active', i === currentIndex));
      dots.forEach((dot, i) => dot.classList.toggle('active', i === currentIndex));
      if (counterEl) {
        counterEl.textContent = `${currentIndex + 1} / ${slides.length}`;
      }
    };

    if (prevBtn) prevBtn.addEventListener('click', () => goToSlide(currentIndex - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => goToSlide(currentIndex + 1));
    dots.forEach((dot) => {
      dot.addEventListener('click', () => goToSlide(Number(dot.dataset.slide)));
    });

    // Touch swipe support for mobile carousels
    let touchStartX = 0;
    carousel.addEventListener(
      'touchstart',
      (e) => {
        touchStartX = e.changedTouches[0].screenX;
      },
      { passive: true }
    );
    carousel.addEventListener(
      'touchend',
      (e) => {
        const deltaX = e.changedTouches[0].screenX - touchStartX;
        if (Math.abs(deltaX) > 40) {
          goToSlide(deltaX < 0 ? currentIndex + 1 : currentIndex - 1);
        }
      },
      { passive: true }
    );

    // Click screenshot to open Lightbox & clean placeholder fallback when image is absent
    slides.forEach((slide, idx) => {
      const img = slide.querySelector('img');
      if (img) {
        const markMissing = () => slide.classList.add('is-missing');
        img.addEventListener('error', markMissing);
        img.addEventListener('load', () => slide.classList.remove('is-missing'));
        if (img.complete && img.naturalWidth === 0) {
          markMissing();
        }
        img.addEventListener('click', () => openLightbox(id, idx));
      }
    });

    carouselRegistry[id] = {
      getCurrentIndex: () => currentIndex,
      getImages: () =>
        slides
          .filter((slide) => !slide.classList.contains('is-missing'))
          .map((slide) => {
            const img = slide.querySelector('img');
            return {
              src: img?.getAttribute('src') || '',
              alt: img?.getAttribute('alt') || '',
              caption: img?.dataset.caption || img?.getAttribute('alt') || '',
            };
          }),
    };
  });

  // Browser chrome expand button
  document.querySelectorAll('[data-lightbox-trigger]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.lightboxTrigger;
      const entry = carouselRegistry[id];
      if (entry) {
        openLightbox(id, entry.getCurrentIndex());
      }
    });
  });

  /* ------------------------------------------------------------------------
     7. Full-Screen Lightbox Modal with Zoom & Keyboard Controls
     ------------------------------------------------------------------------ */
  const lightboxModal = document.getElementById('lightbox-modal');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxCounter = document.getElementById('lightbox-counter');
  const lbZoomIn = document.getElementById('lightbox-zoom-in');
  const lbZoomOut = document.getElementById('lightbox-zoom-out');
  const lbPrev = document.getElementById('lightbox-prev');
  const lbNext = document.getElementById('lightbox-next');

  let lbImages = [];
  let lbIndex = 0;
  let lbZoom = 1;
  let lastFocusedElement = null;

  function renderLightbox() {
    if (!lbImages.length || !lightboxImg) return;
    const item = lbImages[lbIndex];
    lightboxImg.src = item.src;
    lightboxImg.alt = item.alt;
    lightboxImg.style.transform = `scale(${lbZoom})`;
    if (lightboxCaption) lightboxCaption.textContent = item.caption;
    if (lightboxCounter) lightboxCounter.textContent = `${lbIndex + 1} / ${lbImages.length}`;
  }

  function openLightbox(projectId, startIndex = 0) {
    const entry = carouselRegistry[projectId];
    if (!entry || !lightboxModal) return;

    const availableImages = entry.getImages();
    if (!availableImages.length) {
      showToast('Preview placeholder — add img/gis1.png or img/gis2.png to view full screenshot.');
      return;
    }

    lastFocusedElement = document.activeElement;
    lbImages = availableImages;
    lbIndex = Math.min(startIndex, availableImages.length - 1);
    lbZoom = 1;
    renderLightbox();

    lightboxModal.hidden = false;
    document.body.classList.add('modal-open');
    document.getElementById('lightbox-close')?.focus();
  }

  function closeLightbox() {
    if (!lightboxModal || lightboxModal.hidden) return;
    lightboxModal.hidden = true;
    document.body.classList.remove('modal-open');
    lbZoom = 1;
    if (lastFocusedElement) lastFocusedElement.focus();
  }

  if (lbZoomIn) {
    lbZoomIn.addEventListener('click', () => {
      lbZoom = Math.min(2.2, Number((lbZoom + 0.4).toFixed(1)));
      lightboxImg.style.transform = `scale(${lbZoom})`;
    });
  }

  if (lbZoomOut) {
    lbZoomOut.addEventListener('click', () => {
      lbZoom = Math.max(1, Number((lbZoom - 0.4).toFixed(1)));
      lightboxImg.style.transform = `scale(${lbZoom})`;
    });
  }

  if (lbPrev) {
    lbPrev.addEventListener('click', () => {
      lbIndex = (lbIndex - 1 + lbImages.length) % lbImages.length;
      lbZoom = 1;
      renderLightbox();
    });
  }

  if (lbNext) {
    lbNext.addEventListener('click', () => {
      lbIndex = (lbIndex + 1) % lbImages.length;
      lbZoom = 1;
      renderLightbox();
    });
  }

  document.querySelectorAll('[data-lightbox-close]').forEach((el) => {
    el.addEventListener('click', closeLightbox);
  });

  /* ------------------------------------------------------------------------
     8. Slide-Over Case Study Drawer
     ------------------------------------------------------------------------ */
  const CASE_STUDIES = {
    pos: {
      period: 'Apr 2026 – Jul 2026 · Thesis Project (UNIKOM)',
      title: 'Web-Based POS & Raw Material Management System',
      tags: ['Laravel', 'PHP', 'MySQL', 'JavaScript', 'Tailwind CSS', 'RBAC'],
      problem:
        'Coffee shops frequently struggle with inventory shrinkage because traditional POS apps track finished drink sales without linking them to raw ingredients (espresso beans, milk, syrups in grams/milliliters). Manual end-of-day stock reconciliation led to stockouts and inconsistent reporting.',
      architecture:
        'Designed and built as a monolithic MVC application in Laravel backed by a normalized MySQL InnoDB schema. Each menu item maps to a Bill of Materials (BOM) recipe table. Checkout triggers an atomic database transaction that records the sale, resolves BOM quantities, and deducts raw material batches in real time while enforcing strict Barista vs. Logistics RBAC middleware.',
      features: [
        'Atomic recipe-based raw material deduction triggered automatically on completed POS transactions.',
        'Role-Based Access Control (RBAC) separating Barista cashier workflows from Logistics restock & supplier management.',
        'Real-time low-stock threshold alerts and stock-movement audit logs for raw ingredients.',
        'Daily revenue, COGS estimation, and ingredient consumption reports built for operational review.',
      ],
      githubUrl: 'https://github.com/farisazhar18/skripsi-teco',
    },
    gis: {
      period: 'Mar 2026 - Aug 2026 · Civic Web GIS Application',
      title: 'CILOK.id — Civic Infrastructure Web GIS Platform',
      tags: ['Laravel', 'PHP', 'MySQL', 'Leaflet.js', 'Chart.js', 'REST API', 'Bootstrap 5'],
      problem:
        'Public infrastructure complaints across Bandung (damaged roads, broken streetlights, clogged drainage) are often submitted through scattered social media or chat channels without accurate GPS coordinates, leading to duplicate tickets and poor spatial visibility for field prioritization.',
      architecture:
        'Architected in Laravel using a clean Service Layer pattern (ReportService for geo-validated report submission, photo storage, and status transitions; DashboardService for KPI and Chart.js dataset aggregations) backed by MySQL spatial coordinate indexing. On the frontend, Leaflet.js renders clustered issue pins (Leaflet.markercluster) alongside dynamic density heatmaps (Leaflet.heat), paired with a REST API and Bootstrap 5 admin console.',
      features: [
        'Geolocated citizen reporting form capturing exact latitude/longitude coordinates and photo evidence directly on an interactive map.',
        'Spatial visualization combining Leaflet.markercluster for dense street-level markers and Leaflet.heat for city-wide hotspot heatmaps.',
        'Decoupled Laravel Service Layer (ReportService & DashboardService) keeping controllers thin and business logic testable.',
        'Admin verification dashboard with Chart.js trend analytics and an immutable ReportHistory status audit trail.',
      ],
      githubUrl: 'https://github.com/farisazhar18/cilok-id-webgis',
    },
    radio: {
      period: 'Aug 2025 – Oct 2025 · PT Kereta Api Indonesia (Persero)',
      title: 'Locomotive Radio Trouble Report System',
      tags: ['JavaScript', 'Google Apps Script', 'Google Sheets', 'HTML5/CSS3'],
      problem:
        'Unit Sintel maintenance teams previously relied on fragmented paper forms and manual chat messages to log locomotive radio malfunctions, making it slow to trace recurring hardware faults, dispatch technicians, and compile monthly reliability audits.',
      architecture:
        'Engineered a zero-maintenance serverless web application hosted on Google Apps Script and connected directly to Google Sheets as a structured cloud database. The frontend uses responsive HTML5/CSS3 and vanilla JavaScript to validate locomotive identifiers, timestamps, and fault codes before appending records and updating Unit Sintel dispatch logs.',
      features: [
        'Digital trouble-ticket intake form tailored for field technicians with instant validation and auto-generated ticket IDs.',
        'Zero-infrastructure cloud backend powered by Google Apps Script and Google Sheets for effortless enterprise handover.',
        'Live dispatch status tracking (Open, In Progress, Resolved) across maintenance shifts.',
        'Filterable operational history and ready-to-export reporting tables for Unit Sintel leadership.',
      ],
      githubUrl: 'https://github.com/farisazhar18/sistem-trouble-radio',
    },
  };

  const drawerOverlay = document.getElementById('case-study-drawer');
  const drawerPeriod = document.getElementById('drawer-period');
  const drawerTitle = document.getElementById('drawer-title');
  const drawerTags = document.getElementById('drawer-tags');
  const drawerProblem = document.getElementById('drawer-problem');
  const drawerArchitecture = document.getElementById('drawer-architecture');
  const drawerFeatures = document.getElementById('drawer-features');
  const drawerGithubLink = document.getElementById('drawer-github-link');
  const drawerGithubDisabled = document.getElementById('drawer-github-disabled');

  function openCaseStudy(projectId) {
    const data = CASE_STUDIES[projectId];
    if (!data || !drawerOverlay) return;

    lastFocusedElement = document.activeElement;
    drawerPeriod.textContent = data.period;
    drawerTitle.textContent = data.title;
    drawerProblem.textContent = data.problem;
    drawerArchitecture.textContent = data.architecture;

    if (data.githubUrl) {
      drawerGithubLink.href = data.githubUrl;
      drawerGithubLink.hidden = false;
      if (drawerGithubDisabled) drawerGithubDisabled.hidden = true;
    } else {
      drawerGithubLink.hidden = true;
      if (drawerGithubDisabled) drawerGithubDisabled.hidden = false;
    }

    drawerTags.innerHTML = '';
    data.tags.forEach((tag) => {
      const span = document.createElement('span');
      span.className = 'tech-tag';
      span.textContent = tag;
      drawerTags.appendChild(span);
    });

    drawerFeatures.innerHTML = '';
    data.features.forEach((feat) => {
      const li = document.createElement('li');
      li.textContent = feat;
      drawerFeatures.appendChild(li);
    });

    drawerOverlay.hidden = false;
    requestAnimationFrame(() => {
      drawerOverlay.classList.add('is-open');
    });
    document.body.classList.add('modal-open');
    document.getElementById('drawer-close-btn')?.focus();
  }

  function closeCaseStudy() {
    if (!drawerOverlay || drawerOverlay.hidden) return;
    drawerOverlay.classList.remove('is-open');
    document.body.classList.remove('modal-open');
    setTimeout(() => {
      drawerOverlay.hidden = true;
      if (lastFocusedElement) lastFocusedElement.focus();
    }, 320);
  }

  document.querySelectorAll('[data-case-study]').forEach((btn) => {
    btn.addEventListener('click', () => openCaseStudy(btn.dataset.caseStudy));
  });

  document.querySelectorAll('[data-drawer-close]').forEach((el) => {
    el.addEventListener('click', closeCaseStudy);
  });

  // Global keyboard handler for Lightbox & Case Study Drawer
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (lightboxModal && !lightboxModal.hidden) closeLightbox();
      if (drawerOverlay && !drawerOverlay.hidden) closeCaseStudy();
    } else if (lightboxModal && !lightboxModal.hidden) {
      if (e.key === 'ArrowLeft') lbPrev?.click();
      if (e.key === 'ArrowRight') lbNext?.click();
    }
  });

  /* ------------------------------------------------------------------------
     9. Interactive Bento Grid Tech Stack Filter
     ------------------------------------------------------------------------ */
  const skillPills = Array.from(document.querySelectorAll('.skill-pill[data-skill]'));
  const projectCards = Array.from(document.querySelectorAll('.project-card[data-tech]'));
  const projectFilterBanner = document.getElementById('project-filter-banner');
  const filterSkillName = document.getElementById('filter-skill-name');
  const filterMatchCount = document.getElementById('filter-match-count');
  const resetFilterBtn = document.getElementById('reset-filter-btn');
  const bentoResetBtn = document.getElementById('bento-reset-btn');
  const bentoFilterText = document.getElementById('bento-filter-text');
  const bentoFilterActions = document.getElementById('bento-filter-actions');

  let activeSkill = null;

  function applySkillFilter(skill) {
    activeSkill = activeSkill === skill ? null : skill;

    skillPills.forEach((pill) => {
      const isSelected = pill.dataset.skill === activeSkill;
      pill.classList.toggle('active', isSelected);
      pill.setAttribute('aria-pressed', String(isSelected));
    });

    if (!activeSkill) {
      projectCards.forEach((card) => {
        card.classList.remove('is-highlighted', 'is-dimmed');
      });
      if (projectFilterBanner) projectFilterBanner.hidden = true;
      if (bentoFilterText) {
        bentoFilterText.textContent = 'Interactive Stack Filter: Select a skill pill to filter projects';
      }
      if (bentoFilterActions) bentoFilterActions.hidden = true;
      return;
    }

    let matchCount = 0;
    projectCards.forEach((card) => {
      const techList = (card.dataset.tech || '')
        .split(',')
        .map((item) => item.trim().toLowerCase());
      const matches = techList.includes(activeSkill.toLowerCase());
      card.classList.toggle('is-highlighted', matches);
      card.classList.toggle('is-dimmed', !matches);
      if (matches) matchCount += 1;
    });

    if (projectFilterBanner && filterSkillName && filterMatchCount) {
      filterSkillName.textContent = activeSkill;
      filterMatchCount.textContent = String(matchCount);
      projectFilterBanner.hidden = false;
    }

    if (bentoFilterText) {
      bentoFilterText.textContent = `Active filter: ${activeSkill} (${matchCount} matching ${
        matchCount === 1 ? 'project' : 'projects'
      } highlighted above)`;
    }
    if (bentoFilterActions) bentoFilterActions.hidden = false;
  }

  skillPills.forEach((pill) => {
    pill.addEventListener('click', () => applySkillFilter(pill.dataset.skill));
  });

  if (resetFilterBtn) resetFilterBtn.addEventListener('click', () => applySkillFilter(activeSkill));
  if (bentoResetBtn) bentoResetBtn.addEventListener('click', () => applySkillFilter(activeSkill));

  /* ------------------------------------------------------------------------
     10. One-Click Copy Email + Toast Notification
     ------------------------------------------------------------------------ */
  const copyEmailBtn = document.getElementById('copy-email-btn');
  const toastEl = document.getElementById('toast');
  const toastMessage = document.getElementById('toast-message');
  let toastTimeout = null;

  function showToast(message) {
    if (!toastEl || !toastMessage) return;
    toastMessage.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      toastEl.hidden = true;
    }, 3000);
  }

  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', async () => {
      const email = copyEmailBtn.dataset.email || 'farisazhar838@gmail.com';
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(email);
        } else {
          const tempInput = document.createElement('input');
          tempInput.value = email;
          document.body.appendChild(tempInput);
          tempInput.select();
          document.execCommand('copy');
          document.body.removeChild(tempInput);
        }
        showToast('Email copied to clipboard!');
      } catch {
        showToast('Copy failed — email: farisazhar838@gmail.com');
      }
    });
  }

  /* ------------------------------------------------------------------------
     11. Contact Form AJAX Submission (FormSubmit)
     ------------------------------------------------------------------------ */
  const contactForm = document.getElementById('contact-form');
  const contactSubmitBtn = document.getElementById('contact-submit-btn');
  const formStatus = document.getElementById('form-status');

  if (contactForm && contactSubmitBtn && formStatus) {
    const originalBtnHTML = contactSubmitBtn.innerHTML;

    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const actionUrl =
        contactForm.getAttribute('action') ||
        'https://formsubmit.co/ajax/farisazhar838@gmail.com';

      contactSubmitBtn.disabled = true;
      contactSubmitBtn.innerHTML = '<span>Sending message...</span>';
      formStatus.hidden = true;
      formStatus.className = 'form-status';

      try {
        const formData = new FormData(contactForm);
        const response = await fetch(actionUrl, {
          method: 'POST',
          body: formData,
          headers: { Accept: 'application/json' },
        });

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        contactForm.reset();
        contactSubmitBtn.innerHTML = '<span>Message Sent!</span>';
        formStatus.textContent = 'Thank you! Your message has been delivered to Faris.';
        formStatus.classList.add('success');
        formStatus.hidden = false;
        showToast('Message sent successfully!');

        setTimeout(() => {
          contactSubmitBtn.disabled = false;
          contactSubmitBtn.innerHTML = originalBtnHTML;
        }, 4000);
      } catch {
        contactSubmitBtn.disabled = false;
        contactSubmitBtn.innerHTML = originalBtnHTML;
        formStatus.textContent =
          'Could not send automatically right now. Please click the Copy Email button or reach out via WhatsApp/LinkedIn.';
        formStatus.classList.add('error');
        formStatus.hidden = false;
      }
    });
  }
})();
