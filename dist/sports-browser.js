(() => {
  const root = document.querySelector('.whs-sports');
  if (!root) return;
  const groups = {
    boys: [['Boys-Basketball','Basketball'],['Boys-Wrestling','Wrestling'],['Boys-Bowling','Bowling'],['Boys-Swimming','Swimming']],
    girls: [['Girls-Basketball','Basketball'],['Girls-Bowling','Bowling'],['Girls-Wrestling','Wrestling']],
    additional: [['Additional teams-Cheerleading','Cheerleading'],['Additional teams-Dance','Dance'],['Additional teams-Rifle','Rifle']]
  };
  const team = root.querySelector('#sport-team');
  const level = root.querySelector('#sport-level');
  const groupsUI = [...root.querySelectorAll('[data-sport-group]')];
  const panel = root.querySelector('#sport-schedule');
  const summary = root.querySelector('#sport-update');
  const sources = { Varsity:typeof teamFixtures !== 'undefined' ? teamFixtures : {}, JV:typeof jvFixtures !== 'undefined' ? jvFixtures : {} };
  const today = new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Chicago'}).format(new Date());
  const shortDate = new Intl.DateTimeFormat('en-US',{weekday:'short',month:'short',day:'numeric',timeZone:'America/Chicago'});
  const month = new Intl.DateTimeFormat('en-US',{month:'short',timeZone:'America/Chicago'});
  let group = 'boys';
  const element = (tag, text, cls) => {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (cls) node.className = cls;
    return node;
  };

  function row(game, kind, label) {
    const [iso,name,start,venue,id] = game;
    const date = new Date(iso+'T12:00:00Z');
    const item = element('div','',kind === 'main' ? 'sport-match' : 'sport-later-row');
    item.id = id;
    item.tabIndex = -1;
    const time = element('time','', 'sport-date');
    time.dateTime = iso;
    if (kind === 'main') {
      time.append(element('span',month.format(date)),element('strong',String(Number(iso.slice(-2)))));
      time.setAttribute('aria-label',shortDate.format(date));
    } else time.textContent = shortDate.format(date);
    const body = element('div','','sport-match-copy');
    if (label) body.append(element('p',label,'sport-eyebrow'));
    body.append(element(kind === 'main' ? 'h3' : 'h4',name));
    body.append(element('p',[kind === 'main' ? shortDate.format(date) : '',start || 'Time pending',venue || 'Venue pending'].filter(Boolean).join(' · '),'sport-meta'));
    if (iso >= today && window.whsPlans) {
      const actions = element('div','','whsp-game-actions');
      const division = (groups[group].find(([key])=>key===team.value)?.[1] || '')+' · '+level.value;
      actions.append(window.whsPlans.makeSave(
        {title:name,date:iso,path:'/sports/#'+id,meta:[division,start,venue].filter(Boolean).join(' · ')},'Save game'));
      body.append(actions);
    }
    item.append(time,body);
    return item;
  }

  const upcoming = (name, division) => (sources[division][name] || []).filter(game=>game[0]>=today).sort((a,b)=>a[0].localeCompare(b[0]));
  function render(linked) {
    const upcomingGames = upcoming(team.value,level.value);
    const name = groups[group].find(([value])=>value===team.value)[1];
    const groupName = group === 'additional' ? '' : (group === 'boys' ? 'Boys’ ' : 'Girls’ ');
    const title = element('h2',groupName+name);
    title.id = 'sport-schedule-title';
    panel.replaceChildren(title,element('p',level.value,'sport-division'));
    if (linked && linked[0] < today) panel.append(row(linked,'main','Linked game · Past'));
    if (!upcomingGames.length) {
      panel.append(element('p','No upcoming '+level.value+' games are listed for this team.','sport-empty'));
    } else {
      panel.append(row(upcomingGames[0],'main','Next game'));
      if (upcomingGames.length>1) {
        const details = element('details','','sport-later');
        details.append(element('summary','Later games ('+(upcomingGames.length-1)+')'));
        for (const game of upcomingGames.slice(1)) details.append(row(game,'later'));
        details.open = !!linked && upcomingGames.slice(1).includes(linked);
        panel.append(details);
      }
    }
    summary.textContent = title.textContent+' '+level.value+'. '+(upcomingGames[0] ? 'Next game: '+upcomingGames[0][1]+'.' : 'No upcoming games listed.');
  }
  function setGroup(next, requested, division='Varsity', linked) {
    group = next;
    for (const b of groupsUI) b.setAttribute('aria-pressed',String(b.dataset.sportGroup===next));
    const options = groups[next];
    team.replaceChildren(...options.map(([value,name])=>new Option(name,value)));
    team.value = requested || (options.find(([value])=>upcoming(value,division).length) || options[0])[0];
    level.value = division;
    render(linked);
  }
  function displayHash() {
    const hash = location.hash.slice(1);
    if (Object.hasOwn(groups,hash)) { setGroup(hash); return true; }
    if (!hash) return false;
    for (const [division, fixtures] of Object.entries(sources)) {
      for (const [name, games] of Object.entries(fixtures)) {
        const game = games.find(item=>item[4]===hash);
        if (!game) continue;
        const bucket = Object.keys(groups).find(key=>groups[key].some(([value])=>value===name));
        if (!bucket) continue;
        setGroup(bucket,name,division,game);
        requestAnimationFrame(() => {
          const row = document.getElementById(hash);
          if (!row) return;
          row.focus({preventScroll:true});
          row.scrollIntoView({block:'center'});
        });
        return true;
      }
    }
    return false;
  }
  function clearHash() {
    if (location.hash) history.replaceState(history.state,'',location.pathname+location.search);
  }
  for (const button of groupsUI) button.addEventListener('click',()=>{clearHash();setGroup(button.dataset.sportGroup,undefined,level.value);});
  team.addEventListener('change',()=>{clearHash();render();});
  level.addEventListener('change',()=>{clearHash();render();});
  if (!displayHash()) setGroup('boys');
  addEventListener('hashchange',displayHash);
  root.querySelector('[data-sport-browser]').hidden = false;
})();
