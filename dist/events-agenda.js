(() => {
  const group = new URLSearchParams(location.search).get('group');
  if (group === 'winter' || group === 'basketball') { location.replace('/sports/'); return; }
  const agenda = document.getElementById('events-agenda');
  if (!agenda || typeof schoolCalendar === 'undefined') return;
  const byId = id => document.getElementById(id);
  const TZ = 'America/Chicago';
  const now = new Date();
  const today = new Intl.DateTimeFormat('sv-SE',{timeZone:TZ}).format(now);
  const currentMonth = today.slice(0,7);
  const format = (iso, options) => new Intl.DateTimeFormat('en-US',{timeZone:'UTC',...options}).format(new Date(iso+'T12:00:00Z'));
  const dayAfter = iso => {
    const d = new Date(iso+'T12:00:00Z'); d.setUTCDate(d.getUTCDate()+1); return d.toISOString().slice(0,10);
  };
  const monthAt = (month,shift) => {
    const [y,m] = month.split('-').map(Number);
    return new Date(Date.UTC(y,m-1+shift,1)).toISOString().slice(0,7);
  };
  const dayName = iso => format(iso,{weekday:'short',month:'short',day:'numeric'});
  const dateRange = e => e.start === e.end ? dayName(e.start) : dayName(e.start)+' – '+dayName(e.end);
  const rows = schoolCalendar.filter(row => /^\d{4}-\d{2}-\d{2}$/.test(row[0])).map(([start,name,url,notes,end],i) => {
    const link = String(url || '');
    const id = link.match(/#([a-zA-Z0-9_-]+)$/)?.[1] || 'ev-'+i;
    const sourceTitle = String(name || '').replace(/\s+/g,' ').trim();
    const title = sourceTitle.length > 13 && sourceTitle === sourceTitle.toUpperCase() ? sourceTitle.toLowerCase().replace(/\b[a-z]/g,c=>c.toUpperCase()) : sourceTitle;
    return {start,end:/^\d{4}-\d{2}-\d{2}$/.test(end) && end>start ? end : start,title,notes:String(notes||'').trim(),id,link};
  }).filter(e=>e.title).sort((a,b)=>a.start.localeCompare(b.start)||a.title.localeCompare(b.title));
  const feature = byId('agenda-feature');
  const monthTitle = byId('agenda-month');
  const list = byId('agenda-rows');
  const prev = byId('agenda-prev'), next = byId('agenda-next');
  const announce = byId('agenda-status');
  const minMonth = rows[0]?.start.slice(0,7) || currentMonth;
  const lastMonth = rows.map(e=>e.end.slice(0,7)).sort().at(-1) || currentMonth;
  const maxMonth = lastMonth > currentMonth ? lastMonth : currentMonth;
  const min = minMonth < currentMonth ? minMonth : currentMonth;
  const pageSize = 7;
  let month = currentMonth, limit = pageSize;

  const el = (tag, text, cls) => {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (cls) node.className = cls;
    return node;
  };
  function dateStamp(iso, label) {
    const time = el('time');
    time.dateTime = iso;
    time.setAttribute('aria-label',dayName(iso));
    time.append(el('span',format(iso,label === 'month' ? {month:'short'} : {weekday:'short'})),el('strong',format(iso,{day:'numeric'})));
    return time;
  }
  const clockToken = /\b(\d{1,2})(?::(\d{2}))?\s*(AM|PM)\b/gi;
  function eventTimes(notes) {
    return [...notes.matchAll(clockToken)].flatMap(([,hour,minute,half]) => +hour>0 && +hour<=12 && +(minute||0)<60
      ? [((+hour%12)+(half.toUpperCase()==='PM'?12:0))*60+ +(minute||0)] : []);
  }
  function calendarRange(e) {
    const times = eventTimes(e.notes);
    const ymd = d => d.replace(/-/g,'');
    const timestamp = n => ymd(e.start)+'T'+String(Math.floor(n/60)).padStart(2,'0')+String(n%60).padStart(2,'0')+'00';
    if (e.start===e.end && times.length) {
      const end = times[1] > times[0] ? times[1] : undefined;
      return {timed:true,start:timestamp(times[0]),end:end===undefined ? '' : timestamp(end)};
    }
    return {timed:false,start:ymd(e.start),end:ymd(dayAfter(e.end))};
  }
  function download(e) {
    const range = calendarRange(e);
    const safe = s => s.replace(/[\\;,]/g,'\\$&').replace(/\r?\n/g,'\\n');
    const field = range.timed ? ';TZID='+TZ : ';VALUE=DATE';
    const stamp = new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z';
    const lines = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//WHS27//School Events//EN','BEGIN:VEVENT',
      'UID:'+e.id+'-'+e.start+'@whs27.com','DTSTAMP:'+stamp,'DTSTART'+field+':'+range.start,
      ...(range.end ? ['DTEND'+field+':'+range.end] : []),'SUMMARY:'+safe(e.title),
      ...(e.notes ? ['DESCRIPTION:'+safe(e.notes)] : []),'URL:https://whs27.com/events/#'+e.id,'END:VEVENT','END:VCALENDAR',''];
    const url = URL.createObjectURL(new Blob([lines.join('\r\n')],{type:'text/calendar;charset=utf-8'}));
    const handle = el('a'); handle.href = url; handle.download = e.id+'.ics';
    document.body.append(handle); handle.click(); handle.remove();
    setTimeout(()=>URL.revokeObjectURL(url),1500);
  }
  function renderFeature() {
    const minute = Number(new Intl.DateTimeFormat('en-US',{hour:'numeric',timeZone:TZ,hourCycle:'h23'}).format(now))*60
      + Number(new Intl.DateTimeFormat('en-US',{minute:'numeric',timeZone:TZ}).format(now));
    const timedToday = rows.filter(e=>e.start===today && eventTimes(e.notes)[0]>=minute)
      .sort((a,b)=>eventTimes(a.notes)[0]-eventTimes(b.notes)[0])[0];
    const pick = timedToday || rows.find(e=>e.start>today) || rows.find(e=>e.end>=today);
    if (!pick) return;
    const copy = el('div');
    const h = el('h2',pick.title); h.id = 'agenda-next-title';
    const times = pick.notes.match(clockToken);
    copy.append(el('p',pick.start>=today?'Next up':'On the calendar now','agenda-kicker'),h,el('p',[dateRange(pick),times?.[0]].filter(Boolean).join(' · '),'agenda-meta'));
    const link = el('a','See event'); link.href = '#'+pick.id;
    link.addEventListener('click',()=>{if (location.hash===link.hash) reveal();});
    feature.replaceChildren(dateStamp(pick.start,'month'),copy,link);
    feature.hidden = false;
  }
  function rowItem(e) {
    const item = el('li','','agenda-row'); item.id = e.id;
    const disclosure = el('details');
    const hit = el('summary');
    const desc = el('span');
    const current = e.start<=today && e.end>=today ? (e.start===e.end?'Today':'In progress') : '';
    const notesTime = e.notes.match(clockToken)?.[0];
    desc.append(el('span',e.title,'agenda-title'),el('span',[dateRange(e),notesTime,current].filter(Boolean).join(' · '),'agenda-meta'));
    const chevron = el('span','','agenda-expand'); chevron.setAttribute('aria-hidden','true');
    hit.append(dateStamp(e.start,'day'),desc,chevron);
    const detail = el('div','','agenda-detail');
    detail.append(el('p',e.notes || 'No additional time or venue has been posted.'));
    const actions = el('div','','agenda-actions');
    if (/^\/events\/[a-zA-Z0-9-]+\/?$/.test(e.link)) {
      const internal = el('a','Event details'); internal.href = e.link; actions.append(internal);
    }
    const ico = el('button','Download calendar event'); ico.type = 'button'; ico.addEventListener('click',()=>download(e));
    actions.append(ico);
    const range = calendarRange(e);
    if (range.end) {
      const query = new URLSearchParams({action:'TEMPLATE',text:e.title,dates:range.start+'/'+range.end,details:e.notes});
      if (range.timed) query.set('ctz',TZ);
      const google = el('a','Google Calendar');
      google.href = 'https://calendar.google.com/calendar/render?'+query;
      google.target = '_blank'; google.rel = 'noopener'; actions.append(google);
    }
    detail.append(actions);
    disclosure.append(hit,detail); item.append(disclosure);
    return item;
  }
  function eventList(entries) {
    const ol = el('ol','','agenda-list');
    ol.append(...entries.map(rowItem));
    return ol;
  }
  function render(target) {
    const nextMonth = monthAt(month,1);
    const inMonth = rows.filter(e=>e.start<nextMonth+'-01' && e.end>=month+'-01');
    const earlier = month === currentMonth ? inMonth.filter(e=>e.end<today) : [];
    const selected = earlier.length ? inMonth.filter(e=>e.end>=today) : inMonth;
    if (target) limit = Math.max(limit,selected.indexOf(target)+1);
    monthTitle.textContent = format(month+'-15',{month:'long',year:'numeric'});
    announce.textContent = monthTitle.textContent+'. '+inMonth.length+' '+(inMonth.length===1?'event':'events')+' listed.';
    prev.setAttribute('aria-disabled',String(month<=min));
    next.setAttribute('aria-disabled',String(month>=maxMonth));
    list.replaceChildren(selected.length ? eventList(selected.slice(0,limit))
      : el('p',earlier.length?'No more events listed for this month.':'No events listed for this month.','agenda-blank'));
    if (selected.length>limit) {
      const more = el('button','Show '+(selected.length-limit)+' more','agenda-more');
      more.type = 'button';
      more.addEventListener('click',()=>{
        const firstNew = selected[limit];
        limit += pageSize; render();
        byId(firstNew.id)?.querySelector('summary')?.focus();
      });
      list.append(more);
    }
    if (earlier.length) {
      const past = el('details','','agenda-earlier');
      past.open = !!target&&earlier.includes(target);
      past.append(el('summary','Earlier this month ('+earlier.length+')'),eventList(earlier));
      list.append(past);
    }
  }
  function changeMonth(step) {
    const destination = monthAt(month,step);
    if (destination<min || destination>maxMonth) return;
    if (location.hash) history.replaceState(history.state,'',location.pathname+location.search);
    month = destination; limit = pageSize; render();
  }
  function reveal() {
    let id;
    try { id=decodeURIComponent(location.hash.slice(1)); } catch { return false; }
    if (!id) return false;
    const target = rows.find(e=>e.id===id);
    if (!target) return false;
    month = target.start.slice(0,7); limit=pageSize; render(target);
    requestAnimationFrame(()=>{
      const item=byId(id), content=item?.querySelector('details');
      if (!content) return;
      content.open=true; content.querySelector('summary').focus({preventScroll:true});
      item.scrollIntoView({block:'center'});
    });
    return true;
  }
  prev.addEventListener('click',()=>changeMonth(-1));
  next.addEventListener('click',()=>changeMonth(1));
  renderFeature();
  agenda.hidden = false;
  if (!reveal()) render();
  addEventListener('hashchange',reveal);
})();