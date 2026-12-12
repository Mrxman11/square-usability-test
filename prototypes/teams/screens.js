/* Square Team app prototype — John Doe, Cafe Workplace, week of Sun Sep 27 – Sat Oct 3, 2026.
   Mirrors the Figma page "Prototype — Moderated test (John Doe)". Edit text and links here; components live in components.js. */
(function(){
  const C = window.TO;
  const HUB = 'B', SCHED = 'S-Tue';
  const TABS = {Home:{go:HUB}, Schedule:{go:SCHED}, Me:{go:'ME'}, Team:{go:'TM'}, More:{go:'MO'}};

  function phone(o){
    return C.statusBar(o.time) +
      (o.header ? C.header(o.header) : C.titleRow(o.title, o.right)) +
      C.content(o.body, o.gap) +
      (o.bar ? C.actionBar(o.bar) : '') +
      C.tabBar(o.tab || 'Home', TABS);
  }
  const weekGroup = (worked, earn, earnMeta, noLink) => C.section('MY WEEK', `<div class="card grp">${
    C.row({title:'Hours worked', meta:'Sep 27 – Oct 3 · 26 hr scheduled', trail:worked, trailSt:'body', trailC:'ink', chev:!noLink, link:noLink?null:{go:'ER'}, id:'row-hours-worked'}) +
    C.row({title:'Estimated earnings', meta:earnMeta, trail:earn, trailSt:'bodys', trailC:'ink', chev:!noLink, link:noLink?null:{go:'ER'}, id:'row-estimated-earnings'})}</div>`);
  const nextFri = label => C.nextCard({day:'FRI', date:'2', label, time:'12:00 PM – 6:00 PM', meta:'Cashier/Barista · Cafe Workplace · 6h'}, {go:'SD-Fri'});

  function home(o){
    let b = '';
    if (o.tc) b += C.timeClock(o.tc[0], o.tc[1], o.heroLink ? {go:o.heroLink} : null);
    if (o.hero) b += typeof o.hero === 'string' ? o.hero : C.hero(o.hero);
    if (o.line) b += C.statusLine(o.line[0], o.line[1], o.line[2], o.line[3]);
    if (o.btns) b += `<div class="acts">${o.btns.map(x => x.disabled ? C.btnDisabled(x.label) : C.btn(x.label, x.primary, x.go ? {go:x.go, id:x.id} : {dead:x.id || ('btn-' + x.label.toLowerCase().replace(/\W+/g,'-'))})).join('')}</div>`;
    b += weekGroup(o.worked || '6 hr 6 min', o.earn || '$131.20', o.earnMeta || 'Wages + tips so far', o.noEarnLink);
    b += nextFri(o.nextLabel || 'LATER · PLANNED');
    return () => phone({time:o.time, title:'Cafe Workplace', right:C.bell(2, {go:'IN'}), body:b, gap:20});
  }
  const doneHero = (len, span) => C.hero({title:len + ' worked', sub:span + ' · Cashier/Barista', label:'JUST DONE · CLOCKED OUT', fg:'done-fg', icon:'checkCircle', bg:'surface'});

  function review(o){
    return () => phone({time:o.time, header:'Clock out',
      body: C.hero({title:o.len, sub:o.span + ' · Cashier/Barista', label:o.label, fg:o.fg, bg:o.bg, line:'mine', tag:C.tagYou(), note:o.note}) +
        C.section('TODAY', C.timelineCard([['Past','Clocked in','6:56 AM · from your phone','Done'],['Past','Paid break · 15 min','10:58 – 11:13 AM','Done']])) +
        C.section('ESTIMATED PAY', C.kvCard([['Wages · $18.00/hr', o.wages],['Tips · from the register','$34.75'],['Total today', o.total, true]])),
      bar: C.btn('Clock out now', true, {go:o.to, id:'clock-out-now'})});
  }

  // ---------- Schedule data ----------
  // [label, date, key, ownership, time of John's shift]
  const DAYS = [['SUN','27','Sun','Mine','Past'],['MON','28','Mon','None',''],['TUE','29','Tue','Mine','Soon'],['WED','30','Wed','None',''],['THU','1','Thu','Open','Planned'],['FRI','2','Fri','Mine','Planned'],['SAT','3','Sat','Mine','Planned']]
    .map(([d,n,k,m,tm]) => ({d, n, key:k, m, t:tm, aria: d + ' ' + n + (m === 'Mine' ? ', your shift' : m === 'Open' ? ', open shift' : ', not scheduled')}));
  const DAY = {
    Sun:{label:'SUN, SEP 27  ·  WORKED', c:'past', mine:['Past','Mine',{initials:'JD',name:'John D.',meta:'Cashier/Barista · 6h 6m worked',time:'8:00 – 2:00'}], to:'SD-Sun', also:'ALSO ON SUNDAY', team:[['Past','TA','Team Member A','Expediter/Prep · 6h','8:00 – 2:00'],['Past','TC','Team Member C','Cashier/Barista · 6h','2:00 – 8:00']]},
    Mon:{label:'MON, SEP 28  ·  NOT SCHEDULED', c:'sec', none:'You weren’t scheduled', also:'ON MONDAY', team:[['Past','TB','Team Member B','Cashier/Barista · 6h','7:00 – 1:00'],['Past','TD','Team Member D','Expediter/Prep · 5h','11:00 – 4:00']]},
    Tue:{label:'TODAY  ·  STARTS IN 45 MIN', c:'soon', mine:['Soon','Mine',{initials:'JD',name:'John D.',meta:'Cashier/Barista · 8h',time:'7:00 – 3:00'}], to:'SD-Tue', also:'ALSO TODAY', team:[['Soon','TB','Team Member B','Cashier/Barista · 6h','7:00 – 1:00'],['Upcoming','TD','Team Member D','Expediter/Prep · 5h','11:00 – 4:00']]},
    Wed:{label:'WED, SEP 30  ·  NOT SCHEDULED', c:'sec', none:'You’re not scheduled', also:'ON WEDNESDAY', team:[['Planned','TA','Team Member A','Expediter/Prep · 6h','8:00 – 2:00'],['Planned','TC','Team Member C','Cashier/Barista · 6h','2:00 – 8:00']]},
    Thu:{label:'THU, OCT 1  ·  OPEN SHIFT', c:'plan', mine:['Planned','Open',{name:'Cashier/Barista',meta:'Thu · 4:00 – 10:00 PM · 6h',id:'card-open-thu'}], to:'OS1', also:'ALSO ON THURSDAY', team:[['Planned','TA','Team Member A','Expediter/Prep · 6h','4:00 – 10:00'],['Planned','TC','Team Member C','Cashier/Barista · 5h','5:00 – 10:00']]},
    Fri:{label:'FRI, OCT 2  ·  PLANNED  ·  CHANGED', c:'plan', mine:['Planned','Mine',{initials:'JD',name:'John D.',meta:'Changed · was 11:00 – 5:00',time:'12:00 – 6:00'}], to:'SD-Fri', also:'ALSO ON FRIDAY', team:[['Planned','TB','Team Member B','Cashier/Barista · 6h','7:00 – 1:00'],['Planned','TD','Team Member D','Expediter/Prep · 5h','11:00 – 4:00']]},
    Sat:{label:'SAT, OCT 3  ·  PLANNED', c:'plan', mine:['Planned','Mine',{initials:'JD',name:'John D.',meta:'Cashier/Barista · 6h',time:'9:00 – 3:00'}], to:'SD-Sat', also:'ALSO ON SATURDAY', team:[['Planned','TA','Team Member A','Expediter/Prep · 6h','9:00 – 3:00'],['Planned','TC','Team Member C','Cashier/Barista · 6h','3:00 – 9:00']]}
  };
  // One scrolling week. Each schedule screen (S-Sun … S-Sat) opens the same list scrolled to that day.
  // Scrolling moves the day highlight in the strip; tapping a day scrolls to it.
  function dayBlock(k){
    const o = DAY[k];
    const mine = o.mine ? C.stateCard(o.mine[0], o.mine[1], Object.assign({id:'card-john-' + k.toLowerCase()}, o.mine[2]), {go:o.to})
                        : `<div class="noshift">${C.t(o.none,'body','sec')}</div>`;
    return `<section class="dayblk" data-day="${k}"><div class="sect">${C.t(o.label,'label',o.c)}${mine}</div>` +
      `<div class="sect">${C.t(o.also,'label','sec')}${o.team.map(([tm,i,n,m,tt]) => C.stateCard(tm,'Theirs',{initials:i,name:n,meta:m,time:tt,id:'card-' + i.toLowerCase() + '-' + k.toLowerCase()})).join('')}</div></section>`;
  }
  function sched(key){
    return () => C.statusBar('6:15') + C.titleRow('Schedule', C.seg('Everyone')) +
      `<div class="wkbar">${C.t('Week of Sep 27 – Oct 3','bodys','sec')}${C.weekStrip(DAYS, key)}</div>` +
      C.content(DAYS.map(d => dayBlock(d.key)).join(''), 20) +
      C.tabBar('Schedule', TABS);
  }
  function schedSpy(key, ctx){
    const P = ctx.player, scr = P.scr, sc = scr.querySelector('.scroll'), wk = scr.querySelector('.wk');
    if (!sc || !wk) return;
    const blocks = [...sc.querySelectorAll('.dayblk')], cells = [...wk.querySelectorAll('.wd')], ind = wk.querySelector('.wkind');
    // Room after the last day so any day can scroll to the top.
    const last = blocks[blocks.length - 1], spacer = document.createElement('div');
    spacer.style.height = Math.max(0, sc.clientHeight - last.offsetHeight - 36) + 'px'; spacer.style.flex = 'none';
    last.parentNode.appendChild(spacer);
    const k = () => P.scale || 1;
    const topOf = b => (b.getBoundingClientRect().top - sc.getBoundingClientRect().top) / k() + sc.scrollTop;
    let cur = -1, auto = false, autoT = null;
    const setSel = (i, quiet) => {
      if (i === cur) return; cur = i;
      cells.forEach((c, j) => { c.classList.toggle('sel', j === i); const tag = c.querySelector('.t-tag'); tag.classList.toggle('c-ink', j === i); tag.classList.toggle('c-sec', j !== i); });
      ind.style.transform = `translateX(calc(${i} * (100% + 4px)))`;
      P._schedLast = {screen: P.screenId, day: blocks[i].dataset.day};
      if (!quiet) ctx.emit('system', {what:'schedule_day', day: blocks[i].dataset.day, via: auto ? 'tap' : 'scroll'});
    };
    const spy = () => { if (auto) return; let i = 0; blocks.forEach((b, j) => { if (topOf(b) - sc.scrollTop <= 40) i = j; }); setSel(i); };
    let raf = 0; sc.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; spy(); }); }, {passive:true});
    const goDay = (day, smooth) => {
      const i = blocks.findIndex(b => b.dataset.day === day); if (i < 0) return;
      auto = !!smooth; clearTimeout(autoT);
      setSel(i, !smooth);
      sc.scrollTo({top: Math.max(0, topOf(blocks[i]) - 12), behavior: smooth ? 'smooth' : 'auto'});
      if (smooth) autoT = setTimeout(() => { auto = false; }, 700);
    };
    P._sched = {goDay};
    const back = P._schedLast && P._schedLast.screen === P.screenId ? P._schedLast.day : key;
    goDay(back, false);
  }
  function details(key, o){
    return () => phone({time:'6:15', tab:'Schedule', header:'Shift details',
      body: C.hero(o.hero) + C.section('TIME', C.timelineCard(o.time)) + (o.from || '') + C.section('ESTIMATED PAY', C.kvCard(o.pay)),
      bar: o.bar});
  }

  const S = {};
  // ---------- States of the day (Home) ----------
  S['A']  = {name:'A · Mon 8:00 PM — Night before', render: home({time:'8:00', tc:['Planned',{label:'TOMORROW · PLANNED',trail:'Cashier/Barista',timer:'Tue 7:00 AM',start:'7:00 AM – 3:00 PM',end:'8h'}]})};
  S['B']  = {name:'B · Tue 6:15 AM — Before shift', render: home({time:'6:15', tc:['Soon',{label:'STARTS IN 45 MIN',trail:'Cashier/Barista',timer:'7:00 AM',start:'Scheduled 7:00 AM – 3:00 PM',end:'8h',note:'Clock in opens at 6:55 AM'}], heroLink:'SD-Tue', btns:[{label:'Clock in · opens 6:55 AM', disabled:true}]})};
  S['C']  = {name:'C · Tue 6:56 AM — Ready to clock in', render: home({time:'6:56', tc:['Soon',{label:'STARTS IN 4 MIN',trail:'Cashier/Barista',timer:'7:00 AM',start:'Scheduled 7:00 AM – 3:00 PM',end:'8h',note:'You can clock in now'}], btns:[{label:'Clock in', primary:true, go:'C2', id:'clock-in'}]})};
  S['C2'] = {name:'C2 · Clock in — Confirm', render: () => phone({time:'6:56', header:'Clock in',
    body: C.hero({title:'Clock in at 6:56 AM', sub:'Tue, Sep 29 · Cashier/Barista', label:'STARTS IN 4 MIN', fg:'soon-fg', bg:'soon-bg', line:'mine', tag:C.tagYou(), stats:[['SCHEDULED','7:00 AM – 3:00 PM'],['ARRIVING','4 min early']]}) +
      C.section('WHERE', C.group([{icon:'phone', title:'This phone', meta:'At Cafe Workplace · location on'},{icon:'register', title:'Shows on every register', meta:'Alex sees it on the manager dashboard'}])),
    bar: C.btn('Clock in now', true, {go:'D0', id:'clock-in-now'})})};
  S['D0'] = {name:'D0 · Tue 6:56 AM — Just clocked in', render: home({time:'6:56', tc:['Now',{label:'ON SHIFT NOW',trail:'Cashier/Barista',timer:'0:00:08',start:'In 6:56 AM',end:'8 h left · ends 3:00 PM'}], line:['Clocked in at 6:56 AM from your phone'], btns:[{label:'Start break', id:'start-break'},{label:'Clock out', id:'clock-out'}]})};
  S['D']  = {name:'D · Tue 10:58 AM — On shift', render: home({time:'10:58', tc:['Now',{label:'ON SHIFT NOW',trail:'Cashier/Barista',timer:'4:02:00',start:'In 6:56 AM',end:'4 h 2 m left · ends 3:00 PM'}], line:['Paid break · 15 min · due around 11:00 AM','clock','soon-fg','soon-fg'], btns:[{label:'Start break', go:'E', id:'start-break'},{label:'Clock out', id:'clock-out'}]})};
  S['E']  = {name:'E · Tue 11:02 AM — On break', render: home({time:'11:02', tc:['Now',{label:'ON PAID BREAK',trail:'Back by 11:13 AM',timer:'0:04:12',start:'Started 10:58 AM',end:'11 min left'}], btns:[{label:'End break', primary:true, go:'D2', id:'end-break'}]})};
  S['D2'] = {name:'D2 · Tue 11:13 AM — Back from break', render: home({time:'11:13', tc:['Now',{label:'ON SHIFT NOW',trail:'Cashier/Barista',timer:'4:17:00',start:'In 6:56 AM',end:'3 h 47 m left · ends 3:00 PM'}], line:['Break done · 10:58 – 11:13 AM'], btns:[{label:'Clock out', id:'clock-out'}]})};
  S['F']  = {name:'F · Tue 2:58 PM — Time to clock out', render: home({time:'2:58', tc:['Now',{label:'ENDS IN 2 MIN',trail:'Cashier/Barista',timer:'8:02:00',start:'In 6:56 AM',end:'Scheduled end 3:00 PM',pct:99}], btns:[{label:'Clock out', primary:true, go:'F2', id:'clock-out'}]})};
  S['F2'] = {name:'F2 · Clock out — Review', render: review({time:'2:58', len:'8 h 2 m', span:'6:56 AM – 2:58 PM', label:'CLOCKING OUT AT 2:58 PM', fg:'now-fg', bg:'now-bg', wages:'$144.60', total:'$179.35', to:'F3'})};
  S['F3'] = {name:'F3 · Tue 2:58 PM — Just clocked out', render: home({time:'2:58', hero:doneHero('8 h 2 m','6:56 AM – 2:58 PM'), worked:'14 hr 8 min', earn:'$310.55', earnMeta:'Updated just now', noEarnLink:true, nextLabel:'NEXT · PLANNED'})};
  S['G']  = {name:'G · Tue 3:12 PM — Past scheduled end', render: home({time:'3:12', tc:['Late',{label:'PAST SCHEDULED END',trail:'+12 min',timer:'8:16:00',start:'In 6:56 AM',end:'Scheduled end 3:00 PM',note:'Extra time needs Alex’s OK'}], btns:[{label:'Clock out', primary:true, go:'G2', id:'clock-out'}]})};
  S['G2'] = {name:'G2 · Clock out — Review (late)', render: review({time:'3:12', len:'8 h 16 m', span:'6:56 AM – 3:12 PM', label:'CLOCKING OUT AT 3:12 PM', fg:'late-fg', bg:'late-bg', note:'12 min past your scheduled end. Alex will be asked to approve it.', wages:'$148.80', total:'$183.55', to:'G3'})};
  S['G3'] = {name:'G3 · Tue 3:12 PM — Just clocked out (late)', render: home({time:'3:12', hero:doneHero('8 h 16 m','6:56 AM – 3:12 PM'), worked:'14 hr 22 min', earn:'$314.75', earnMeta:'Updated just now · 12 min pending approval', noEarnLink:true, nextLabel:'NEXT · PLANNED'})};

  // ---------- Schedule ----------
  for (const k of ['Sun','Tue','Thu','Fri','Sat']) S['S-' + k] = {name:'S · Schedule — ' + k, render: sched(k), onEnter: (st, ctx) => schedSpy(k, ctx)};

  // ---------- Shift details ----------
  S['SD-Sun'] = {name:'SD · Shift details — Sun', render: details('Sun', {
    hero:{title:'Sun, Sep 27', sub:'Cashier/Barista · Cafe Workplace', label:'WORKED · DONE', fg:'past-fg', bg:'surface', line:'mine', icon:'checkCircle', tag:C.tagYou(), stats:[['SCHEDULED','8:00 AM – 2:00 PM'],['WORKED','6 h 6 m','stat']]},
    time:[['Past','Clocked in · 7:58 AM','At Register 1','Done'],['Past','Paid break · 15 min','11:02 – 11:17 AM','Done'],['Past','Clocked out · 2:04 PM','At Register 1','Done']],
    pay:[['Wages · $18.00/hr','$109.80'],['Tips','$21.40'],['Total','$131.20',true]]})};
  S['SD-Tue'] = {name:'SD · Shift details — Tue', render: details('Tue', {
    hero:{title:'Tue, Sep 29', sub:'Cashier/Barista · Cafe Workplace', label:'TODAY · STARTS IN 45 MIN', fg:'soon-fg', bg:'soon-bg', line:'mine', tag:C.tagYou(), stats:[['SCHEDULED','7:00 AM – 3:00 PM'],['STARTS IN','45 m','stat']]},
    time:[['Upcoming','Clock in · 7:00 AM','Opens at 6:55 AM','in 40 m'],['Upcoming','Paid break · 15 min','Around 11:00 AM',''],['Upcoming','Clock out · 3:00 PM','8 h shift','']],
    pay:[['Hourly rate','$18.00 / hr'],['Scheduled hours','8.00 hrs'],['Estimated wages','$144.00',true]]})};
  S['SD-Fri'] = {name:'SD · Shift details — Fri', render: details('Fri', {
    hero:{title:'Fri, Oct 2', sub:'Cashier/Barista · Cafe Workplace', label:'PLANNED · CHANGED BY ALEX', fg:'plan-fg', bg:'plan-bg', line:'mine', icon:'edit', tag:C.tagYou(), stats:[['WAS','11:00 AM – 5:00 PM','body','sec',true],['NOW','12:00 – 6:00 PM']]},
    time:[['Upcoming','Clock in · 12:00 PM','Opens at 11:55 AM','Fri'],['Upcoming','Paid break · 15 min','Around 3:00 PM',''],['Upcoming','Clock out · 6:00 PM','6 h shift','']],
    from: C.section('CHANGED BY', C.group([{icon:'user', title:'Alex (Manager)', meta:'On the web dashboard · Mon 9:14 PM'}])),
    pay:[['Hourly rate','$18.00 / hr'],['Scheduled hours','6.00 hrs'],['Estimated wages','$108.00',true]]})};
  S['SD-Sat'] = {name:'SD · Shift details — Sat', render: details('Sat', {
    hero:{title:'Sat, Oct 3', sub:'Cashier/Barista · Cafe Workplace', label:'PLANNED', fg:'plan-fg', bg:'plan-bg', line:'mine', tag:C.tagYou(), stats:[['SCHEDULED','9:00 AM – 3:00 PM'],['LENGTH','6 h','stat']]},
    time:[['Upcoming','Clock in · 9:00 AM','Opens at 8:55 AM','Sat'],['Upcoming','Paid break · 15 min','Around 12:00 PM',''],['Upcoming','Clock out · 3:00 PM','6 h shift','']],
    pay:[['Hourly rate','$18.00 / hr'],['Scheduled hours','6.00 hrs'],['Estimated wages','$108.00',true]],
    bar: C.btn('Give away shift', false, {go:'GA1', id:'give-away'})})};

  // ---------- Inbox, open shift, shift change ----------
  S['IN'] = {name:'IN · Inbox', render: () => phone({time:'6:15', header:'Inbox',
    body: C.section('NEW',
        C.notice({id:'notice-open-shift', icon:'plus', kicker:'OPEN SHIFT · FROM MANAGER', title:'New shift you can pick up', meta:'Alex (Manager) posted it on the dashboard', when:'Mon 9:12 PM', extra:C.miniOpen('Thu, Oct 1 · 4:00 – 10:00 PM','Cashier/Barista · 6h · $108 est.'), link:{go:'OS1'}}) +
        C.notice({id:'notice-shift-changed', icon:'edit', kicker:'YOUR SHIFT CHANGED', title:'Fri, Oct 2 now starts at 12:00 PM', meta:'Was 11:00 AM – 5:00 PM · now 12:00 – 6:00 PM', when:'Mon 9:14 PM', link:{go:'CH'}})) +
      C.section('EARLIER', C.group([{icon:'cal', title:'Schedule posted · Sep 27 – Oct 3', meta:'You have 4 shifts · 26 h', trail:'Sat'},{icon:'dollar', title:'Earnings updated', meta:'$131.20 estimated this week', trail:'Sun'}]))})};
  S['OS1'] = {name:'OS1 · Open shift', render: () => phone({time:'6:15', tab:'Schedule', header:'Open shift',
    body: C.hero({title:'Thu, Oct 1', sub:'Cashier/Barista · Cafe Workplace', label:'PLANNED · OPEN SHIFT', fg:'plan-fg', bg:'plan-bg', line:'open', tag:C.tagOpen(), stats:[['SCHEDULED','4:00 PM – 10:00 PM'],['LENGTH','6 h','stat']]}) +
      C.section('POSTED BY', C.group([{icon:'user', title:'Alex (Manager)', meta:'From the web dashboard · Mon 9:12 PM'},{icon:'cal', title:'Fits your week', meta:'You’d be at 32 h scheduled · no overlap'}])) +
      C.section('ESTIMATED PAY', C.kvCard([['Hourly rate','$18.00 / hr'],['Hours','6.00 hrs'],['Estimated wages','$108.00',true]])),
    bar: C.btn('Claim shift', true, {go:'OS2', id:'claim-shift'}) + C.t('Alex approves claims. You’ll be notified on your phone.','caption','sec','center')})};
  S['OS2'] = {name:'OS2 · Claim requested', render: () => phone({time:'6:16', tab:'Schedule', header:'Open shift',
    body: C.hero({title:'Thu, Oct 1', sub:'Cashier/Barista · Cafe Workplace', label:'REQUESTED · PENDING', fg:'plan-fg', bg:'plan-bg', line:'req', tag:C.tagReq(), stats:[['SCHEDULED','4:00 PM – 10:00 PM'],['LENGTH','6 h','stat']]}) +
      C.section('WHAT HAPPENS NEXT', C.timelineCard([['Past','You claimed it','Today 6:16 AM · from your phone','Done'],['Upcoming','Alex reviews it','On Alex’s dashboard now','Next'],['Upcoming','Added to your schedule','Becomes yours on every device','']])) +
      C.t('Thin grey line = requested. It turns bold once it’s yours.','caption','sec'),
    bar: C.btn('Cancel request', false, {go:'OS1', id:'cancel-request'})})};
  S['CH'] = {name:'CH · Shift changed', render: () => phone({time:'6:15', header:'Shift changed',
    body: C.hero({title:'Fri, Oct 2', sub:'Cashier/Barista · Cafe Workplace', label:'PLANNED · CHANGED BY MANAGER', fg:'plan-fg', bg:'plan-bg', line:'mine', icon:'edit', tag:C.tagYou(), stats:[['WAS','11:00 AM – 5:00 PM','body','sec',true],['NOW','12:00 – 6:00 PM','bodys']]}) +
      C.section('FROM', C.group([{icon:'user', title:'Alex (Manager)', meta:'Edited on the web dashboard · Mon 9:14 PM'},{icon:'msg', title:'“Covering a late delivery — thanks!”', meta:'Note from Alex'}])),
    bar: `<div class="acts">${C.btn('Can’t make it', false, {dead:'cant-make-it'})}${C.btn('Got it', true, {go:'S-Fri', id:'got-it'})}</div>`})};

  // ---------- Give away ----------
  S['GA1'] = {name:'GA1 · Give away shift', render: () => phone({time:'6:17', tab:'Schedule', header:'Give away shift',
    body: C.hero({title:'Sat, Oct 3', sub:'Cashier/Barista · Cafe Workplace', label:'PLANNED · YOUR SHIFT', fg:'plan-fg', bg:'plan-bg', line:'mine', tag:C.tagYou(), stats:[['SCHEDULED','9:00 AM – 3:00 PM'],['LENGTH','6 h','stat']]}) +
      C.section('WHO CAN PICK IT UP', C.selRow('Anyone who works Cashier/Barista','6 teammates',true) + C.selRow('Only people I choose',null,false)) +
      C.section('NOTE (OPTIONAL)', `<div class="field">${C.t('Family thing — happy to swap for Sun.','body','ink')}</div>`),
    bar: C.btn('Post to team', true, {go:'GA2', id:'post-to-team'}) + C.t('It stays yours until Alex approves someone else.','caption','sec','center')})};
  S['GA2'] = {name:'GA2 · Giving away', render: () => phone({time:'6:17', tab:'Schedule', header:'Shift details',
    body: C.hero({title:'Sat, Oct 3', sub:'Cashier/Barista · Cafe Workplace', label:'PLANNED · GIVING AWAY', fg:'plan-fg', bg:'plan-bg', line:'mine', icon:'swap', tag:C.tagYou(), stats:[['SCHEDULED','9:00 AM – 3:00 PM'],['CLAIMS','0 so far','stat']], note:'Still yours. Show up unless it’s approved.'}) +
      C.section('WHAT HAPPENS NEXT', C.timelineCard([['Past','Posted to 6 teammates','Today 6:17 AM','Done'],['Upcoming','A teammate claims it','They see it as an Open shift','Next'],['Upcoming','Alex approves, it leaves your schedule','Updates your phone and the register','']])),
    bar: C.btn('Take it back', false, {go:'SD-Sat', id:'take-it-back'})})};

  // ---------- Me, Team, More (tab bar) ----------
  // Me = your own shifts. People giving a shift away often start here, so every upcoming shift opens its details.
  S['ME'] = {name:'ME · Me', render: () => phone({time:'6:15', title:'Me', tab:'Me', gap:20,
    body: C.group([{icon:'user', title:'John Doe', meta:'Cashier/Barista · Cafe Workplace', strong:true, id:'me-profile'}]) +
      C.section('MY UPCOMING SHIFTS',
        C.stateCard('Soon','Mine',{initials:'29', name:'Tue, Sep 29 · today', meta:'Starts in 45 min · 8h', time:'7:00 – 3:00', id:'me-shift-tue'}, {go:'SD-Tue'}) +
        C.stateCard('Planned','Mine',{initials:'2', name:'Fri, Oct 2', meta:'Changed by Alex · 6h', time:'12:00 – 6:00', id:'me-shift-fri'}, {go:'SD-Fri'}) +
        C.stateCard('Planned','Mine',{initials:'3', name:'Sat, Oct 3', meta:'Cashier/Barista · 6h', time:'9:00 – 3:00', id:'me-shift-sat'}, {go:'SD-Sat'})) +
      C.section('MY SHIFT ACTIONS', C.group([
        {icon:'swap', title:'Give away a shift', meta:'Post one of your shifts to the team', chev:true, link:{go:'GA0'}, id:'me-give-away'},
        {icon:'cal', title:'Request time off', chev:true, link:{dead:'me-time-off'}, id:'me-time-off'},
        {icon:'clock', title:'Availability', meta:'When you can work', chev:true, link:{dead:'me-availability'}, id:'me-availability'}])) +
      C.section('THIS WEEK', C.group([
        {icon:'clock', title:'Hours worked', meta:'Sep 27 – Oct 3 · 26 hr scheduled', trail:'6 hr 6 min', trailSt:'body', trailC:'ink', chev:true, link:{go:'ER'}, id:'me-hours'},
        {icon:'dollar', title:'Estimated earnings', meta:'Wages + tips so far', trail:'$131.20', trailSt:'bodys', trailC:'ink', chev:true, link:{go:'ER'}, id:'me-earnings'}]))})};
  S['GA0'] = {name:'GA0 · Pick a shift to give away', render: () => phone({time:'6:15', header:'Give away a shift', tab:'Me',
    body: C.section('WHICH SHIFT?',
        C.selRow('Tue, Sep 29 · 7:00 AM – 3:00 PM', 'Starts in under 24 hours. Ask Alex directly.', false, {dead:'ga0-tue'}) +
        C.selRow('Fri, Oct 2 · 12:00 – 6:00 PM', 'Cashier/Barista · 6h', false, {dead:'ga0-fri'}) +
        C.selRow('Sat, Oct 3 · 9:00 AM – 3:00 PM', 'Cashier/Barista · 6h', false, {go:'SD-Sat', id:'ga0-sat'})) +
      C.t('You keep the shift until Alex approves a teammate.','caption','sec')})};
  S['TM'] = {name:'TM · Team', render: () => phone({time:'6:15', title:'Team', tab:'Team', gap:20,
    body: C.section('WORKING TODAY · TUE, SEP 29',
        C.stateCard('Soon','Mine',{initials:'JD', name:'John D.', meta:'Cashier/Barista · 8h', time:'7:00 – 3:00', id:'team-john'}, {go:'SD-Tue'}) +
        C.stateCard('Soon','Theirs',{initials:'TB', name:'Team Member B', meta:'Cashier/Barista · 6h', time:'7:00 – 1:00', id:'team-tb'}) +
        C.stateCard('Upcoming','Theirs',{initials:'TD', name:'Team Member D', meta:'Expediter/Prep · 5h', time:'11:00 – 4:00', id:'team-td'})) +
      C.section('MANAGER', C.group([{icon:'user', title:'Alex', meta:'Manager · approves shifts and extra time', trail:'Message', trailC:'sec', link:{dead:'team-message-alex'}, id:'team-alex'}])) +
      C.section('EVERYONE AT CAFE WORKPLACE', C.group([
        {icon:'user', title:'Team Member A', meta:'Expediter/Prep', chev:true, link:{dead:'team-member'}, id:'team-ta'},
        {icon:'user', title:'Team Member B', meta:'Cashier/Barista', chev:true, link:{dead:'team-member'}, id:'team-tb-row'},
        {icon:'user', title:'Team Member C', meta:'Cashier/Barista', chev:true, link:{dead:'team-member'}, id:'team-tc'},
        {icon:'user', title:'Team Member D', meta:'Expediter/Prep', chev:true, link:{dead:'team-member'}, id:'team-td-row'}]))})};
  S['MO'] = {name:'MO · More', render: () => phone({time:'6:15', title:'More', tab:'More', gap:20,
    body: C.group([
        {icon:'bell', title:'Inbox', meta:'Shift changes and open shifts', trail:'2 new', trailC:'ink', chev:true, link:{go:'IN'}, id:'more-inbox'},
        {icon:'dollar', title:'Earnings', meta:'This week · $131.20 so far', chev:true, link:{go:'ER'}, id:'more-earnings'},
        {icon:'cal', title:'Time off', chev:true, link:{dead:'more-time-off'}, id:'more-time-off'},
        {icon:'msg', title:'Messages', chev:true, link:{dead:'more-messages'}, id:'more-messages'}]) +
      C.group([
        {icon:'lock', title:'Settings', chev:true, link:{dead:'more-settings'}, id:'more-settings'},
        {icon:'alert', title:'Help', chev:true, link:{dead:'more-help'}, id:'more-help'},
        {icon:'back', title:'Log out', link:{dead:'more-logout'}, id:'more-logout'}])})};

  // ---------- Earnings ----------
  S['ER'] = {name:'ER · Earnings', render: () => phone({time:'6:15', header:'Earnings',
    body: C.hero({title:'$131.20', sub:'Estimated so far · wages + tips', label:'THIS WEEK · SEP 27 – OCT 3', fg:'sec', bg:'surface', icon:'dollar', stats:[['WORKED','6 h 6 m'],['SCHEDULED','26 h']]}) +
      C.section('BY SHIFT', `<div class="card grp">${[
        [{title:'Sun, Sep 27', meta:'Worked 6 h 6 m · $109.80 + $21.40 tips', trail:'$131.20', trailSt:'bodys', trailC:'ink', chev:true}, 'SD-Sun'],
        [{title:'Tue, Sep 29 · today', meta:'7:00 AM – 3:00 PM · 8 h planned', trail:'~$144.00', chev:true}, 'SD-Tue'],
        [{title:'Fri, Oct 2', meta:'12:00 – 6:00 PM · 6 h planned', trail:'~$108.00', chev:true}, 'SD-Fri'],
        [{title:'Sat, Oct 3', meta:'9:00 AM – 3:00 PM · 6 h planned', trail:'~$108.00', chev:true}, 'SD-Sat']
      ].map(([r, to]) => C.row(Object.assign(r, {link:{go:to}, id:'earn-' + to.toLowerCase()}))).join('')}</div>`) +
      C.t('Planned shifts are estimates and don’t include tips. Final pay is on your paycheck.','caption','sec')})};

  Proto.register('teams', {
    name: 'Square Team app (phone)',
    device: {w:393, h:852, kind:'phone'},
    unavailable: {bottom: 100, skip: ['disabled-btn', 'seg-everyone']},
    cls: 'teams',
    actions: { day: (st, day, ctx) => { if (ctx.player._sched) ctx.player._sched.goDay(day, true); return false; } },
    start: HUB,
    screens: S,
    // Starting points, same as the Figma prototype's flow list
    // Free roam (explore.html): pick a moment of the day or a place in the app and click around freely.
    freeRoam: [
      {group:'Moments of the shift (Home)', items:[
        {start:'A',  title:'Night before', time:'Mon 8:00 PM', desc:'Next shift tomorrow at 7:00 AM (planned, lavender).'},
        {start:'B',  title:'Shift coming up', time:'Tue 6:15 AM', desc:'Starts in 45 min, clock-in not open yet (soon, light blue).'},
        {start:'C',  title:'Ready to clock in', time:'Tue 6:56 AM', desc:'Clock-in is open. Clock in and see the confirmation.'},
        {start:'D',  title:'On an active shift', time:'Tue 10:58 AM', desc:'On shift now (solid blue), paid break due. Start your break.'},
        {start:'E',  title:'On a paid break', time:'Tue 11:02 AM', desc:'Break timer running. End your break.'},
        {start:'D2', title:'Back from break', time:'Tue 11:13 AM', desc:'Break done, shift continues.'},
        {start:'F',  title:'Shift ending', time:'Tue 2:58 PM', desc:'Ends in 2 min. Clock out on time.'},
        {start:'G',  title:'Running late', time:'Tue 3:12 PM', desc:'Past scheduled end (amber). Clock out; Alex approves the extra 12 min.'},
        {start:'F3', title:'Just clocked out', time:'Tue 2:58 PM', desc:'Shift done (green), earnings updated.'}]},
      {group:'Schedule and shift changes', items:[
        {start:'S-Tue', title:'This week’s schedule', time:'Tue 6:15 AM', desc:'Scroll the week; the day highlight follows.'},
        {start:'IN',  title:'Inbox', time:'Tue 6:15 AM', desc:'An open shift and a changed shift from Alex.'},
        {start:'OS1', title:'Open shift to pick up', time:'Tue 6:15 AM', desc:'Thursday 4–10 PM, dashed outline. Claim it.'},
        {start:'OS2', title:'Shift you requested', time:'Tue 6:16 AM', desc:'Waiting for Alex to approve.'},
        {start:'CH',  title:'Your shift was changed', time:'Tue 6:15 AM', desc:'Friday moved to 12:00–6:00 PM by Alex.'},
        {start:'SD-Sat', title:'Give away a shift', time:'Tue 6:15 AM', desc:'Saturday’s details, with Give away shift.'},
        {start:'GA2', title:'Shift being given away', time:'Tue 6:17 AM', desc:'Still yours until Alex approves a teammate.'}]},
      {group:'Tabs and pay', items:[
        {start:'ME', title:'Me', time:'Tue 6:15 AM', desc:'Your shifts, shift actions and this week.'},
        {start:'TM', title:'Team', time:'Tue 6:15 AM', desc:'Who’s working today and who’s on the team.'},
        {start:'MO', title:'More', time:'Tue 6:15 AM', desc:'Inbox, earnings, settings.'},
        {start:'ER', title:'Earnings', time:'Tue 6:15 AM', desc:'This week by shift.'}]}
    ],
    startingPoints: {A:'Night before (Mon 8:00 PM)', B:'Before shift (Tue 6:15 AM)', C:'Ready to clock in (6:56 AM)', D:'On shift, break due (10:58 AM)', E:'On break (11:02 AM)', F:'Time to clock out (2:58 PM)', G:'Past scheduled end (3:12 PM)'}
  });
})();
