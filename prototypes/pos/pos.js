/* Square Register (POS) prototype — John Doe at Cafe Workplace, Register 1, Tue Sep 29, 2026.
   This prototype keeps state (passcode, cart, item options, payment), so participants can really ring up an order.
   Scenarios (set by the study): checkout · interrupt · declined · clockout */
(function(){
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const t = (txt, st, c, extra) => `<div class="t-${st} ${c?'c-'+c:''} ${extra||''}">${esc(txt)}</div>`;
  const sp = (txt, st, c) => `<span class="t-${st} ${c?'c-'+c:''}">${esc(txt)}</span>`;
  const money = c => '$' + (c / 100).toFixed(2);
  const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const TAX = 0.08875;
  const USER = {name:'John Doe', first:'John', initials:'JD'};

  // ---------- Catalog (Favorites grid, same order as Figma) ----------
  const GREY = '#8a8a8a', BROWN = GREY; // category colors set to grey: participants read them as status colors
  const MILK = [['Black',0],['Whole Milk',0],['Skim',0],['Half & Half',0],['Oat',50],['Almond',50],['Pistachio',50],['Soy',50],['Coconut',50],['Koji Oat',50],['Pumpkin Oat',50]];
  const D = (name, sizes, color) => ({name, sizes, milk:true, color: color || GREY});
  const F = (name, price, color) => ({name, price, color: color || GREY});
  const TILES = [
    D('Drip Coffee', [['12 oz',375],['16 oz',425]], BROWN), D('Latte', [['12 oz',450],['16 oz',525]]), D('Cortado', [['8 oz',400]]),
    D('Mocha Latte', [['12 oz',500],['16 oz',575]]), D('Cappuccino', [['12 oz',450],['16 oz',525]]), D('Americano', [['12 oz',350],['16 oz',400]]),
    D('Cold Brew', [['16 oz',450],['20 oz',500]]), D('Iced Coffee', [['16 oz',400],['20 oz',450]]), D('Red Eye', [['12 oz',450],['16 oz',500]]),
    D('Matcha Latte', [['12 oz',525],['16 oz',600]]), D('Iced Tea', [['16 oz',350],['20 oz',400]]), {empty:true},
    D('Hot Tea', [['12 oz',325]]), D('Espresso', [['Double',325]]), D('Chai Latte', [['12 oz',475],['16 oz',550]]),
    D('Hot Chocolate', [['12 oz',400],['16 oz',475]]), D('Macchiato', [['Double',425]]), D('Flat White', [['8 oz',475]]),
    F('Yogurt & Maple Granola', 650), F('Croissant', 425), F('Banana', 100),
    {name:'Grab & Go', folder:true}, F('Blueberry Scone', 395), F('Overnight Oats', 600),
    {name:'Bakery', folder:true, color:BROWN}, {name:'Seasonal Specials', folder:true}, F('Saratoga Still', 300)
  ];
  const byName = n => TILES.find(x => x.name === n);

  function lineTotal(l){ return (l.base + l.milkPrice) * l.qty; }
  function sums(cart){
    const sub = cart.items.reduce((a, l) => a + lineTotal(l), 0);
    const tax = Math.round(sub * TAX);
    return {sub, tax, total: sub + tax};
  }
  function elapsed(ms){ const s = Math.max(0, Math.floor((Date.now() - ms) / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
  function makeLine(name, size, milk, qty){
    const it = byName(name); const sz = it.sizes ? it.sizes.find(s => s[0] === size) : null; const mk = milk ? MILK.find(m => m[0] === milk) : null;
    return {name, size: sz ? sz[0] : null, milk: mk ? mk[0] : null, base: sz ? sz[1] : it.price, milkPrice: mk ? mk[1] : 0, qty: qty || 1};
  }

  // ---------- Shared chrome ----------
  const statusBar = s => `<div class="psb"><div class="tm">${esc(s.time)}</div>${Icon('drawer',18,'#fff')}${Icon('display',18,'#fff')}${Icon('chevDown',18,'#fff')}${Icon('wifi',18,'#fff')}</div>`;
  const tabBar = () => `<div class="ptab">
    <div class="t on" data-dead="tab-checkout">${Icon('grid',24)}${sp('Checkout','bodys','ink')}</div>
    <div class="t" data-dead="tab-transactions">${Icon('arrows',24)}${sp('Transactions','body','sec')}</div>
    <div class="t" data-dead="tab-orders">${Icon('receipt',24)}<span class="cnt">99+</span>${sp('Orders','body','sec')}</div>
    <div class="t" data-dead="tab-notifications">${Icon('bell',24)}<span class="cnt">4</span>${sp('Notifications','body','sec')}</div>
    <div class="t" data-dead="tab-more">${Icon('more',24)}${sp('More','body','sec')}</div>
    <div class="sp"></div><div data-act="logout" data-id="log-out" style="text-decoration:underline">${sp('Log out ' + USER.initials,'body','ink')}</div></div>`;
  const rail = () => `<div class="rail"><div class="it" data-dead="rail-keypad">${sp('Keypad','body','ink')}</div><div class="it" data-dead="rail-library">${sp('Library','body','ink')}</div><div class="it on">${sp('Favorites','bodys','ink')}</div><div style="padding:12px 0 0 16px">${sp('•••','heading','sec')}</div></div>`;
  const grid = () => `<div class="grid">${TILES.map(x => x.empty ? `<div class="tile empty"></div>` :
    `<div class="tile" ${x.folder ? `data-dead="folder-${slug(x.name)}"` : `data-act="tile" data-arg="${esc(x.name)}"`} data-id="tile-${slug(x.name)}"><span class="acc" style="background:${x.color || GREY}"></span><div class="nm t-bodys ell">${esc(x.name)}</div>${x.folder ? Icon('chevR',18,'var(--sec)') : ''}</div>`).join('')}</div>`;

  function cartPane(s, locked){
    const c = s.cart, n = c.items.reduce((a, l) => a + l.qty, 0), z = sums(c);
    const mine = n > 0;
    const title = mine ? `Current sale (${n})` : 'No sale';
    const head = `<div class="ch"><div style="width:24px"></div><div class="tt"><div class="row" style="gap:8px">${sp(title,'medium','ink')}${mine?'<span class="tag-you t-tag" style="background:var(--mine);color:#fff;border-radius:999px;padding:1px 7px">YOU</span>':''}</div>${mine?`<div class="t-label" style="color:var(--now-fg)">IN PROGRESS · ${elapsed(c.startedAt)}</div>`:''}</div><div class="t-heading ${locked?'c-dis':'c-ink'}" data-dead="cart-more" style="width:27px">•••</div></div>`;
    const lines = c.items.map((l, i) => {
      const sel = !locked && s.selLine === i;
      const mods = [l.size, l.milk && l.milk !== 'Black' ? l.milk + (l.milk.includes('Milk') ? '' : ' milk') : (l.milk === 'Black' ? 'Black' : null)].filter(Boolean).join(' · ');
      return `<div class="line ${sel?'sel':''}" ${locked ? '' : `data-act="lineTap" data-arg="${i}"`} data-id="cart-line"><div class="r1">${sp(l.qty + ' × ' + l.name,'bodys',locked?'sec':'ink')}${sp(money(lineTotal(l)),'bodys',locked?'sec':'ink')}</div>${mods?t(mods,'caption','sec'):''}${sel?`<div class="rm" data-act="removeLine" data-arg="${i}" data-id="remove-line">Remove</div>`:''}</div>`;
    }).join('');
    const totals = locked ? `<div class="row" style="justify-content:space-between;height:56px">${sp('Total','bodys','ink')}${sp(money(z.total),'stat','ink')}</div>` :
      `<div class="tots"><div class="r">${sp('Subtotal','body','sec')}${sp(money(z.sub),'body','sec')}</div><div class="r">${sp('Tax','body','sec')}${sp(money(z.tax),'body','sec')}</div><div class="r">${sp('Total','bodys','ink')}${sp(money(z.total),'stat','ink')}</div></div>`;
    return `<div class="${locked?'order':'cart'} ${mine && !locked ? 'mine' : ''}">${head}
      <div class="ful" ${locked?'':'data-dead="fulfillment"'}>${sp(c.fulfillment,'body','ink')}</div>
      <div class="cust" data-dead="add-customer">${Icon('personAdd',24)}<div class="grow t-body">Add customer</div>${Icon('chevR',24,'var(--sec)')}</div>
      ${locked?`<div class="lock">${Icon('lock',18,'var(--sec)')}${t('Items are locked while payment is in progress. You can still add a customer or switch For Here / To Go.','caption','sec')}</div>`:''}
      <div class="lines">${lines}${c.items.length || locked ? `<div class="adddisc" ${locked?'':'data-dead="add-discount"'}>${sp('Add discount','body',locked?'dis':'ink')}</div>` : ''}</div>
      <div class="foot">${totals}${locked ? '' : `<div class="charge ${mine?'':'off'}" ${mine ? 'data-act="charge"' : 'data-dead="charge-empty"'} data-id="charge">Charge ${money(z.total)}</div>`}</div></div>`;
  }
  const register = s => statusBar(s) + `<div class="body">${rail()}${grid()}${cartPane(s)}</div>` + tabBar();

  // ---------- Screens ----------
  const S = {};
  S.login = {name:'Log in', render: s => statusBar(s) +
    `<div class="hdr"><div class="side"></div><div class="ttl t-medium">Log in</div><div class="side r"><div class="pill ${s.mode==='clock'?'s':'p'}" data-act="viewClock" data-id="view-time-clock">View time clock</div></div></div>
     <div class="center"><div class="pad">${t(s.mode==='clock'?'Enter passcode to open your time clock':'Enter passcode', 'title','ink','center')}
       <div class="dots">${[0,1,2,3].map(i => `<i class="${i < s.passcode.length ? 'on' : ''}"></i>`).join('')}</div>
       <div class="keys">${['1','2','3','4','5','6','7','8','9'].map(k => `<div class="key" data-act="key" data-arg="${k}" data-id="key">${k}</div>`).join('')}<div class="key zero" data-act="key" data-arg="0" data-id="key">0</div><div class="key" data-act="del" data-id="key-delete">${Icon('del',24)}</div></div></div></div>`};

  S.register = {name:'Register', live:true, render: register};

  S.sheet = {name:'Item sheet', live:true, render: s => {
    const sh = s.sheet, it = byName(sh.item);
    const opt = (label, price, on, act, arg, id) => `<div class="popt ${on?'on':''}" data-act="${act}" data-arg="${esc(arg)}" data-id="${id}">${sp((on?'✓  ':'') + label,'bodys','ink')}${price?sp(price,'body','sec'):''}</div>`;
    let body;
    if (sh.tab === 'options'){
      body = `<div class="slbl">${sp('FULFILLMENT METHODS','label','sec')}</div>
        <div class="ogrid">${['For Here','To Go','Delivery','Pick Up'].map(f => opt(f, '', sh.fulfillment === f, 'ful', f, 'opt-' + slug(f))).join('')}</div>
        <div class="slbl">${sp('TAXES','label','sec')}</div>
        <div class="rgrp"><div class="rw"><div class="grow t-body">NY Tax</div>${sp('8.875%','body','sec')}<div class="cb on">${Icon('check',16,'#fff')}</div></div></div>
        <div class="slbl">${sp('DISCOUNTS','label','sec')}</div>
        <div class="rgrp">${[['5% Off Mug Refill','5%'],['Employee Discount','50%'],['GOOGLEREVIEW','10%']].map(d => `<div class="rw" data-dead="discount"><div class="grow t-body">${d[0]}</div>${sp(d[1],'body','sec')}<div class="cb"></div></div>`).join('')}</div>`;
    } else {
      const need = sh.warn && !sh.size;
      body = `<div class="slbl">${sp('DRINK SIZES','label','sec')}<span class="stat ${need?'warn':''}">${sp(need?'CHOOSE 1 TO CONTINUE':'SELECT 1','label',need?'late':'ink')}</span></div>
        <div class="ogrid">${it.sizes.map(z => opt(z[0], money(z[1]), sh.size === z[0], 'size', z[0], 'opt-' + slug(z[0]))).join('')}</div>
        <div class="slbl">${sp('DRIP/TEA MILK','label','sec')}</div>
        <div class="ogrid">${MILK.map(m => opt(m[0], m[1] ? money(m[1]) : '', sh.milk === m[0], 'milk', m[0], 'opt-' + slug(m[0]))).join('')}</div>`;
    }
    return register(s) + `<div class="scrim" data-act="closeSheet" data-id="scrim"></div><div class="psheet">
      <div class="sh"><div class="side"><div class="circ b" data-act="closeSheet" data-id="sheet-close">${Icon('close',24)}</div></div><div class="ttl t-heading">${esc(sh.item)}</div>
        <div class="side r"><div class="qty"><div class="b ${sh.qty>1?'':'c-dis'}" data-act="qty" data-arg="-1" data-id="qty-minus">−</div>${sp(String(sh.qty),'bodys','ink')}<div class="b" data-act="qty" data-arg="1" data-id="qty-plus">+</div></div><div class="done" data-act="done" data-id="sheet-done">Done</div></div></div>
      <div class="chips"><div class="chp ${sh.tab!=='options'?'on':''}" data-act="tab" data-arg="sizes" data-id="chip-drink-sizes">Drink Sizes${sh.size?'':'<span class="req"></span>'}</div><div class="chp" data-act="tab" data-arg="sizes" data-id="chip-milk">Drip/Tea Milk</div><div class="chp" data-dead="chip-modify">Modify</div><div class="chp" data-dead="chip-flavor">Flavor</div><div class="chp" data-dead="chip-note">Note</div><div class="chp ${sh.tab==='options'?'on':''}" data-act="tab" data-arg="options" data-id="chip-options">Options</div></div>
      <div class="sbody">${body}</div></div>`;
  }};

  S.prompt = {name:'Name or ticket prompt', render: s => register(s) + `<div class="scrim"></div>
    <div class="prompt"><div class="sheet-h" style="height:80px;display:flex;align-items:center;padding:0 20px;justify-content:space-between"><div class="circ b" data-act="closePrompt" data-id="prompt-close">${Icon('close',24)}</div><div class="row" style="gap:10px"><div class="btn s" data-act="skip" data-id="prompt-skip">Skip</div><div class="btn p" data-act="next" data-id="prompt-next">Next</div></div></div>
    <div style="padding:0 24px">${t('Enter name or ticket number','title','ink')}</div>
    <div class="field">${t('Name or Ticket Number (visible to customers)','caption','sec')}<input id="ticketInput" type="text" autocomplete="off" value="${esc(s.cart.ticket)}" aria-label="Name or ticket number"></div></div>
    <div class="kbd">${t('Type with your keyboard, or tap Skip','body','sec')}</div>`,
    onEnter: () => setTimeout(() => { const i = document.getElementById('ticketInput'); if (i) i.focus(); }, 50)};

  S.payment = {name:'Payment', render: s => {
    const z = sums(s.cart), dec = s.pay.status === 'declined';
    const amount = dec ?
      `<div class="amount" style="background:var(--err-solid)" data-id="declined-banner"><div class="st">${Icon('alert',18,'#fff')}${sp('CARD DECLINED','label','inv')}</div>${t(money(z.total),'display','inv')}${t('Visa •• 4021 was declined. Nothing was charged.','body','inv')}<div style="opacity:.85">${t('Tap, insert or swipe another card, or choose a different way to pay.','body','inv')}</div></div>` :
      `<div class="amount" style="background:var(--now-bg)"><div class="st"><span style="width:8px;height:8px;border-radius:99px;background:var(--now-bar)"></span>${sp('READER WAITING','label','now')}</div>${t(money(z.total),'display','ink')}${t('Tap, Insert or Swipe to Pay','body','now')}${t('Contactless payment methods are enabled','body','sec')}</div>`;
    const quick = [100,500,1000,2000].filter(c => c >= z.total || c === 100).slice(0, 4);
    return statusBar(s) + `<div class="body"><div class="paypane">
      <div class="top"><div class="circ" data-act="closePay" data-id="pay-close">${Icon('close',24)}</div><div class="t-bodys" data-dead="split-amount">Split Amount</div></div>${amount}
      <div class="col" style="gap:8px"><div class="tender"><div class="grow t-body">Cash</div>${[100,500,1000,2000].map(c => `<div class="qb" data-act="cash" data-arg="${c}" data-id="cash-${c/100}">$${c/100}</div>`).join('')}<div class="qb" data-dead="cash-custom">Custom</div></div>
      ${['Manual card entry','Gift Card','Cash App Pay','Send Payment Link','More'].map(x => `<div class="tender" data-dead="tender-${slug(x)}"><div class="grow t-body">${x}</div>${Icon('chevR',24,'var(--sec)')}</div>`).join('')}</div></div>
      ${cartPane(s, true)}</div>`;
  }, onEnter: (s, ctx) => {
    if (s.pay.status !== 'waiting') return;
    ctx.after(s.pay.declineNext ? 3500 : 6000, () => {
      if (s.pay.declineNext){ s.pay.status = 'declined'; s.pay.declineNext = false; ctx.emit('system', {what:'card_declined'}); ctx.rerender(); }
      else { s.pay.status = 'paid'; s.pay.method = 'card'; ctx.emit('system', {what:'card_approved'}); ctx.go('paid'); }
    });
  }};

  S.paid = {name:'Paid', render: s => {
    const z = sums(s.cart), cash = s.pay.method === 'cash';
    return statusBar(s) + `<div class="hdr"><div class="side"></div><div class="ttl t-medium">Payment complete</div><div class="side"></div></div>
      <div class="center"><div class="ok">${Icon('check',36,'var(--ink)')}</div>
      <div class="col" style="align-items:center;gap:4px">${t('PAID  ·  JUST NOW','label','done')}${t(cash ? 'Change due ' + money(s.pay.tendered - z.total) : money(z.total) + ' paid by card','title','ink')}${t(cash ? money(s.pay.tendered) + ' cash for a ' + money(z.total) + ' sale' : 'Visa •• 7710', 'body','sec')}</div>
      <div class="stack"><div class="btn p" data-act="newSale" data-id="new-sale">New sale</div><div class="btn s" data-dead="print-receipt">Print receipt</div></div></div>`;
  }};

  // Time clock: one screen that follows the shift through T&O time states.
  // out (before shift, Soon) → on (Now, solid blue) → break (Now, paid break) → past scheduled end (Late, amber) → clocked out.
  const addMin = (time, m) => { const [, h, mi, ap] = time.match(/(\d+):(\d+) (AM|PM)/); let t = (+h % 12 + (ap === 'PM' ? 12 : 0)) * 60 + +mi + m; const H24 = Math.floor(t / 60) % 24; return `${H24 % 12 || 12}:${String(t % 60).padStart(2,'0')} ${H24 < 12 ? 'AM' : 'PM'}`; };
  const hms = secs => [Math.floor(secs / 3600), Math.floor(secs % 3600 / 60), secs % 60].map(n => String(n).padStart(2,'0')).join(':');
  const workedSecs = s => s.clock.baseSecs + (s.clock.status === 'on' ? Math.floor((Date.now() - s.clock.since) / 1000) : 0);
  S.clock = {name:'Time clock', live:true, render: s => {
    const c = s.clock, head = statusBar(s) + `<div class="hdr"><div class="side"><div class="circ" data-act="closeClock" data-id="clock-close">${Icon('close',24)}</div></div><div class="ttl t-medium">${USER.name}</div><div class="side"></div></div>`;
    const card = (bg, ink, inner) => `<div class="hcard" style="background:var(--${bg})"><div class="avatar t-heading c-sec">${USER.initials}</div>${inner}</div>`;
    const status = (ic, color, txt) => `<div class="row" style="gap:8px">${Icon(ic,18,`var(--${color === 'inv' ? 'inv' : color + '-fg'})`)}${sp(txt,'label',color)}</div>`;
    let hero, acts, note = '';
    if (c.status === 'out'){
      hero = card('soon-bg','ink', `<div class="t-display">7:00 AM</div>${status('clock','soon','STARTS IN 4 MIN  ·  CLOCK IN IS OPEN')}${t('Scheduled 7:00 AM – 3:00 PM · Cashier/Barista','caption','sec')}`);
      acts = `<div class="btn p" data-act="clockIn" data-id="clock-in">Clock in</div>`;
    } else if (c.status === 'break'){
      const b = Math.floor((Date.now() - c.breakSince) / 1000), left = Math.max(0, 15 * 60 - b);
      hero = card('now-bg','ink', `<div class="t-display" style="font-variant-numeric:tabular-nums">${hms(b).slice(3)}</div>${status('cup','now','ON PAID BREAK  ·  ' + Math.ceil(left / 60) + ' MIN LEFT')}${t('Started ' + c.breakLabel + ' · back by ' + c.backBy,'caption','sec')}`);
      acts = `<div class="btn p" data-act="endBreak" data-id="end-break">End break</div>`;
    } else {
      const secs = workedSecs(s), over = Math.floor((secs - c.schedSecs) / 60), left = Math.ceil((c.schedSecs - secs) / 60);
      const late = secs > c.schedSecs;
      const pct = Math.min(100, secs / c.schedSecs * 100);
      if (late){
        hero = card('late-bg','ink', `<div class="t-display" style="font-variant-numeric:tabular-nums">${hms(secs)}</div>${status('clock','late','PAST SCHEDULED END  ·  +' + over + ' MIN')}
          <div class="pbar"><i style="flex:1;background:var(--past-bar);border-radius:999px 0 0 999px"></i><i style="width:28px;background:var(--late-bar);border-radius:0 999px 999px 0"></i></div>
          <div class="times">${sp('In 6:56 AM','caption','sec')}${sp('Scheduled end 3:00 PM','caption','sec')}</div>`);
        note = `<div class="note" style="background:var(--late-bg)">${Icon('clock',18,'var(--late-fg)')}${t('Extra time needs Alex’s OK. Clock out when you’re done.','caption','late')}</div>`;
      } else {
        hero = `<div class="hcard" style="background:var(--now-solid)"><div class="avatar t-heading" style="background:rgba(255,255,255,.18);color:#fff">${USER.initials}</div>
          <div class="t-display c-inv" style="font-variant-numeric:tabular-nums">${hms(secs)}</div>${status('clock','inv', left <= 5 ? 'ENDS IN ' + left + ' MIN' : 'ON SHIFT NOW')}
          <div class="pbar"><i style="width:${pct}%;background:#fff;border-radius:999px"></i><i style="flex:1;background:rgba(255,255,255,.35);border-radius:999px"></i></div>
          <div class="times">${sp('In 6:56 AM','caption','inv')}${sp('Scheduled end 3:00 PM','caption','inv')}</div></div>`;
        if (c.justIn) note = `<div class="note" style="background:var(--surface)">${Icon('checkCircle',18,'var(--done-icon)')}${t('Clocked in at 6:56 AM at Register 1. It shows on your phone too.','caption','done')}</div>`;
        else if (c.breakDone) note = `<div class="note" style="background:var(--surface)">${Icon('checkCircle',18,'var(--done-icon)')}${t('Break done · ' + c.breakDone,'caption','done')}</div>`;
        else if (c.breakDue) note = `<div class="note" style="background:var(--soon-bg)">${Icon('cup',18,'var(--soon-fg)')}${t('Paid break · 15 min · due around 11:00 AM','caption','soon')}</div>`;
      }
      acts = (c.breakTaken ? '' : `<div class="btn s" data-act="takeBreak" data-id="take-a-break">Take a break</div>`) + `<div class="btn p" data-act="endShift" data-id="end-shift">End shift</div>`;
      if (c.justIn) acts = `<div class="btn s" data-act="continueRegister" data-id="continue-register">Continue to Square Register</div>`;
    }
    return head + `<div class="center">${hero}${note}
        ${c.status === 'out' ? '' : '<div class="t-body" data-dead="add-notes" style="text-decoration:underline">Add notes</div>'}
        <div class="acts2" style="padding-top:8px">${acts}</div></div>`;
  }};

  S.clockedout = {name:'Clocked out', render: s => statusBar(s) + `<div class="hdr"><div class="side"><div class="circ" data-act="closeClock" data-id="clockedout-close">${Icon('close',24)}</div></div><div class="ttl t-medium">${USER.name}</div><div class="side r"><div class="pill s" data-dead="view-time-clock-2">View time clock</div></div></div>
    <div class="center" style="gap:16px"><div class="ok">${Icon('check',36,'var(--ink)')}</div>
    <div class="col" style="align-items:center;gap:4px">${t('CLOCKED OUT  ·  JUST NOW','label','done')}${t('You’re clocked out, ' + USER.first + '!','title','ink')}${t('Tue, Sep 29','body','sec')}</div>
    <div class="summ"><div class="r">${['SHIFT','CLOCKED IN','CLOCKED OUT','PAID HOURS'].map(x => sp(x,'label','sec')).join('')}</div><div class="r">${['Cashier/Barista', s.clock.inLabel || '6:56 AM', s.clock.outAt, s.clock.paidHours].map(x => sp(x,'caption','ink')).join('')}</div></div>
    ${s.clock.lateMin ? `<div class="note" style="background:var(--late-bg)">${Icon('clock',18,'var(--late-fg)')}${t(s.clock.lateMin + ' min past your scheduled end. Alex will be asked to approve it.','caption','late')}</div>` : ''}
    <div class="stack" style="padding-top:4px"><div class="btn p" data-act="continueRegister" data-id="continue-register">Continue to Square Register</div><div class="btn s" data-dead="print-summary">Print summary</div></div></div>`};

  // ---------- Actions ----------
  const A = {
    key(s, d){ if (s.passcode.length < 4) s.passcode += d; if (s.passcode.length === 4){ const mode = s.mode; s.passcode = ''; s.mode = 'register'; return mode === 'clock' ? 'clock' : 'register'; } },
    del(s){ s.passcode = s.passcode.slice(0, -1); },
    viewClock(s){ s.mode = s.mode === 'clock' ? 'register' : 'clock'; s.passcode = ''; },
    logout(s){ s.passcode = ''; s.mode = 'register'; return 'login'; },
    tile(s, name){
      const it = byName(name);
      if (it.sizes){ s.sheet = {item:name, size: it.sizes.length === 1 ? it.sizes[0][0] : null, milk:null, qty:1, tab:'sizes', fulfillment: s.cart.fulfillment, warn:false}; return 'sheet'; }
      if (!s.cart.items.length) s.cart.startedAt = Date.now();
      s.cart.items.push(makeLine(name)); s.selLine = null;
    },
    size(s, v){ s.sheet.size = v; s.sheet.warn = false; },
    milk(s, v){ s.sheet.milk = s.sheet.milk === v ? null : v; },
    ful(s, v){ s.sheet.fulfillment = v; },
    tab(s, v){ s.sheet.tab = v; },
    qty(s, d){ s.sheet.qty = Math.max(1, s.sheet.qty + (+d)); },
    done(s, _, ctx){
      if (!s.sheet.size){ s.sheet.warn = true; s.sheet.tab = 'sizes'; ctx.emit('system', {what:'size_required'}); return; }
      if (!s.cart.items.length) s.cart.startedAt = Date.now();
      s.cart.items.push(makeLine(s.sheet.item, s.sheet.size, s.sheet.milk, s.sheet.qty));
      s.cart.fulfillment = s.sheet.fulfillment; s.sheet = null; return 'register';
    },
    closeSheet(s){ s.sheet = null; return 'register'; },
    lineTap(s, i){ s.selLine = s.selLine === +i ? null : +i; },
    removeLine(s, i){ s.cart.items.splice(+i, 1); s.selLine = null; if (!s.cart.items.length) s.cart.startedAt = null; },
    charge(s){ return 'prompt'; },
    closePrompt(){ return 'register'; },
    skip(s){ s.cart.ticket = ''; s.pay = {status:'waiting', declineNext: s.pay.declineNext}; return 'payment'; },
    next(s){ const i = document.getElementById('ticketInput'); s.cart.ticket = i ? i.value.trim() : ''; s.pay = {status:'waiting', declineNext: s.pay.declineNext}; return 'payment'; },
    closePay(s){ s.pay.status = 'waiting'; return 'register'; },
    cash(s, c){ const z = sums(s.cart); if (+c < z.total) return; s.pay.status = 'paid'; s.pay.method = 'cash'; s.pay.tendered = +c; return 'paid'; },
    newSale(s){ s.cart = {items:[], startedAt:null, fulfillment:'For Here', ticket:''}; s.pay = {status:'waiting'}; return 'register'; },
    closeClock(s){ if (s.clock) s.clock.justIn = false; return 'login'; },
    clockIn(s, _, ctx){ Object.assign(s.clock, {status:'on', baseSecs:0, since:Date.now(), justIn:true, inLabel:'6:56 AM'}); ctx.emit('system', {what:'clocked_in'}); },
    takeBreak(s, _, ctx){ s.clock.baseSecs = workedSecs(s); s.clock.status = 'break'; s.clock.breakSince = Date.now(); s.clock.breakLabel = s.clock.breakLabel || s.time; s.clock.backBy = s.clock.backBy || addMin(s.time, 15); s.clock.breakDue = false; ctx.emit('system', {what:'break_start'}); },
    endBreak(s, _, ctx){ s.clock.status = 'on'; s.clock.since = Date.now(); s.clock.breakTaken = true; s.clock.breakDone = s.clock.breakLabel + ' · ' + Math.max(1, Math.round((Date.now() - s.clock.breakSince) / 60000)) + ' min'; ctx.emit('system', {what:'break_end'}); },
    endShift(s){ const secs = workedSecs(s); s.clock.status = 'done'; const over = Math.max(0, Math.round((secs - s.clock.schedSecs) / 60));
      s.clock.lateMin = over; s.clock.outAt = s.clock.outLabel; s.clock.paidHours = (secs / 3600).toFixed(2) + ' hrs'; return 'clockedout'; },
    continueRegister(s){ if (s.clock) s.clock.justIn = false; return 'login'; }
  };

  // ---------- Scenarios ----------
  // Each scenario sets the clock to a moment on Tue, Sep 29 (shift 7:00 AM – 3:00 PM, John clocked in at 6:56 AM).
  const H = (h, m) => h * 3600 + m * 60, SCHED = H(8, 4);
  function initState(o){
    const sc = (o && o.scenario) || 'checkout';
    const s = {scenario: sc, time:'9:47 AM', passcode:'', mode:'register', selLine:null, sheet:null,
      cart:{items:[], startedAt:null, fulfillment:'For Here', ticket:''}, pay:{status:'waiting', declineNext:false},
      clock:{status:'on', baseSecs: H(2, 51), schedSecs: SCHED, since: Date.now(), outLabel:'3:12 PM', inLabel:'6:56 AM'}};
    const at = (time, worked, extra) => { s.time = time; s.clock.baseSecs = worked; Object.assign(s.clock, extra || {}); };
    if (sc === 'clockin')   { at('6:56 AM', 0, {status:'out'}); s.mode = 'clock'; }
    if (sc === 'onshift')   at('10:58 AM', H(4, 2), {breakDue:true, outLabel:'10:58 AM'});
    if (sc === 'onbreak')   at('11:02 AM', H(4, 2), {status:'break', breakSince: Date.now() - 4 * 60000, breakLabel:'10:58 AM', backBy:'11:13 AM'});
    if (sc === 'endsoon')   at('2:58 PM', H(8, 2), {breakTaken:true, breakDone:'10:58 AM · 15 min', outLabel:'2:58 PM'});
    if (sc === 'clockout')  at('3:12 PM', H(8, 16), {breakTaken:true});
    if (sc === 'interrupt'){ at('10:20 AM', H(3, 24)); s.cart.items = [makeLine('Drip Coffee','12 oz','Oat',1)]; s.cart.startedAt = Date.now() - 42000; }
    if (sc === 'declined' || sc === 'approved'){ at('10:31 AM', H(3, 35)); s.cart.items = [makeLine('Latte','12 oz','Oat',1), makeLine('Croissant')]; s.cart.startedAt = Date.now() - 95000; s.pay.declineNext = sc === 'declined'; }
    if (sc === 'bigorder'){ at('12:05 PM', H(5, 9)); s.cart.items = [makeLine('Latte','16 oz','Oat',2), makeLine('Drip Coffee','12 oz','Whole Milk',1), makeLine('Croissant'), makeLine('Croissant')]; s.cart.startedAt = Date.now() - 150000; }
    return s;
  }
  const START = {checkout:'login', clockin:'login', onshift:'login', onbreak:'clock', endsoon:'login', clockout:'login', interrupt:'register', declined:'payment', approved:'payment', bigorder:'register'};

  Proto.register('pos', {
    name: 'Square Register (POS)',
    device: {w:1280, h:720, kind:'tablet'},
    unavailable: {bottom: 92, skip: ['tab-checkout', 'charge-empty']},
    cls: 'pos',
    heatmap: 'xy',
    start: 'login',
    screens: S,
    actions: A,
    initState,
    startFor: sc => START[sc] || 'login',
    scenarios: {checkout:'Log in and ring up an order (9:47 AM)', interrupt:'Sale in progress, then interrupted (10:20 AM)', declined:'Card gets declined (10:31 AM)', clockout:'Clock out after the shift (3:12 PM)',
      clockin:'Clock in before the shift (6:56 AM)', onshift:'On shift, break due (10:58 AM)', onbreak:'On a paid break (11:02 AM)', endsoon:'Shift ends in 2 min (2:58 PM)', approved:'Card is approved (10:31 AM)', bigorder:'Lunch rush, big order (12:05 PM)'},
    freeRoam: [
      {group:'Shift and time clock', items:[
        {scenario:'clockin',  title:'Shift coming up: clock in', time:'Tue 6:56 AM', desc:'Enter any 4-digit passcode, then clock in at the register (soon, light blue).'},
        {scenario:'onshift',  title:'On an active shift', time:'Tue 10:58 AM', desc:'Open View time clock: on shift (solid blue), break due. Take a break.'},
        {scenario:'onbreak',  title:'On a paid break', time:'Tue 11:02 AM', desc:'Break timer running. End your break.'},
        {scenario:'endsoon',  title:'Shift ending', time:'Tue 2:58 PM', desc:'Ends in 2 min. End your shift on time.'},
        {scenario:'clockout', title:'Running late: clock out', time:'Tue 3:12 PM', desc:'Past scheduled end (amber). End shift; Alex approves the extra time.'}]},
      {group:'Sales and payments', items:[
        {scenario:'checkout',  title:'Ring up an order', time:'Tue 9:47 AM', desc:'Log in, add items with sizes and milk, take payment.'},
        {scenario:'bigorder',  title:'Lunch rush, big order', time:'Tue 12:05 PM', desc:'A 4-item sale in progress. Edit it and charge.'},
        {scenario:'interrupt', title:'Sale in progress', time:'Tue 10:20 AM', desc:'Your open sale (solid outline) with its timer.'},
        {scenario:'approved',  title:'Card payment approved', time:'Tue 10:31 AM', desc:'Reader waiting, then the card goes through.'},
        {scenario:'declined',  title:'Card declined', time:'Tue 10:31 AM', desc:'The card is declined (red). Pay another way.'}]}
    ],
    // Example state used by the gallery and the results heatmaps
    galleryState(id){
      const s = initState({scenario: id === 'payment' ? 'declined' : id === 'clock' || id === 'clockedout' ? 'clockout' : 'interrupt'});
      if (id === 'payment') s.pay.declineNext = false;
      if (id === 'sheet') s.sheet = {item:'Drip Coffee', size:'12 oz', milk:'Oat', qty:1, tab:'sizes', fulfillment:'For Here'};
      if (id === 'paid'){ s.pay = {status:'paid', method:'cash', tendered:500}; }
      if (id === 'clockedout'){ s.clock.lateMin = 12; s.clock.outAt = '3:12 PM'; s.clock.paidHours = '8.27 hrs'; }
      if (id === 'login'){ s.mode = 'register'; }
      return s;
    }
  });
})();
