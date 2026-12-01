/* Tracker: queues rows and sends them to the Google Sheet (Apps Script web app).
   Unsent rows are kept in the browser and retried, so a flaky connection does not lose data.
   Row kinds: session · event · task · answer (each becomes its own tab in the Sheet). */
(function(){
  const KEY = 'ust-queue-v1';
  const T = {
    meta: {}, queue: [], all: [], seq: 0, ctx: {}, preview: false,
    init(meta){
      this.meta = meta; this.preview = !!meta.preview;
      try { this.queue = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch(e) { this.queue = []; }
      this.timer = setInterval(() => this.flush(), 4000);
      addEventListener('pagehide', () => this.flush(true));
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') this.flush(true); });
    },
    row(kind, data){
      const m = this.meta;
      const r = Object.assign({
        kind, id: m.session + '-' + (++this.seq), ts: new Date().toISOString(), t: Math.round(performance.now()),
        session: m.session, participant: m.participant, study: m.study, version: m.version, task: this.ctx.task || ''
      }, data);
      for (const k in r) if (r[k] && typeof r[k] === 'object') r[k] = JSON.stringify(r[k]);
      this.all.push(r);
      if (!this.preview) { this.queue.push(r); this.persist(); if (this.queue.length >= 40) this.flush(); }
      return r;
    },
    persist(){ try { localStorage.setItem(KEY, JSON.stringify(this.queue.slice(-5000))); } catch(e) {} },
    flush(useBeacon){
      const url = (window.CONFIG || {}).SHEETS_URL;
      if (!url || !this.queue.length || this.sending) return;
      const batch = this.queue.slice(0, 250);
      const body = JSON.stringify({rows: batch});
      const done = () => { this.queue.splice(0, batch.length); this.persist(); };
      if (useBeacon && navigator.sendBeacon) {
        if (navigator.sendBeacon(url, new Blob([body], {type: 'text/plain;charset=utf-8'}))) done();
        return;
      }
      this.sending = true;
      fetch(url, {method: 'POST', mode: 'no-cors', headers: {'Content-Type': 'text/plain;charset=utf-8'}, body, keepalive: body.length < 60000})
        .then(done).catch(() => {}).finally(() => { this.sending = false; });
    },
    pending(){ return this.queue.length; },
    exportJSON(){ return JSON.stringify(this.all, null, 1); }
  };
  window.Tracker = T;
})();
