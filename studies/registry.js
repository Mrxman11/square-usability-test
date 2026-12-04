/* Study registry. Each study is one test participants can take (one prototype + a task list).
   To add a study: create studies/<id>.js that calls Study.register({...}) and add it below.
   Bump `version` in a study file whenever you change the design or tasks, so results stay separated by iteration. */
window.STUDY_FILES = {
  teams: 'studies/teams.js',
  pos:   'studies/pos.js'
  // kiosk: 'studies/kiosk.js',
  // admin: 'studies/admin.js',
};

(function(){
  const S = {};
  window.Study = { register(s){ S[s.id] = s; }, get(id){ return S[id]; }, all(){ return S; } };
  window.loadStudy = function(id){
    const f = window.STUDY_FILES[id];
    if (!f) return Promise.reject(new Error('No study called “' + id + '”. Check the link.'));
    return window.loadFiles([f]).then(() => Study.get(id));
  };
  window.loadAllStudies = function(){ return window.loadFiles(Object.values(window.STUDY_FILES)).then(() => Study.all()); };
})();

/* Question blocks shared by every study (edit once, used everywhere). */
Study.common = {
  background: [
    {id:'service_work', type:'choice', text:'Have you worked in food service or retail?', options:['Yes, I do now','Yes, in the past','No']},
    {id:'square_use', type:'choice', text:'Have you used Square (the register or the Square Team app)?', options:['Yes, regularly','A few times','Never']},
    {id:'sched_apps', type:'multi', text:'Which scheduling apps have you used? (Pick all that apply.)', options:['7shifts','Square Team','Homebase','When I Work','HotSchedules','None of these','Other']}
  ],
  // Part 3 of the comprehension & transfer study: can people explain the system's two rules?
  wrapUp(appWord){
    // Each matching question only offers the meanings for its own rule (colors = time, outlines = ownership),
    // samples appear in a random order per participant, and the open questions come after the matching.
    const COLOR_MEANINGS = ['Planned for later','Starting soon','Happening now','Running past the end','Just finished','Not sure'];
    const LINE_MEANINGS = ['Yours','Someone else’s','Open — anyone can pick it up','Requested — waiting for approval','Not sure'];
    return [
      // Samples show only a color or an outline, never text, so the answer isn't given away.
      {title:'Match each color to a meaning', intro:'Each picture is part of an app screen, with the words swapped for placeholder text. Look at the highlighted card and pick the meaning that fits its color best.', questions:[
        {id:'match_color', type:'match', text:'Colors', options:COLOR_MEANINGS, shuffle:true, items:[
          {id:'planned', img:'studies/samples/planned.png', name:'planned (lavender)', correct:'Planned for later',    style:'background:#eceafb'},
          {id:'soon', img:'studies/samples/soon.png',    name:'soon (light blue)',  correct:'Starting soon',        style:'background:#e8f1ff'},
          {id:'now', img:'studies/samples/now.png',     name:'now (solid blue)',   correct:'Happening now',        style:'background:#006aff'},
          {id:'late', img:'studies/samples/late.png',    name:'late (amber)',       correct:'Running past the end', style:'background:#fff1d6'},
          {id:'done', img:'studies/samples/done.png',    name:'just done (green)',  correct:'Just finished',        style:'background:#fff;box-shadow:inset 0 0 0 1px #d5d8dd;background-image:radial-gradient(circle,#3fca4b 0 9px,transparent 10px)'}
        ]}
      ]},
      {title:'Match each outline to a meaning', intro:'Look at the highlighted card in each picture and pick the meaning that fits its outline best. One meaning won’t be used.', questions:[
        {id:'match_line', type:'match', text:'Outlines', options:LINE_MEANINGS, shuffle:true, items:[
          {id:'mine', img:'studies/samples/mine.png',      name:'solid dark outline',  correct:'Yours',                            style:'background:#fff;box-shadow:inset 0 0 0 2px #1a1a1a'},
          {id:'open', img:'studies/samples/open.png',      name:'dashed grey outline', correct:'Open — anyone can pick it up',     style:'background:#fff;border:1.5px dashed #5c6068'},
          {id:'requested', img:'studies/samples/requested.png', name:'dashed dark outline', correct:'Requested — waiting for approval', style:'background:#fff;border:2px dashed #1a1a1a'}
        ]}
      ]},
      {title:'In your own words', intro:'No right or wrong answers — we want your own words.', questions:[
        {id:'rule_color', type:'text', text:`In this ${appWord}, what do you think the different colors meant?`, optional:true},
        {id:'rule_line', type:'text', text:'What do you think a solid outline meant? What about a dashed outline?', optional:true}
      ]},
      {title:`About the ${appWord} overall`, intro:'How much do you agree with each statement?', questions:[{id:'sus', type:'sus'}]},
      {title:'Last question', questions:[{id:'confusing', type:'text', text:'What, if anything, was confusing or surprising?', optional:true}]}
    ];
  }
};
