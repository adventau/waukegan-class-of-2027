(() => {
  const root = document.documentElement;
  let mode = 'dark';
  try {
    if (localStorage.getItem('demo-theme') === 'light') mode = 'light';
  } catch {}
  root.dataset.theme = mode;
  root.classList.toggle('dark', mode === 'dark');

  // Entrance animations (refresh.js runs them). Skipped for people who ask for reduced motion,
  // and switched back off if that script never arrives, so content can't stay hidden.
  try {
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      root.classList.add('rf-anim');
      setTimeout(() => { if (!root.classList.contains('rf-go')) root.classList.remove('rf-anim'); }, 2500);
    }
  } catch {}
})();

// Apply the admin page's on/off switches before the page draws (saved from the last visit; site-live.js refreshes them).
(() => {
  try {
    const s = JSON.parse(localStorage.getItem('whs-switches') || 'null');
    if (!s) return;
    for (const [k, on] of Object.entries(s.sections || {})) if (!on) document.documentElement.classList.add('sw-off-' + k);
    if (!s.welcome) document.documentElement.classList.add('sw-no-welcome');
  } catch {}
})();
