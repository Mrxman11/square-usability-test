/* Team app study — comprehension & transfer study, Part 1 (phone).
   Screen ids (start, success) are the keys in prototypes/teams/screens.js:
   A night before · B before shift (hub) · C ready to clock in · D on shift · E on break · F time to clock out · G past end
   Bump `version` whenever you change the design or the tasks. */
(function(){
const SPARE = [
    {id:'T1', start:'C', title:'Clock in', when:'It’s Tuesday, 6:56 AM. You just walked into the café.', prompt:'Clock in for your shift using the app.', short:'Clock in for your shift.',
      success:{screens:['D0']}, optimal:2,
      questions:[{id:'clockin_time', type:'choice', text:'What time were you clocked in?', options:['6:55 AM','6:56 AM','7:00 AM','Not sure'], correct:'6:56 AM'}, {type:'confidence'}, {type:'seq'}]},
    {id:'T2', start:'D', title:'Take your break', when:'It’s Tuesday, 10:58 AM. You’re on shift.', prompt:'Start your paid break. When the break is over, show that you’re back.', short:'Start your break, then end it.',
      success:{screens:['D2']}, optimal:2,
      questions:[{id:'break_len', type:'choice', text:'How long was your break?', options:['5 minutes','15 minutes','30 minutes','Not sure'], correct:'15 minutes'}, {type:'confidence'}, {type:'seq'}]},
    {id:'T3', start:'F', title:'Clock out', when:'It’s Tuesday, 2:58 PM.', prompt:'Your shift is ending. Clock out.', short:'Clock out.',
      success:{screens:['F3']}, optimal:2,
      questions:[{id:'worked', type:'choice', text:'How long did you work today?', options:['8 h exactly','8 h 2 m','8 h 16 m','Not sure'], correct:'8 h 2 m'}, {type:'confidence'}, {type:'seq'}]},
    {id:'T5', start:'B', title:'Your Friday shift', when:'It’s Tuesday, 6:15 AM.', prompt:'Find out what time your Friday shift starts now, and why it changed. Tap <b>I’m done</b> when you know.', short:'Find Friday’s start time and why it changed.',
      success:{screens:['CH','SD-Fri','S-Fri']}, autoEnd:false, optimal:2,
      questions:[{id:'fri_start', type:'choice', text:'What time does your Friday shift start?', options:['9:00 AM','11:00 AM','12:00 PM','Not sure'], correct:'12:00 PM'},
        {id:'fri_why', type:'choice', text:'Why did it change?', options:['I asked to switch','Alex is covering a late delivery','The café changed its hours','Not sure'], correct:'Alex is covering a late delivery'}, {type:'confidence'}, {type:'seq'}]},
    {id:'T8', start:'B', title:'This week’s earnings', when:'It’s Tuesday, 6:15 AM.', prompt:'Find out how much you’ve earned so far this week. Tap <b>I’m done</b> when you know.', short:'Find how much you’ve earned this week.',
      success:{screens:['ER']}, autoEnd:false, optimal:1,
      questions:[{id:'earned', type:'choice', text:'How much have you earned so far this week?', options:['$131.20','$144.00','$310.55','Not sure'], correct:'$131.20'}, {type:'confidence'}, {type:'seq'}]}
];

Study.register({
  id: 'teams',
  version: 'v2.6',
  prototype: 'teams',
  title: 'Square Team app — usability test',
  kicker: 'Usability study · about 8 minutes',
  summary: 'Reading what the home screen tells you about your shift, a late clock-out, and picking up or giving away a shift.',
  minutes: 8,
  welcome: `<p>Thanks for helping! You’ll try a prototype of a scheduling app for café staff and do a few short tasks. We’re testing the <b>design</b>, not you — if something is confusing, that’s exactly what we need to know.</p>
    <p class="muted">It’s a prototype, so some buttons don’t do anything. Work on a phone if you can; a computer works too.</p>`,
  scenarioTitle: 'You’re John Doe',
  scenario: `<p>You work as a <b>Cashier/Barista</b> at <b>Cafe Workplace</b>. Your manager is <b>Alex</b>.</p>
    <p>It’s the week of <b>Sun Sep 27 – Sat Oct 3</b>. Each task tells you what day and time it is.</p>`,
  pre: Study.common.background,
  tasks: [
    {id:'G1', mode:'read', start:'A', title:'What’s happening?', when:'It’s Monday, 8:00 PM.', prompt:'Look at the app’s home screen and answer the question next to it.',
      questions:[{id:'state', type:'choice', text:'What is the screen telling you about your shift?', options:['A shift is happening right now','My next shift starts tomorrow at 7:00 AM','My shift is over','I have no shifts coming up','Not sure'], correct:'My next shift starts tomorrow at 7:00 AM'}, {type:'confidence'}]},
    {id:'G2', mode:'read', start:'B', title:'What’s happening?', when:'It’s Tuesday, 6:15 AM.', prompt:'Look at the app’s home screen and answer the question next to it.',
      questions:[{id:'state', type:'choice', text:'What is the screen telling you?', options:['I can clock in now','My shift starts in 45 minutes and I can’t clock in yet','I’m late for my shift','I’m on shift right now','Not sure'], correct:'My shift starts in 45 minutes and I can’t clock in yet'}, {type:'confidence'}]},
    {id:'G3', mode:'read', start:'F', title:'What’s happening?', when:'It’s Tuesday, 2:58 PM.', prompt:'Look at the app’s home screen and answer the question next to it.',
      questions:[{id:'state', type:'choice', text:'What is the screen telling you?', options:['My shift hasn’t started yet','I’m on shift and it ends in 2 minutes','I’m past the end of my shift','I’m on a break','Not sure'], correct:'I’m on shift and it ends in 2 minutes'}, {type:'confidence'}]},
    {id:'G4', mode:'read', start:'G', title:'What’s happening?', when:'It’s Tuesday, 3:12 PM.', prompt:'Look at the app’s home screen and answer the question next to it.',
      questions:[{id:'state', type:'choice', text:'What is the screen telling you?', options:['My shift ends in 12 minutes','I’m past my scheduled end and should clock out','I’m on a break','My shift hasn’t started yet','Not sure'], correct:'I’m past my scheduled end and should clock out'}, {type:'confidence'}]},

    // ---- Tasks (navigate). Success = reaching the goal screen.,
    {id:'T4', start:'G', title:'Clock out (running late)', when:'It’s Tuesday, 3:12 PM. A rush kept you past your shift.', prompt:'Clock out now.', short:'Clock out.',
      success:{screens:['G3']}, optimal:2,
      questions:[{id:'extra_min', type:'choice', text:'What happens to the extra 12 minutes?', options:['They’re paid automatically','Alex (your manager) has to approve them','They aren’t counted','Not sure'], correct:'Alex (your manager) has to approve them'}, {type:'confidence'}, {type:'seq'}]},
    {id:'T6', start:'B', title:'Pick up an extra shift', when:'It’s Tuesday, 6:15 AM.', prompt:'You’d like more hours this week. Pick up an extra shift.', short:'Pick up an extra shift this week.',
      success:{screens:['OS2']}, optimal:3,
      questions:[{id:'thu_yours', type:'choice', text:'Is the Thursday shift yours now?', options:['Yes — it’s on my schedule','Not yet — I requested it and Alex has to approve','No — someone else has it','Not sure'], correct:'Not yet — I requested it and Alex has to approve'}, {type:'confidence'}, {type:'seq'}]},
    {id:'T7', start:'B', title:'Give away a shift', when:'It’s Tuesday, 6:15 AM.', prompt:'You can’t work on Saturday. Offer your Saturday shift to your coworkers.', short:'Offer your Saturday shift to coworkers.',
      success:{screens:['GA2']}, optimal:4,
      questions:[{id:'sat_still', type:'choice', text:'Do you still have to work on Saturday?', options:['No — it’s gone from my schedule','Yes — until Alex approves someone else','Only if nobody claims it within 24 hours','Not sure'], correct:'Yes — until Alex approves someone else'}, {type:'confidence'}, {type:'seq'}]}
  ],
  // Tasks cut in v2 to focus on the color and outline rules. To bring one back, move it into `tasks` and bump the version.
  spare: SPARE,
  post: Study.common.wrapUp('app'),
  thanks: '<p class="muted">If you were asked to, now open the register test from the same link list.</p>'
});
})();
