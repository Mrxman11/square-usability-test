/* Icon set. Paths copied from the Figma exports where available; all use currentColor. */
(function(){
  const I = {
    // 18px set (Time & Ownership components)
    clock:   [18,'<path d="M15.375 9A6.375 6.375 0 1 1 2.625 9a6.375 6.375 0 0 1 12.75 0Z" stroke-width="1.5"/><path d="M9 5.625V9l2.25 1.5" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>'],
    calendar:[18,'<path d="M5.25 4.125h7.5A2.25 2.25 0 0 1 15 6.375v6.375A2.25 2.25 0 0 1 12.75 15h-7.5A2.25 2.25 0 0 1 3 12.75V6.375a2.25 2.25 0 0 1 2.25-2.25Z" stroke-width="1.5"/><path d="M3 7.5h12M6.375 2.625v3M11.625 2.625v3" stroke-width="1.5" stroke-linecap="round"/>'],
    tick:    [18,'<path d="M3.75 9.375 7.125 12.75l7.125-7.125" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/>'],
    cup:     [18,'<path d="M3.75 6.75H12v3.75a3.75 3.75 0 0 1-3.75 3.75H7.5a3.75 3.75 0 0 1-3.75-3.75V6.75Z" stroke-width="1.35" stroke-linejoin="round"/><path d="M12 7.5h1.125a1.875 1.875 0 0 1 0 3.75H12" stroke-width="1.35"/><path d="M6 2.625v1.5M8.25 2.625v1.5" stroke-width="1.35" stroke-linecap="round"/>'],
    chev:    [20,'<path d="M7.5 4.167 13.333 10 7.5 15.833" stroke-width="1.667" stroke-linecap="round" stroke-linejoin="round"/>'],
    // 24px set
    back:    [24,'<path d="M19 12H5m6 6-6-6 6-6" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>'],
    close:   [24,'<path d="M6 6l12 12M18 6 6 18" stroke-width="1.8" stroke-linecap="round"/>'],
    home:    [24,'<path d="M4 11 12 4l8 7v9H4v-9Z" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>'],
    schedule:[24,'<path d="M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Z" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 8.5h16M13 20l7-7" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>'],
    me:      [24,'<path d="M15.5 8a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0Z" stroke-width="1.8"/><path d="M4.5 20c0-1.46.79-2.86 2.2-3.89C8.1 15.08 10.01 14.5 12 14.5s3.9.58 5.3 1.61c1.41 1.03 2.2 2.43 2.2 3.89h-15Z" stroke-width="1.8" stroke-linejoin="round"/>'],
    team:    [24,'<path d="M10 6a2 2 0 1 1-4 0 2 2 0 0 1 4 0ZM18 6a2 2 0 1 1-4 0 2 2 0 0 1 4 0ZM14 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z" stroke-width="1.8"/><path d="M3 13c.27-.69.82-1.28 1.56-1.65A4 4 0 0 1 7 11m14 2c-.27-.69-.82-1.28-1.56-1.65A4 4 0 0 0 17 11M7.5 20c0-.93.47-1.82 1.32-2.47A5.3 5.3 0 0 1 12 16.5c1.19 0 2.34.37 3.18 1.03.85.65 1.32 1.54 1.32 2.47h-9Z" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>'],
    more:    [24,'<path d="M4 6h16M4 12h16M4 18h16" stroke-width="1.8" stroke-linecap="round"/>'],
    bell:    [24,'<path d="M6 16v-5a6 6 0 1 1 12 0v5l1.5 2h-15L6 16Z" stroke-width="1.75" stroke-linejoin="round"/><path d="M10 20.5a2 2 0 0 0 4 0" stroke-width="1.75" stroke-linecap="round"/>'],
    plus:    [24,'<path d="M12 5v14M5 12h14" stroke-width="1.75" stroke-linecap="round"/>'],
    edit:    [24,'<path d="M4 20h4L19 9l-4-4L4 16v4Z" stroke-width="1.75" stroke-linejoin="round"/>'],
    register:[24,'<rect x="4" y="4" width="16" height="11" rx="2" stroke-width="1.75"/><path d="M8 20h8M12 15v5" stroke-width="1.75" stroke-linecap="round"/>'],
    phone:   [24,'<rect x="7" y="3" width="10" height="18" rx="2" stroke-width="1.75"/><path d="M11 18h2" stroke-width="1.75" stroke-linecap="round"/>'],
    swap:    [24,'<path d="M7 7h12l-3-3M17 17H5l3 3" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/>'],
    user:    [24,'<circle cx="12" cy="8" r="4" stroke-width="1.75"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6" stroke-width="1.75" stroke-linecap="round"/>'],
    cal:     [24,'<rect x="4" y="5" width="16" height="15" rx="2" stroke-width="1.75"/><path d="M4 10h16M9 3v4M15 3v4" stroke-width="1.75" stroke-linecap="round"/>'],
    dollar:  [24,'<path d="M12 3v18M16 7.5c-.5-1.5-2-2.5-4-2.5-2.5 0-4 1.3-4 3s1.5 2.5 4 3 4 1.3 4 3-1.5 3-4 3c-2 0-3.5-1-4-2.5" stroke-width="1.75" stroke-linecap="round"/>'],
    msg:     [24,'<path d="M4 5h16v11H9l-5 4V5Z" stroke-width="1.75" stroke-linejoin="round"/>'],
    checkCircle:[24,'<circle cx="12" cy="12" r="9" stroke-width="1.75"/><path d="m8 12.5 3 3 5-6" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/>'],
    check:   [24,'<path d="m5 12.5 4.5 4.5L19 7.5" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'],
    personAdd:[24,'<circle cx="10" cy="8" r="3.5" stroke-width="1.8"/><path d="M3.5 19.5c.6-3 3.2-5 6.5-5 1.3 0 2.5.3 3.5.9M18 14v6M15 17h6" stroke-width="1.8" stroke-linecap="round"/>'],
    chevR:   [24,'<path d="m9 5 7 7-7 7" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>'],
    lock:    [18,'<rect x="3.75" y="8.25" width="10.5" height="7.5" rx="1.5" stroke-width="1.5"/><path d="M6 8.25V6a3 3 0 0 1 6 0v2.25" stroke-width="1.5"/>'],
    alert:   [18,'<path d="M9 2.6 16.2 15H1.8L9 2.6Z" stroke-width="1.5" stroke-linejoin="round"/><path d="M9 7.2v3.6" stroke-width="1.5" stroke-linecap="round"/><circle cx="9" cy="12.9" r=".4" stroke-width="1.2"/>'],
    del:     [24,'<path d="M9 5h11v14H9l-6-7 6-7Z" stroke-width="1.8" stroke-linejoin="round"/><path d="m12 9 5 6m0-6-5 6" stroke-width="1.8" stroke-linecap="round"/>'],
    drawer:  [18,'<rect x="2.5" y="7" width="13" height="7.5" rx="1.5" stroke-width="1.4"/><path d="M5 7V4.5h8V7M7 10.5h4" stroke-width="1.4" stroke-linecap="round"/>'],
    display: [18,'<rect x="2" y="3.5" width="10" height="8" rx="1.3" stroke-width="1.4"/><rect x="8" y="7" width="8" height="7.5" rx="1.3" stroke-width="1.4"/>'],
    chevDown:[18,'<path d="m4.5 7 4.5 4.5L13.5 7" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>'],
    wifi:    [18,'<path d="M2.2 7a9.5 9.5 0 0 1 13.6 0M4.6 9.6a6.2 6.2 0 0 1 8.8 0M7 12.2a2.8 2.8 0 0 1 4 0" stroke-width="1.5" stroke-linecap="round"/><circle cx="9" cy="14.6" r=".9" fill="currentColor" stroke="none"/>'],
    grid:    [24,'<rect x="4" y="4" width="6.5" height="6.5" rx="1.5" stroke-width="1.8"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5" stroke-width="1.8"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5" stroke-width="1.8"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5" stroke-width="1.8"/>'],
    arrows:  [24,'<path d="M4 8h15l-3-3M20 16H5l3 3" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>'],
    receipt: [24,'<path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z" stroke-width="1.8" stroke-linejoin="round"/><path d="M9 8h6M9 12h6" stroke-width="1.8" stroke-linecap="round"/>'],
    bellSlash:[16,'<path d="M3 11V8.5A4.5 4.5 0 0 1 10.3 5M12.5 8v3l1 1H4" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M6.7 14h2.6M1.7 1.7l12.6 12.6" stroke-width="1.8" stroke-linecap="round"/>'],
  };
  window.Icon = function(name, size, color, extra){
    const d = I[name]; if(!d) return '';
    const s = size || d[0];
    return `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 ${d[0]} ${d[0]}" fill="none" stroke="currentColor" style="color:${color||'currentColor'}${extra?';'+extra:''}" aria-hidden="true">${d[1]}</svg>`;
  };
  window.Icon.names = Object.keys(I);
})();
