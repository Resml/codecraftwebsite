/**
 * CodeCraft Solutions — Authentic Studio & Product Controller
 * Zero-dependency ES6+ interactions powered by real CodeCraft Solutions data & media.
 */
(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const supportsHoverPointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ------------------------------------------------------------------------
     Toast Notification
     ------------------------------------------------------------------------ */
  const toastEl = document.getElementById('toast');
  let toastTimer = null;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 3000);
  }

  /* ------------------------------------------------------------------------
     Paper / Ink Theme Toggle
     ------------------------------------------------------------------------ */
  const themeBtn = document.getElementById('theme-toggle');
  const themeLabel = document.getElementById('theme-label');
  const themeMeta = document.querySelector('meta[name="theme-color"]');

  function syncThemeUI(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    if (themeLabel) themeLabel.textContent = theme === 'paper' ? 'Ink Mode' : 'Paper Mode';
    if (themeMeta) themeMeta.setAttribute('content', theme === 'paper' ? '#F4F1EA' : '#161513');
  }

  function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme') || 'paper';
    const next = current === 'paper' ? 'ink' : 'paper';
    syncThemeUI(next);
    try {
      localStorage.setItem('codecraft-studio-theme', next);
    } catch {
      // Ignore storage restrictions
    }
    showToast(`Theme switched to ${next === 'paper' ? 'Warm Paper' : 'Matte Ink'}`);
  }

  syncThemeUI(document.documentElement.getAttribute('data-theme') || 'paper');
  if (themeBtn) themeBtn.addEventListener('click', toggleTheme);

  /* ------------------------------------------------------------------------
     Real-Time Pune HQ Clock (Asia/Kolkata)
     ------------------------------------------------------------------------ */
  function updatePuneClock() {
    let timeStr = '--:--';
    try {
      timeStr = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      }).format(new Date());
    } catch {
      // Fallback
    }

    const contactClock = document.getElementById('clock-blr');
    if (contactClock) contactClock.textContent = `${timeStr} IST`;
  }

  updatePuneClock();
  setInterval(updatePuneClock, 15000);

  /* ------------------------------------------------------------------------
     Always Start at Top on Refresh & Clean Same-Page Anchor Scrolling
     ------------------------------------------------------------------------ */
  if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
  }

  const navEntries = performance.getEntriesByType ? performance.getEntriesByType('navigation') : [];
  const isPageReload = navEntries[0]?.type === 'reload';
  if (isPageReload || !window.location.hash) {
    if (window.location.hash) {
      history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    window.addEventListener('load', () => {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    });
  }

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (!targetId || targetId === '#') return;
      const target = document.querySelector(targetId);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      if (window.location.hash) {
        history.replaceState(null, '', window.location.pathname + window.location.search);
      }
    });
  });

  /* ------------------------------------------------------------------------
     Scroll Hairline Progress, Active Nav & Scroll Reveal
     ------------------------------------------------------------------------ */
  const scrollHairline = document.getElementById('scroll-hairline');
  const navLinks = Array.from(document.querySelectorAll('.nav-links .nav-link'));
  const navSections = navLinks
    .map((a) => document.getElementById(a.getAttribute('data-nav')))
    .filter(Boolean);

  function updateScrollUI() {
    const y = window.scrollY || document.documentElement.scrollTop;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const pct = maxScroll > 0 ? Math.min(100, Math.max(0, (y / maxScroll) * 100)) : 0;
    if (scrollHairline) scrollHairline.style.width = `${pct.toFixed(2)}%`;

    let activeId = '';
    for (const sec of navSections) {
      if (sec.offsetTop - 160 <= y) activeId = sec.id;
    }
    navLinks.forEach((a) => a.classList.toggle('active', a.getAttribute('data-nav') === activeId));
  }

  window.addEventListener('scroll', updateScrollUI, { passive: true });
  updateScrollUI();

  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    const revObs = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const delay = Number(entry.target.getAttribute('data-delay') || 0);
            setTimeout(() => entry.target.classList.add('is-visible'), delay);
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.04, rootMargin: '0px 0px -10px 0px' }
    );
    revealEls.forEach((el) => revObs.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  /* ------------------------------------------------------------------------
     Desktop Pointer Polish (Magnetic CTAs, Hero Stage Tilt, Cursor Pill)
     ------------------------------------------------------------------------ */
  if (supportsHoverPointer && !prefersReducedMotion) {
    document.querySelectorAll('.magnetic').forEach((btn) => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const dx = ((e.clientX - rect.left) / rect.width - 0.5) * 8;
        const dy = ((e.clientY - rect.top) / rect.height - 0.5) * 6;
        btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
      });
    });

    const stageCard = document.getElementById('hero-stage-tilt');
    if (stageCard) {
      stageCard.addEventListener('mousemove', (e) => {
        const rect = stageCard.getBoundingClientRect();
        const rx = (((e.clientY - rect.top) / rect.height - 0.5) * -3).toFixed(2);
        const ry = (((e.clientX - rect.left) / rect.width - 0.5) * 3).toFixed(2);
        stageCard.style.transform = `perspective(1200px) rotateX(${rx}deg) rotateY(${ry}deg)`;
      });
      stageCard.addEventListener('mouseleave', () => {
        stageCard.style.transform = '';
      });
    }

    const cursorPill = document.getElementById('cursor-pill');
    const workVisualTargets = document.querySelectorAll('.work-card .real-media-card');
    let pillTargetX = -100;
    let pillTargetY = -100;
    let pillX = -100;
    let pillY = -100;
    let pillActive = false;

    function animatePill() {
      if (!pillActive || !cursorPill) return;
      pillX += (pillTargetX - pillX) * 0.22;
      pillY += (pillTargetY - pillY) * 0.22;
      cursorPill.style.transform = `translate3d(${pillX.toFixed(1)}px, ${pillY.toFixed(1)}px, 0) scale(1)`;
      requestAnimationFrame(animatePill);
    }

    workVisualTargets.forEach((vis) => {
      vis.addEventListener('mouseenter', (e) => {
        if (!cursorPill) return;
        pillTargetX = e.clientX + 14;
        pillTargetY = e.clientY + 14;
        pillX = pillTargetX;
        pillY = pillTargetY;
        pillActive = true;
        cursorPill.classList.add('visible');
        requestAnimationFrame(animatePill);
      });
      vis.addEventListener('mousemove', (e) => {
        pillTargetX = e.clientX + 14;
        pillTargetY = e.clientY + 14;
      });
      vis.addEventListener('mouseleave', () => {
        pillActive = false;
        cursorPill?.classList.remove('visible');
      });
    });
  }

  /* ------------------------------------------------------------------------
     Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  const mobileDrawer = document.getElementById('mobile-drawer');
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileCloseBtn = document.getElementById('mobile-close-btn');
  const mobileBackdrop = document.getElementById('mobile-backdrop');

  function setMobileOpen(open) {
    if (!mobileDrawer || !mobileMenuBtn) return;
    mobileDrawer.classList.toggle('open', open);
    mobileDrawer.setAttribute('aria-hidden', String(!open));
    mobileMenuBtn.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  }

  if (mobileMenuBtn) mobileMenuBtn.addEventListener('click', () => setMobileOpen(true));
  if (mobileCloseBtn) mobileCloseBtn.addEventListener('click', () => setMobileOpen(false));
  if (mobileBackdrop) mobileBackdrop.addEventListener('click', () => setMobileOpen(false));
  document.querySelectorAll('.mobile-link, .mobile-cta').forEach((el) => {
    el.addEventListener('click', () => setMobileOpen(false));
  });

  /* ------------------------------------------------------------------------
     Hero Interactive Product & Video Stage
     ------------------------------------------------------------------------ */
  const STAGE_SUMMARIES = {
    krishnaniti: {
      summary: 'Krishnaniti — Complete political management platform for voter campaigns, office operations, and analytics.',
      caseId: 'krishnaniti',
    },
    buildvision: {
      summary: 'BuildVision AI — Transforming 2D architectural CAD/PDF drawings into interactive 3D, AR, and VR experiences.',
      caseId: 'buildvision',
    },
    voter: {
      summary: 'Voter Connect Pro — Powerful election management mobile app for offline voter search & booth operations.',
      caseId: 'voter',
    },
    ledgeros: {
      summary: 'LedgerOS — Cloud-based business management ERP platform for accounting, invoicing, inventory, and payroll.',
      caseId: 'ledgeros',
    },
  };

  let activeStageKey = 'krishnaniti';
  const stageTabs = Array.from(document.querySelectorAll('.stage-tab'));
  const stagePanels = Array.from(document.querySelectorAll('.stage-media-panel'));
  const stageSummary = document.getElementById('stage-summary');
  const stageInspectBtn = document.getElementById('stage-inspect-btn');

  stageTabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-stage');
      if (!key) return;
      activeStageKey = key;

      stageTabs.forEach((t) => {
        const on = t === btn;
        t.classList.toggle('active', on);
        t.setAttribute('aria-selected', String(on));
      });

      stagePanels.forEach((p) => {
        p.classList.toggle('active', p.getAttribute('data-stage-panel') === key);
      });

      const info = STAGE_SUMMARIES[key];
      if (stageSummary && info) stageSummary.textContent = info.summary;
    });
  });

  /* ------------------------------------------------------------------------
     Real CodeCraft Products & Articles Dossier Drawer
     ------------------------------------------------------------------------ */
  const PRODUCT_DATA = {
    krishnaniti: {
      tag: 'POLITICAL MANAGEMENT · WEB / CLOUD',
      image: './assets/krishnaiti.png',
      title: 'KRISHNANITI',
      serviceFocus: 'Web Development',
      ctaText: 'Request Krishnaniti Demo →',
      lead: 'A complete political management platform to streamline voter campaigns, office operations, and constituency analytics.',
      stats: [
        { val: 'Political Mgmt', lbl: 'Category' },
        { val: 'Web / Cloud', lbl: 'Platform' },
        { val: 'Real-Time', lbl: 'Campaign Analytics' },
      ],
      context:
        'Manage. Connect. Serve. Constituency offices and political teams struggle with fragmented spreadsheets, disconnected booth workers, and manual grievance tracking.',
      solution:
        'CodeCraft engineered Krishnaniti with unified modules for People Management, Campaign Management, Data & Insight Analytics, and Citizen Engagement in a secure cloud platform.',
      stack: ['People Management', 'Campaign Operations', 'Data & Insights', 'Constituency CRM', 'Cloud Architecture'],
    },
    buildvision: {
      tag: 'AI CONSTRUCTION TECH · WEB / AR / VR',
      image: './assets/buildvision-ai.png',
      title: 'BUILDVISION AI',
      serviceFocus: 'AI & Automation',
      ctaText: 'Request BuildVision AI Demo →',
      lead: 'An AI-powered platform transforming 2D architectural drawings into interactive 3D, AR, and VR walkthrough experiences.',
      stats: [
        { val: 'AI Construction', lbl: 'Category' },
        { val: 'Web / AR / VR', lbl: 'Platform' },
        { val: 'Minutes', lbl: '2D-to-3D Turnaround' },
      ],
      context:
        'Real estate developers and builders face slow static CAD visualization cycles that make it difficult for buyers to experience unbuilt spaces before construction.',
      solution:
        'BuildVision AI ingests CAD/PDF floorplans, performs automated layout recognition and material mapping, and outputs cloud-hosted 3D models, mobile AR views, and immersive VR walkthroughs.',
      stack: ['AI 2D-to-3D Engine', 'Layout Recognition', 'Material Mapping', 'Mobile AR View', 'VR Walkthrough', 'Cloud Hosting'],
    },
    voter: {
      tag: 'ELECTION MANAGEMENT · ANDROID / iOS',
      image: './assets/voter-connect-pro.png',
      title: 'VOTER CONNECT PRO',
      serviceFocus: 'Mobile App Development',
      ctaText: 'Request Voter Connect Pro Demo →',
      lead: 'Your complete election management companion for offline voter search, booth operations, surveys, and campaign tracking.',
      stats: [
        { val: 'Election Mgmt', lbl: 'Category' },
        { val: 'Android / iOS', lbl: 'Platform' },
        { val: 'Offline-First', lbl: 'Field Search' },
      ],
      context:
        'Field volunteers and booth agents often work in low-connectivity zones where instant voter lookup, survey capture, and live turnout tracking must work reliably on mobile.',
      solution:
        'Built a native mobile platform supporting instant Smart Voter Search, Booth & Worker Management, Field Surveys & Feedback, Map View clustering, and real-time Campaign Analytics.',
      stack: ['Smart Voter Search', 'Offline Sync', 'Booth & Worker Panel', 'Live Turnout Analytics', 'Surveys', 'Map View'],
    },
    ledgeros: {
      tag: 'BUSINESS MANAGEMENT SYSTEM · WEB / MOBILE',
      image: './assets/ledgeros.png',
      title: 'LEDGEROS',
      serviceFocus: 'Custom Software Development',
      ctaText: 'Request LedgerOS Demo →',
      lead: 'Simplify Operations. Drive Growth. A modern cloud-based ERP platform for managing accounting, invoicing, inventory, and payroll.',
      stats: [
        { val: 'Business ERP', lbl: 'Category' },
        { val: 'Web / Mobile', lbl: 'Platform' },
        { val: 'Unified Suite', lbl: 'Sales to Payroll' },
      ],
      context:
        'Growing SMEs and distributors juggle separate billing tools, stock spreadsheets, and payroll sheets—leading to delayed receivables and stock-out surprises.',
      solution:
        'CodeCraft built LedgerOS to unify Sales, Purchases, Inventory, Accounting, Banking, GST/Financial Reports, and Payroll inside a fast, role-secured cloud dashboard.',
      stack: ['Sales & Invoicing', 'Purchases & Inventory', 'Accounting & Banking', 'Financial Reports', 'Payroll', 'Cloud SaaS'],
    },
  };

  const ARTICLE_DATA = [
    {
      tag: 'AI & AUTOMATION · INSIGHTS',
      image: './assets/insight-ai.svg',
      title: 'How AI is Transforming Modern Business Operations',
      serviceFocus: 'AI & Automation',
      lead: 'Practical ways organizations deploy AI workflows, intelligent document processing, and data analytics to remove repetitive bottlenecks.',
      stats: [
        { val: 'Workflow AI', lbl: 'Focus Area' },
        { val: 'Automation', lbl: 'Primary Impact' },
        { val: 'Scalable', lbl: 'Architecture' },
      ],
      context:
        'Modern enterprises accumulate operational friction across manual data entry, fragmented approvals, and slow reporting cycles. Off-the-shelf chat wrappers rarely integrate deeply with business rules.',
      solution:
        'At CodeCraft Solutions, we pair domain-specific AI pipelines with structured APIs and enterprise authentication—turning raw data into reliable automated workflows.',
      stack: ['AI Integration', 'Workflow Automation', 'Machine Learning', 'Data Analytics'],
    },
    {
      tag: 'CUSTOM ENGINEERING · INSIGHTS',
      image: './assets/insight-custom.svg',
      title: 'Why Every Business Needs Custom Software Instead of Off-the-Shelf Solutions',
      serviceFocus: 'Custom Software Development',
      lead: 'Comparing tailored architectures built around your exact competitive workflows versus rigid subscription software.',
      stats: [
        { val: 'Tailored Fit', lbl: 'Business Logic' },
        { val: 'Full IP', lbl: 'Ownership' },
        { val: 'Long-Term', lbl: 'ROI & Scale' },
      ],
      context:
        'Generic SaaS tools force high-growth teams to bend their processes around rigid templates, leading to expensive per-seat licensing and fragile integration workarounds.',
      solution:
        'Custom software gives you full control over performance, security, integrations, and product roadmap—built cleanly to evolve as your business expands.',
      stack: ['Custom Software', 'Scalable APIs', 'Zero Licensing Lock-in', 'Security'],
    },
    {
      tag: 'CLOUD & TRANSFORMATION · INSIGHTS',
      image: './assets/insight-cloud.svg',
      title: 'The Future of Cloud, Automation & Digital Transformation',
      serviceFocus: 'Cloud & DevOps',
      lead: 'How resilient cloud infrastructure, CI/CD automation, and unified data layers enable continuous product velocity.',
      stats: [
        { val: '99.8%+', lbl: 'Reliability Target' },
        { val: 'Cloud Native', lbl: 'Foundation' },
        { val: '24/7', lbl: 'Monitoring' },
      ],
      context:
        'Downtime and brittle deployments slow down innovation. Businesses scaling into new markets require cloud environments designed for resilience and security from day one.',
      solution:
        'Our Cloud & DevOps practice automates testing, container deployment, real-time monitoring, and multi-environment scaling so teams ship confidently.',
      stack: ['Cloud Deployment', 'CI/CD Pipelines', 'Monitoring & Alerts', 'Digital Scale'],
    },
  ];

  // Work filters & Grid/Index toggle
  const workFilters = Array.from(document.querySelectorAll('.work-filter'));
  const workCards = Array.from(document.querySelectorAll('.work-card'));
  const indexRows = Array.from(document.querySelectorAll('.index-row'));

  workFilters.forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.getAttribute('data-filter');
      workFilters.forEach((b) => b.classList.toggle('active', b === btn));
      workCards.forEach((card) => {
        card.classList.toggle('is-hidden', cat !== 'all' && card.getAttribute('data-category') !== cat);
      });
      indexRows.forEach((row) => {
        row.classList.toggle('is-hidden', cat !== 'all' && row.getAttribute('data-category') !== cat);
      });
    });
  });

  const viewBtns = Array.from(document.querySelectorAll('.view-btn'));
  const workGridView = document.getElementById('work-grid-view');
  const workIndexView = document.getElementById('work-index-view');

  viewBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.getAttribute('data-view');
      viewBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      if (workGridView && workIndexView) {
        workGridView.hidden = mode !== 'grid';
        workIndexView.hidden = mode !== 'index';
      }
    });
  });

  // Slide-Over Dossier Drawer (Shared for Products & Articles)
  const drawer = document.getElementById('case-drawer');
  const drawerBackdrop = document.getElementById('drawer-backdrop');
  const drawerCloseBtn = document.getElementById('drawer-close-btn');
  const drawerCta = document.getElementById('drawer-cta');
  let activeDossierItem = null;

  function openDossier(item) {
    if (!item || !drawer) return;
    activeDossierItem = item;

    const imgEl = document.getElementById('drawer-img');
    if (imgEl) {
      imgEl.src = item.image;
      imgEl.alt = item.title;
    }
    document.getElementById('drawer-tag').textContent = item.tag;
    document.getElementById('drawer-title').textContent = item.title;
    document.getElementById('drawer-lead').textContent = item.lead;
    document.getElementById('drawer-context').textContent = item.context;
    document.getElementById('drawer-solution').textContent = item.solution;

    document.getElementById('drawer-stats').innerHTML = item.stats
      .map((s) => `<div class="d-stat"><strong>${s.val}</strong><span>${s.lbl}</span></div>`)
      .join('');

    document.getElementById('drawer-stack').innerHTML = item.stack
      .map((t) => `<span>${t}</span>`)
      .join('');

    if (drawerCta) drawerCta.textContent = item.ctaText || 'Discuss a similar project →';

    drawer.hidden = false;
    drawer.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (drawerCloseBtn) drawerCloseBtn.focus();
  }

  function closeCaseDrawer() {
    if (!drawer) return;
    drawer.hidden = true;
    drawer.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('[data-open-case]').forEach((el) => {
    el.addEventListener('click', () => {
      const id = el.getAttribute('data-open-case');
      openDossier(PRODUCT_DATA[id]);
    });
  });

  document.querySelectorAll('[data-open-article]').forEach((el) => {
    el.addEventListener('click', () => {
      const idx = Number(el.getAttribute('data-open-article'));
      openDossier(ARTICLE_DATA[idx]);
    });
  });

  if (stageInspectBtn) {
    stageInspectBtn.addEventListener('click', () => {
      const targetId = STAGE_SUMMARIES[activeStageKey]?.caseId || 'krishnaniti';
      openDossier(PRODUCT_DATA[targetId]);
    });
  }

  if (drawerBackdrop) drawerBackdrop.addEventListener('click', closeCaseDrawer);
  if (drawerCloseBtn) drawerCloseBtn.addEventListener('click', closeCaseDrawer);

  if (drawerCta) {
    drawerCta.addEventListener('click', () => {
      if (activeDossierItem) {
        selectServicePill(activeDossierItem.serviceFocus);
        const briefEl = document.getElementById('cf-brief');
        if (briefEl && !briefEl.value.trim()) {
          briefEl.value = `Interested in discussing ${activeDossierItem.title} (${activeDossierItem.tag}).`;
        }
      }
      closeCaseDrawer();
    });
  }

  /* ------------------------------------------------------------------------
     Services Split Index
     ------------------------------------------------------------------------ */
  const SERVICES_DATA = {
    engineering: {
      code: 'SERVICE 01',
      cadence: 'STRATEGY · ARCHITECTURE · UI/UX',
      title: 'Software Engineering & Architecture',
      desc: 'We design and build scalable, secure, and high-performance software tailored to your business goals—from detailed codebase audits and system architecture to production UI/UX flows.',
      items: [
        'Custom Software Development',
        'System Architecture & Database Design',
        'UI/UX Prototyping & Design Systems',
        'Technical Roadmaps & API Contracts',
      ],
      img: './assets/studio-strategy.svg',
    },
    qa: {
      code: 'SERVICE 02',
      cadence: 'FULL STACK · QA · PERFORMANCE',
      title: 'Software Development & Quality Assurance',
      desc: 'Every solution is developed using modern coding standards, automated testing frameworks, and rigorous QA audits throughout production to ensure long-term stability.',
      items: [
        'Full Stack Web & Mobile Development',
        'Quality Assurance (QA) & Automated Testing',
        'Performance & Load Benchmarking',
        'Clean, Maintainable Code Standards',
      ],
      img: './assets/insight-custom.svg',
    },
    ai: {
      code: 'SERVICE 03',
      cadence: 'AI AGENTS · WORKFLOWS · ML',
      title: 'AI & Automation Solutions',
      desc: 'We integrate AI and intelligent automation to streamline workflows, extract insights from enterprise data, improve productivity, and accelerate business growth.',
      items: [
        'AI Integration & Intelligent Agents',
        'Workflow & Business Process Automation',
        'Machine Learning & Data Analytics',
        '2D-to-3D / Document Processing Pipelines',
      ],
      img: './assets/insight-ai.svg',
    },
    cloud: {
      code: 'SERVICE 04',
      cadence: 'DEVOPS · MONITORING · 24/7 SUPPORT',
      title: 'Cloud Deployment & Ongoing Support',
      desc: 'We deploy, monitor, and maintain secure cloud infrastructure to keep your applications fast, reliable, encrypted, and always available under peak traffic.',
      items: [
        'Cloud Provisioning & CI/CD Pipelines',
        '24/7 Maintenance & Technical Support',
        'Security Hardening & Infrastructure Monitoring',
        'Continuous Upgrades & Performance Tuning',
      ],
      img: './assets/insight-cloud.svg',
    },
  };

  const capRows = Array.from(document.querySelectorAll('.cap-row'));
  capRows.forEach((row) => {
    row.addEventListener('click', () => {
      const key = row.getAttribute('data-cap');
      const data = SERVICES_DATA[key];
      if (!data) return;

      capRows.forEach((r) => {
        const on = r === row;
        r.classList.toggle('active', on);
        r.setAttribute('aria-selected', String(on));
      });

      document.getElementById('cap-code').textContent = data.code;
      document.getElementById('cap-cadence').textContent = data.cadence;
      document.getElementById('cap-title').textContent = data.title;
      document.getElementById('cap-desc').textContent = data.desc;
      document.getElementById('cap-deliverables').innerHTML = data.items
        .map((item) => `<li>${item}</li>`)
        .join('');
      const img = document.getElementById('cap-img');
      if (img) {
        img.src = data.img;
        img.alt = data.title;
      }
    });
  });

  /* ------------------------------------------------------------------------
     About CodeCraft Studio Gallery Tabs
     ------------------------------------------------------------------------ */
  const GALLERY_DATA = {
    office: {
      img: './assets/studio-strategy.svg',
      alt: 'CodeCraft Solutions end-to-end delivery blueprint and studio values',
      caption: 'CODECRAFT STUDIO · WHERE CLEAN CODE DRIVES DIGITAL INNOVATION',
    },
    desk: {
      img: './assets/studio-craft.svg',
      alt: 'CodeCraft engineering craft combining design tokens, clean code, and automated QA',
      caption: 'ENGINEERING CRAFT · BUILDING SOFTWARE THAT MAKES A DIFFERENCE',
    },
    infra: {
      img: './assets/studio-infra.svg',
      alt: 'CodeCraft Solutions enterprise cloud architecture covering security, reliability, and scale',
      caption: 'INFRASTRUCTURE · SECURITY · RELIABILITY · SCALABILITY · PERFORMANCE',
    },
  };

  const galleryTabs = Array.from(document.querySelectorAll('.gallery-tab'));
  galleryTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const key = tab.getAttribute('data-gal');
      const item = GALLERY_DATA[key];
      if (!item) return;

      galleryTabs.forEach((t) => {
        const on = t === tab;
        t.classList.toggle('active', on);
        t.setAttribute('aria-selected', String(on));
      });

      const img = document.getElementById('gallery-main-img');
      if (img) {
        img.src = item.img;
        img.alt = item.alt;
      }
      document.getElementById('gallery-caption').textContent = item.caption;
    });
  });

  /* ------------------------------------------------------------------------
     Interactive Reference Architecture Blueprint
     ------------------------------------------------------------------------ */
  const BLUEPRINTS = {
    saas: {
      schemaTitle: 'SCHEMATIC 01 · CUSTOM SAAS & ERP CORE',
      nodes: [
        {
          name: 'Web & Mobile Clients',
          badge: 'NODE 01 · FRONTEND LAYER',
          title: 'Responsive Web & Mobile Clients',
          desc: 'Built with React, Next.js, and native/cross-platform mobile frameworks for smooth interfaces, offline field sync (like Voter Connect Pro), and instant page loads.',
          metric: 'UI/UX Craft · Offline Readiness',
          fallback: 'End-to-End QA & Performance Testing',
        },
        {
          name: 'API & Auth Gateway',
          badge: 'NODE 02 · SECURITY & ROUTING',
          title: 'Encrypted Gateway & Role-Based Auth',
          desc: 'Bank-level security with encrypted communication, strict JWT/OIDC authentication, rate limiting, and clean REST or GraphQL API integrations.',
          metric: 'Bank-Level Encryption',
          fallback: 'Fail-Closed Auth Verification',
        },
        {
          name: 'Business Logic Engine',
          badge: 'NODE 03 · DOMAIN CORE',
          title: 'Modular Full-Stack Business Services',
          desc: 'Custom software services handling billing, ERP workflows (LedgerOS), or constituency operations (Krishnaniti) tailored precisely to business requirements.',
          metric: 'Modular Domain Boundaries',
          fallback: 'Automated Retry & Idempotency',
        },
        {
          name: 'Database Systems',
          badge: 'NODE 04 · DATA LAYER',
          title: 'High-Throughput Databases & Caching',
          desc: 'PostgreSQL, MongoDB, and Redis clustering engineered for sub-millisecond lookups, clean indexing, and consistent integrity under peak traffic.',
          metric: 'Sub-Millisecond Queries',
          fallback: 'Automated Point-in-Time Backups',
        },
        {
          name: 'CI/CD & Cloud Ops',
          badge: 'NODE 05 · DEPLOYMENT & SUPPORT',
          title: 'Automated Pipelines & 24/7 Monitoring',
          desc: 'Dockerized deployments, automated test gates, and real-time server diagnostics that prevent downtime before issues reach end users.',
          metric: 'Zero-Friction Releases',
          fallback: '24/7 Proactive Support',
        },
      ],
    },
    ai: {
      schemaTitle: 'SCHEMATIC 02 · AI & AUTOMATION WORKFLOWS',
      nodes: [
        {
          name: 'CAD / Doc Ingestion',
          badge: 'NODE 01 · INPUT PIPELINE',
          title: 'Structured & Multimodal File Ingestion',
          desc: 'Accepts CAD floorplans, PDFs, or enterprise records cleanly—powering platforms like BuildVision AI and automated back-office workflows.',
          metric: 'CAD / PDF / Structured ETL',
          fallback: 'Strict Input Schema Validation',
        },
        {
          name: 'AI Processing Core',
          badge: 'NODE 02 · INTELLIGENCE LAYER',
          title: 'Layout Recognition & ML Models',
          desc: 'Applies trained computer vision, NLP, and LLM orchestration to automate repetitive classification, extraction, and 3D model synthesis.',
          metric: 'Automated Task Execution',
          fallback: 'Confidence Threshold Routing',
        },
        {
          name: 'Workflow Orchestrator',
          badge: 'NODE 03 · AUTOMATION ENGINE',
          title: 'Event-Driven Agents & Sync Hooks',
          desc: 'Connects AI outputs directly to CRM, ERP, or approval workflows so teams move faster with higher accuracy across processes.',
          metric: 'Real-Time App Sync',
          fallback: 'Human-in-the-Loop Review Queue',
        },
        {
          name: 'Interactive Output',
          badge: 'NODE 04 · DELIVERY LAYER',
          title: '3D / AR / VR & Analytics Dashboards',
          desc: 'Delivers actionable dashboards, AR/VR previews, and searchable knowledge insights straight to web and mobile users.',
          metric: 'Web · Mobile · AR/VR',
          fallback: 'Graceful Progressive Rendering',
        },
        {
          name: 'Audit & Telemetry',
          badge: 'NODE 05 · GOVERNANCE',
          title: 'Accuracy Checks & Usage Monitoring',
          desc: 'Tracks prediction accuracy, latency, and audit trails continuously so enterprise teams trust every automated decision.',
          metric: 'Logged Audit Trails',
          fallback: 'Instant Manual Override',
        },
      ],
    },
    cloud: {
      schemaTitle: 'SCHEMATIC 03 · ENTERPRISE CLOUD ARCHITECTURE',
      nodes: [
        {
          name: 'Edge CDN & WAF',
          badge: 'NODE 01 · PERIMETER SECURITY',
          title: 'Global Edge Routing & Protection',
          desc: 'Caches static assets close to users while filtering malicious traffic and enforcing TLS encryption across every endpoint.',
          metric: 'Global Edge Caching',
          fallback: 'DDoS & Rate Mitigation',
        },
        {
          name: 'Load Balancer',
          badge: 'NODE 02 · TRAFFIC DISTRIBUTION',
          title: 'Health-Checked Zero-Downtime Routing',
          desc: 'Distributes concurrent traffic spikes evenly across healthy containers so peak campaigns or launches never degrade speed.',
          metric: 'High Concurrent Load Ready',
          fallback: 'Automatic Unhealthy Drain',
        },
        {
          name: 'Container Clusters',
          badge: 'NODE 03 · COMPUTE LAYER',
          title: 'Scalable Auto-Provisioned Services',
          desc: 'Runs containerized APIs and microservices across AWS/GCP with horizontal autoscaling matched to real user demand.',
          metric: 'Elastic Scaling',
          fallback: 'Rolling Zero-Downtime Restarts',
        },
        {
          name: 'Encrypted Storage',
          badge: 'NODE 04 · DATA SECURITY',
          title: 'Replicated Databases & Object Stores',
          desc: 'AES-256 encrypted storage, multi-zone replication, and automated snapshots protecting critical client and transactional records.',
          metric: '99.8%+ System Reliability',
          fallback: 'Cross-Zone Failover Ready',
        },
        {
          name: '24/7 Monitoring',
          badge: 'NODE 05 · OBSERVABILITY',
          title: 'Real-Time Alerts & Preventive Care',
          desc: 'Continuous dependency scanning, resource telemetry, and rapid-response engineering support keeping systems fast around the clock.',
          metric: 'Proactive Issue Detection',
          fallback: 'Rapid Hotfix Pipeline',
        },
      ],
    },
  };

  let activeBlueprintKey = 'saas';
  let activeNodeIdx = 0;
  const bpTabs = Array.from(document.querySelectorAll('.bp-tab'));
  const bpNodes = Array.from(document.querySelectorAll('.bp-node'));

  function renderBlueprint() {
    if (!document.getElementById('bp-schematic')) return;
    const bp = BLUEPRINTS[activeBlueprintKey];
    if (!bp) return;
    const node = bp.nodes[activeNodeIdx] || bp.nodes[0];

    document.getElementById('bp-schema-title').textContent = bp.schemaTitle;
    bp.nodes.forEach((n, idx) => {
      const labelEl = document.getElementById(`bp-n${idx}-name`);
      if (labelEl) labelEl.textContent = n.name;
    });

    bpNodes.forEach((el, idx) => el.classList.toggle('active', idx === activeNodeIdx));

    document.getElementById('bp-node-badge').textContent = node.badge;
    document.getElementById('bp-node-title').textContent = node.title;
    document.getElementById('bp-node-desc').textContent = node.desc;
    document.getElementById('bp-node-metric').textContent = node.metric;
    document.getElementById('bp-node-fallback').textContent = node.fallback;
  }

  bpTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      activeBlueprintKey = tab.getAttribute('data-bp') || 'saas';
      activeNodeIdx = 0;
      bpTabs.forEach((t) => {
        const on = t === tab;
        t.classList.toggle('active', on);
        t.setAttribute('aria-selected', String(on));
      });
      renderBlueprint();
    });
  });

  bpNodes.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeNodeIdx = Number(btn.getAttribute('data-node') || 0);
      renderBlueprint();
    });
  });

  renderBlueprint();

  /* ------------------------------------------------------------------------
     Real Client Feedback Quotes
     ------------------------------------------------------------------------ */
  const QUOTES = [
    {
      body: '“CodeCraft Solutions transformed our business with a custom software platform that streamlined operations, improved productivity, and delivered exceptional performance from day one.”',
      author: 'Enterprise Operations Partner',
      role: 'Custom Software & Cloud Deployment',
      outcome: 'DAY-ONE PERFORMANCE · FULL-CYCLE DELIVERY',
    },
    {
      body: '“Their AI-powered automation reduced repetitive tasks and helped our team work faster while improving accuracy across multiple business processes.”',
      author: 'Digital Transformation Partner',
      role: 'AI & Workflow Automation Implementation',
      outcome: 'FASTER EXECUTION · HIGHER ACCURACY',
    },
    {
      body: '“CodeCraft Solutions delivered a modern cloud-based system with excellent security, seamless integrations, and a user experience our team loves.”',
      author: 'Cloud Platform Client',
      role: 'Enterprise Web & Infrastructure Partner',
      outcome: 'SECURE CLOUD · PEAK TRAFFIC RELIABILITY',
    },
  ];

  const quoteBodyEl = document.getElementById('quote-body');
  const quoteSectionEl = document.getElementById('perspectives');
  const quoteTabs = Array.from(document.querySelectorAll('.quote-tab'));
  const siteHeaderEl = document.getElementById('site-header');

  let quoteWordNodes = [];
  let quoteRafId = 0;

  function renderQuoteWords(text) {
    if (!quoteBodyEl) return;
    quoteBodyEl.setAttribute('aria-label', text);
    const words = String(text || '').trim().split(/\s+/).filter(Boolean);
    quoteBodyEl.innerHTML = words
      .map((word) => {
        const safe = word
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;');
        return `<span class="quote-word">${safe}</span>`;
      })
      .join(' ');
    quoteWordNodes = Array.from(quoteBodyEl.querySelectorAll('.quote-word'));
  }

  function updateQuoteScrollHighlight() {
    quoteRafId = 0;
    if (!quoteSectionEl || !quoteWordNodes.length) return;

    if (prefersReducedMotion) {
      quoteWordNodes.forEach((node) => node.classList.remove('is-read'));
      return;
    }

    const headerOffset = siteHeaderEl ? siteHeaderEl.offsetHeight : 74;
    const rect = quoteSectionEl.getBoundingClientRect();
    const viewportH = window.innerHeight || 800;
    const stickyViewportH = Math.max(240, viewportH - headerOffset);
    const travel = Math.max(1, quoteSectionEl.offsetHeight - stickyViewportH);
    const scrolled = headerOffset - rect.top;
    const progress = Math.max(0, Math.min(1, scrolled / travel));
    const readCount =
      progress <= 0
        ? 0
        : Math.min(quoteWordNodes.length, Math.ceil(progress * quoteWordNodes.length));

    quoteWordNodes.forEach((node, idx) => {
      node.classList.toggle('is-read', idx < readCount);
    });
  }

  function requestQuoteScrollUpdate() {
    if (quoteRafId) return;
    if (typeof requestAnimationFrame === 'function') {
      quoteRafId = requestAnimationFrame(updateQuoteScrollHighlight);
    } else {
      updateQuoteScrollHighlight();
    }
  }

  function setQuoteSlide(item) {
    if (!item) return;
    renderQuoteWords(item.body);
    document.getElementById('quote-author').textContent = item.author;
    document.getElementById('quote-role').textContent = item.role;
    document.getElementById('quote-outcome').textContent = item.outcome;
    updateQuoteScrollHighlight();
  }

  // Initialize crisp black words on startup, highlighting progressively on sticky scroll
  renderQuoteWords(QUOTES[0].body);
  updateQuoteScrollHighlight();

  window.addEventListener('scroll', requestQuoteScrollUpdate, { passive: true });
  window.addEventListener('resize', requestQuoteScrollUpdate, { passive: true });

  quoteTabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-quote'));
      const item = QUOTES[idx];
      if (!item) return;

      quoteTabs.forEach((t) => t.classList.toggle('active', t === btn));
      setQuoteSlide(item);
    });
  });

  /* ------------------------------------------------------------------------
     Scoping Pills, Copy Email, Contact & Newsletter Forms
     ------------------------------------------------------------------------ */
  const scopeState = {
    service: 'Custom Software Development',
    budget: 'Professional / Growth',
  };

  function selectServicePill(serviceVal) {
    const group = document.querySelector('[data-pill-group="service"]');
    if (!group || !serviceVal) return;
    const pills = Array.from(group.querySelectorAll('.scope-pill'));
    const match = pills.find((p) => p.getAttribute('data-val') === serviceVal);
    if (match) {
      pills.forEach((p) => p.classList.remove('active'));
      match.classList.add('active');
      scopeState.service = serviceVal;
    }
  }

  document.querySelectorAll('[data-pill-group]').forEach((group) => {
    const key = group.getAttribute('data-pill-group');
    group.querySelectorAll('.scope-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        group.querySelectorAll('.scope-pill').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        scopeState[key] = btn.getAttribute('data-val');
      });
    });
  });

  async function copyStudioEmail(buttonEl) {
    try {
      await navigator.clipboard.writeText('info@codecraft.net.in');
      if (buttonEl) {
        buttonEl.textContent = 'Copied';
        setTimeout(() => {
          buttonEl.textContent = 'Copy';
        }, 2000);
      }
      showToast('Copied info@codecraft.net.in');
    } catch {
      showToast('Email: info@codecraft.net.in');
    }
  }

  const copyEmailBtn = document.getElementById('copy-email-btn');
  if (copyEmailBtn) copyEmailBtn.addEventListener('click', () => copyStudioEmail(copyEmailBtn));

  const contactForm = document.getElementById('contact-form');
  const confirmationEl = document.getElementById('form-confirmation');
  const editBriefBtn = document.getElementById('edit-brief-btn');

  if (contactForm && confirmationEl) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const nameEl = document.getElementById('cf-name');
      const emailEl = document.getElementById('cf-email');
      const companyEl = document.getElementById('cf-company');
      const locationEl = document.getElementById('cf-location');
      const briefEl = document.getElementById('cf-brief');
      const consentEl = document.getElementById('cf-consent');

      const errName = document.getElementById('err-name');
      const errEmail = document.getElementById('err-email');
      const errBrief = document.getElementById('err-brief');
      const errConsent = document.getElementById('err-consent');

      let valid = true;
      if (!nameEl.value.trim()) {
        errName.textContent = 'Please enter your name.';
        nameEl.classList.add('invalid');
        valid = false;
      } else {
        errName.textContent = '';
        nameEl.classList.remove('invalid');
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailEl.value.trim())) {
        errEmail.textContent = 'Please enter a valid work email.';
        emailEl.classList.add('invalid');
        valid = false;
      } else {
        errEmail.textContent = '';
        emailEl.classList.remove('invalid');
      }

      if (briefEl.value.trim().length < 10) {
        errBrief.textContent = 'Please share a brief overview (at least 10 characters).';
        briefEl.classList.add('invalid');
        valid = false;
      } else {
        errBrief.textContent = '';
        briefEl.classList.remove('invalid');
      }

      if (consentEl && !consentEl.checked) {
        if (errConsent) errConsent.textContent = 'Please confirm agreement to our Privacy Policy and Terms.';
        valid = false;
      } else if (errConsent) {
        errConsent.textContent = '';
      }

      if (!valid) {
        showToast('Please review the highlighted fields.');
        return;
      }

      const nameVal = nameEl.value.trim();
      const companyVal = companyEl.value.trim() || 'Independent Organization';
      const locationVal = locationEl.value.trim() || 'Not specified';
      const summary =
        `Name: ${nameVal} (${emailEl.value.trim()})\n` +
        `Company: ${companyVal}\n` +
        `Phone / City: ${locationVal}\n` +
        `Service Focus: ${scopeState.service}\n` +
        `Tier: ${scopeState.budget}\n\n` +
        `${briefEl.value.trim()}`;

      document.getElementById('conf-name').textContent = nameVal;
      document.getElementById('conf-summary').textContent = summary;

      const mailtoBtn = document.getElementById('mailto-btn');
      if (mailtoBtn) {
        const subject = encodeURIComponent(`Consultation Request — ${companyVal} (${scopeState.service})`);
        const body = encodeURIComponent(summary);
        mailtoBtn.href = `mailto:info@codecraft.net.in?subject=${subject}&body=${body}`;
      }

      contactForm.hidden = true;
      confirmationEl.hidden = false;
      showToast('Consultation summary ready');
    });

    if (editBriefBtn) {
      editBriefBtn.addEventListener('click', () => {
        confirmationEl.hidden = true;
        contactForm.hidden = false;
      });
    }
  }

  const newsletterForm = document.getElementById('newsletter-form');
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = document.getElementById('newsletter-email');
      const val = input?.value.trim() || '';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
        showToast('Enter a valid email address');
        input?.focus();
        return;
      }
      input.value = '';
      showToast('Subscribed to CodeCraft Insights');
    });
  }

  /* ------------------------------------------------------------------------
     Cmd+K Quick Command Palette
     ------------------------------------------------------------------------ */
  const cmdkModal = document.getElementById('cmdk-modal');
  const cmdkInput = document.getElementById('cmdk-input');
  const cmdkList = document.getElementById('cmdk-list');
  const cmdkTrigger = document.getElementById('cmdk-trigger');
  const footerCmdkBtn = document.getElementById('footer-cmdk-btn');
  const cmdkBackdrop = document.getElementById('cmdk-backdrop');
  const cmdkClose = document.getElementById('cmdk-close');

  const COMMANDS = [
    { label: 'Jump to Flagship Products', meta: 'PRODUCTS', run: () => document.getElementById('work')?.scrollIntoView() },
    { label: 'Jump to Our Services', meta: 'SERVICES', run: () => document.getElementById('services')?.scrollIntoView() },
    { label: 'Jump to About CodeCraft (Pune HQ)', meta: 'STUDIO', run: () => document.getElementById('about')?.scrollIntoView() },
    { label: 'Jump to Architecture & Why Choose Us', meta: 'BLUEPRINT', run: () => document.getElementById('architecture')?.scrollIntoView() },
    { label: 'Jump to Resources & Insights', meta: 'ARTICLES', run: () => document.getElementById('insights')?.scrollIntoView() },
    { label: 'Contact CodeCraft / Start Project', meta: 'PUNE HQ', run: () => document.getElementById('contact')?.scrollIntoView() },
    { label: 'Inspect Product: KRISHNANITI', meta: 'POLITICAL MGMT', run: () => openDossier(PRODUCT_DATA.krishnaniti) },
    { label: 'Inspect Product: BUILDVISION AI', meta: 'AI / AR / VR', run: () => openDossier(PRODUCT_DATA.buildvision) },
    { label: 'Inspect Product: VOTER CONNECT PRO', meta: 'MOBILE APP', run: () => openDossier(PRODUCT_DATA.voter) },
    { label: 'Inspect Product: LEDGEROS', meta: 'CLOUD ERP', run: () => openDossier(PRODUCT_DATA.ledgeros) },
    { label: 'Toggle Paper / Ink Theme', meta: 'THEME', run: toggleTheme },
    { label: 'Open Privacy Policy', meta: 'LEGAL', run: () => { window.location.href = './privacy-policy.html'; } },
    { label: 'Open Terms & Conditions', meta: 'LEGAL', run: () => { window.location.href = './terms-and-conditions.html'; } },
    { label: 'Open Cookie Policy', meta: 'LEGAL', run: () => { window.location.href = './cookie-policy.html'; } },
    { label: 'Download Brand Logo (SVG)', meta: 'BRAND', run: () => { window.open('./assets/logo-full.svg', '_blank'); } },
    { label: 'Copy Email (info@codecraft.net.in)', meta: 'CONTACT', run: () => copyStudioEmail(copyEmailBtn) },
  ];

  let filteredCommands = [...COMMANDS];
  let cmdkActiveIdx = 0;

  function renderCmdkList() {
    if (!cmdkList) return;
    if (!filteredCommands.length) {
      cmdkList.innerHTML = '<div class="cmdk-empty">No matching actions found.</div>';
      return;
    }
    cmdkList.innerHTML = filteredCommands
      .map(
        (cmd, idx) => `
        <button type="button" class="cmdk-item ${idx === cmdkActiveIdx ? 'active' : ''}" role="option" aria-selected="${idx === cmdkActiveIdx}" data-cmd-idx="${idx}">
          <strong>${cmd.label}</strong>
          <span>${cmd.meta}</span>
        </button>`
      )
      .join('');

    cmdkList.querySelectorAll('.cmdk-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        const i = Number(btn.getAttribute('data-cmd-idx'));
        executeCmdk(i);
      });
    });
  }

  function openCmdk() {
    if (!cmdkModal) return;
    filteredCommands = [...COMMANDS];
    cmdkActiveIdx = 0;
    if (cmdkInput) cmdkInput.value = '';
    renderCmdkList();
    cmdkModal.hidden = false;
    cmdkModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    cmdkInput?.focus();
  }

  function closeCmdk() {
    if (!cmdkModal) return;
    cmdkModal.hidden = true;
    cmdkModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  function executeCmdk(idx) {
    const cmd = filteredCommands[idx];
    closeCmdk();
    if (cmd) cmd.run();
  }

  if (cmdkTrigger) cmdkTrigger.addEventListener('click', openCmdk);
  if (footerCmdkBtn) footerCmdkBtn.addEventListener('click', openCmdk);
  if (cmdkBackdrop) cmdkBackdrop.addEventListener('click', closeCmdk);
  if (cmdkClose) cmdkClose.addEventListener('click', closeCmdk);

  if (cmdkInput) {
    cmdkInput.addEventListener('input', () => {
      const q = cmdkInput.value.trim().toLowerCase();
      filteredCommands = COMMANDS.filter((c) => c.label.toLowerCase().includes(q) || c.meta.toLowerCase().includes(q));
      cmdkActiveIdx = 0;
      renderCmdkList();
    });

    cmdkInput.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (filteredCommands.length) {
          cmdkActiveIdx = (cmdkActiveIdx + 1) % filteredCommands.length;
          renderCmdkList();
        }
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (filteredCommands.length) {
          cmdkActiveIdx = (cmdkActiveIdx - 1 + filteredCommands.length) % filteredCommands.length;
          renderCmdkList();
        }
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (filteredCommands.length) executeCmdk(cmdkActiveIdx);
      }
    });
  }

  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (cmdkModal && cmdkModal.hidden) openCmdk();
      else closeCmdk();
      return;
    }

    if (e.key === 'Escape') {
      if (cmdkModal && !cmdkModal.hidden) closeCmdk();
      else if (drawer && !drawer.hidden) closeCaseDrawer();
      else if (mobileDrawer && mobileDrawer.classList.contains('open')) setMobileOpen(false);
    }
  });

  /* ------------------------------------------------------------------------
     Hero Headline Write / Typewriter Animation
     ------------------------------------------------------------------------ */
  const typeLine1El = document.getElementById('type-line-1');
  const typeLine2El = document.getElementById('type-line-2');
  const typeLine2EmEl = document.getElementById('type-line-2-em');
  const caret1El = document.getElementById('caret-line-1');
  const caret2El = document.getElementById('caret-line-2');

  if (typeLine1El && typeLine2El && typeLine2EmEl && caret1El && caret2El && !prefersReducedMotion) {
    const LINE_1 = 'Building software.';
    const LINE_2_PREFIX = 'Creating ';
    const LINE_2_EM = 'impact.';
    const LINE_2_TOTAL = LINE_2_PREFIX.length + LINE_2_EM.length;

    let heroVisible = true;
    const heroSection = document.getElementById('hero');
    if (heroSection && 'IntersectionObserver' in window) {
      const heroObs = new IntersectionObserver((entries) => {
        heroVisible = entries[0]?.isIntersecting ?? true;
      });
      heroObs.observe(heroSection);
    }

    const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

    function setActiveCaret(lineNum, typing) {
      caret1El.hidden = lineNum !== 1;
      caret2El.hidden = lineNum !== 2;
      caret1El.classList.toggle('is-typing', lineNum === 1 && typing);
      caret2El.classList.toggle('is-typing', lineNum === 2 && typing);
    }

    function renderLine2(len) {
      const prefixLen = Math.min(len, LINE_2_PREFIX.length);
      const emLen = Math.max(0, len - LINE_2_PREFIX.length);
      typeLine2El.textContent = LINE_2_PREFIX.slice(0, prefixLen);
      typeLine2EmEl.textContent = LINE_2_EM.slice(0, emLen);
    }

    async function runHeroWriter() {
      // Clear initial static text cleanly on animation start
      typeLine1El.textContent = '';
      renderLine2(0);

      while (true) {
        while (!heroVisible) {
          await wait(300);
        }

        // Write Line 1
        setActiveCaret(1, true);
        for (let i = 1; i <= LINE_1.length; i += 1) {
          typeLine1El.textContent = LINE_1.slice(0, i);
          await wait(52 + Math.floor(Math.random() * 28));
        }

        setActiveCaret(1, false);
        await wait(240);

        // Write Line 2 ("Creating impact.")
        setActiveCaret(2, true);
        for (let j = 1; j <= LINE_2_TOTAL; j += 1) {
          renderLine2(j);
          await wait(58 + Math.floor(Math.random() * 32));
        }

        // Pause cleanly with blinking caret while full headline is legible
        setActiveCaret(2, false);
        await wait(4200);

        while (!heroVisible) {
          await wait(300);
        }

        // Smooth quick erase before re-writing
        setActiveCaret(2, true);
        for (let j = LINE_2_TOTAL - 1; j >= 0; j -= 1) {
          renderLine2(j);
          await wait(24);
        }

        setActiveCaret(1, true);
        for (let i = LINE_1.length - 1; i >= 0; i -= 1) {
          typeLine1El.textContent = LINE_1.slice(0, i);
          await wait(22);
        }

        setActiveCaret(1, false);
        await wait(360);
      }
    }

    runHeroWriter();
  }
})();
