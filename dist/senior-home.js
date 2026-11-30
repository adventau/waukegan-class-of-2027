// Homepage: break countdown, the three upcoming previews, the graduation day count and the first-visit welcome.
const dates = homeBreaks;
const games = homeGames;
const TZ = 'America/Chicago';
const dayFormat = new Intl.DateTimeFormat('sv-SE', { timeZone: TZ });
const longDate = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
const part = (iso, options) => new Date(iso + 'T12:00:00Z').toLocaleDateString('en-US', { timeZone: 'UTC', ...options });
const ARROW = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>';
let renderedDay = '';
let target = 0;

function escapeText(value) {
  const node = document.createElement('span');
  node.textContent = value == null ? '' : String(value);
  return node.innerHTML;
}

// Same groups and colors as the Events page, so a preview and its listing agree.
const KINDS = [
  ['No school', '#ff7a7a', /^(?!.*(return|grade)).*(\bbreak\b|school closed|institute day|records day|no students|not students|not in attendance)/i],
  ['Seniors', '#ffd700', /senior|graduation|cap\s*&\s*gown|prom\b/i],
  ['Tests & finals', '#7ab8ff', /exam|finals?\b|\bact\b|pre-\s*act|asvab|testing|\bap\b|advance placement/i],
  ['Arts & concerts', '#d68bff', /concert|musical|\bplay\b|madrigal|jazz|choir|orchestra|band\b|solo\s*&\s*ensemble|music|talent show|theat/i],
  ['Sports', '#3fd48a', /basketball|wrestling|volleyball|track|bowling|swim|sports|tournament|\bgame\b|scramble/i],
  ['Schedule', '#b8a9c9', /late start|end of .*quarter|students return|last day|panorama/i],
];
function kindOf(event, isGame) {
  if (isGame) return ['Game day', '#3fd48a'];
  const text = event[1] + ' ' + (event[3] || '');
  return KINDS.find((kind) => kind[2].test(text)) || ['School', '#c6b0ff'];
}
// Official titles are sometimes in ALL CAPS ("SPIRIT WEEK"); show them in normal capitalization.
function niceTitle(title) {
  let nice = String(title).replace(/\s+/g, ' ').trim();
  if (/[A-Z]{3}/.test(nice) && nice === nice.toUpperCase()) nice = nice.toLowerCase().replace(/\b([a-z])/g, (c) => c.toUpperCase());
  return nice;
}
function daysApart(from, to) {
  return Math.round((Date.parse(to + 'T12:00:00Z') - Date.parse(from + 'T12:00:00Z')) / 86400000);
}

function updateCalendar(now, today) {
  const upcoming = [...schoolCalendar, ...games].filter(([start]) => start >= today).sort((a, b) => a[0].localeCompare(b[0]));
  const nextBreak = dates.find(event => event[3] && event[3] >= today);
  const active = nextBreak && nextBreak[0] <= today;
  document.querySelector('#break-name').textContent = nextBreak ? (active ? 'On break · ' : 'Countdown to ') + nextBreak[1] : 'Next break dates pending';
  const clock = document.querySelector('#clock');
  clock.hidden = !nextBreak || active;
  document.querySelector('#break-date').textContent = nextBreak ? longDate.format(new Date(nextBreak[0] + 'T12:00:00Z')) : '';
  if (nextBreak) {
    const noon = new Date(nextBreak[0] + 'T12:00:00Z');
    const hour = Number(new Intl.DateTimeFormat('en-US', { hour: 'numeric', hourCycle: 'h23', timeZone: TZ }).format(noon));
    target = noon.getTime() - hour * 3600000;
  }

  const list = document.querySelector('#event-list');
  list.replaceChildren();
  upcoming.slice(0, 3).forEach((event, index) => {
    const [start, title, url, details, end] = event;
    const isGame = games.includes(event);
    const [kind, tone] = kindOf(event, isGame);
    const away = daysApart(today, start);
    const soon = away === 0 ? 'Today' : away === 1 ? 'Tomorrow' : away <= 6 ? 'In ' + away + ' days' : '';
    const range = end && end > start ? 'Through ' + part(end, { weekday: 'short', month: 'short', day: 'numeric' }) : '';
    const line = [details, range].filter(Boolean).join(' · ') || longDate.format(new Date(start + 'T12:00:00Z'));
    const soonTag = soon ? '<span class="rf-tag rf-tag-soon">' + soon + '</span>' : '';
    const card = document.createElement('a');
    card.className = 'rf-event rf-lift';
    card.href = url;
    card.style.setProperty('--tone', tone);
    card.style.setProperty('--i', index);
    card.innerHTML =
      '<div class="rf-event-top">' +
        '<time class="rf-event-date" datetime="' + start + '"><span>' + part(start, { month: 'short' }) + '</span><b>' + part(start, { day: 'numeric' }) + '</b><small>' + part(start, { weekday: 'short' }) + '</small></time>' +
        '<div class="rf-event-tags">' + soonTag + '<span class="rf-tag"><i></i>' + kind + '</span></div>' +
      '</div>' +
      '<div class="rf-event-body">' + (soon ? '<span class="rf-tag rf-tag-soon rf-event-inline-tag">' + soon + '</span>' : '') +
        '<h3>' + escapeText(niceTitle(title)) + '</h3><p>' + escapeText(line) + '</p></div>' +
      '<span class="rf-event-go"><span>View details</span>' + ARROW + '</span>';
    list.append(card);
  });
  if (!upcoming.length) list.innerHTML = '<p class="rf-empty">New event dates are pending.</p>';

  // Days until commencement, shown on the hero button.
  const chip = document.querySelector('#grad-chip span');
  if (chip) {
    const left = daysApart(today, '2027-05-21');
    if (left > 1) chip.innerHTML = '<b>' + left + '</b> days to graduation';
    else if (left === 1) chip.textContent = 'Graduation is tomorrow';
    else if (left === 0) chip.textContent = 'Graduation day';
    else chip.textContent = 'Congratulations, Class of 2027';
  }
}

const cells = [...document.querySelectorAll('#clock b')].map((cell) => {
  const digits = document.createElement('span');
  digits.textContent = cell.textContent;
  cell.replaceChildren(digits);
  return digits;
});
let firstTick = true;
function tick() {
  const now = new Date();
  const today = dayFormat.format(now);
  if (today !== renderedDay) { updateCalendar(now, today); renderedDay = today; }
  const seconds = Math.max(0, Math.floor((target - now.getTime()) / 1000));
  const values = [Math.floor(seconds / 86400), Math.floor(seconds / 3600) % 24, Math.floor(seconds / 60) % 60, seconds % 60];
  cells.forEach((cell, i) => {
    const text = String(values[i]).padStart(2, '0');
    if (cell.textContent === text) return;
    cell.textContent = text;
    if (firstTick) return;
    cell.classList.remove('rf-roll');
    void cell.offsetWidth; // restart the roll
    cell.classList.add('rf-roll');
  });
  firstTick = false;
}
tick();
setInterval(tick, 1000);

const welcome = document.querySelector('#welcome');
let seen = false;
try { seen = localStorage.getItem('whs-welcome-complete') === 'yes'; } catch {}
if (!seen && !document.documentElement.classList.contains('sw-no-welcome')) welcome.showModal();
welcome.addEventListener('cancel', event => event.preventDefault());
welcome.addEventListener('close', () => {
  try { localStorage.setItem('whs-welcome-complete', 'yes'); } catch {}
});
