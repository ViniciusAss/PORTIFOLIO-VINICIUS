/**
 * OTÁVIO VINÍCIUS — EDITORIAL PORTFOLIO INTERACTIVITY
 * - Continuous smooth scroll fade & emerge (scrolling down & up)
 * - CSP-compliant image fallback (no inline onerror handler)
 * - Client-side hydration for direct contact links (reduces raw scraping in static HTML)
 */
(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (val, min, max) => Math.min(max, Math.max(min, val));
  const smoothstep = (t) => t * t * (3 - 2 * t);

  // 1. CSP-safe image error fallback (replaces inline onerror attribute)
  function initImageFallback() {
    document.querySelectorAll('img[data-fallback]').forEach((img) => {
      img.addEventListener('error', function handleError() {
        const fallback = img.getAttribute('data-fallback');
        img.removeEventListener('error', handleError);
        if (fallback && /^assets\/img\/[\w.-]+\.(png|jpg|jpeg|webp)$/i.test(fallback)) {
          img.src = fallback;
        }
      });
    });
  }

  // 2. Hydrate direct contact channels client-side without exposing raw phone/email in HTML
  function initContactChannels() {
    const waParts = ['55', '71', '98124', '1818'];
    const waNumber = waParts.join('');
    const waDisplay = `(${waParts[1]}) ${waParts[2]}-${waParts[3]}`;
    const waText = encodeURIComponent('Olá Otávio! Vi seu portfólio e gostaria de conversar.');
    const waHref = `https://wa.me/${waNumber}?text=${waText}`;

    const mailUser = ['viny', 'amado'].join('_');
    const mailDomain = ['outlook', 'com'].join('.');
    const mailAddress = `${mailUser}@${mailDomain}`;
    const mailHref = `mailto:${mailAddress}`;

    document.querySelectorAll('a[data-contact="whatsapp"]').forEach((link) => {
      link.setAttribute('href', waHref);
    });
    document.querySelectorAll('[data-contact-display="whatsapp"]').forEach((el) => {
      el.textContent = `${waDisplay} ↗`;
    });

    document.querySelectorAll('a[data-contact="email"]').forEach((link) => {
      link.setAttribute('href', mailHref);
    });
    document.querySelectorAll('[data-contact-display="email"]').forEach((el) => {
      el.textContent = `${mailAddress} ↗`;
    });
  }

  // 3. Continuous smooth scroll fade & emerge in BOTH directions (down & up)
  function initContinuousScrollMotion() {
    if (prefersReducedMotion) return;

    const heroSection = document.querySelector('.hero-gallery');
    const heroFrame = document.querySelector('.hero-frame-wrap');
    const scrollCue = document.querySelector('.hero-scroll-cue');

    const itemSelectors = [
      '.metrics-strip',
      '.ed-section-head',
      '.about-grid',
      '.flagship-plate',
      '.ledger-row',
      '.stack-cell',
      '.exp-row',
      '.contact-grid'
    ];

    const items = Array.from(document.querySelectorAll(itemSelectors.join(', ')));
    if (heroFrame) heroFrame.style.willChange = 'opacity, transform';
    items.forEach((el) => el.classList.add('ed-scroll-item'));

    let ticking = false;

    function updateFrame() {
      ticking = false;

      const vh = window.innerHeight || 1;
      const scrollY = window.scrollY || window.pageYOffset;
      const docHeight = document.documentElement.scrollHeight;
      const maxScroll = Math.max(1, docHeight - vh);
      const nearBottom = clamp((scrollY - (maxScroll - vh * 0.35)) / (vh * 0.35), 0, 1);

      const heroRect = heroSection ? heroSection.getBoundingClientRect() : null;
      const heroHeight = heroSection ? heroSection.offsetHeight || vh : vh;
      const rects = items.map((el) => el.getBoundingClientRect());

      if (heroFrame && heroRect) {
        const progress = clamp(-heroRect.top / (heroHeight * 0.85), 0, 1);
        const eased = smoothstep(progress);
        const opacity = Math.max(0.05, 1 - eased * 0.95);
        const translateY = -eased * 32;
        const scale = 1 - eased * 0.045;

        heroFrame.style.opacity = opacity.toFixed(3);
        heroFrame.style.transform = `translate3d(0, ${translateY.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;

        if (scrollCue) {
          const cueOpacity = clamp(1 - progress * 3.2, 0, 1);
          scrollCue.style.opacity = cueOpacity.toFixed(3);
        }
      }

      const bottomEnterStart = vh * 1.02;
      const bottomEnterRange = vh * 0.34;
      const topExitEnd = -vh * 0.04;
      const topExitRange = vh * 0.34;

      items.forEach((el, i) => {
        const r = rects[i];

        let bottomFactor = clamp((bottomEnterStart - r.top) / bottomEnterRange, 0, 1);
        const topFactor = clamp((r.bottom - topExitEnd) / topExitRange, 0, 1);

        if (nearBottom > 0 && r.top < vh) {
          bottomFactor = Math.max(bottomFactor, nearBottom);
        }

        const rawVisibility = Math.min(bottomFactor, topFactor);
        const eased = smoothstep(rawVisibility);

        let translateY = 0;
        if (bottomFactor < topFactor) {
          translateY = (1 - eased) * 28;
        } else if (topFactor < bottomFactor) {
          translateY = -(1 - eased) * 26;
        }

        const scale = 0.968 + eased * 0.032;
        const opacity = eased < 0.01 ? 0 : eased;

        el.style.opacity = opacity.toFixed(3);
        el.style.transform = `translate3d(0, ${translateY.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
      });
    }

    function requestUpdate() {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateFrame);
      }
    }

    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate, { passive: true });
    updateFrame();
  }

  // 4. Smooth anchor navigation with strict anchor ID validation
  function initSmoothAnchors() {
    const validAnchor = /^#[a-zA-Z][\w-]*$/;
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener('click', (event) => {
        const selector = anchor.getAttribute('href');
        if (!selector || !validAnchor.test(selector)) return;
        const target = document.querySelector(selector);
        if (target) {
          event.preventDefault();
          target.scrollIntoView({
            behavior: prefersReducedMotion ? 'auto' : 'smooth',
            block: 'start'
          });
        }
      });
    });
  }

  function boot() {
    initImageFallback();
    initContactChannels();
    initContinuousScrollMotion();
    initSmoothAnchors();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
