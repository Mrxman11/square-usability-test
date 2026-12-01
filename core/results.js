/* Results dashboard: reads the Sheet (or downloaded result files) and computes task, click and answer metrics. */
(function(){
  const CFG = window.CONFIG || {};
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const B = v => v === true || v === 'TRUE' || v === 'true' || v === 1;
  const isF = v => v === false || v === 'FALSE' || v === 'false';
  const N = v => (v === '' || v == null || isNaN(+v)) ? null : +v;
  const median = a => { a = a.filter(x => x != null).sort((x, y) => x - y); if (!a.length) return null; const m = a.length >> 1; return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2; };
  const mean = a => { a = a.filter(x => x != null); return a.length ? a.reduce((s, x) => s + x, 0) / a.length : null; };
  const pct = (a, b) => b ? Math.round(a / b * 100) : null;
  const fmt = (v, d) => v == null ? '–' : (+v).toFixed(d == null ? 0 : d);
  const pctCell = p => p == null ? '<td class="n">–</td>' : `<td class="n"><div class="row" style="gap:8px;justify-content:flex-end"><span>${p}%</span><div class="bar" style="width:70px"><i style="width:${p}%"></i></div></div></td>`;

  let RAW = {Sessions:[], Tasks:[], Responses:[], Events:[]};
  let STUDIES = {};
  const CSV = {};

  function addRows(rows){
    const map = {session:'Sessions', task:'Tasks', answer:'Responses', event:'Events'};
    for (const r of rows){ const k = map[r.kind]; if (k) RAW[k].push(r); }
  }
  function dedupe(){ for (const k in RAW){ const seen = new Set(); RAW[k] = RAW[k].filter(r => { if (!r.id) return true; if (seen.has(r.id)) return false; seen.add(r.id); return true; }); } }
  function status(t){ $('#status').textContent = t; }

  async function loadSheet(){
    const key = $('#key').value.trim();
    if (!CFG.SHEETS_URL) { status('The Google Sheet isn’t connected yet (config.js → SHEETS_URL).'); return; }
    if (!key) { status('Enter the results password first.'); return; }
    try { localStorage.setItem('ust-key', key); } catch(e) {}
    status('Loading…');
    try {
      const r = await fetch(CFG.SHEETS_URL + '?key=' + encodeURIComponent(key));
      const j = await r.json();
      if (j.error) { status(j.error); return; }
      RAW = {Sessions: j.Sessions || [], Tasks: j.Tasks || [], Responses: j.Responses || [], Events: j.Events || []};
      dedupe(); status(`Loaded ${RAW.Sessions.length} session rows, ${RAW.Events.length} events.`); render();
    } catch(e) { status('Could not reach the Sheet: ' + e.message); }
  }
  function loadResultFiles(files){
    Promise.all([...files].map(f => f.text())).then(texts => {
      for (const t of texts){ try { const j = JSON.parse(t); if (Array.isArray(j)) addRows(j); else if (j.Events) { for (const k in RAW) RAW[k].push(...(j[k] || [])); } } catch(e) {} }
      dedupe(); status(`Loaded ${files.length} file(s).`); render();
    });
  }

  function filtered(){
    const st = $('#fStudy').value, ver = $('#fVersion').value, doneOnly = $('#fDone').checked;
    const done = new Set(RAW.Sessions.filter(s => s.phase === 'end' && B(s.completed)).map(s => s.session));
    const ok = r => (!st || r.study === st) && (!ver || r.version === ver) && (!doneOnly || done.has(r.session));
    return {S: RAW.Sessions.filter(ok), T: RAW.Tasks.filter(ok), R: RAW.Responses.filter(ok), E: RAW.Events.filter(ok), done};
  }
  function fillFilters(){
    const studies = [...new Set(RAW.Sessions.map(s => s.study).concat(RAW.Tasks.map(t => t.study)))].filter(Boolean);
    const cur = $('#fStudy').value;
    $('#fStudy').innerHTML = studies.map(s => `<option value="${esc(s)}">${esc((STUDIES[s] && STUDIES[s].title) || s)}</option>`).join('');
    if (studies.includes(cur)) $('#fStudy').value = cur;
    const vers = [...new Set(RAW.Sessions.filter(s => s.study === $('#fStudy').value).map(s => s.version))].filter(Boolean);
    const cv = $('#fVersion').value;
    $('#fVersion').innerHTML = `<option value="">All versions</option>` + vers.map(v => `<option>${esc(v)}</option>`).join('');
    if (vers.includes(cv)) $('#fVersion').value = cv;
  }

  function render(){
    $('#out').hidden = false; fillFilters();
    const {S, T, R, E} = filtered();
    const study = STUDIES[$('#fStudy').value];
    const sessions = [...new Set(S.map(s => s.session))];
    const ends = S.filter(s => s.phase === 'end');
    const nav = T.filter(t => t.mode === 'navigate');
    const sus = R.filter(r => r.type === 'sus_score').map(r => N(r.answer));
    const correctQs = R.filter(r => r.type === 'choice' && r.correct !== '' && r.correct != null && !String(r.question_id).startsWith('pre_'));
    $('#headline').textContent = study ? study.title : 'Results';
    $('#sub').textContent = `${sessions.length} session${sessions.length === 1 ? '' : 's'} · ${$('#fVersion').value || 'all versions'}`;
    $('#kpis').innerHTML = [
      [sessions.length, 'participants'],
      [fmt(median(ends.map(s => N(s.duration_s))) / 60, 1) + ' min', 'median session length'],
      [(pct(nav.filter(t => B(t.success)).length, nav.length) ?? '–') + '%', 'task success (navigate tasks)'],
      [(pct(correctQs.filter(r => B(r.correct)).length, correctQs.length) ?? '–') + '%', 'answers correct'],
      [fmt(mean(sus), 1), 'SUS score (68 = average)'],
      [(pct(E.filter(e => e.type === 'click' && isF(e.hit)).length, E.filter(e => e.type === 'click').length) ?? '–') + '%', 'misclick rate']
    ].map(([v, l]) => `<div class="kpi"><div class="v">${v}</div><div class="l">${l}</div></div>`).join('');

    // ---- Tasks table
    const order = study ? study.tasks.map(t => t.id) : [...new Set(T.map(t => t.task))];
    const rows = order.map(id => {
      const ts = T.filter(t => t.task === id); if (!ts.length) return null;
      const def = study && study.tasks.find(t => t.id === id);
      const rs = R.filter(r => r.task === id);
      const ch = rs.filter(r => r.type === 'choice' && r.correct !== '' && r.correct != null);
      const conf = rs.filter(r => r.type === 'confidence');
      const sureWrong = [...new Set(ts.map(t => t.session))].filter(s => { const c = conf.find(r => r.session === s); const w = ch.find(r => r.session === s && isF(r.correct)); return c && N(c.answer) >= 6 && w; }).length;
      const clicks = ts.reduce((a, t) => a + (N(t.clicks) || 0), 0), miss = ts.reduce((a, t) => a + (N(t.misclicks) || 0), 0);
      const isNav = (ts[0].mode || 'navigate') === 'navigate';
      return {id, title: (def && def.title) || ts[0].task_title, mode: ts[0].mode, n: ts.length,
        success: isNav ? pct(ts.filter(t => B(t.success)).length, ts.length) : null,
        gaveUp: isNav ? pct(ts.filter(t => t.outcome === 'gave_up').length, ts.length) : null,
        time: median(ts.map(t => N(t.time_ms))) / 1000, clicks: clicks / ts.length, miss: clicks ? Math.round(miss / clicks * 100) : null,
        first: isNav ? pct(ts.filter(t => B(t.first_click_hit)).length, ts.length) : null,
        extra: mean(ts.map(t => N(t.extra_steps))),
        correct: pct(ch.filter(r => B(r.correct)).length, ch.length), conf: median(conf.map(r => N(r.answer))), sureWrong,
        seq: mean(rs.filter(r => r.type === 'seq').map(r => N(r.answer)))};
    }).filter(Boolean);
    CSV.tasks = rows;
    $('#tTasks').innerHTML = `<thead><tr><th>Task</th><th class="n">n</th><th class="n">Success</th><th class="n">Skipped</th><th class="n">Median time</th><th class="n">Taps</th><th class="n">Misclicks</th><th class="n">First tap right</th><th class="n">Extra steps</th><th class="n">Answer correct</th><th class="n">Confidence</th><th class="n">Sure &amp; wrong</th><th class="n">Ease (SEQ)</th></tr></thead><tbody>` +
      rows.map(r => `<tr><td><b>${esc(r.id)}</b> ${esc(r.title)}${r.mode !== 'navigate' ? ` <span class="small muted">(${esc(r.mode)})</span>` : ''}</td><td class="n">${r.n}</td>${pctCell(r.success)}<td class="n">${r.gaveUp == null ? '–' : r.gaveUp + '%'}</td><td class="n">${fmt(r.time, 1)} s</td><td class="n">${fmt(r.clicks, 1)}</td><td class="n">${r.miss == null ? '–' : r.miss + '%'}</td><td class="n">${r.first == null ? '–' : r.first + '%'}</td><td class="n">${fmt(r.extra, 1)}</td>${pctCell(r.correct)}<td class="n">${fmt(r.conf, 1)}/7</td><td class="n">${r.sureWrong || 0}</td><td class="n">${fmt(r.seq, 1)}/7</td></tr>`).join('') + '</tbody>';

    // ---- Paths
    const paths = [];
    for (const id of order){
      const ts = T.filter(t => t.task === id && (t.mode || 'navigate') === 'navigate'); if (!ts.length) continue;
      const g = {}; ts.forEach(t => { const k = t.path || '(none)'; (g[k] = g[k] || {n:0, ok:0}); g[k].n++; if (B(t.success)) g[k].ok++; });
      Object.entries(g).sort((a, b) => b[1].n - a[1].n).slice(0, 5).forEach(([p, v]) => paths.push({task: id, path: p, n: v.n, success: pct(v.ok, v.n)}));
    }
    CSV.paths = paths;
    $('#tPaths').innerHTML = `<thead><tr><th>Task</th><th>Path (screen ids)</th><th class="n">People</th><th class="n">Succeeded</th></tr></thead><tbody>` + paths.map(p => `<tr><td><b>${esc(p.task)}</b></td><td class="small">${esc(p.path)}</td><td class="n">${p.n}</td><td class="n">${p.success}%</td></tr>`).join('') + '</tbody>';

    // ---- Answers (choice + scale + match)
    const byQ = {};
    R.filter(r => ['choice','multi','match','confidence','seq','scale'].includes(r.type)).forEach(r => { (byQ[r.question_id] = byQ[r.question_id] || []).push(r); });
    const ansCSV = [];
    $('#answers').innerHTML = Object.entries(byQ).map(([id, rs]) => {
      const counts = {}; rs.forEach(r => String(r.answer).split('; ').forEach(a => counts[a] = (counts[a] || 0) + 1));
      const correct = rs[0].correct_answer;
      const tot = rs.length;
      Object.entries(counts).forEach(([a, c]) => ansCSV.push({question_id: id, question: rs[0].question, answer: a, count: c, percent: pct(c, tot), is_correct: correct ? correct.split(' | ').includes(a) : ''}));
      return `<div class="panel" style="padding:16px 18px;margin-bottom:10px"><div class="small muted">${esc(id)}</div><div style="font-weight:600;margin-bottom:8px">${esc(rs[0].question)}</div>${Object.entries(counts).sort((a, b) => b[1] - a[1]).map(([a, c]) => `<div class="row" style="gap:10px;margin:4px 0"><div style="width:46%" class="small">${correct && correct.split(' | ').includes(a) ? '✓ ' : ''}${esc(a)}</div><div class="bar grow"><i style="width:${pct(c, tot)}%;background:${correct ? (correct.split(' | ').includes(a) ? '#1b6b26' : '#8f9399') : '#1a1a1a'}"></i></div><div class="small n" style="width:64px;text-align:right">${c} · ${pct(c, tot)}%</div></div>`).join('')}</div>`;
    }).join('') || '<p class="muted">No answers yet.</p>';
    CSV.answers = ansCSV;

    // ---- Free text
    const texts = R.filter(r => r.type === 'text' && String(r.answer).trim());
    const tg = {}; texts.forEach(r => (tg[r.question] = tg[r.question] || []).push(r));
    $('#texts').innerHTML = Object.entries(tg).map(([q, rs]) => `<h3 style="font-size:16px;margin:18px 0 8px">${esc(q)}</h3>` + rs.map(r => `<div class="quote">${esc(r.answer)}<div class="who">${esc(r.participant)} · ${esc(r.session)}</div></div>`).join('')).join('') || '<p class="muted">No written answers yet.</p>';

    // ---- Sessions
    const sess = sessions.map(id => { const a = S.find(s => s.session === id && s.phase === 'start') || {}; const z = S.find(s => s.session === id && s.phase === 'end') || {}; return {session: id, participant: a.participant || z.participant, started: a.ts, device: a.device, viewport: a.viewport, minutes: z.duration_s ? (z.duration_s / 60).toFixed(1) : '', finished: !!z.phase, sus: (R.find(r => r.session === id && r.type === 'sus_score') || {}).answer}; });
    CSV.sessions = sess;
    $('#tSessions').innerHTML = `<thead><tr><th>Participant</th><th>Session</th><th>Started</th><th>Device</th><th class="n">Minutes</th><th class="n">SUS</th><th>Finished</th></tr></thead><tbody>` + sess.map(s => `<tr><td>${esc(s.participant)}</td><td class="small">${esc(s.session)}</td><td class="small">${esc(String(s.started || '').replace('T', ' ').slice(0, 16))}</td><td class="small">${esc(s.device)} ${esc(s.viewport)}</td><td class="n">${esc(s.minutes)}</td><td class="n">${esc(s.sus ?? '')}</td><td>${s.finished ? 'Yes' : 'No'}</td></tr>`).join('') + '</tbody>';

    fillHeat(E, T, study);
  }

  // ---------- Heatmap ----------
  let heatPlayer = null;
  function fillHeat(E, T, study){
    const views = {}; E.filter(e => e.type === 'screen_view').forEach(e => views[e.screen] = (views[e.screen] || 0) + 1);
    const ids = Object.keys(views).sort((a, b) => views[b] - views[a]);
    const cur = $('#hScreen').value;
    $('#hScreen').innerHTML = ids.map(id => `<option value="${esc(id)}">${esc((E.find(e => e.screen === id && e.screen_name) || {}).screen_name || id)} · ${views[id]} views</option>`).join('');
    if (ids.includes(cur)) $('#hScreen').value = cur;
    const tasks = [...new Set(T.map(t => t.task))];
    const ct = $('#hTask').value;
    $('#hTask').innerHTML = `<option value="">All tasks</option>` + tasks.map(t => `<option>${esc(t)}</option>`).join('');
    if (tasks.includes(ct)) $('#hTask').value = ct;
    drawHeat();
  }
  async function drawHeat(){
    const {E} = filtered();
    const study = STUDIES[$('#fStudy').value]; if (!study) return;
    const def = await loadPrototype(study.prototype);
    const sid = $('#hScreen').value, task = $('#hTask').value, mode = $('#hMode').value;
    const host = $('#heat'); host.innerHTML = ''; if (heatPlayer) { heatPlayer.destroy(); heatPlayer = null; }
    if (!sid || !def.screens[sid]) { host.innerHTML = '<p class="muted">No screen data yet.</p>'; return; }
    const tall = def.device.kind === 'phone';
    document.querySelector('.heat-wrap').style.gridTemplateColumns = tall ? '' : '1fr';
    heatPlayer = new Player(host, def, {start: sid, passive: true, interactive: false, fit: false, tall, state: def.galleryState ? def.galleryState(sid) : undefined});
    const W = def.device.w, maxW = def.device.kind === 'phone' ? 393 : Math.min(900, host.parentElement.clientWidth || 900);
    const s = Math.min(1, maxW / W);
    const H = tall ? heatPlayer.scr.offsetHeight : def.device.h;
    heatPlayer.dev.style.transform = `scale(${s})`; heatPlayer.stage.style.width = W * s + 'px'; heatPlayer.stage.style.height = H * s + 'px';
    const ev = E.filter(e => e.type === 'click' && e.screen === sid && (!task || e.task === task));
    let pts = ev;
    if (mode === 'miss') pts = ev.filter(e => isF(e.hit));
    if (mode === 'first'){ const seen = new Set(); pts = ev.filter(e => { const k = e.session + '|' + e.task; if (seen.has(k)) return false; seen.add(k); return true; }); }
    const scrRect = heatPlayer.scr.getBoundingClientRect();
    const pos = e => {
      if (def.heatmap !== 'xy' && e.path !== '' && e.path != null){
        const el = Proto.resolvePath(heatPlayer.scr, e.path);
        if (el){ const r = el.getBoundingClientRect(); return [(r.left - scrRect.left) / s + N(e.rx), (r.top - scrRect.top) / s + N(e.ry)]; }
      }
      return [N(e.x), N(e.y) + (tall ? N(e.scroll_y) || 0 : 0)];
    };
    const cv = document.createElement('canvas'); const dpr = devicePixelRatio || 1;
    cv.width = W * s * dpr; cv.height = H * s * dpr; cv.style.width = W * s + 'px'; cv.style.height = H * s + 'px';
    host.appendChild(cv); host.style.width = W * s + 'px'; host.style.height = H * s + 'px';
    const g = cv.getContext('2d'); g.scale(dpr, dpr);
    // density layer
    const off = document.createElement('canvas'); off.width = cv.width; off.height = cv.height; const o = off.getContext('2d'); o.scale(dpr, dpr);
    const R = 26 * Math.max(s, .6);
    pts.forEach(e => { const [x, y] = pos(e); const gr = o.createRadialGradient(x * s, y * s, 0, x * s, y * s, R); gr.addColorStop(0, 'rgba(0,0,0,0.22)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); o.fillStyle = gr; o.fillRect(x * s - R, y * s - R, R * 2, R * 2); });
    const img = o.getImageData(0, 0, off.width, off.height), d = img.data;
    for (let i = 0; i < d.length; i += 4){ const a = d[i + 3] / 255; if (!a) continue; const t = Math.min(1, a * 1.6);
      const c = t < .33 ? [0, 106, 255] : t < .66 ? [255, 204, 0] : [204, 42, 29]; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = Math.round(Math.min(.75, t) * 255); }
    g.putImageData(img, 0, 0); g.setTransform(1, 0, 0, 1, 0, 0); g.scale(dpr, dpr);
    pts.forEach(e => { const [x, y] = pos(e); g.beginPath(); g.arc(x * s, y * s, 3.2, 0, 7); g.fillStyle = isF(e.hit) ? '#cc2a1d' : B(e.dead) ? '#c77700' : '#1a1a1a'; g.fill(); g.lineWidth = 1.2; g.strokeStyle = '#fff'; g.stroke(); });

    // CTR table
    const views = E.filter(e => e.type === 'screen_view' && e.screen === sid && (!task || e.task === task)).length;
    const exits = E.filter(e => e.type === 'screen_exit' && e.screen === sid && (!task || e.task === task));
    const tg = {}; ev.forEach(e => { const k = isF(e.hit) ? '(empty space)' : (e.target || e.label || '?'); (tg[k] = tg[k] || {n:0, people:new Set(), dead: B(e.dead), miss: isF(e.hit), dest: e.dest, label: e.label}); tg[k].n++; tg[k].people.add(e.session); });
    const ctr = Object.entries(tg).sort((a, b) => b[1].n - a[1].n).map(([k, v]) => ({element: k, label: v.label, taps: v.n, people: v.people.size, ctr: pct(v.people.size, new Set(E.filter(e => e.type === 'screen_view' && e.screen === sid).map(e => e.session)).size), kind: v.miss ? 'misclick' : v.dead ? 'not built' : 'works', goes_to: v.dest || ''}));
    CSV.ctr = ctr;
    $('#tCtr').innerHTML = `<thead><tr><th>Element</th><th class="n">Taps</th><th class="n">People</th><th class="n">CTR</th><th>Type</th></tr></thead><tbody>` + ctr.map(r => `<tr><td>${esc(r.element)}${r.label && r.label !== r.element ? `<div class="small muted">${esc(r.label)}</div>` : ''}</td><td class="n">${r.taps}</td><td class="n">${r.people}</td><td class="n">${r.ctr ?? '–'}%</td><td class="small">${r.kind}</td></tr>`).join('') + '</tbody>';
    $('#hKpis').innerHTML = [[views, 'views'], [ev.length, 'taps'], [(pct(ev.filter(e => isF(e.hit)).length, ev.length) ?? '–') + '%', 'misclicks'], [fmt(median(exits.map(e => N(e.dwell_ms))) / 1000, 1) + ' s', 'median time on screen']].map(([v, l]) => `<div class="kpi"><div class="v">${v}</div><div class="l">${l}</div></div>`).join('');
  }

  // ---------- CSV ----------
  function download(name){
    const rows = CSV[name] || []; if (!rows.length) return;
    const cols = Object.keys(rows[0]);
    const csv = [cols.join(',')].concat(rows.map(r => cols.map(c => { const v = r[c] == null ? '' : String(r[c]); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }).join(','))).join('\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], {type: 'text/csv'})); a.download = `${name}-${$('#fStudy').value}.csv`; document.body.appendChild(a); a.click(); a.remove();
  }

  // ---------- Wire up ----------
  loadAllStudies().then(s => { STUDIES = s; });
  try { $('#key').value = localStorage.getItem('ust-key') || ''; } catch(e) {}
  $('#load').onclick = loadSheet; $('#refresh').onclick = loadSheet;
  $('#files').onchange = e => loadResultFiles(e.target.files);
  $('#fStudy').onchange = () => { $('#fVersion').value = ''; render(); };
  $('#fVersion').onchange = render; $('#fDone').onchange = render;
  $('#hScreen').onchange = drawHeat; $('#hTask').onchange = drawHeat; $('#hMode').onchange = drawHeat;
  document.querySelectorAll('[data-csv]').forEach(b => b.onclick = () => download(b.dataset.csv));
  window.__results = {addRows, render, RAW: () => RAW};
})();
