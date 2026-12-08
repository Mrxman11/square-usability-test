/* Time & Ownership phone components (HTML versions of the Figma components).
   Every function returns an HTML string. Links: pass {go:'screenId'} / {back:true} / {act:'name'} / {dead:'id'}. */
(function(){
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const L = l => !l ? '' : l.go ? ` data-go="${l.go}"${l.id?` data-id="${esc(l.id)}"`:''}` : l.back ? ' data-back' : l.act ? ` data-act="${l.act}"${l.arg?` data-arg="${esc(l.arg)}"`:''}${l.id?` data-id="${esc(l.id)}"`:''}` : l.dead ? ` data-dead="${esc(l.dead)}"` : '';
  const t = (txt, style, color, extra) => `<div class="t-${style} ${color?'c-'+color:''} ${extra||''}">${esc(txt)}</div>`;
  const span = (txt, style, color) => `<span class="t-${style} ${color?'c-'+color:''}">${esc(txt)}</span>`;

  const STATUS_RIGHT = `<svg width="73" height="17" viewBox="288 21.5 73 17" fill="none"><rect x="288" y="31.75" width="3" height="4" rx="1" fill="#1A1A1A"/><rect x="293" y="29.25" width="3" height="6.5" rx="1" fill="#1A1A1A"/><rect x="298" y="26.75" width="3" height="9" rx="1" fill="#DAD8D3"/><rect x="303" y="24.25" width="3" height="11.5" rx="1" fill="#DAD8D3"/><path d="M314.125 28.229a9.24 9.24 0 0 1 12.75 0M316.25 30.708a6.2 6.2 0 0 1 8.5 0M318.375 33.187a2.84 2.84 0 0 1 4.25 0" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" stroke="#1A1A1A"/><circle cx="320.5" cy="35.31" r=".71" fill="#1A1A1A"/><rect x="335.5" y="24" width="25" height="12" rx="3.5" stroke="#DAD8D3"/><rect x="337" y="25.5" width="10" height="9" rx="2" fill="#FFCC00"/></svg>`;

  const C = {
    esc, L, t, span,
    statusBar: time => `<div class="sb"><div class="tm">${esc(time)}${Icon('bellSlash',16,'#1a1a1a')}</div>${STATUS_RIGHT}</div>`,
    tabBar(active, links){
      const tabs = [['Home','home'],['Schedule','schedule'],['Me','me'],['Team','team'],['More','more']];
      return `<div class="tb"><div class="tabs">${tabs.map(([n,ic]) => `<div class="tab ${n===active?'on':''}"${L(links[n] || {dead:'tab-'+n.toLowerCase()})} data-id="tab-${n.toLowerCase()}" aria-label="${n} tab"><div class="ind">${Icon(ic,24)}</div><div class="lb">${n}</div></div>`).join('')}</div></div>`;
    },
    header: title => `<div class="hdr"><div class="side"><div class="backbtn" data-back data-id="back" aria-label="Back">${Icon('back',24)}</div></div><div class="ttl t-heading">${esc(title)}</div><div class="side"></div></div>`,
    titleRow: (title, right) => `<div class="trow"><div class="ttl t-title">${esc(title)}</div>${right||''}</div>`,
    content: (inner, gap) => `<div class="scroll"><div class="content ${gap===20?'g20':''}">${inner}</div></div>`,
    actionBar: inner => `<div class="abar">${inner}</div>`,
    bell: (count, link) => `<div class="bellbtn"${L(link)} data-id="inbox-bell" aria-label="Inbox">${Icon('bell',20)}${count?`<div class="badge t-tag">${count}</div>`:''}</div>`,
    tagYou: () => `<span class="tag tag-you t-tag">YOU</span>`,
    tagOpen: () => `<span class="tag tag-open t-tag">OPEN</span>`,
    tagReq: () => `<span class="tag tag-req t-tag">REQUESTED</span>`,
    btn: (label, primary, link) => `<div class="btn ${primary?'btn-p':'btn-s'}"${L(link)} aria-label="${esc(label)}">${esc(label)}</div>`,
    btnDisabled: label => `<div class="btn btn-d" data-dead="disabled-btn">${esc(label)}</div>`,
    section: (label, inner, color) => `<div class="sect">${t(label,'label',color||'sec')}${inner}</div>`,
    circ: (ic, bg, color) => `<div class="ico" style="background:var(--${bg||'canvas'})">${Icon(ic,18,`var(--${color||'ink'})`)}</div>`,
    row(o){
      return `<div class="lrow"${L(o.link)} ${o.id?`data-id="${esc(o.id)}"`:''}>${o.icon?C.circ(o.icon,o.iconBg,o.iconC):''}<div class="tx">${t(o.title,o.strong?'bodys':'body','ink')}${o.meta?t(o.meta,'caption',o.metaC||'sec'):''}</div>${o.trail?`<div class="t-${o.trailSt||'caption'} c-${o.trailC||'sec'} nowrap">${esc(o.trail)}</div>`:''}${o.chev?Icon('chevR',18,'var(--sec)'):''}</div>`;
    },
    group: rows => `<div class="card grp">${rows.map(C.row).join('')}</div>`,
    kv: (label, value, strong) => `<div class="kv">${t(label, strong?'bodys':'body','ink')}<div class="t-${strong?'bodys':'body'} c-${strong?'ink':'sec'} nowrap">${esc(value)}</div></div>`,
    kvCard: rows => `<div class="card grp" style="gap:0">${rows.map(r => C.kv(r[0], r[1], r[2])).join('')}</div>`,
    hero(o){
      const line = o.line ? ' line-' + o.line : '';
      const stats = o.stats ? `<div class="stats">${o.stats.map(s => `<div>${t(s[0],'label','sec')}<div class="t-${s[2]||'bodys'} c-${s[3]||'ink'}" ${s[4]?'style="text-decoration:line-through"':''}>${esc(s[1])}</div></div>`).join('')}</div>` : '';
      return `<div class="card hero${line}" style="background:var(--${o.bg||'surface'})">
        <div class="top">${Icon(o.icon||'clock',18,`var(--${o.fg})`)}<div class="lbl t-label" style="color:var(--${o.fg})">${esc(o.label)}</div>${o.tag||''}</div>
        <div class="tb2">${t(o.title,'title','ink')}${t(o.sub,'body','sec')}</div>${stats}${o.note?`<div class="t-caption" style="color:var(--${o.fg})">${esc(o.note)}</div>`:''}</div>`;
    },
    // Time Clock Hero — variants None / Planned / Soon / Now / Late
    timeClock(state, x, link){
      const L2 = L(link);
      if (state === 'Planned') return `<div class="tch" style="background:var(--plan-bg)"${L2} data-id="time-clock-hero">
        <div class="top"><div class="st">${Icon('clock',18,'var(--plan-fg)')}${span(x.label,'label','plan')}</div>${span(x.trail,'caption','sec')}</div>
        ${t(x.timer,'display','ink')}
        <div class="times">${span(x.start,'caption','sec')}${span(x.end,'caption','sec')}</div></div>`;
      if (state === 'Soon') return `<div class="tch" style="background:var(--soon-bg)"${L2} data-id="time-clock-hero">
        <div class="top"><div class="st">${Icon('clock',18,'var(--soon-fg)')}${span(x.label,'label','soon')}</div>${span(x.trail,'caption','sec')}</div>
        ${t(x.timer,'display','ink')}
        <div class="bar"><i style="width:77.9%;background:var(--soon-fg);border-radius:999px 0 0 999px"></i><i style="flex:1;background:var(--now-track);border-radius:0 999px 999px 0"></i></div>
        <div class="times">${span(x.start,'caption','sec')}${span(x.end,'caption','sec')}</div>
        ${x.note?t(x.note,'caption','soon'):''}</div>`;
      if (state === 'Now') return `<div class="tch" style="background:var(--now-solid)"${L2} data-id="time-clock-hero">
        <div class="top"><div class="st"><span class="live-dot"></span>${span(x.label,'label','inv')}</div>${span(x.trail,'caption','inv')}</div>
        ${t(x.timer,'display','inv')}
        <div class="bar" style="border-radius:999px;overflow:hidden"><i style="width:${x.pct||56}%;background:#fff"></i><i style="flex:1;background:rgba(255,255,255,.28)"></i></div>
        <div class="times">${span(x.start,'caption','inv')}${span(x.end,'caption','inv')}</div></div>`;
      if (state === 'Late') return `<div class="tch" style="background:var(--late-bg)"${L2} data-id="time-clock-hero">
        <div class="top" style="min-height:22px"><div class="st">${Icon('clock',18,'var(--late-fg)')}${span(x.label,'label','late')}</div>${span(x.trail,'bodys','late')}</div>
        ${t(x.timer,'display','ink')}
        <div class="bar" style="gap:3px"><i style="width:294px;background:var(--past-bar);border-radius:999px 0 0 999px"></i><i style="flex:1;background:var(--late-bar);border-radius:0 999px 999px 0"></i></div>
        <div class="times">${span(x.start,'caption','sec')}${span(x.end,'caption','sec')}</div>
        ${x.note?t(x.note,'caption','late'):''}</div>`;
      return `<div class="tch" style="background:var(--surface)"><div class="st">${Icon('calendar',18,'var(--sec)')}${span(x.label,'label','sec')}</div>${t(x.timer,'title','ink')}${t(x.note,'body','sec')}</div>`;
    },
    // State Card — Time × Owner
    stateCard(time, owner, x, link){
      const bg = {Past:'surface',Planned:'plan-bg',Upcoming:'surface',Soon:'soon-bg',Now:'now-bg',Late:'late-bg'}[time];
      const metaC = {Past:'past',Planned:'plan',Upcoming:'up',Soon:'soon',Now:'now',Late:'late'}[time];
      const ink = time === 'Past' ? 'past' : 'ink';
      const line = owner === 'Mine' ? ' line-mine' : owner === 'Open' ? ' line-open' : '';
      const tag = time === 'Planned' ? (owner === 'Mine' ? C.tagYou() : owner === 'Open' ? C.tagOpen() : '') : '';
      const av = owner === 'Open' ? `<div class="av open t-bodys">+</div>` : `<div class="av t-bodys c-${ink}">${esc(x.initials)}</div>`;
      const right = owner === 'Open' ? `<div class="claim">Claim</div>` : `<div class="t-bodys c-${ink} nowrap">${esc(x.time)}</div>`;
      return `<div class="sc${line}" style="background:var(--${bg})"${L(link)} data-id="${esc(x.id || ('card-' + owner.toLowerCase()))}">
        <div class="r">${av}<div class="tx"><div class="nm">${span(x.name,'bodys',ink)}${tag}</div>${t(x.meta,'caption',metaC)}</div>${right}</div></div>`;
    },
    // Timeline Row — Past / Soon / Upcoming / Late
    timeline(state, title, meta, trail){
      const s = {
        Past:{bg:'transparent',ib:'canvas',ic:'tick',icc:'past-fg',ts:'body',tc:'past',mc:'past',trs:'label',trc:'past'},
        Soon:{bg:'var(--soon-bg)',ib:'surface',ic:'cup',icc:'soon-fg',ts:'bodys',tc:'ink',mc:'soon',trs:'label',trc:'soon'},
        Upcoming:{bg:'transparent',ib:'canvas',ic:'clock',icc:'ink',ts:'body',tc:'ink',mc:'sec',trs:'caption',trc:'up'},
        Late:{bg:'var(--late-bg)',ib:'surface',ic:'clock',icc:'late-fg',ts:'bodys',tc:'ink',mc:'late',trs:'label',trc:'late'}
      }[state];
      return `<div class="tl" style="background:${s.bg}"><div class="ico" style="background:var(--${s.ib})">${Icon(s.ic,18,`var(--${s.icc})`)}</div><div class="tx">${t(title,s.ts,s.tc)}${t(meta,'caption',s.mc)}</div>${trail?`<div class="t-${s.trs} c-${s.trc} nowrap">${esc(trail)}</div>`:''}</div>`;
    },
    timelineCard: rows => `<div class="card grp">${rows.map(r => C.timeline(...r)).join('')}</div>`,
    // Week strip: each day card carries the T&O rules for John's shift that day.
    // Fill = time (Past white, Soon light blue, Planned white (no color), none = no shift), line = ownership (solid = mine, dashed = open).
    // The sliding bar underneath shows which day the list below is scrolled to.
    weekStrip(days, selected){
      const idx = Math.max(0, days.findIndex(d => d.key === selected));
      const FILL = {Past:'var(--surface)', Soon:'var(--soon-bg)', Planned:'var(--plan-bg)'};
      return `<div class="wk">${days.map((d, i) => {
        const sel = i === idx, line = d.m === 'Mine' ? ' line-mine' : d.m === 'Open' ? ' line-open' : ' none';
        return `<div class="wd${line}${sel?' sel':''}" style="background:${FILL[d.t] || 'transparent'}" data-act="day" data-arg="${esc(d.key)}" data-id="day-${d.d.toLowerCase()}" aria-label="${esc(d.aria || d.d)}">${span(d.d,'tag',sel?'ink':'sec')}${span(d.n,'bodys','ink')}</div>`;
      }).join('')}<div class="wkind" style="transform:translateX(calc(${idx} * (100% + 4px)))"></div></div>`;
    },
    seg: sel => `<div class="seg"><div class="${sel==='Mine'?'on':''}" data-dead="seg-mine">${span('Mine', sel==='Mine'?'bodys':'body', sel==='Mine'?'ink':'sec')}</div><div class="${sel==='Everyone'?'on':''}" data-dead="seg-everyone">${span('Everyone', sel==='Everyone'?'bodys':'body', sel==='Everyone'?'ink':'sec')}</div></div>`,
    nextCard: (x, link) => `<div class="nxt"${L(link)} data-id="next-card"><div class="dchip">${span(x.day,'tag','plan')}${span(x.date,'bodys','plan')}</div><div class="tx">${t(x.label,'label','plan')}${t(x.time,'bodys','ink')}${t(x.meta,'caption','ink','ell')}</div>${Icon('chev',20,'var(--plan-fg)')}</div>`,
    statusLine: (txt, ic, icColor, txtColor) => `<div class="stline">${Icon(ic||'checkCircle',18,`var(--${icColor||'done-icon'})`)}<div class="t-caption grow" style="color:var(--${txtColor||'done-fg'})">${esc(txt)}</div></div>`,
    selRow: (title, meta, on, link) => `<div class="sel-row ${on?'on':''}"${L(link || {dead:'option'})}><div class="tx">${t(title,on?'bodys':'body','ink')}${meta?t(meta,'caption','sec'):''}</div>${on?Icon('check',20,'var(--ink)'):''}</div>`,
    notice: o => `<div class="card notice"${L(o.link)} data-id="${esc(o.id||'notice')}"><div class="hd">${C.circ(o.icon,'plan-bg','plan-fg')}<div class="tx">${t(o.kicker,'label','plan')}${t(o.title,'bodys','ink')}${t(o.meta,'caption','sec')}</div><div class="when">${span(o.when,'caption','sec')}<div class="unread"></div></div></div>${o.extra||''}</div>`,
    miniOpen: (title, meta) => `<div class="mini"><div class="tx"><div class="row" style="gap:8px">${span(title,'bodys','ink')}${C.tagOpen()}</div>${t(meta,'caption','plan')}</div>${Icon('chev',18,'var(--plan-fg)')}</div>`
  };
  window.TO = C;
})();
