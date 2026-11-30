// Site-wide motion: entrance reveals as you scroll, header and dock behavior, and hover light on cards.
// Everything here is decoration. If this file fails to load, theme-init.js shows the page as normal.
(() => {
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const main = document.getElementById('main');

  // ---- Header picks up a border once the page scrolls; the phone dock hides while scrolling down ----
  let lastY = scrollY;
  let ticking = false;
  const onScroll = () => {
    const y = scrollY;
    root.classList.toggle('rf-scrolled', y > 12);
    const nearEnd = innerHeight + y > document.documentElement.scrollHeight - 140;
    if (Math.abs(y - lastY) > 8) {
      root.classList.toggle('rf-dock-away', y > lastY && y > 240 && !nearEnd);
      lastY = y;
    }
    ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  // ---- Pointer light on cards that ask for it ----
  if (matchMedia('(hover: hover)').matches) {
    document.addEventListener('pointermove', (e) => {
      const card = e.target.closest?.('.rf-tile, .rf-event');
      if (!card) return;
      const box = card.getBoundingClientRect();
      card.style.setProperty('--mx', ((e.clientX - box.left) / box.width) * 100 + '%');
      card.style.setProperty('--my', ((e.clientY - box.top) / box.height) * 100 + '%');
    }, { passive: true });
  }

  if (reduced || !root.classList.contains('rf-anim') || !main || !('IntersectionObserver' in window)) {
    root.classList.remove('rf-anim');
    root.classList.add('rf-go');
    document.querySelectorAll('svg animateTransform, svg animate').forEach((n) => n.remove());
    return;
  }

  // ---- Entrance reveals ----
  // Blocks (cards, panels, feature boxes) reveal on their own; loose text in a section reveals with it.
  const BLOCKS = '.card, .card-flat, .surface-purple, .team-card, .fixture, .rf-tile, .rf-count, .rf-spot, .rf-photos > *, .rf-head, [data-reveal]';
  const SKIP = '.rf-hero, dialog, [hidden], #timeline, #event-list, .rf-photo-grid';
  const targets = new Set();
  main.querySelectorAll(BLOCKS).forEach((el) => {
    if (el.closest(SKIP)) return;
    if (el.parentElement.closest(BLOCKS)) return; // only the outermost block moves
    targets.add(el);
  });
  main.querySelectorAll('section, .athletics, .events-hub').forEach((section) => {
    if (section.closest(SKIP) || section.matches(BLOCKS) || section.closest(BLOCKS)) return;
    for (const child of section.children) {
      if (child.matches('section, script, style, dialog, [hidden]') || child.closest(SKIP)) continue;
      if (targets.has(child) || child.querySelector(BLOCKS) || child.querySelector('section')) continue;
      if (child.id === 'timeline' || child.id === 'event-list') continue;
      targets.add(child);
    }
  });
  // The long events list arrives later (built by its own script); let it fade in as one piece.
  const timeline = document.getElementById('timeline');
  if (timeline) { timeline.dataset.rf = 'fade'; targets.add(timeline); }

  const done = (el) => {
    const finish = () => el.classList.add('is-done');
    el.addEventListener('transitionend', (e) => { if (e.target === el && e.propertyName === 'opacity') finish(); });
    setTimeout(finish, 2200);
  };
  const io = new IntersectionObserver((entries) => {
    let i = 0;
    for (const entry of entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left)) {
      const el = entry.target;
      el.style.setProperty('--rf-i', Math.min(i++, 7));
      el.classList.add('is-in');
      done(el);
      io.unobserve(el);
    }
  }, { rootMargin: '0px 0px -7% 0px', threshold: 0 });

  for (const el of targets) {
    if (!el.dataset.rf) el.dataset.rf = 'up';
    io.observe(el);
  }
  // Jump links (#some-card) should never land on something still hidden.
  const showTarget = () => {
    const el = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
    const block = el && (el.closest('[data-rf]') || el.querySelector?.('[data-rf]'));
    if (block) block.classList.add('is-in', 'is-done');
  };
  addEventListener('hashchange', showTarget);
  showTarget();

  requestAnimationFrame(() => root.classList.add('rf-go'));
})();
