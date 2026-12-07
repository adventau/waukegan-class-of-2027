(() => {
  if (!window.HTMLDialogElement || typeof HTMLDialogElement.prototype.showModal !== 'function') return;
  const searchLink = document.querySelector('body > header a[aria-label="Search"]');
  if (!searchLink) return;
  const locations = [
    ['Home', '/', 'class bulldogs start countdown break'],
    ['Events', '/events/', 'calendar date upcoming break school'],
    ['Sports', '/sports/', 'games schedule basketball wrestling bowling swimming varsity jv athletics'],
    ['Graduation', '/graduation/', 'commencement rehearsal tickets ceremony cap gown weiss field countdown'],
    ['Senior checklist', '/checklist/', 'deadline tasks requirements'],
    ['Photos', '/gallery/', 'gallery pictures memories'],
    ['Submit a photo', '/submit/photo/', 'upload picture share'],
    ['Resources', '/resources/', 'fafsa college yearbook links help'],
    ['Class news', '/announcements/', 'announcements updates'],
    ['Senior spotlights', '/spotlights/', 'nominate featured students'],
    ['Contact', '/contact/', 'help questions reach'],
    ['FAQ', '/faq/', 'questions answers'],
  ];
  const dialog = document.createElement('dialog');
  dialog.id = 'whs-find';
  dialog.setAttribute('aria-labelledby', 'whs-find-title');
  dialog.innerHTML = '<div class="whs-find-panel"><div class="whs-find-head"><h2 id="whs-find-title">Find a page</h2><button type="button" class="whs-find-close" aria-label="Close quick find">×</button></div><label class="sr-only" for="whs-find-input">Filter site sections</label><input id="whs-find-input" type="search" placeholder="Try graduation, basketball, or photos" autocomplete="off" autocapitalize="off" spellcheck="false" autofocus><p id="whs-find-count" role="status"></p><ul class="whs-find-list" aria-label="Matching pages"></ul></div>';
  document.body.append(dialog);
  const input = dialog.querySelector('input');
  const list = dialog.querySelector('ul');
  const count = dialog.querySelector('[role=status]');
  const items = locations.map(([name, href, keywords]) => {
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.href = href;
    link.textContent = name;
    item.append(link);
    list.append(item);
    return [item, link, (name + ' ' + keywords).toLowerCase()];
  });
  let opener;
  function filter() {
    const words = input.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    let visible = 0;
    for (const [item,,token] of items) {
      item.hidden = words.some(word => !token.includes(word));
      if (!item.hidden) visible++;
    }
    count.textContent = visible ? (words.length ? visible + (visible === 1 ? ' matching page' : ' matching pages') : 'Jump to a section') : 'No matching pages.';
  }
  function open() {
    if (dialog.open || document.querySelector('dialog[open]')) return;
    opener = document.activeElement;
    input.value = '';
    filter();
    dialog.showModal();
    input.focus();
  }
  searchLink.setAttribute('aria-haspopup', 'dialog');
  searchLink.setAttribute('aria-keyshortcuts', 'Meta+K Control+K');
  searchLink.addEventListener('click', event => {
    if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    open();
  });
  document.addEventListener('keydown', event => {
    if (!(event.metaKey || event.ctrlKey) || event.altKey || event.shiftKey || event.key.toLowerCase() !== 'k') return;
    if (document.querySelector('dialog[open]') && !dialog.open) return;
    event.preventDefault();
    if (dialog.open) dialog.close(); else open();
  });
  input.addEventListener('input', filter);
  dialog.addEventListener('keydown', event => {
    if (!['ArrowDown','ArrowUp','Enter'].includes(event.key) || event.isComposing) return;
    const visible = items.filter(([item]) => !item.hidden).map(([,link]) => link);
    if (!visible.length) return;
    const index = visible.indexOf(document.activeElement);
    if (event.key === 'Enter') {
      if (document.activeElement === input) { event.preventDefault(); visible[0].click(); }
      return;
    }
    if (index === -1 && document.activeElement !== input) return;
    event.preventDefault();
    if (event.key === 'ArrowDown') (visible[index + 1] || input).focus();
    else (index < 0 ? visible.at(-1) : visible[index - 1] || input).focus();
  });
  dialog.querySelector('button').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => {
    if (opener instanceof HTMLElement && opener !== document.body) opener.focus();
  });
  list.addEventListener('click', event => {
    if (event.target.closest('a') && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) dialog.close();
  });
})();
