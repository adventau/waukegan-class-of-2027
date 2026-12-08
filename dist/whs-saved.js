(() => {
  const panel = document.querySelector('#whs-saved');
  if (!panel) return;
  const list = panel.querySelector('ul');
  const toggle = [...document.querySelectorAll('button[data-whs-save]')];
  const keys = new Map(toggle.map(button => [button.dataset.whsSave, button]));
  const storageKey = 'whs27-saved-sections';
  const read = () => {
    try {
      const value = JSON.parse(localStorage.getItem(storageKey) || '[]');
      return new Set(Array.isArray(value) ? value.filter(key => keys.has(key)) : []);
    } catch { return new Set(); }
  };
  try { localStorage.getItem(storageKey); } catch { return; }
  let saved = read();
  function render() {
    const links = [];
    for (const [key, button] of keys) {
      const checked = saved.has(key);
      button.setAttribute('aria-pressed', String(checked));
      button.hidden = false;
      if (!checked) continue;
      const link = document.createElement('a');
      link.href = '/' + key + '/';
      link.textContent = button.dataset.label;
      const item = document.createElement('li');
      item.append(link);
      links.push(item);
    }
    list.replaceChildren(...links);
    panel.hidden = links.length === 0;
  }
  for (const [key, button] of keys) {
    button.addEventListener('click', () => {
      saved = read();
      if (saved.has(key)) saved.delete(key); else saved.add(key);
      try { localStorage.setItem(storageKey, JSON.stringify([...saved])); }
      catch {
        saved = read();
        panel.querySelector('.whs-save-message').textContent = 'This browser could not save the shortcut.';
        panel.hidden = false;
        return;
      }
      panel.querySelector('.whs-save-message').textContent = 'Saved in this browser.';
      render();
    });
  }
  addEventListener('pageshow', () => { saved = read(); render(); });
  addEventListener('storage', (event) => {
    if (event.key === storageKey || event.key === null) { saved = read(); render(); }
  });
  render();
})();
