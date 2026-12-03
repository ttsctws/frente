(() => {
  'use strict';
  const grid = document.querySelector('.link-grid');
  if (grid) {
    let frame = 0;
    const cards = () => [...grid.querySelectorAll(':scope > .link-card')];
    // Resolve the responsive vertical gap to pixels, including clamp() values.
    const gapProbe = document.createElement('div');
    gapProbe.style.cssText = 'position:absolute;visibility:hidden;pointer-events:none;width:0;height:var(--row-gap);';
    gapProbe.setAttribute('aria-hidden', 'true');
    grid.append(gapProbe);

    function layout() {
      frame = 0;
      const items = cards();
      const css = getComputedStyle(grid);
      const count = Number(css.getPropertyValue('--masonry-columns')) || 4;
      const gapX = parseFloat(css.columnGap) || 0;
      const gapY = gapProbe.getBoundingClientRect().height;
      const width = (grid.clientWidth - gapX * (count - 1)) / count;
      if (width <= 0) return;
      grid.style.setProperty('--masonry-card-width', `${width}px`);
      grid.classList.add('is-masonry');
      const heights = Array(count).fill(0);
      // Read heights in one pass, then write positions to minimize layout thrashing.
      const sizes = items.map(card => card.getBoundingClientRect().height);
      items.forEach((card, i) => {
        const col = heights.indexOf(Math.min(...heights));
        card.style.transform = `translate(${col * (width + gapX)}px, ${heights[col]}px)`;
        heights[col] += sizes[i] + gapY;
      });
      grid.style.height = `${Math.max(0, Math.max(...heights) - gapY)}px`;
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(layout);
    }
    const observer = new ResizeObserver(schedule);
    observer.observe(grid);
    cards().forEach(card => observer.observe(card));
    // Supports adding/removing cards without changing the layout script.
    new MutationObserver(() => {
      cards().forEach(card => observer.observe(card));
      schedule();
    }).observe(grid, {childList: true});
    window.addEventListener('resize', schedule, {passive: true});
    grid.addEventListener('load', schedule, true);
    grid.addEventListener('error', schedule, true);
    document.fonts?.ready.then(schedule);
    schedule();
  }

  // Load Lenis asynchronously so the local layout never waits on the CDN.
  // If offline, native scrolling and CSS smooth anchor navigation remain available.
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let lenis;
  function syncScroll() {
    if (motion.matches) {
      lenis?.destroy();
      lenis = undefined;
    } else if (window.Lenis && !lenis) {
      lenis = new window.Lenis({ autoRaf: true, anchors: true, smoothWheel: true, lerp: 0.1, syncTouch: false });
    }
  }
  const script = document.createElement('script');
  script.src = 'https://unpkg.com/lenis@1.3.28/dist/lenis.min.js';
  script.async = true;
  script.onload = syncScroll;
  document.head.append(script);
  motion.addEventListener('change', syncScroll);
})();
