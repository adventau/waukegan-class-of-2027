// Shared header behavior: appearance switch and the main menu.
const root = document.documentElement;
const theme = document.querySelector('header button[aria-label*="mode"]');
root.dataset.design = 'updated';

const svg = (body, size = 18) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
const ICONS = {
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  menu: '<path d="M4 5h16"/><path d="M4 12h16"/><path d="M4 19h16"/>',
  close: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  trophy: '<path d="M10 14.66v1.626a2 2 0 0 1-.976 1.696A5 5 0 0 0 7 21.978"/><path d="M14 14.66v1.626a2 2 0 0 0 .976 1.696A5 5 0 0 1 17 21.978"/><path d="M18 9h1.5a1 1 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M6 9a6 6 0 0 0 12 0V3a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1z"/><path d="M6 9H4.5a1 1 0 0 1 0-5H6"/>',
  calendar: '<path d="M8 2v3"/><path d="M16 2v3"/><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/>',
  news: '<path d="M15 18h-5"/><path d="M18 14h-8"/><path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-4 0v-9a2 2 0 0 1 2-2h2"/><rect width="8" height="4" x="10" y="6" rx="1"/>',
  check: '<rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="m9 14 2 2 4-4"/>',
  images: '<path d="m22 11-1.296-1.296a2.4 2.4 0 0 0-3.408 0L11 16"/><path d="M4 8a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2"/><circle cx="13" cy="7" r="1" fill="currentColor"/><rect x="8" y="2" width="14" height="14" rx="2"/>',
  book: '<path d="M12 5v16"/><path d="M20.001 19A2 2 0 0022 17V5a2 2 0 00-1.999-2L16 3.002A5 5 0 0012 5a5 5 0 00-4-2H4a2 2 0 00-2 2v12a2 2 0 001.999 2H8a5 5 0 014 2 5 5 0 014-2z"/>',
  cap: '<path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"/><path d="M22 10v6"/><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"/>',
  star: '<path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"/>',
  help: '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>',
  mail: '<path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7"/><rect x="2" y="4" width="20" height="16" rx="2"/>',
};

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

function applyTheme(mode) {
  root.dataset.theme = mode;
  root.classList.toggle('dark', mode === 'dark');
  if (!theme) return;
  const label = mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
  theme.setAttribute('aria-label', label);
  theme.title = label;
  theme.innerHTML = svg(mode === 'dark' ? ICONS.sun : ICONS.moon, 17);
}
applyTheme(root.dataset.theme || 'dark');
theme?.addEventListener('click', () => {
  const mode = root.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('demo-theme', mode); } catch {}
  if (!document.startViewTransition || reducedMotion) return applyTheme(mode);
  // Grow the new appearance out of the switch itself.
  const box = theme.getBoundingClientRect();
  const x = box.left + box.width / 2;
  const y = box.top + box.height / 2;
  const reach = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  root.classList.add('rf-theme-swap');
  const swap = document.startViewTransition(() => applyTheme(mode));
  swap.ready.then(() => {
    root.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${reach}px at ${x}px ${y}px)`] },
      { duration: 520, easing: 'cubic-bezier(.22,1,.36,1)', pseudoElement: '::view-transition-new(root)' }
    );
  }).catch(() => {});
  swap.finished.finally(() => root.classList.remove('rf-theme-swap'));
});

// ---- Main menu ----
const menuLinks = [
  ['Sports', '/sports/', 'trophy'], ['Events', '/events', 'calendar'], ['Class News', '/announcements', 'news'],
  ['Senior Checklist', '/checklist/', 'check'], ['Photos', '/gallery', 'images'], ['Resources', '/resources', 'book'],
  ['Graduation', '/graduation', 'cap'], ['Spotlights', '/spotlights', 'star'], ['FAQ', '/faq', 'help'], ['Contact', '/contact', 'mail'],
];
const here = location.pathname.replace(/\/+$/, '') || '/';
const isCurrent = (url) => {
  const u = url.replace(/\/+$/, '') || '/';
  return u === '/' ? here === '/' : here === u || here.startsWith(u + '/');
};
document.querySelectorAll('header .header-links a').forEach((a) => {
  if (isCurrent(a.getAttribute('href'))) a.setAttribute('aria-current', 'page');
});
document.querySelectorAll('header button[aria-label="Open menu"]').forEach((button) => {
  const menu = document.createElement('div');
  menu.className = 'demo-menu';
  menu.id = 'site-menu';
  menu.hidden = true;
  for (const [label, url, icon] of menuLinks) {
    const link = document.createElement('a');
    link.href = url;
    link.innerHTML = `<span class="demo-menu-icon">${svg(ICONS[icon], 17)}</span><span></span>`;
    link.lastElementChild.textContent = label;
    if (isCurrent(url)) link.setAttribute('aria-current', 'page');
    menu.append(link);
  }
  button.after(menu);
  button.setAttribute('aria-expanded', 'false');
  button.setAttribute('aria-controls', menu.id);
  const set = (open) => {
    menu.hidden = !open;
    button.setAttribute('aria-expanded', String(open));
    button.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    button.innerHTML = svg(open ? ICONS.close : ICONS.menu);
    root.classList.toggle('rf-menu-open', open);
  };
  button.addEventListener('click', () => set(menu.hidden));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !menu.hidden) { set(false); button.focus(); }
  });
  document.addEventListener('click', (event) => {
    // composedPath, because the button swaps its own icon during the click.
    const path = event.composedPath();
    if (!menu.hidden && !path.includes(menu) && !path.includes(button)) set(false);
  });
});

document.querySelectorAll('[data-demo-form]:not([data-live-form])').forEach(form => {
  form.addEventListener('submit', event => event.preventDefault());
  form.querySelectorAll('input, textarea, select, button').forEach(control => {control.disabled = true});
});
