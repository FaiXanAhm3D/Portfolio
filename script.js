/* =====================================================================
   APPLICATION SCRIPT
   Fetches portfolio data from /data.json and handles client-side dynamic
   routing (History API), design filters, carousels, lightbox, and copy.
   ===================================================================== */

let currentView = 'home';
let activeDesignFilter = 'all';
let dataLoaded = false;

const DESIGN_CATEGORIES = ['all', 'posters', 'videos', 'carousels'];
const DESIGN_LABELS = {
  posters: 'Posters',
  videos: 'Videos',
  carousels: 'Carousels',
};

/**
 * Tracks active slide index for each carousel keyed by carousel id.
 */
const carouselState = {};

/**
 * SVG icon paths for social profile links.
 */
const SOCIAL_ICONS = {
  github: {
    d: 'M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z',
    evenOdd: true,
  },
  linkedin: {
    d: 'M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z',
    evenOdd: false,
  },
  behance: {
    d: 'M8.84 10.89c.98-.46 1.54-1.28 1.54-2.43 0-2.16-1.62-3.21-4.18-3.21H1.5v13.5h5.08c2.77 0 4.58-1.35 4.58-3.93 0-1.78-.85-3.32-2.32-3.93zM4.1 7.42h1.85c1.1 0 1.8.43 1.8 1.38 0 .99-.69 1.42-1.78 1.42H4.1V7.42zm2.16 9.16H4.1v-3.28h2.21c1.31 0 2.13.52 2.13 1.68 0 1.15-.84 1.6-2.18 1.6zm9.24-9.55h4.88V5.58H15.5v1.45zm2.47 1.33c-3.04 0-5.13 2.18-5.13 5.29 0 3.24 2.02 5.31 5.25 5.31 2.27 0 3.97-1.08 4.65-2.99h-2.37c-.38.74-1.15 1.13-2.16 1.13-1.57 0-2.66-.93-2.77-2.61h7.56c.06-.35.09-.75.09-1.15 0-3.11-1.91-4.98-4.92-4.98h-.2zm-2.5 4.21c.19-1.39 1.14-2.29 2.48-2.29 1.36 0 2.26.91 2.41 2.29h-4.89z',
    evenOdd: false,
  },
  instagram: {
    d: 'M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6m9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8 1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25M12 7a5 5 0 0 1 5 5 5 5 0 0 1-5 5 5 5 0 0 1-5-5 5 5 0 0 1 5-5m0 2a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3z',
    evenOdd: false,
  },
  default: {
    d: 'M14 3h7v7h-2V6.41l-9.29 9.3-1.42-1.42 9.3-9.29H14V3M5 5h6v2H7v10h10v-4h2v6H5V5z',
    evenOdd: false,
  },
};

/**
 * Helper to create an element with optional className and textContent.
 */
function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined && text !== null) node.textContent = text;
  return node;
}

/**
 * Allows only relative asset paths, root-absolute paths, http(s), or mailto links.
 * Relative paths (e.g. assets/...) are resolved against root so nested routes like
 * /design/posters always load assets cleanly.
 */
function sanitizeUrl(rawUrl) {
  if (typeof rawUrl !== 'string') return '';
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';
  if (/^(https?:|mailto:)/i.test(trimmed)) return trimmed;
  if (!/^[a-z][a-z0-9+.-]*:/i.test(trimmed) && !trimmed.startsWith('//')) {
    if (trimmed.startsWith('/')) return trimmed;
    return `/${trimmed.replace(/^\.\//, '')}`;
  }
  return '';
}

/**
 * Creates a reusable link anchor for optional item links.
 */
function createOptionalLink(url, label = 'View Project →', extraClass = '') {
  const safeUrl = sanitizeUrl(url);
  if (!safeUrl) return null;

  const anchor = el(
    'a',
    `font-mono text-[11px] text-[#1e5aa8] hover:text-[#0f2540] transition-colors inline-flex items-center gap-1 ${extraClass}`.trim(),
    label
  );
  anchor.href = safeUrl;
  anchor.target = '_blank';
  anchor.rel = 'noopener noreferrer';
  return anchor;
}

/**
 * Renders the Academics section on the Home view.
 */
function renderAcademics(academics) {
  const container = document.getElementById('academics-content');
  if (!container || !academics) return;

  container.textContent = '';

  const header = el('div');
  header.appendChild(el('p', 'text-base font-medium text-[#0f2540]', academics.degree || ''));
  header.appendChild(el('p', 'text-sm text-[#4a627d] mt-0.5', academics.institution || ''));
  container.appendChild(header);

  if (Array.isArray(academics.metrics) && academics.metrics.length > 0) {
    const metricsRow = el('div', 'flex flex-wrap gap-2');
    academics.metrics.forEach((metric) => {
      metricsRow.appendChild(
        el(
          'span',
          'font-mono text-xs text-[#1e5aa8] bg-[#f2f7fd] border border-[#d6e4f5] px-3 py-1 rounded-md',
          metric
        )
      );
    });
    container.appendChild(metricsRow);
  }
}

/**
 * Renders the Experience bullet list on the Design page.
 * Supports either an array of strings or a single string for backward compatibility.
 */
function renderDesignExperience(container, experience) {
  container.textContent = '';

  const items = Array.isArray(experience)
    ? experience
    : typeof experience === 'string' && experience.trim()
      ? [experience.trim()]
      : [];

  items.forEach((entry) => {
    const li = el('li', 'flex items-start gap-2.5');
    const bullet = el('span', 'text-[#3b82c4] mt-0.5', '•');
    bullet.setAttribute('aria-hidden', 'true');
    const content = el('span', '', entry);

    li.appendChild(bullet);
    li.appendChild(content);
    container.appendChild(li);
  });
}

/**
 * Renders an achievements/involvement bullet list.
 */
function renderAchievementsList(containerId, items) {
  const list = document.getElementById(containerId);
  if (!list || !Array.isArray(items)) return;

  list.textContent = '';

  items
    .filter((item) => item && item.visible !== false)
    .forEach((item) => {
      const li = el('li', 'flex items-start gap-2.5');
      const bullet = el('span', 'text-[#3b82c4] mt-0.5', '•');
      bullet.setAttribute('aria-hidden', 'true');

      const content = el('span');
      if (item.title) {
        content.appendChild(el('strong', 'font-medium text-[#0f2540]', item.title));
      }
      if (item.title && item.description) {
        content.appendChild(document.createTextNode(' \u2014 '));
      }
      if (item.description) {
        content.appendChild(document.createTextNode(item.description));
      }

      li.appendChild(bullet);
      li.appendChild(content);
      list.appendChild(li);
    });
}

/**
 * Creates a clean SVG icon element for a social profile link.
 */
function createSocialSvg(id) {
  const iconData = SOCIAL_ICONS[id] || SOCIAL_ICONS.default;
  const svgNS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(svgNS, 'svg');
  svg.setAttribute('class', 'w-5 h-5');
  svg.setAttribute('fill', 'currentColor');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');

  const path = document.createElementNS(svgNS, 'path');
  if (iconData.evenOdd) {
    path.setAttribute('fill-rule', 'evenodd');
    path.setAttribute('clip-rule', 'evenodd');
  }
  path.setAttribute('d', iconData.d);
  svg.appendChild(path);

  return svg;
}

/**
 * Renders the Contact email and social profile icon links.
 */
function renderContact(contact) {
  if (!contact) return;

  const emailEl = document.getElementById('email-address');
  if (emailEl && contact.email) {
    const safeMailto = sanitizeUrl(`mailto:${contact.email}`);
    if (safeMailto) emailEl.href = safeMailto;
    emailEl.textContent = contact.email;
  }

  const socialsContainer = document.getElementById('social-links');
  if (!socialsContainer || !Array.isArray(contact.socials)) return;

  socialsContainer.textContent = '';

  contact.socials.forEach((social) => {
    const safeUrl = sanitizeUrl(social.url);
    if (!safeUrl) return;

    const anchor = el(
      'a',
      'w-10 h-10 rounded-lg border border-[#d6e4f5] bg-[#f8fbff] text-[#1e5aa8] hover:bg-[#eef5fc] hover:text-[#0f2540] hover:border-[#3b82c4] flex items-center justify-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1e5aa8]'
    );
    anchor.href = safeUrl;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    anchor.setAttribute('aria-label', social.label || social.id);
    anchor.title = social.label || social.id;
    anchor.appendChild(createSocialSvg(social.id));
    socialsContainer.appendChild(anchor);
  });
}

/**
 * Renders the Tech Projects grid.
 */
function renderTechProjects(projects) {
  const grid = document.getElementById('tech-projects-grid');
  if (!grid || !Array.isArray(projects)) return;

  grid.textContent = '';

  projects.forEach((project) => {
    const card = el(
      'article',
      'flex flex-col justify-between p-6 rounded-xl bg-[#ffffff] border border-[#d6e4f5] hover:border-[#3b82c4] transition-colors'
    );

    const body = el('div');

    if (project.image) {
      const safeImage = sanitizeUrl(project.image);
      if (safeImage) {
        const img = el('img', 'w-full aspect-[16/9] object-cover rounded-lg border border-[#d6e4f5] mb-4');
        img.src = safeImage;
        img.alt = project.title || 'Project preview';
        img.loading = 'lazy';
        img.decoding = 'async';
        body.appendChild(img);
      }
    }

    if (project.status) {
      const titleRow = el('div', 'flex items-start justify-between gap-3');
      titleRow.appendChild(el('h2', 'text-lg font-semibold text-[#0f2540]', project.title || ''));
      titleRow.appendChild(
        el(
          'span',
          'font-mono text-[10px] px-2 py-0.5 rounded bg-[#f2f7fd] text-[#1e5aa8] border border-[#d6e4f5] shrink-0 mt-0.5',
          project.status
        )
      );
      body.appendChild(titleRow);
    } else {
      body.appendChild(el('h2', 'text-lg font-semibold text-[#0f2540]', project.title || ''));
    }

    body.appendChild(el('p', 'mt-3 text-sm leading-relaxed text-[#4a627d]', project.description || ''));
    card.appendChild(body);

    const hasTags = Array.isArray(project.tags) && project.tags.length > 0;
    const linkEl = createOptionalLink(project.link, 'View Project \u2192', 'ml-auto');

    if (hasTags || linkEl) {
      const footer = el('div', 'mt-5 pt-4 border-t border-[#d6e4f5]/70 flex flex-wrap items-center gap-1.5');
      if (hasTags) {
        project.tags.forEach((tag) => {
          footer.appendChild(
            el(
              'span',
              'font-mono text-[11px] px-2 py-0.5 rounded bg-[#eef5fc] text-[#1e5aa8] border border-[#d6e4f5]',
              tag
            )
          );
        });
      }
      if (linkEl) {
        footer.appendChild(linkEl);
      }
      card.appendChild(footer);
    }

    grid.appendChild(card);
  });
}

/**
 * Creates a small downward chevron SVG for collapsible description toggles.
 */
function createChevronSvg() {
  const svgNS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(svgNS, 'svg');
  svg.setAttribute('class', 'w-3.5 h-3.5 transition-transform duration-200');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');

  const path = document.createElementNS(svgNS, 'path');
  path.setAttribute('stroke-linecap', 'round');
  path.setAttribute('stroke-linejoin', 'round');
  path.setAttribute('d', 'M19 9l-7 7-7-7');
  svg.appendChild(path);

  return svg;
}

/**
 * Shows the description dropdown toggle only on posters whose description
 * actually overflows 2 lines (or is currently expanded).
 */
function updatePosterDescriptionToggles() {
  const toggles = document.querySelectorAll('.poster-desc-toggle');
  toggles.forEach((btn) => {
    const descId = btn.getAttribute('aria-controls');
    const desc = descId ? document.getElementById(descId) : null;
    if (!desc) return;
    if (desc.clientHeight === 0 && desc.scrollHeight === 0) return;

    const isExpanded = btn.getAttribute('aria-expanded') === 'true';
    const showBtn = isExpanded || desc.scrollHeight > desc.clientHeight + 1;
    if (showBtn) {
      btn.classList.remove('hidden');
      btn.classList.add('inline-flex');
    } else {
      btn.classList.remove('inline-flex');
      btn.classList.add('hidden');
    }
  });
}

/**
 * Creates a poster card element for the Design showcase.
 */
function createPosterCard(item) {
  const safeImage = sanitizeUrl(item.image);
  const caption = item.lightboxCaption || item.title || '';

  const card = el(
    'article',
    'group flex flex-col rounded-xl bg-[#ffffff] border border-[#d6e4f5] hover:border-[#3b82c4] transition-colors overflow-hidden'
  );

  const imgBtn = el(
    'button',
    'aspect-[3/4] w-full bg-[#f2f7fd] border-b border-[#d6e4f5] p-3 flex items-center justify-center overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1e5aa8] cursor-zoom-in'
  );
  imgBtn.type = 'button';
  imgBtn.setAttribute('aria-label', item.ariaLabel || `Enlarge ${item.title || 'poster'}`);
  imgBtn.addEventListener('click', () => openLightbox(safeImage, caption));

  const img = el('img', 'w-full h-full object-contain transition-transform duration-300 group-hover:scale-[1.02]');
  img.src = safeImage;
  img.alt = item.alt || item.title || 'Poster artwork';
  img.loading = 'lazy';
  img.decoding = 'async';
  imgBtn.appendChild(img);

  const body = el('div', 'p-4 flex-grow flex flex-col justify-between');
  const textWrap = el('div');
  textWrap.appendChild(el('h4', 'text-sm font-semibold text-[#0f2540]', item.title || ''));

  const desc = el(
    'p',
    'poster-desc mt-1 text-xs leading-relaxed text-[#4a627d] line-clamp-2',
    item.description || ''
  );
  const descId = `poster-desc-${item.id || Math.random().toString(36).slice(2, 8)}`;
  desc.id = descId;
  textWrap.appendChild(desc);

  if (item.description) {
    const toggleBtn = el(
      'button',
      'poster-desc-toggle mt-1.5 inline-flex items-center gap-1 font-mono text-[11px] text-[#1e5aa8] hover:text-[#0f2540] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1e5aa8] rounded-sm'
    );
    toggleBtn.type = 'button';
    toggleBtn.setAttribute('aria-expanded', 'false');
    toggleBtn.setAttribute('aria-controls', descId);

    const toggleLabel = el('span', 'poster-desc-toggle-label', 'Show more');
    const chevron = createChevronSvg();
    toggleBtn.appendChild(toggleLabel);
    toggleBtn.appendChild(chevron);

    toggleBtn.addEventListener('click', () => {
      const isExpanded = toggleBtn.getAttribute('aria-expanded') === 'true';
      if (isExpanded) {
        desc.classList.add('line-clamp-2');
        toggleBtn.setAttribute('aria-expanded', 'false');
        toggleLabel.textContent = 'Show more';
        chevron.classList.remove('rotate-180');
      } else {
        desc.classList.remove('line-clamp-2');
        toggleBtn.setAttribute('aria-expanded', 'true');
        toggleLabel.textContent = 'Show less';
        chevron.classList.add('rotate-180');
      }
    });

    textWrap.appendChild(toggleBtn);
  }

  body.appendChild(textWrap);

  const tags = Array.isArray(item.tags) ? item.tags : [];
  const linkEl = createOptionalLink(item.link, 'View \u2192', 'ml-auto');
  if (tags.length > 0 || linkEl) {
    const meta = el('div', 'mt-3 flex flex-wrap items-center gap-1.5');
    tags.forEach((tag) => {
      meta.appendChild(
        el(
          'span',
          'font-mono text-[11px] px-2 py-0.5 rounded bg-[#f2f7fd] text-[#1e5aa8] border border-[#d6e4f5]',
          tag
        )
      );
    });
    if (linkEl) meta.appendChild(linkEl);
    body.appendChild(meta);
  }

  card.appendChild(imgBtn);
  card.appendChild(body);
  return card;
}

/**
 * Creates a vertical 9:16 video card element for the Design showcase.
 */
function createVideoCard(item) {
  const safeVideo = sanitizeUrl(item.video);
  const safePoster = sanitizeUrl(item.image);

  const card = el('article', 'flex flex-col rounded-xl bg-[#ffffff] border border-[#d6e4f5] overflow-hidden');

  const mediaWrap = el('div', 'relative aspect-[9/16] w-full bg-[#0f2540] border-b border-[#d6e4f5]');
  const video = el('video', 'portfolio-video w-full h-full object-cover');
  video.controls = true;
  video.playsInline = true;
  video.preload = 'none';
  if (safePoster) video.poster = safePoster;

  if (safeVideo) {
    const source = el('source');
    source.src = safeVideo;
    source.type = 'video/mp4';
    video.appendChild(source);
  }
  video.appendChild(document.createTextNode('Your browser does not support HTML5 video.'));
  mediaWrap.appendChild(video);

  const body = el('div', 'p-3.5 flex-grow flex flex-col justify-between');
  const textWrap = el('div');

  const titleRow = el('div', 'flex items-start justify-between gap-2');
  titleRow.appendChild(el('h4', 'text-sm font-semibold text-[#0f2540]', item.title || ''));
  if (item.duration) {
    titleRow.appendChild(el('span', 'font-mono text-[10px] text-[#4a627d] shrink-0 mt-0.5', item.duration));
  }
  textWrap.appendChild(titleRow);
  textWrap.appendChild(el('p', 'mt-1 text-xs leading-relaxed text-[#4a627d]', item.description || ''));
  body.appendChild(textWrap);

  const tags = Array.isArray(item.tags) ? item.tags : [];
  const linkEl = createOptionalLink(item.link, 'Watch \u2192', 'ml-auto');
  if (tags.length > 0 || linkEl) {
    const meta = el('div', 'mt-3 flex flex-wrap items-center gap-1.5');
    tags.forEach((tag) => {
      meta.appendChild(
        el(
          'span',
          'font-mono text-[10px] px-2 py-0.5 rounded bg-[#f2f7fd] text-[#1e5aa8] border border-[#d6e4f5]',
          tag
        )
      );
    });
    if (linkEl) meta.appendChild(linkEl);
    body.appendChild(meta);
  }

  card.appendChild(mediaWrap);
  card.appendChild(body);
  return card;
}

/**
 * Appends an interactive carousel (artwork + companion slide index) to the container.
 */
function appendCarouselEntry(container, item) {
  const carouselId = item.id;
  const slides = Array.isArray(item.slides) ? item.slides : [];
  if (!carouselId || slides.length === 0) return;

  carouselState[carouselId] = 0;

  const card = el(
    'article',
    'md:col-span-6 flex flex-col rounded-xl bg-[#ffffff] border border-[#d6e4f5] overflow-hidden'
  );
  card.setAttribute('data-carousel', carouselId);

  const viewport = el('div', 'relative aspect-[4/5] w-full bg-[#eef5fc] overflow-hidden');
  slides.forEach((slide, idx) => {
    const slideDiv = el(
      'div',
      `carousel-slide ${idx === 0 ? 'block' : 'hidden'} w-full h-full`
    );
    slideDiv.setAttribute('data-slide-index', String(idx));

    const img = el('img', 'w-full h-full object-cover');
    img.src = sanitizeUrl(slide.image);
    img.alt = slide.alt || `${item.title || 'Carousel'} \u2014 Slide ${idx + 1}`;
    img.loading = 'lazy';
    img.decoding = 'async';
    slideDiv.appendChild(img);
    viewport.appendChild(slideDiv);
  });

  // Controls placed cleanly below the artwork so slide footers stay unobstructed
  const controls = el('div', 'px-4 py-3 bg-[#f8fbff] border-t border-[#d6e4f5] flex items-center justify-between gap-2');

  const prevBtn = el(
    'button',
    'px-2.5 py-1 text-xs font-mono rounded-md bg-[#ffffff] border border-[#d6e4f5] text-[#0f2540] hover:border-[#3b82c4] hover:text-[#1e5aa8] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1e5aa8]',
    '\u2190 Prev'
  );
  prevBtn.type = 'button';
  prevBtn.setAttribute('aria-label', 'Previous slide');
  prevBtn.addEventListener('click', () => changeCarouselSlide(carouselId, -1));

  const statusWrap = el('div', 'flex items-center gap-2');
  const dotsWrap = el('div', 'carousel-dots flex items-center gap-1.5');
  dotsWrap.setAttribute('aria-hidden', 'true');
  slides.forEach((_, idx) => {
    dotsWrap.appendChild(
      el(
        'span',
        `carousel-dot w-1.5 h-1.5 rounded-full ${idx === 0 ? 'bg-[#1e5aa8]' : 'bg-[#d6e4f5]'}`
      )
    );
  });
  const counter = el('span', 'carousel-counter font-mono text-[11px] text-[#4a627d]', `1 / ${slides.length}`);
  statusWrap.appendChild(dotsWrap);
  statusWrap.appendChild(counter);

  const nextBtn = el(
    'button',
    'px-2.5 py-1 text-xs font-mono rounded-md bg-[#ffffff] border border-[#d6e4f5] text-[#0f2540] hover:border-[#3b82c4] hover:text-[#1e5aa8] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1e5aa8]',
    'Next \u2192'
  );
  nextBtn.type = 'button';
  nextBtn.setAttribute('aria-label', 'Next slide');
  nextBtn.addEventListener('click', () => changeCarouselSlide(carouselId, 1));

  controls.appendChild(prevBtn);
  controls.appendChild(statusWrap);
  controls.appendChild(nextBtn);

  card.appendChild(viewport);
  card.appendChild(controls);

  // Companion details & slide index
  const details = el('div', 'md:col-span-6 p-6 rounded-xl bg-[#ffffff] border border-[#d6e4f5] space-y-4');
  const intro = el('div');
  intro.appendChild(el('h4', 'text-lg font-semibold text-[#0f2540]', item.title || ''));
  intro.appendChild(el('p', 'mt-2 text-sm leading-relaxed text-[#4a627d]', item.description || ''));
  details.appendChild(intro);

  const slideIndexWrap = el('div', 'pt-4 border-t border-[#d6e4f5]/80');
  slideIndexWrap.appendChild(
    el('p', 'font-mono text-[11px] uppercase tracking-widest text-[#1e5aa8] mb-2.5', 'Slides Included')
  );
  const ol = el('ol', 'space-y-1.5 text-xs sm:text-sm text-[#4a627d]');
  slides.forEach((slide, idx) => {
    const li = el('li');
    const btn = el('button', 'hover:text-[#1e5aa8] transition-colors text-left');
    btn.type = 'button';
    btn.addEventListener('click', () => goToCarouselSlide(carouselId, idx));
    btn.appendChild(el('span', 'font-mono text-[#1e5aa8] mr-2', String(idx + 1).padStart(2, '0')));
    btn.appendChild(document.createTextNode(slide.label || `Slide ${idx + 1}`));
    li.appendChild(btn);
    ol.appendChild(li);
  });
  slideIndexWrap.appendChild(ol);
  details.appendChild(slideIndexWrap);

  const tags = Array.isArray(item.tags) ? item.tags : [];
  const linkEl = createOptionalLink(item.link, 'View Carousel \u2192', 'ml-auto');
  if (tags.length > 0 || linkEl) {
    const meta = el('div', 'pt-3 flex flex-wrap items-center gap-1.5');
    tags.forEach((tag) => {
      meta.appendChild(
        el(
          'span',
          'font-mono text-[11px] px-2 py-0.5 rounded bg-[#f2f7fd] text-[#1e5aa8] border border-[#d6e4f5]',
          tag
        )
      );
    });
    if (linkEl) meta.appendChild(linkEl);
    details.appendChild(meta);
  }

  container.appendChild(card);
  container.appendChild(details);
}

/**
 * Renders posters, videos, and carousels into their respective Design showcase grids.
 */
function renderDesignItems(items) {
  const postersGrid = document.getElementById('posters-grid');
  const videosGrid = document.getElementById('videos-grid');
  const carouselsGrid = document.getElementById('carousels-grid');

  if (!Array.isArray(items)) return;

  if (postersGrid) postersGrid.textContent = '';
  if (videosGrid) videosGrid.textContent = '';
  if (carouselsGrid) carouselsGrid.textContent = '';

  items.forEach((item) => {
    if (!item || !item.type) return;

    if (item.type === 'poster' && postersGrid) {
      postersGrid.appendChild(createPosterCard(item));
    } else if (item.type === 'video' && videosGrid) {
      videosGrid.appendChild(createVideoCard(item));
    } else if (item.type === 'carousel' && carouselsGrid) {
      appendCarouselEntry(carouselsGrid, item);
    }
  });
}

/**
 * Shows a subtle inline fallback message if /data.json cannot be fetched.
 */
function renderLoadError() {
  const noticeTargets = [
    'tech-projects-grid',
    'posters-grid',
    'videos-grid',
    'carousels-grid',
    'home-achievements-list',
  ];
  noticeTargets.forEach((id) => {
    const container = document.getElementById(id);
    if (!container) return;
    container.textContent = '';
    const msg = el(
      'p',
      'text-sm text-[#4a627d] p-4 rounded-xl bg-[#eef5fc] border border-[#d6e4f5]',
      'Unable to load portfolio content from data.json. Please serve this site over HTTP (e.g., localhost or Vercel) rather than opening the file directly.'
    );
    container.appendChild(msg);
  });
}

/**
 * Parses a URL pathname + hash into a normalized route object.
 */
function parseRoute(pathname, hash = '') {
  const cleanPath = (pathname || '/').replace(/\/+$/, '') || '/';

  if (cleanPath === '/') {
    return {
      view: 'home',
      filter: 'all',
      path: '/',
      scrollTo: hash === '#contact' ? 'contact' : null,
      title: 'Faizan Ahmed \u2014 Portfolio',
      valid: true,
    };
  }

  if (cleanPath === '/tech') {
    return {
      view: 'tech',
      filter: 'all',
      path: '/tech',
      scrollTo: null,
      title: 'Tech \u2014 Faizan Ahmed',
      valid: true,
    };
  }

  if (cleanPath === '/design') {
    return {
      view: 'design',
      filter: 'all',
      path: '/design',
      scrollTo: null,
      title: 'Design \u2014 Faizan Ahmed',
      valid: true,
    };
  }

  if (cleanPath.startsWith('/design/')) {
    const segment = cleanPath.slice('/design/'.length).toLowerCase();
    if (segment in DESIGN_LABELS) {
      return {
        view: 'design',
        filter: segment,
        path: `/design/${segment}`,
        scrollTo: null,
        title: `Design \u00b7 ${DESIGN_LABELS[segment]} \u2014 Faizan Ahmed`,
        valid: true,
      };
    }
  }

  return {
    view: 'home',
    filter: 'all',
    path: '/',
    scrollTo: null,
    title: 'Faizan Ahmed \u2014 Portfolio',
    valid: false,
  };
}

/**
 * Updates visibility and pill styling for the Design category filter.
 */
function applyDesignFilterUI(category) {
  const groups = ['posters', 'videos', 'carousels'];
  groups.forEach((groupName) => {
    const groupEl = document.getElementById(`design-group-${groupName}`);
    if (!groupEl) return;
    const gridEl = document.getElementById(`${groupName}-grid`);
    const hasItems = dataLoaded && gridEl ? gridEl.children.length > 0 : true;

    if ((category === 'all' || category === groupName) && hasItems) {
      groupEl.classList.remove('hidden');
    } else {
      groupEl.classList.add('hidden');
      if (groupName === 'videos') {
        groupEl.querySelectorAll('.portfolio-video').forEach((v) => v.pause());
      }
    }
  });

  const filterBtns = document.querySelectorAll('.design-filter-btn');
  filterBtns.forEach((btn) => {
    const isActive = btn.getAttribute('data-filter') === category;
    if (isActive) {
      btn.classList.add('bg-[#1e5aa8]', 'text-[#ffffff]', 'border-[#1e5aa8]');
      btn.classList.remove('bg-[#f2f7fd]', 'text-[#4a627d]', 'border-[#d6e4f5]');
      btn.setAttribute('aria-current', 'page');
    } else {
      btn.classList.remove('bg-[#1e5aa8]', 'text-[#ffffff]', 'border-[#1e5aa8]');
      btn.classList.add('bg-[#f2f7fd]', 'text-[#4a627d]', 'border-[#d6e4f5]');
      btn.removeAttribute('aria-current');
    }
  });

  if (dataLoaded && (category === 'all' || category === 'posters')) {
    requestAnimationFrame(updatePosterDescriptionToggles);
  }
}

/**
 * Applies a route to the DOM, document title, and optionally browser history.
 */
function applyRoute(pathname, hash = '', options = {}) {
  const { push = false, replace = false, scroll = true } = options;
  const route = parseRoute(pathname, hash);
  const targetUrl = route.scrollTo === 'contact' ? '/#contact' : route.path;
  const currentUrl = `${window.location.pathname}${window.location.hash}`;

  // Canonicalize unknown paths or trailing slashes cleanly without breaking back history
  if (!route.valid) {
    window.history.replaceState(null, '', '/');
  } else if (push && currentUrl !== targetUrl) {
    window.history.pushState(null, '', targetUrl);
  } else if (replace && currentUrl !== targetUrl) {
    window.history.replaceState(null, '', targetUrl);
  }

  document.title = route.title;
  currentView = route.view;

  // Pause any playing video when leaving the design view
  if (route.view !== 'design') {
    document.querySelectorAll('.portfolio-video').forEach((v) => v.pause());
  }

  // Close lightbox when changing route
  closeLightbox();

  const views = ['home', 'tech', 'design'];
  views.forEach((name) => {
    const elNode = document.getElementById(`view-${name}`);
    if (!elNode) return;

    if (name === route.view) {
      elNode.classList.remove('view-hidden');
      elNode.classList.add('view-visible');
    } else {
      elNode.classList.remove('view-visible');
      elNode.classList.add('view-hidden');
    }
  });

  // Remove initial pre-paint route guard now that JS classes are synced
  document.documentElement.removeAttribute('data-route-init');

  // Update active navigation link styling & aria-current
  const navButtons = document.querySelectorAll('.nav-link');
  navButtons.forEach((btn) => {
    const isTarget = btn.getAttribute('data-nav') === route.view;
    if (isTarget) {
      btn.classList.add('text-[#0f2540]', 'font-medium', 'border-[#1e5aa8]');
      btn.classList.remove('text-[#4a627d]', 'border-transparent');
      btn.setAttribute('aria-current', 'page');
    } else {
      btn.classList.remove('text-[#0f2540]', 'font-medium', 'border-[#1e5aa8]');
      btn.classList.add('text-[#4a627d]', 'border-transparent');
      btn.removeAttribute('aria-current');
    }
  });

  if (route.view === 'design') {
    activeDesignFilter = route.filter;
    applyDesignFilterUI(route.filter);
  }

  if (route.scrollTo === 'contact') {
    setTimeout(() => {
      const contactEl = document.getElementById('contact');
      if (contactEl) {
        contactEl.scrollIntoView({ behavior: scroll ? 'smooth' : 'auto', block: 'start' });
      }
    }, 60);
  } else if (scroll) {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

/**
 * Loads /data.json and hydrates all dynamic sections.
 */
async function loadPortfolioData() {
  try {
    const response = await fetch('/data.json');
    if (!response.ok) {
      throw new Error(`HTTP ${response.status} while loading data.json`);
    }
    const data = await response.json();

    renderAcademics(data.academics);
    renderAchievementsList('home-achievements-list', data.achievements?.home);
    renderContact(data.contact);
    renderTechProjects(data.techProjects);

    const expList = document.getElementById('design-experience-list');
    if (expList) {
      renderDesignExperience(expList, data.designExperience);
    }

    renderAchievementsList('design-achievements-list', data.achievements?.design);
    renderDesignItems(data.designItems);
    dataLoaded = true;

    if (currentView === 'design') {
      applyDesignFilterUI(activeDesignFilter);
    } else if (currentView === 'home' && window.location.hash === '#contact') {
      const contactEl = document.getElementById('contact');
      if (contactEl) {
        contactEl.scrollIntoView({ behavior: 'auto', block: 'start' });
      }
    }
  } catch (err) {
    console.error('Failed to load data.json:', err);
    renderLoadError();
  }
}

/**
 * Navigates between '/', '/tech', and '/design' routes using History API.
 * @param {'home' | 'tech' | 'design'} viewName
 */
function navigateTo(viewName) {
  const path = viewName === 'tech' ? '/tech' : viewName === 'design' ? '/design' : '/';
  applyRoute(path, '', { push: true, scroll: true });
}

/**
 * Navigates to '/#contact' and smoothly scrolls to the Contact section.
 */
function scrollToContact() {
  applyRoute('/', '#contact', { push: true, scroll: true });
}

/**
 * Filters the Selected Work subsections on the Design page and updates the URL route.
 * @param {'all' | 'posters' | 'videos' | 'carousels'} category
 */
function filterDesignWork(category) {
  const normalized = DESIGN_CATEGORIES.includes(category) ? category : 'all';
  const targetPath = normalized === 'all' ? '/design' : `/design/${normalized}`;
  applyRoute(targetPath, '', { push: true, scroll: false });
}

/**
 * Intercepts internal [data-route-link] anchor clicks for instant SPA routing
 * while preserving normal browser new-tab/modifier-key behavior.
 */
document.addEventListener('click', (event) => {
  if (
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  ) {
    return;
  }

  const link = event.target.closest('a[data-route-link]');
  if (!link) return;

  const filter = link.getAttribute('data-filter');
  if (filter) {
    event.preventDefault();
    filterDesignWork(filter);
    return;
  }

  const href = link.getAttribute('href');
  if (!href) return;

  const url = new URL(href, window.location.origin);
  if (url.origin !== window.location.origin) return;

  event.preventDefault();
  applyRoute(url.pathname, url.hash, { push: true, scroll: true });
});

// Sync view and filters when user clicks browser Back / Forward buttons
window.addEventListener('popstate', () => {
  applyRoute(window.location.pathname, window.location.hash, { push: false, scroll: true });
});

/**
 * Updates the active slide for interactive carousels.
 */
function goToCarouselSlide(carouselId, targetIndex) {
  const container = document.querySelector(`[data-carousel="${carouselId}"]`);
  if (!container) return;

  const slides = container.querySelectorAll('.carousel-slide');
  const dots = container.querySelectorAll('.carousel-dot');
  const counter = container.querySelector('.carousel-counter');
  const total = slides.length;
  if (total === 0) return;

  const nextIndex = ((targetIndex % total) + total) % total;
  carouselState[carouselId] = nextIndex;

  slides.forEach((slide, idx) => {
    if (idx === nextIndex) {
      slide.classList.remove('hidden');
      slide.classList.add('block');
    } else {
      slide.classList.add('hidden');
      slide.classList.remove('block');
    }
  });

  dots.forEach((dot, idx) => {
    if (idx === nextIndex) {
      dot.classList.remove('bg-[#d6e4f5]');
      dot.classList.add('bg-[#1e5aa8]');
    } else {
      dot.classList.remove('bg-[#1e5aa8]');
      dot.classList.add('bg-[#d6e4f5]');
    }
  });

  if (counter) {
    counter.textContent = `${nextIndex + 1} / ${total}`;
  }
}

function changeCarouselSlide(carouselId, delta) {
  const current = carouselState[carouselId] ?? 0;
  goToCarouselSlide(carouselId, current + delta);
}

/**
 * Opens and closes the full-size poster lightbox modal.
 */
function openLightbox(src, caption) {
  const modal = document.getElementById('lightbox-modal');
  const img = document.getElementById('lightbox-image');
  const cap = document.getElementById('lightbox-caption');
  if (!modal || !img || !cap) return;

  img.src = sanitizeUrl(src);
  img.alt = caption;
  cap.textContent = caption;
  modal.classList.remove('hidden');
  document.body.classList.add('overflow-hidden');
}

function closeLightbox() {
  const modal = document.getElementById('lightbox-modal');
  const img = document.getElementById('lightbox-image');
  if (!modal || !img) return;

  modal.classList.add('hidden');
  img.src = '';
  document.body.classList.remove('overflow-hidden');
}

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    closeLightbox();
  }
});

// Keep only one video playing at a time (capture phase catches dynamically rendered videos)
document.addEventListener(
  'play',
  (event) => {
    const target = event.target;
    if (target instanceof HTMLVideoElement && target.classList.contains('portfolio-video')) {
      document.querySelectorAll('.portfolio-video').forEach((other) => {
        if (other !== target) other.pause();
      });
    }
  },
  true
);

/**
 * Copies the email address to the clipboard and displays brief inline feedback.
 */
async function copyEmail() {
  const emailEl = document.getElementById('email-address');
  const copyBtn = document.getElementById('copy-email-btn');
  if (!emailEl || !copyBtn) return;

  const emailText = emailEl.textContent.trim();

  const showCopied = () => {
    copyBtn.textContent = 'Copied';
    copyBtn.classList.add('text-[#1e5aa8]', 'border-[#3b82c4]', 'bg-[#eef5fc]');
    setTimeout(() => {
      copyBtn.textContent = 'Copy';
      copyBtn.classList.remove('text-[#1e5aa8]', 'border-[#3b82c4]', 'bg-[#eef5fc]');
    }, 2000);
  };

  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(emailText);
      showCopied();
      return;
    }
  } catch (_) {
    // Fall through to legacy textarea copy
  }

  try {
    const tempInput = document.createElement('textarea');
    tempInput.value = emailText;
    tempInput.setAttribute('readonly', '');
    tempInput.style.position = 'absolute';
    tempInput.style.left = '-9999px';
    document.body.appendChild(tempInput);
    tempInput.select();
    document.execCommand('copy');
    document.body.removeChild(tempInput);
    showCopied();
  } catch (err) {
    console.error('Unable to copy email:', err);
  }
}

let posterToggleResizeRaf = null;
window.addEventListener('resize', () => {
  if (currentView !== 'design') return;
  if (posterToggleResizeRaf) cancelAnimationFrame(posterToggleResizeRaf);
  posterToggleResizeRaf = requestAnimationFrame(updatePosterDescriptionToggles);
});

if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(() => {
    if (currentView === 'design') updatePosterDescriptionToggles();
  });
}

document.addEventListener('DOMContentLoaded', () => {
  applyRoute(window.location.pathname, window.location.hash, { push: false, scroll: false });
  loadPortfolioData();
});
