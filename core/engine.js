/* Prototype engine: registers prototypes, renders screens, handles taps, reports every interaction.
   A prototype is plain data + render functions (see prototypes/*). No build step. */
(function(){
  const Protos = {};
  window.Proto = {
    register(id, def){ def.id = id; Protos[id] = def; },
    get(id){ return Protos[id]; },
    all(){ return Protos; }
  };

  function pathOf(el, root){
    const p = [];
    while (el && el !== root){ const par = el.parentElement; if(!par) break; p.unshift(Array.prototype.indexOf.call(par.children, el)); el = par; }
    return p.join('.');
  }
  function resolvePath(root, path){
    if (path === '' || path == null) return root;
    let el = root;
    for (const i of String(path).split('.')){ if(!el || !el.children[+i]) return null; el = el.children[+i]; }
    return el;
  }
  window.Proto.resolvePath = resolvePath;

  class Player {
    constructor(host, def, opts){
      this.host = host; this.def = def; this.opts = opts || {};
      this.state = this.opts.state || (def.initState ? def.initState(this.opts.stateOpts || {}) : {});
      this.history = []; this.timers = []; this.screenId = null; this.enteredAt = 0;
      this.stage = document.createElement('div'); this.stage.className = 'pstage';
      this.dev = document.createElement('div'); this.dev.className = 'pdevice pdevice-' + (def.device.kind || 'phone');
      this.dev.style.width = def.device.w + 'px'; this.dev.style.height = def.device.h + 'px';
      this.scr = document.createElement('div'); this.scr.className = 'scr';
      this.scr.style.width = def.device.w + 'px'; this.scr.style.height = def.device.h + 'px';
      this.dev.appendChild(this.scr); this.stage.appendChild(this.dev); host.appendChild(this.stage);
      if (this.opts.interactive !== false){
        this._onClick = e => this.handleClick(e);
        this.scr.addEventListener('click', this._onClick, true);
      }
      if (this.opts.fit !== false){
        this.ro = new ResizeObserver(() => this.fit()); this.ro.observe(host);
      }
      this.ctx = {
        go: id => this.go(id, 'action'),
        back: () => this.back(),
        after: (ms, fn) => { const t = setTimeout(() => { fn(); }, ms); this.timers.push(t); return t; },
        rerender: () => this.render(true),
        emit: (type, data) => this.emit(type, data),
        player: this
      };
      this.go(this.opts.start || def.start, 'start');
    }
    emit(type, data){ if (this.opts.onEvent) this.opts.onEvent(type, Object.assign({screen: this.screenId, screenName: this.screenName()}, data || {})); }
    screenName(){ const s = this.def.screens[this.screenId]; return s ? (s.name || this.screenId) : this.screenId; }
    fit(){
      const W = this.def.device.w, H = this.def.device.h;
      const r = this.host.getBoundingClientRect();
      let s = Math.min(r.width / W, r.height / H);
      if (this.opts.maxScale) s = Math.min(s, this.opts.maxScale);
      if (!isFinite(s) || s <= 0) s = 1;
      this.scale = s;
      this.dev.style.transform = `scale(${s})`;
      this.stage.style.width = W * s + 'px'; this.stage.style.height = H * s + 'px';
    }
    clearTimers(){ this.timers.forEach(clearTimeout); this.timers = []; if (this.live) { clearInterval(this.live); this.live = null; } }
    go(id, cause){
      if (!this.def.screens[id]) { console.warn('Unknown screen', id); return; }
      const now = performance.now();
      if (this.screenId) { this.emit('screen_exit', {dwell: Math.round(now - this.enteredAt), to: id}); this.history.push(this.screenId); }
      this.clearTimers();
      this.screenId = id; this.enteredAt = now;
      this.render();
      const s = this.def.screens[id];
      if (!this.opts.passive){
        if (s.onEnter) s.onEnter(this.state, this.ctx);
        if (s.live) this.live = setInterval(() => this.render(true), 1000);
      }
      this.emit('screen_view', {cause: cause || 'link'});
      if (this.opts.onScreen) this.opts.onScreen(id, this.state);
    }
    back(){
      const prev = this.history.pop();
      if (!prev) return;
      const now = performance.now();
      this.emit('screen_exit', {dwell: Math.round(now - this.enteredAt), to: prev});
      this.clearTimers();
      this.screenId = prev; this.enteredAt = now; this.render();
      const s = this.def.screens[prev];
      if (!this.opts.passive){
        if (s.onEnter) s.onEnter(this.state, this.ctx);
        if (s.live) this.live = setInterval(() => this.render(true), 1000);
      }
      this.emit('screen_view', {cause: 'back'});
      if (this.opts.onScreen) this.opts.onScreen(prev, this.state);
    }
    render(keepScroll){
      const s = this.def.screens[this.screenId];
      let scrolls = [];
      if (keepScroll) scrolls = [...this.scr.querySelectorAll('.scroll')].map(e => e.scrollTop);
      this.scr.className = 'scr ' + (this.def.cls || '') + ' ' + (s.cls || '') + (this.opts.tall ? ' tall' : '');
      this.scr.dataset.screen = this.screenId;
      this.scr.innerHTML = s.render(this.state, this.ctx);
      if (keepScroll) [...this.scr.querySelectorAll('.scroll')].forEach((e, i) => { if (scrolls[i] != null) e.scrollTop = scrolls[i]; });
      if (this.opts.tall){ this.scr.style.height = 'auto'; this.dev.style.height = 'auto'; }
    }
    handleClick(e){
      if (this.opts.locked) { e.stopPropagation(); e.preventDefault(); return; }
      const rect = this.scr.getBoundingClientRect();
      const sc = this.scale || 1;
      const x = Math.round((e.clientX - rect.left) / sc), y = Math.round((e.clientY - rect.top) / sc);
      const deep = e.target.nodeType === 1 ? e.target : e.target.parentElement;
      const hit = deep.closest('[data-go],[data-act],[data-back],[data-dead],input,textarea');
      const ref = hit && this.scr.contains(hit) ? hit : deep;
      const rr = ref.getBoundingClientRect();
      const scroller = deep.closest('.scroll');
      const info = {
        x, y, path: pathOf(ref, this.scr),
        rx: Math.round((e.clientX - rr.left) / sc), ry: Math.round((e.clientY - rr.top) / sc),
        scrollY: scroller ? Math.round(scroller.scrollTop) : 0,
        hit: !!(hit && this.scr.contains(hit)),
        dead: !!(hit && hit.dataset.dead != null),
        target: hit ? (hit.dataset.id || hit.dataset.go || hit.dataset.act || (hit.dataset.back != null ? 'back' : '') || hit.dataset.dead || '') : (deep.dataset.id || ''),
        label: (hit || deep).getAttribute('aria-label') || ((hit || deep).innerText || (hit || deep).textContent || '').trim().replace(/\s+/g, ' ').slice(0, 60)
      };
      if (info.hit && !info.dead) info.dest = hit.dataset.go || (hit.dataset.back != null ? 'BACK' : 'act:' + hit.dataset.act);
      if (hit && /^(INPUT|TEXTAREA)$/.test(hit.tagName)) { info.target = hit.getAttribute('aria-label') || 'field'; this.emit('click', info); return; }
      this.emit('click', info);
      if (info.hit && info.dead) { this.unavailable(info.target); return; }
      if (!info.hit) return;
      e.preventDefault(); e.stopPropagation();
      if (hit.dataset.go) this.go(hit.dataset.go, 'link');
      else if (hit.dataset.back != null) this.back();
      else if (hit.dataset.act){
        const fn = this.def.actions && this.def.actions[hit.dataset.act];
        if (!fn) return;
        const next = fn(this.state, hit.dataset.arg, this.ctx, hit);
        if (next) this.go(next, 'action'); else if (next !== false) this.render(true);
      }
    }
    // Tapping something the prototype doesn't include shows a short note instead of doing nothing.
    // Set `unavailable: false` on a prototype to turn it off, or list target ids in `unavailable.skip`
    // (for designed disabled states, or the item that's already selected).
    unavailable(id){
      const cfg = this.def.unavailable;
      if (cfg === false || (cfg && (cfg.skip || []).includes(id))) return;
      let el = this.dev.querySelector('.unavail');
      if (!el){
        el = document.createElement('div'); el.className = 'unavail'; el.setAttribute('role', 'status');
        el.innerHTML = '<div class="ua-card"><div class="ua-ic">i</div><div class="ua-tx"><div class="ua-t">This feature isn’t available right now</div><div class="ua-s">It isn’t part of this prototype. Try something else.</div></div></div>';
        el.addEventListener('click', ev => { ev.stopPropagation(); el.classList.remove('show'); });
        this.dev.appendChild(el);
      }
      el.style.bottom = ((cfg && cfg.bottom) || 104) + 'px';
      el.classList.remove('show'); void el.offsetWidth; el.classList.add('show');
      clearTimeout(this._uaT); this._uaT = setTimeout(() => el.classList.remove('show'), (cfg && cfg.ms) || 2000);
    }
    destroy(){ clearTimeout(this._uaT); this.clearTimers(); if (this.ro) this.ro.disconnect(); this.scr.removeEventListener('click', this._onClick, true); this.stage.remove(); }
  }
  window.Player = Player;
})();
