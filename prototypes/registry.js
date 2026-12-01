/* Prototype registry.
   To add a prototype (e.g. admin dashboard or kiosk):
   1. Make a folder prototypes/<id>/ with its CSS and a screens file that calls Proto.register('<id>', {...}).
   2. Add an entry below listing its files in load order.
   3. Add a study for it in studies/registry.js. */
window.PROTOTYPES = {
  teams: { title: 'Team app (phone)', files: ['prototypes/teams/teams.css', 'prototypes/teams/components.js', 'prototypes/teams/screens.js'] },
  pos:   { title: 'Register (POS)',   files: ['prototypes/pos/pos.css', 'prototypes/pos/pos.js'] }
  // kiosk: { title: 'Kiosk', files: ['prototypes/kiosk/kiosk.css', 'prototypes/kiosk/screens.js'] },
  // admin: { title: 'Manager dashboard', files: ['prototypes/admin/admin.css', 'prototypes/admin/screens.js'] },
};

window.loadFiles = function(files){
  return files.reduce((p, f) => p.then(() => new Promise((res, rej) => {
    if (document.querySelector(`[data-src="${f}"]`)) return res();
    let el;
    if (f.endsWith('.css')) { el = document.createElement('link'); el.rel = 'stylesheet'; el.href = f; }
    else { el = document.createElement('script'); el.src = f; }
    el.dataset.src = f; el.onload = res; el.onerror = () => rej(new Error('Could not load ' + f));
    document.head.appendChild(el);
  })), Promise.resolve());
};
window.loadPrototype = function(id){
  const p = window.PROTOTYPES[id];
  if (!p) return Promise.reject(new Error('Unknown prototype ' + id));
  return window.loadFiles(p.files).then(() => (document.fonts ? document.fonts.ready : null)).then(() => Proto.get(id));
};
