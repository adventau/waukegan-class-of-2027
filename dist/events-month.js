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
  const grid = byId('cal-grid');
  const dayTitle = byId('cal-day');
  const jump = byId('cal-jump');
  const monthTitle = byId('agenda-month');
  const list = byId('agenda-rows');
  const prev = byId('agenda-prev'), next = byId('agenda-next');
  const announce = byId('agenda-status');
  const minMonth = rows[0]?.start.slice(0,7) || currentMonth;
  const lastMonth = rows.map(e=>e.end.slice(0,7)).sort().at(-1) || currentMonth;
  const maxMonth = lastMonth > currentMonth ? lastMonth : currentMonth;
  const min = minMonth < currentMonth ? minMonth : currentMonth;
  let month = currentMonth, selectedDay = today;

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
    if (e.end >= today && window.whsPlans) actions.append(window.whsPlans.makeSave(
      {title:e.title, date:e.start, path:'/events/#'+e.id, meta:'School event'},'Save event'));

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
  const eventsOn = iso => rows.filter(e=>e.start<=iso && e.end>=iso);
  const dayLabel = iso => format(iso,{weekday:'long',month:'long',day:'numeric'});
  const dayKey = (ym, day) => ym+'-'+String(day).padStart(2,'0');
  function renderDay(target) {
    const events = eventsOn(selectedDay);
    dayTitle.textContent = dayLabel(selectedDay);
    byId('cal-label').textContent = selectedDay===today ? 'Today' : 'Selected date';
    for (const button of grid.querySelectorAll('button[data-day]')) {
      button.setAttribute('aria-pressed',String(button.dataset.day===selectedDay));
    }
    list.replaceChildren(events.length ? eventList(events) : el('p','Nothing scheduled for this day.','cal-empty'));
    announce.textContent = dayTitle.textContent+'. '+(events.length ? events.length+' '+(events.length===1?'event':'events') : 'No events')+'.';
    if (target) {
      const detail = byId(target.id)?.querySelector('details');
      if (detail) detail.open = true;
    }
  }
  function renderMonth(target) {
    monthTitle.textContent = format(month+'-15',{month:'long',year:'numeric'});
    prev.setAttribute('aria-disabled',String(month<=min));
    next.setAttribute('aria-disabled',String(month>=maxMonth));
    const [y,m] = month.split('-').map(Number);
    const leading = new Date(Date.UTC(y,m-1,1)).getUTCDay();
    const total = new Date(Date.UTC(y,m,0)).getUTCDate();
    const cells = [];
    for(let i=0;i<leading;i++) {
      const blank = el('span','','cal-blank'); blank.setAttribute('aria-hidden','true'); cells.push(blank);
    }
    for(let d=1;d<=total;d++) {
      const iso = dayKey(month,d);
      const entries = eventsOn(iso);
      const button = el('button',String(d),'cal-date'); button.type='button'; button.dataset.day=iso;
      button.setAttribute('aria-label',dayLabel(iso)+(entries.length ? ', '+entries.length+' '+(entries.length===1?'event':'events') : ', no events'));
      if(iso===today) button.setAttribute('aria-current','date');
      const dot = el('span','','cal-dot'); dot.setAttribute('aria-hidden','true'); dot.hidden=!entries.length; button.append(dot);
      cells.push(button);
    }
    grid.replaceChildren(...cells);
    renderDay(target);
  }
  function clearHash() {
    if(location.hash) history.replaceState(history.state,'',location.pathname+location.search);
  }
  function changeMonth(step) {
    const destination = monthAt(month,step);
    if(destination<min || destination>maxMonth) return;
    clearHash(); month=destination;
    selectedDay=destination===currentMonth ? today : dayKey(destination,1);
    renderMonth();
  }
  function showEvent(event, date, focus=false) {
    selectedDay=date; month=date.slice(0,7); renderMonth(event);
    if(focus) byId(event.id)?.querySelector('summary')?.focus();
  }
  function reveal() {
    let id;
    try { id=decodeURIComponent(location.hash.slice(1)); } catch { return false; }
    const target = rows.find(e=>e.id===id);
    if(!target) return false;
    showEvent(target,target.start,true);
    return true;
  }
  grid.addEventListener('click',e=>{
    const button=e.target.closest('button[data-day]');
    if(!button) return;
    clearHash(); selectedDay=button.dataset.day; renderDay();
  });
  grid.addEventListener('keydown',e=>{
    const shifts={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7};
    const button=e.target.closest('button[data-day]');
    if(!button || !(e.key in shifts)) return;
    e.preventDefault();
    const date=new Date(button.dataset.day+'T12:00:00Z');
    date.setUTCDate(date.getUTCDate()+shifts[e.key]);
    const iso=date.toISOString().slice(0,10);
    const target=grid.querySelector('[data-day="'+iso+'"]');
    if(target) target.focus();
  });
  const minute = Number(new Intl.DateTimeFormat('en-US',{hour:'numeric',timeZone:TZ,hourCycle:'h23'}).format(now))*60
      + Number(new Intl.DateTimeFormat('en-US',{minute:'numeric',timeZone:TZ}).format(now));
  const upcoming = rows.filter(e=>e.start===today && eventTimes(e.notes)[0]>=minute)
    .sort((a,b)=>eventTimes(a.notes)[0]-eventTimes(b.notes)[0])[0] || rows.find(e=>e.start>today);
  if(upcoming) {
    jump.hidden=false;
    jump.addEventListener('click',()=>{clearHash();showEvent(upcoming,upcoming.start,true);});
  }
  prev.addEventListener('click',()=>changeMonth(-1));
  next.addEventListener('click',()=>changeMonth(1));
  agenda.hidden=false;
  if(!reveal()) renderMonth();
  addEventListener('hashchange',reveal);
})();
