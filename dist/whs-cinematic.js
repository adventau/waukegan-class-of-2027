(() => {
  const main = document.querySelector('#main');
  const header = document.querySelector('body > header');
  if (!main || !header) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  if (reduce.matches) return;

  const meter = document.createElement('span');
  meter.className = 'whs-reading-progress';
  meter.setAttribute('aria-hidden', 'true');
  header.append(meter);
  const orbit = document.querySelector('.whs-orbit');
  const mast = document.querySelector('.mast');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  let frame = 0;
  let pointer = null;

  function draw() {
    frame = 0;
    if (reduce.matches) {
      meter.remove();
      orbit?.style.removeProperty('--px');
      orbit?.style.removeProperty('--py');
      return;
    }
    const root = document.documentElement;
    const range = root.scrollHeight - root.clientHeight;
    meter.style.setProperty('--whs-read', String(range > 0 ? Math.min(1, Math.max(0, window.scrollY / range)) : 0));
    if (!orbit || !mast || !fine.matches) return;
    const rect = mast.getBoundingClientRect();
    const axis = (coord, origin, size) => Math.max(-1, Math.min(1, 2 * ((coord - origin) / Math.max(size, 1)) - 1));
    orbit.style.setProperty('--px', pointer ? axis(pointer[0], rect.left, rect.width).toFixed(3) : '0');
    orbit.style.setProperty('--py', pointer ? axis(pointer[1], rect.top, rect.height).toFixed(3) : '0');
  }
  const schedule = () => { if (!frame) frame = requestAnimationFrame(draw); };
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',schedule,{passive:true});
  if (mast && orbit) {
    mast.addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse' || !fine.matches) return;
      pointer = [event.clientX,event.clientY];
      schedule();
    },{passive:true});
    mast.addEventListener('pointerleave', () => { pointer = null; schedule(); });
  }
  schedule();
  if (!('IntersectionObserver' in window)) return;

  const targets = Array.from(main.querySelectorAll(
    '.senior-hub > .break-box, .senior-hub > .digest, .senior-hub > .whs-shelf, #main > section.wrap:not(.whs-page-lead), .athletics section > h2, .team-grid > .team-card'
  ));
  function show(node) { node.dataset.whsEnter = 'shown'; node.removeEventListener('focusin', onFocus); }
  function onFocus(event) {
    observer.unobserve(event.currentTarget);
    event.currentTarget.removeAttribute('data-whs-enter');
    event.currentTarget.removeEventListener('focusin',onFocus);
  }
  const observer = new IntersectionObserver(entries => {
    let shown = 0;
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.style.setProperty('--whs-enter-delay', Math.min(shown++ * 55,165) + 'ms');
      show(entry.target);
      observer.unobserve(entry.target);
    }
  }, { rootMargin:'0px 0px -22px 0px', threshold:0 });
  const linked = location.hash ? document.getElementById(location.hash.slice(1)) : null;
  for (const node of targets) {
    if (node.contains(linked) || node.contains(document.activeElement) || node.getBoundingClientRect().top < innerHeight + 36) continue;
    node.dataset.whsEnter = 'queued';
    node.addEventListener('focusin', onFocus);
    observer.observe(node);
  }
  addEventListener('beforeprint', () => targets.forEach(node=>node.removeAttribute('data-whs-enter')));
  reduce.addEventListener('change', event => {
    if (event.matches) {
      meter.remove();
      observer.disconnect();
      for (const node of targets) node.removeAttribute('data-whs-enter');
    } else if (!meter.isConnected) {
      header.append(meter);
    }
    schedule();
  });
})();
