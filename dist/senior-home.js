const dates = homeBreaks;
const games = homeGames;
const posters = ['❧','❄','✿','✦'];
const descriptions = ['Thanksgiving recess runs November 25–27.', 'Winter break runs December 21 through January 1.', 'Spring break runs March 22–26.', 'The final day of the 2026–27 school year.'];
const dayFormat = new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Chicago'});
const longDate = new Intl.DateTimeFormat('en-US',{weekday:'long', month:'long', day:'numeric',year:'numeric',timeZone:'America/Chicago'});
let renderedDay = '';
let target = 0;
function escapeText(value) {
  const node = document.createElement('span');
  node.textContent = value;
  return node.innerHTML;
}
function updateCalendar(now, today) {
  const upcoming = [...schoolCalendar, ...games].filter(([start]) => start >= today).sort((a,b) => a[0].localeCompare(b[0]));
  const nextBreak = dates.find(event => event[3] && event[3] >= today);
  const active = nextBreak && nextBreak[0] <= today;
  document.querySelector('#break-name').textContent = nextBreak ? (active ? 'On break · ' : 'Countdown to ') + nextBreak[1] : 'Next break dates pending';
  const clock = document.querySelector('#clock');
  clock.hidden = !nextBreak || active;
  document.querySelector('#break-date').textContent = nextBreak ? longDate.format(new Date(nextBreak[0]+'T12:00:00Z')) : '';
  if (nextBreak) {
    const noon = new Date(nextBreak[0]+'T12:00:00Z');
    const hour = Number(new Intl.DateTimeFormat('en-US',{hour:'numeric',hourCycle:'h23',timeZone:'America/Chicago'}).format(noon));
    target = noon.getTime() - hour * 3600000;
  }
  const list = document.querySelector('#home-event-rows');
  list.replaceChildren();
  const parts = new Intl.DateTimeFormat('en-US',{timeZone:'America/Chicago',month:'short',day:'numeric'});
  const weekday = new Intl.DateTimeFormat('en-US',{timeZone:'America/Chicago',weekday:'long'});
  const timed = upcoming.find(e=>e[0]===today && /\b\d{1,2}(?::\d{2})?\s*(AM|PM)\b/i.test(e[3]||''));
  const lead = timed || upcoming.find(e=>e[0]>today) || upcoming[0];
  const featured = lead ? [lead,...upcoming.filter(e=>e!==lead)].slice(0,3) : [];
  for (const [index,event] of featured.entries()) {
    const [start,name,url,note] = event;
    const date = new Date(start+'T12:00:00Z');
    const display = Object.fromEntries(parts.formatToParts(date).map(({type,value})=>[type,value]));
    const title = name==='SPIRIT WEEK' ? 'Spirit Week' : name;
    const card = document.createElement('a');
    card.href = url;
    card.className = 'home-event-row'+(index===0?' stage-feature':'');
    if(index===0) {
      card.innerHTML = '<span class="stage-event-copy"><span class="stage-kicker">'+(start===today?'Happening today':'Featured event')+'</span><span class="stage-event-title">'+escapeText(title)+'</span><span class="stage-event-note">'+escapeText([longDate.format(date),note].filter(Boolean).join(' · '))+'</span><span class="stage-event-cta">Event details <span aria-hidden="true">↗</span></span></span><time datetime="'+escapeText(start)+'" class="stage-event-date" aria-hidden="true"><span>'+escapeText(display.month)+'</span><strong>'+escapeText(display.day)+'</strong></time>';
    } else card.innerHTML = '<time datetime="'+escapeText(start)+'" aria-label="'+escapeText(longDate.format(date))+'" class="home-event-date"><span>'+escapeText(display.month)+'</span><strong>'+escapeText(display.day)+'</strong></time><span class="home-event-info"><span class="home-event-title">'+escapeText(title)+'</span><span class="home-event-meta">'+escapeText([weekday.format(date),note].filter(Boolean).join(' · '))+'</span></span><span class="home-event-next" aria-hidden="true">›</span>';
    list.append(card);
  }
  if (!upcoming.length) list.textContent = 'New event dates are pending.';
}
function tick() {
  const now = new Date();
  const today = dayFormat.format(now);
  if (today !== renderedDay) { updateCalendar(now,today); renderedDay = today; }
  const seconds = Math.max(0,Math.floor((target-now.getTime())/1000));
  const values = [Math.floor(seconds/86400),Math.floor(seconds/3600)%24,Math.floor(seconds/60)%60,seconds%60];
  document.querySelectorAll('#clock b').forEach((cell,i) => {cell.textContent = String(values[i]).padStart(2,'0');});
}
tick();
setInterval(tick,1000);
const welcome = document.querySelector('#welcome');
let seen = false;
try { seen = localStorage.getItem('whs-welcome-complete') === 'yes'; } catch {}
if (!seen && !document.documentElement.classList.contains('sw-no-welcome')) welcome.showModal();
welcome.addEventListener('cancel', event => event.preventDefault());
welcome.addEventListener('close', () => {
  try { localStorage.setItem('whs-welcome-complete','yes'); } catch {}
});

// Game-day display uses Chicago dates and never invents live scores.
function renderGameDay(){
  const date=dayFormat.format(new Date());
  const gamesToday=[];
  for(const [level,store] of [['Varsity',typeof teamFixtures==='undefined'?{}:teamFixtures],['JV',typeof jvFixtures==='undefined'?{}:jvFixtures]]) for(const [team,fixtures] of Object.entries(store)) for(const game of fixtures) if(game[0]===date) gamesToday.push({level,team,game});
  let board=document.getElementById('game-day-board');
  if(!gamesToday.length){board?.remove();return;}
  if(!board){board=document.createElement('section');board.id='game-day-board';board.setAttribute('aria-labelledby','game-day-title');document.querySelector('main')?.prepend(board);}
  board.innerHTML='<div class="game-day-head"><h2 id="game-day-title">Bulldogs game day</h2><a href="/sports/">All sports</a></div><div class="game-day-grid">'+gamesToday.map(({level,team,game})=>'<article><small>'+escapeText(team.replaceAll('-',' ')+' · '+level)+'</small><h3>'+escapeText(game[1])+'</h3><div class="game-day-score">— <span>:</span> —</div><p>Scheduled · '+escapeText(game[2])+'</p><p class="game-day-note">Live scores not available yet</p></article>').join('')+'</div>';
}
renderGameDay();setInterval(renderGameDay,60000);
