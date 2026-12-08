(() => {
  'use strict';
  const PLANS = 'whs27-plans-v1';
  const GRAD = 'whs27-grad-prep-v1';
  const el = (tag, text, cls) => {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (cls) node.className = cls;
    return node;
  };
  let persistent = true;
  const cache = new Map();
  const read = key => {
    try {
      if (persistent) {
        const result = JSON.parse(localStorage.getItem(key) || '[]');
        return Array.isArray(result) ? result : [];
      }
    } catch { persistent = false; }
    return cache.get(key) || [];
  };
  function write(key, value) {
    cache.set(key,value);
    try { if (persistent) localStorage.setItem(key,JSON.stringify(value)); }
    catch { persistent = false; }
    render();
  }
  const valid = p => p && typeof p.title === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(p.date) &&
    typeof p.meta === 'string' && typeof p.path === 'string' &&
    /^\/(events|sports)\/#([\w-]+)$/.test(p.path);
  const get = () => read(PLANS).filter(valid);
  const live = el('p','','whsp-sr');
  live.setAttribute('role','status');
  document.body.append(live);
  const labels = new WeakMap();
  let renderHome = () => {}, renderGrad = () => {};
  function render() {
    const list = get();
    for (const button of document.querySelectorAll('[data-whsp-save]')) {
      const item = labels.get(button);
      if (!item) continue;
      const saved = list.some(p=>p.path===item.path);
      button.setAttribute('aria-pressed',String(saved));
    }
    renderHome(list); renderGrad();
  }
  function toggle(item, button) {
    const list = get();
    const saved = list.some(p=>p.path===item.path);
    const updated = saved ? list.filter(p=>p.path!==item.path) : [...list,item];
    write(PLANS,updated);
    live.textContent = (saved?'Removed from My plans: ':'Saved to My plans: ')+item.title+(persistent?'':'. This browser could not save it permanently.');
    if (button && !persistent) {
      let note = button.parentElement.querySelector('.whsp-storage-note');
      if (!note) { note=el('span','','whsp-storage-note'); button.after(note); }
      note.textContent='Saved for this visit only.';
    }
  }
  function makeSave(item,label) {
    if (!valid(item)) return document.createDocumentFragment();
    const button = el('button',label,'whsp-action');
    button.type = 'button'; button.dataset.whspSave = '';
    labels.set(button,item);
    button.setAttribute('aria-pressed',String(get().some(p=>p.path===item.path)));
    button.setAttribute('aria-label',label+': '+item.title);
    button.addEventListener('click',()=>toggle(item,button));
    return button;
  }
  const home = document.querySelector('#whsp-home');
  if (home) {
    home.hidden = false;
    const list = home.querySelector('ul');
    const status = home.querySelector('summary span');
    const hint = home.querySelector('.whsp-hint');
    const dateFormat = new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',timeZone:'UTC'});
    if (location.hash==='#whsp-home') home.open = true;
    addEventListener('hashchange',()=>{if (location.hash==='#whsp-home') home.open = true;});
    renderHome = entries => {
      status.textContent = entries.length ? String(entries.length) : '';
      hint.textContent = entries.length ? (persistent?'Saved in this browser. Check event details for schedule updates.':'Saved for this visit only.') : 'Save an event or game to find it here later.';
      list.replaceChildren();
      for (const item of entries.sort((a,b)=>a.date.localeCompare(b.date)||a.title.localeCompare(b.title))) {
        const row = el('li');
        const a = el('a',item.title);
        a.href = item.path;
        const time = el('time',dateFormat.format(new Date(item.date+'T12:00:00Z')));
        time.dateTime = item.date;
        const text = el('div');
        text.append(a,el('small',[time.textContent,item.meta].filter(Boolean).join(' · ')));
        const remove = el('button','Remove','whsp-action');
        remove.type = 'button';
        remove.setAttribute('aria-label','Remove '+item.title+' from My plans');
        remove.addEventListener('click',()=>{
          const index = [...list.children].indexOf(row);
          toggle(item);
          const next = list.children[Math.min(index,list.children.length-1)];
          (next?.querySelector('button') || home.querySelector('summary')).focus();
        });
        row.append(text,remove);
        list.append(row);
      }
    };
  }
  const grad = document.querySelector('#whsp-grad');
  if (grad) {
    grad.hidden = false;
    const boxes = [...grad.querySelectorAll('input[type=checkbox]')];
    const status = grad.querySelector('summary span');
    const hint = grad.querySelector('.whsp-hint');
    const progress = grad.querySelector('progress');
    renderGrad = () => {
      const selected = new Set(read(GRAD));
      let count = 0;
      for (const box of boxes) { box.checked = selected.has(box.value); if (box.checked) count++; }
      progress.value = count;
      const text = count+' of '+boxes.length+' done';
      progress.setAttribute('aria-valuetext',text);
      status.textContent = text;
      hint.textContent = persistent ? 'Your personal checklist is saved in this browser.' : 'Your progress is saved for this visit only.';
    };
    for (const box of boxes) box.addEventListener('change',()=>{
      write(GRAD,boxes.filter(b=>b.checked).map(b=>b.value));
      live.textContent = status.textContent;
    });
  }
  addEventListener('pageshow',render);
  addEventListener('storage',e=>{ if (!e.key || e.key===PLANS || e.key===GRAD) render(); });
  window.whsPlans = { makeSave };
  render();
})();
