/**
 * Usability test collector — paste this whole file into your Google Sheet:
 *   Extensions → Apps Script → replace Code.gs with this → Save
 *   Deploy → New deployment → type "Web app" → Execute as: Me → Who has access: Anyone → Deploy
 * Copy the web app URL (ends in /exec) into config.js → SHEETS_URL.
 *
 * Change RESULTS_KEY below to your own password. The results page asks for it.
 */
const RESULTS_KEY = 'change-this-key';

const COLUMNS = {
  Sessions:  ['id','ts','session','participant','study','version','phase','viewport','device','touch','duration_s','completed','ua','referrer'],
  Tasks:     ['id','ts','session','participant','study','version','task','task_title','mode','start_screen','scenario','outcome','success','reached_goal','result_correct','time_ms','clicks','misclicks','dead_clicks','backs','screens_visited','path','first_click_target','first_click_hit','first_click_ms','optimal_steps','extra_steps'],
  Responses: ['id','ts','session','participant','study','version','task','question_id','question','type','answer','correct','correct_answer'],
  Events:    ['id','ts','t','session','participant','study','version','task','type','screen','screen_name','x','y','path','rx','ry','scroll_y','hit','dead','target','label','dest','dwell_ms','cause','extra']
};
const KIND_TO_SHEET = {session: 'Sessions', task: 'Tasks', answer: 'Responses', event: 'Events'};

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    const body = JSON.parse(e.postData.contents || '{}');
    const rows = Array.isArray(body.rows) ? body.rows : [];
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const groups = {};
    rows.forEach(function (r) {
      const name = KIND_TO_SHEET[r.kind];
      if (!name) return;
      (groups[name] = groups[name] || []).push(r);
    });
    Object.keys(groups).forEach(function (name) {
      const sh = sheet_(ss, name);
      const cols = COLUMNS[name];
      const values = groups[name].map(function (r) {
        return cols.map(function (c) {
          const v = r[c];
          if (v === undefined || v === null) return '';
          if (typeof v === 'string' && /^[=+\-@]/.test(v)) return "'" + v; // keep text from being read as a formula
          return v;
        });
      });
      sh.getRange(sh.getLastRow() + 1, 1, values.length, cols.length).setValues(values);
    });
    return json_({ok: true, received: rows.length});
  } catch (err) {
    return json_({ok: false, error: String(err)});
  } finally {
    lock.releaseLock();
  }
}

function doGet(e) {
  const p = (e && e.parameter) || {};
  if (p.ping) return json_({ok: true});
  if (p.key !== RESULTS_KEY) return json_({error: 'Wrong results password'});
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const out = {};
  Object.keys(COLUMNS).forEach(function (name) {
    const sh = ss.getSheetByName(name);
    if (!sh || sh.getLastRow() < 2) { out[name] = []; return; }
    const v = sh.getDataRange().getValues();
    const head = v.shift();
    out[name] = v.map(function (r) { const o = {}; head.forEach(function (k, i) { o[k] = r[i]; }); return o; });
  });
  return json_(out);
}

function sheet_(ss, name) {
  let sh = ss.getSheetByName(name);
  if (!sh) sh = ss.insertSheet(name);
  if (sh.getLastRow() === 0) {
    const cols = COLUMNS[name];
    sh.getRange(1, 1, 1, cols.length).setValues([cols]).setFontWeight('bold');
    sh.setFrozenRows(1);
  }
  return sh;
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

/** Optional: run once from the editor (Run → setup) to create all tabs with headers. */
function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  Object.keys(COLUMNS).forEach(function (n) { sheet_(ss, n); });
}
