/* Study runner: welcome → consent → background questions → tasks (with tracking) → wrap-up questions → thanks.
   Study content lives in studies/<id>.js. This file only runs whatever a study describes. */
(function(){
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const $ = s => document.querySelector(s);
  const rid = n => Math.random().toString(36).slice(2, 2 + n).toUpperCase();
  const CFG = window.CONFIG || {};

  const LIKERT = {
    confidence: {text:'How sure are you of your answer?', n:7, min:'Not sure at all', max:'Completely sure'},
    seq: {text:'Overall, how difficult or easy was this task?', n:7, min:'Very difficult', max:'Very easy'}
  };
  const SUS = ['I think that I would like to use this app frequently.','I found the app unnecessarily complex.','I thought the app was easy to use.','I think that I would need the support of a technical person to be able to use this app.','I found the various functions in this app were well integrated.','I thought there was too much inconsistency in this app.','I would imagine that most people would learn to use this app very quickly.','I found the app very cumbersome to use.','I felt very confident using the app.','I needed to learn a lot of things before I could get going with this app.'];

  // ---------- Sheets (dialogs) ----------
  function sheet(o){
    return new Promise(resolve => {
      const ov = document.createElement('div'); ov.className = 'overlay' + (o.side ? ' side' : ''); if (o.clear) ov.style.background = 'rgba(244,245,247,.94)';
      ov.innerHTML = `<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="shT">${o.kick ? `<div class="kick">${esc(o.kick)}</div>` : ''}${o.title ? `<h2 id="shT">${esc(o.title)}</h2>` : ''}<div class="shb">${o.html || ''}</div><div class="err small" style="color:#8f1d14;margin-top:12px" hidden></div><div class="foot">${(o.buttons || [{label:'Continue', primary:true, value:true}]).map((b, i) => `<button class="btnx ${b.primary ? 'p' : b.quiet ? 'q' : 's'}" data-i="${i}">${esc(b.label)}</button>`).join('')}</div></div>`;
      document.body.appendChild(ov);
      if (o.onMount) o.onMount(ov);
      const first = ov.querySelector('input[type=text],textarea'); if (first && !o.noFocus) setTimeout(() => first.focus({preventScroll:true}), 30);
      ov.querySelectorAll('.foot button').forEach(btn => btn.addEventListener('click', () => {
        const b = o.buttons ? o.buttons[+btn.dataset.i] : {value:true};
        if (b.validate !== false && o.validate){ const msg = o.validate(ov); if (msg){ const e = ov.querySelector('.err'); e.textContent = msg; e.hidden = false; return; } }
        const out = o.collect ? o.collect(ov) : null;
        ov.remove(); resolve({value: b.value, data: out});
      }));
    });
  }
  function toast(msg, ms){ const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), ms || 1400); }

  // ---------- Questions ----------
  function qHTML(q, i){
    const name = 'q_' + q.id;
    if (q.type === 'choice' || q.type === 'multi'){
      const type = q.type === 'choice' ? 'radio' : 'checkbox';
      return `<div class="q" data-q="${q.id}"><div class="qt">${esc(q.text)}</div><div class="opts">${q.options.map(op => `<label class="opt"><input type="${type}" name="${name}" value="${esc(op)}"><span>${esc(op)}</span></label>`).join('')}</div></div>`;
    }
    if (q.type === 'text') return `<div class="q" data-q="${q.id}"><div class="qt">${esc(q.text)}</div><textarea name="${name}" placeholder="${esc(q.placeholder || 'Type your answer')}"></textarea></div>`;
    if (q.type === 'confidence' || q.type === 'seq' || q.type === 'scale'){
      const L = Object.assign({}, LIKERT[q.type] || {}, q);
      return `<div class="q" data-q="${q.id}" data-scale><div class="qt">${esc(L.text)}</div><div class="lk ${L.n === 5 ? 'n5' : ''}" role="group">${Array.from({length:L.n}, (_, k) => `<button type="button" aria-pressed="false" data-v="${k + 1}">${k + 1}</button>`).join('')}</div><div class="lk-ends"><span>${esc(L.min)}</span><span>${esc(L.max)}</span></div></div>`;
    }
    if (q.type === 'sus') return SUS.map((s, k) => qHTML({id: q.id + '_' + (k + 1), type:'scale', n:5, text:(k + 1) + '. ' + s, min:'Strongly disagree', max:'Strongly agree'})).join('');
    if (q.type === 'match') return `<div class="q" data-q="${q.id}" data-match><div class="qt">${esc(q.text)}</div><div class="match">${(q.shuffle ? shuffled(q.items) : q.items).map((it, k) => `${it.img ? `<div class="sample" aria-hidden="true"><img src="${it.img}" alt="" draggable="false"></div>` : `<div class="swatch" style="${it.style}" aria-hidden="true"></div>`}<select name="${q.id}_${it.id}" aria-label="Meaning of sample ${k + 1}"><option value="">Choose a meaning…</option>${q.options.map(op => `<option>${esc(op)}</option>`).join('')}</select>`).join('')}</div></div>`;
    if (q.type === 'info') return `<div class="q">${q.html}</div>`;
    return '';
  }
  function bindScales(root){ root.querySelectorAll('[data-scale] .lk').forEach(g => g.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; g.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b ? 'true' : 'false')); })); }
  function expand(qs){ return qs.flatMap(q => q.type === 'sus' ? SUS.map((s, k) => ({id: q.id + '_' + (k + 1), type:'scale', text: s, n:5, sus:true})) : q.type === 'match' ? q.items.map(it => ({id: q.id + '_' + it.id, type:'match', text: 'Meaning of: ' + (it.name || it.id), correct: it.correct, matchOf: q.id})) : q.type === 'info' ? [] : [q]); }
  function readAnswer(root, q){
    if (q.type === 'choice') { const el = root.querySelector(`input[name="q_${q.id}"]:checked`); return el ? el.value : ''; }
    if (q.type === 'multi') return [...root.querySelectorAll(`input[name="q_${q.id}"]:checked`)].map(x => x.value).join('; ');
    if (q.type === 'text') { const el = root.querySelector(`[name="q_${q.id}"]`); return el ? el.value.trim() : ''; }
    if (q.type === 'match') { const el = root.querySelector(`select[name="${q.id}"]`); return el ? el.value : ''; }
    const p = root.querySelector(`[data-q="${q.id}"] button[aria-pressed=true]`); return p ? p.dataset.v : '';
  }
  async function ask(qs, o){
    qs = qs.map((q, i) => Object.assign({id: (o.prefix || '') + (q.id || q.type + i)}, q, q.id ? {id: (o.prefix || '') + q.id} : {}));
    const flat = expand(qs);
    const res = await sheet({kick: o.kick, title: o.title, html: (o.intro ? `<p class="muted">${o.intro}</p>` : '') + qs.map(qHTML).join(''), clear: o.clear, side: o.side,
      onMount: root => { bindScales(root); if (o.onMount) o.onMount(root); }, buttons: [{label: o.button || 'Continue', primary:true, value:true}],
      validate: root => { const miss = flat.filter(q => !q.optional && q.type !== 'text' && !readAnswer(root, q)); return miss.length ? 'Please answer every question (text boxes are optional).' : ''; },
      collect: root => Object.fromEntries(flat.map(q => [q.id, readAnswer(root, q)]))});
    for (const q of flat){
      const a = res.data[q.id]; const correct = q.correct == null ? '' : (Array.isArray(q.correct) ? q.correct.includes(a) : a === q.correct);
      Tracker.row('answer', {question_id: q.id, question: q.text || LIKERT[q.type] && LIKERT[q.type].text || q.type, type: q.sus ? 'sus' : q.type, answer: a, correct, correct_answer: Array.isArray(q.correct) ? q.correct.join(' | ') : (q.correct || '')});
    }
    const sus = flat.filter(q => q.sus);
    if (sus.length === 10){
      const v = sus.map(q => +res.data[q.id]); const score = v.reduce((a, x, k) => a + (k % 2 === 0 ? x - 1 : 5 - x), 0) * 2.5;
      Tracker.row('answer', {question_id: 'sus_score', question: 'SUS score (0–100)', type: 'sus_score', answer: score, correct: '', correct_answer: ''});
    }
    return res.data;
  }

  function shuffled(a){ const r = a.slice(); for (let i = r.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; }

  // ---------- Task ----------
  function runTask(def, study, task, idx, total){
    return new Promise(async resolve => {
      Tracker.ctx.task = task.id;
      const kick = `Task ${idx + 1} of ${total}`;
      // Split "It’s Tuesday, 6:15 AM. A rush kept you…" into the clock time and the rest of the setup.
      const wm = (task.when || '').match(/^It[’']s\s+([^.]*?(?:AM|PM))\.?\s*(.*)$/i);
      const clock = wm ? wm[1] : '', setup = wm ? wm[2] : (task.when || '');
      const secs = Math.round((task.glanceMs || CFG.GLANCE_MS || 5000) / 1000);
      const limit = task.mode === 'read' ? `<b>No time limit, and the screen stays visible while you answer.</b> Answer as soon as you can tell what it’s showing. We record how long it takes, so go at your natural pace.`
        : task.mode === 'glance' ? `You’ll see the screen for <b>${secs} seconds</b>. Just look — you can’t tap anything. Then we’ll ask what it showed.`
        : task.interrupt ? `<b>No time limit.</b> Partway through, a <b>${task.interrupt.seconds || 20}-second</b> interruption will cover the screen. When it ends, look at the register, then tap <b>I’m ready to answer</b>.`
        : `<b>No time limit</b> — take your time. If you get stuck, tap <b>Skip task</b> at the top.`;
      const when = (clock ? `<div class="tclock"><div class="tl">In this task, it’s</div><div class="tv">${esc(clock)}</div></div>` : '') + (setup ? `<p class="muted">${esc(setup)}</p>` : '');
      const brief = when + `<div class="ttask"><div class="tl">Your task</div><div class="tp">${task.prompt}</div></div><div class="tlimit">${limit}</div>`;
      const clockChip = clock ? `<div class="tchip" title="Time in this task">${esc(clock.replace(/^\w+day,\s*/, ''))}</div>` : '';
      await sheet({kick, title: task.title, html: brief, buttons: [{label: (task.mode === 'glance' || task.mode === 'read') ? 'Show me the screen' : 'Start task', primary: true, value: true}]});

      const host = $('#stage'); host.innerHTML = '';
      const m = {clicks:0, misclicks:0, dead:0, backs:0, path:[], first:null, start: performance.now(), reached:false, correct:null, ended:false};
      let player;
      const end = outcome => {
        if (m.ended) return; m.ended = true;
        player.opts.locked = true;
        const time = Math.round(performance.now() - m.start);
        const isNav = !task.mode || task.mode === 'navigate';
        const success = isNav ? (m.reached && m.correct !== false) : '';
        const steps = Math.max(0, m.path.length - 1);
        Tracker.row('event', {type: 'task_end', screen: player.screenId, extra: {outcome}});
        Tracker.row('task', {task_title: task.title, mode: task.mode || 'navigate', start_screen: task.start || '', scenario: task.scenario || '', outcome, success, reached_goal: m.reached, result_correct: m.correct == null ? '' : m.correct,
          time_ms: time, clicks: m.clicks, misclicks: m.misclicks, dead_clicks: m.dead, backs: m.backs, screens_visited: m.path.length, path: m.path.join(' > '),
          first_click_target: m.first ? m.first.target : '', first_click_hit: m.first ? m.first.hit : '', first_click_ms: m.first ? m.first.ms : '',
          optimal_steps: task.optimal || '', extra_steps: task.optimal ? Math.max(0, steps - task.optimal) : ''});
        const proceed = async () => {
          if (task.mode === 'glance'){ const hide = document.createElement('div'); hide.className = 'glance-hide'; hide.textContent = 'Screen hidden'; $('.stagewrap').appendChild(hide); }
          if (task.questions && task.questions.length && !m.asked) await ask(task.questions, {kick, title: task.qTitle || 'A few quick questions', prefix: task.id + '_'});
          const h = document.querySelector('.glance-hide'); if (h) h.remove();
          player.destroy(); resolve();
        };
        // Pause on the final screen when the task ended by itself, so people can read what happened before the questions.
        const reviewMs = task.reviewMs != null ? task.reviewMs : (CFG.REVIEW_MS != null ? CFG.REVIEW_MS : 4000);
        if (isNav && m.autoEnded && reviewMs > 0){
          let left = Math.ceil(reviewMs / 1000);
          const shownAt = performance.now();
          bar.innerHTML = `<div class="tk"><div class="n">${kick} · Task complete</div><div class="p">Take a moment to look at the screen</div></div><div class="acts"><button class="btnx p" id="cont" disabled>Continue in ${left}</button></div>`;
          const btn = $('#cont');
          const iv = setInterval(() => { left--; if (left > 0) btn.textContent = 'Continue in ' + left; else { clearInterval(iv); btn.disabled = false; btn.textContent = 'Continue to questions'; } }, 1000);
          btn.onclick = () => { btn.onclick = null; clearInterval(iv); Tracker.row('event', {type: 'review_end', screen: player.screenId, extra: {review_ms: Math.round(performance.now() - shownAt)}}); bar.innerHTML = `<div class="tk"><div class="n">${kick}</div><div class="p">Task finished</div></div>`; proceed(); };
        } else {
          bar.innerHTML = `<div class="tk"><div class="n">${kick}</div><div class="p">${outcome === 'gave_up' ? 'Task skipped' : 'Task finished'}</div></div>`;
          setTimeout(proceed, 50);
        }
      };
      const onEvent = (type, d) => {
        if (m.ended && type !== 'screen_exit') return;
        const row = {type, screen: d.screen, screen_name: d.screenName};
        if (type === 'click'){
          Object.assign(row, {x: d.x, y: d.y, path: d.path, rx: d.rx, ry: d.ry, scroll_y: d.scrollY, hit: d.hit, dead: d.dead, target: d.target, label: d.label, dest: d.dest || ''});
          m.clicks++; if (!d.hit) m.misclicks++; if (d.dead) m.dead++;
          if (!m.first) m.first = {target: d.target || (d.hit ? '' : '(empty space)'), hit: d.hit && !d.dead, ms: Math.round(performance.now() - m.start)};
        } else if (type === 'screen_view'){
          Object.assign(row, {cause: d.cause}); m.path.push(d.screen); if (d.cause === 'back') m.backs++;
        } else if (type === 'screen_exit'){ Object.assign(row, {dwell_ms: d.dwell, dest: d.to}); }
        else Object.assign(row, {extra: d});
        Tracker.row('event', row);
      };
      const onScreen = (id, state) => {
        const s = task.success || {};
        if (s.screens && s.screens.includes(id)){
          m.reached = true;
          if (s.check) m.correct = !!s.check(state, id);
          if (task.autoEnd !== false && task.mode !== 'glance') setTimeout(() => { m.autoEnded = true; toast('Task complete'); end('success'); }, 450);
        }
      };
      const stateOpts = task.scenario ? {scenario: task.scenario} : {};
      const start = task.start || (def.startFor ? def.startFor(task.scenario) : def.start);
      Tracker.row('event', {type: 'task_start', screen: start, extra: {scenario: task.scenario || ''}});
      const readMode = task.mode === 'read';
      const runEl = document.querySelector('.run'); if (runEl) runEl.classList.toggle('reading', readMode);
      player = new Player(host, def, {start, stateOpts, onEvent, onScreen, locked: task.mode === 'glance' || readMode});
      if (task.mode === 'glance' || readMode) player.opts.locked = true;

      const bar = $('#taskbar');
      const showPrompt = () => sheet({kick, title: task.title, html: brief, buttons:[{label:'Back to the task', primary:true}]});
      if (readMode){
        // The screen stays up; questions sit beside it. Time = from the screen appearing to the first pick and to submitting.
        bar.innerHTML = `${clockChip}<div class="tk"><div class="n">${kick} · The screen stays visible</div><div class="p">Answer as soon as you can tell</div></div>`;
        const shown = performance.now();
        ask(task.questions || [], {kick, title: task.qTitle || 'What is the screen telling you?', prefix: task.id + '_', side: true,
          onMount: root => { root.addEventListener('change', e => {
            if (m.first || !e.target.matches('input[type=radio]')) return;
            m.first = {target: 'answer: ' + e.target.value, hit: true, ms: Math.round(performance.now() - shown)};
            Tracker.row('event', {type: 'first_answer', screen: player.screenId, extra: {ms: m.first.ms, answer: e.target.value}});
          }); }
        }).then(() => { m.asked = true; if (runEl) runEl.classList.remove('reading'); end('answered'); });
      } else if (task.mode === 'glance'){
        let left = Math.round((task.glanceMs || CFG.GLANCE_MS || 5000) / 1000);
        bar.innerHTML = `${clockChip}<div class="tk"><div class="n">${kick} · Just look, no tapping</div><div class="p">Screen hides in</div></div><div class="cdown" id="cd" aria-live="polite">${left}</div>`;
        const iv = setInterval(() => { left--; const cd = $('#cd'); if (cd) cd.textContent = Math.max(0, left); if (left <= 0){ clearInterval(iv); end('viewed'); } }, 1000);
      } else if (task.mode === 'look'){
        bar.innerHTML = `${clockChip}<div class="tk" role="button" tabindex="0"><div class="n">${kick} · tap here to reread</div><div class="p">${esc(task.short || task.title)}</div></div><div class="acts"><button class="btnx p" id="ready" disabled>I’m ready to answer</button></div>`;
        bar.querySelector('.tk').onclick = showPrompt;
        const ready = () => { const b = $('#ready'); if (b){ b.disabled = false; b.onclick = () => end('viewed'); } };
        if (task.interrupt){
          setTimeout(() => {
            const ov = document.createElement('div'); ov.className = 'interrupt';
            let left = task.interrupt.seconds || 20;
            ov.innerHTML = `<div class="kick" style="color:#b0cbf4;font-weight:600;letter-spacing:.4px;font-size:12px">INTERRUPTION</div><div style="font:700 26px/1.2 Inter;max-width:520px">${esc(task.interrupt.text)}</div><div class="big" id="icd">${left}</div><div style="color:#b0cbf4">The register will come back when the timer ends.</div>`;
            document.body.appendChild(ov); Tracker.row('event', {type: 'interruption_start', screen: player.screenId});
            const iv = setInterval(() => { left--; const e = $('#icd'); if (e) e.textContent = left; if (left <= 0){ clearInterval(iv); ov.remove(); Tracker.row('event', {type:'interruption_end', screen: player.screenId}); ready(); } }, 1000);
          }, task.interrupt.at || 1500);
        } else ready();
      } else {
        bar.innerHTML = `${clockChip}<div class="tk" role="button" tabindex="0" title="Show the full task"><div class="n">${kick} · no time limit · tap here to reread</div><div class="p">${esc(task.short || task.title)}</div></div><div class="acts"><button class="btnx q" id="giveup">Skip task</button><button class="btnx s" id="done">I’m done</button></div>`;
        bar.querySelector('.tk').onclick = showPrompt;
        $('#giveup').onclick = async () => { const r = await sheet({title:'Skip this task?', html:'<p>That’s completely fine — it helps us find what’s hard.</p>', buttons:[{label:'Keep trying', value:false},{label:'Skip task', primary:true, value:true}]}); if (r.value) end('gave_up'); };
        $('#done').onclick = () => end(m.reached ? (m.correct === false ? 'wrong_result' : 'success') : 'done_not_reached');
      }
    });
  }

  // ---------- Main ----------
  async function main(){
    const q = new URLSearchParams(location.search);
    const sid = q.get('s');
    const study = await loadStudy(sid);
    const def = await loadPrototype(study.prototype);
    document.title = study.title;
    const preview = q.get('preview') === '1';
    const participant = (q.get('pid') || '').replace(/[^\w-]/g, '').slice(0, 40) || 'P-' + rid(5);
    const session = new Date().toISOString().slice(2, 10).replace(/-/g, '') + '-' + rid(6);
    Tracker.init({session, participant, study: study.id, version: study.version, preview});
    const app = $('#app');
    app.innerHTML = `<div class="progress"><i id="prog" style="width:0"></i></div><div class="taskbar" id="taskbar"><div class="tk"><div class="n">${esc(study.title)}${preview ? ' · PREVIEW (nothing is saved)' : ''}</div><div class="p">Welcome</div></div></div><div class="stagewrap"><div class="stagehost" id="stage"></div></div>`;
    if (def.device.kind === 'phone' && innerWidth < 560) app.classList.add('phone-full');
    const steps = study.tasks.length + 4; let done = 0; const prog = () => { $('#prog').style.width = Math.round(++done / steps * 100) + '%'; };
    const t0 = Date.now();
    Tracker.row('session', {phase: 'start', viewport: innerWidth + 'x' + innerHeight, device: /Mobi|Android|iPhone|iPad/.test(navigator.userAgent) ? 'mobile/tablet' : 'desktop', touch: 'ontouchstart' in window, ua: navigator.userAgent.slice(0, 180), referrer: document.referrer.slice(0, 120)});

    const narrow = def.device.kind === 'tablet' && Math.min(innerWidth, screen.width) < 900;
    await sheet({kick: study.kicker || 'Usability study', title: study.title, html: study.welcome + (narrow ? `<div class="warn">This test shows a ${def.device.w}-pixel-wide register screen. Please switch to a laptop, desktop or a tablet held sideways.</div>` : ''), buttons: [{label: 'Get started', primary: true}]}); prog();
    const consent = await sheet({kick: 'Before we start', title: 'Your consent', html: `<p>We’ll record where you tap, which screens you visit, how long tasks take, and your answers. We don’t collect your name, email, camera, microphone or anything outside this page. Your participant code is <b>${esc(participant)}</b>.</p><p class="muted small">Data is used for a university thesis by ${esc(CFG.RESEARCHER || 'the researcher')}${CFG.CONTACT_EMAIL ? ' (' + esc(CFG.CONTACT_EMAIL) + ')' : ''}. You can stop at any time by closing this tab.</p><label class="opt" style="margin-top:12px"><input type="checkbox" id="agree"><span>I agree to take part</span></label>`,
      buttons: [{label: 'Continue', primary: true, value: true}], validate: root => root.querySelector('#agree').checked ? '' : 'Please tick the box to continue.'}); prog();
    Tracker.row('answer', {question_id: 'consent', question: 'Consent', type: 'consent', answer: 'yes', correct: '', correct_answer: ''});
    if (study.pre && study.pre.length) await ask(study.pre, {kick: 'About you', title: 'A few background questions', prefix: 'pre_'}); prog();
    if (study.scenario) await sheet({kick: 'Your role', title: study.scenarioTitle || 'Imagine this', html: study.scenario, buttons: [{label: 'I’m ready', primary: true}]});

    for (let i = 0; i < study.tasks.length; i++){ await runTask(def, study, study.tasks[i], i, study.tasks.length); prog(); }
    Tracker.ctx.task = '';
    $('#stage').innerHTML = '';
    $('#taskbar').innerHTML = `<div class="tk"><div class="n">${esc(study.title)}</div><div class="p">Last few questions</div></div>`;
    for (const block of (study.post || [])) await ask(block.questions, {kick: 'Wrapping up', title: block.title, intro: block.intro, prefix: 'post_'});
    prog();
    Tracker.row('session', {phase: 'end', duration_s: Math.round((Date.now() - t0) / 1000), completed: true});
    Tracker.flush();
    const noBackend = !CFG.SHEETS_URL;
    await sheet({kick: 'All done', title: 'Thank you!', html: `<p>Your answers have been ${preview ? 'shown in preview only (nothing saved)' : noBackend ? 'recorded in this browser' : 'sent'}. Your completion code is <b>${esc(session)}</b>.</p>${study.thanks || ''}${noBackend && !preview ? '<p class="warn">The Google Sheet isn’t connected yet (see README). Download your results file below so nothing is lost.</p>' : ''}`,
      buttons: noBackend && !preview ? [{label: 'Download results file', primary: true, value: 'dl', validate:false}] : [{label: 'Close', primary: true}],
      onMount: ov => { if (!noBackend) setTimeout(() => Tracker.flush(), 500); }}).then(r => {
        if (r.value === 'dl'){ const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([Tracker.exportJSON()], {type:'application/json'})); a.download = `results-${study.id}-${session}.json`; document.body.appendChild(a); a.click(); a.remove(); }
      });
  }
  window.addEventListener('DOMContentLoaded', () => main().catch(e => { document.body.innerHTML = `<div class="band"><h1 class="h1">Something went wrong</h1><p class="lead">${esc(e.message)}</p></div>`; console.error(e); }));
})();
