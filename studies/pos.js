/* Register (POS) study — comprehension & transfer study, Part 2 (a new channel).
   Scenarios are defined in prototypes/pos/pos.js: checkout · interrupt · declined · clockout.
   Bump `version` whenever you change the design or the tasks. */
(function(){
const SPARE = [
    {id:'P1', scenario:'checkout', title:'Ring up an order', when:'It’s 9:47 AM. You’re at the register.',
      prompt:'Log in (any 4 digits). A customer orders a <b>12 oz drip coffee with oat milk, for here</b>. Ring it up and get to the payment screen.', short:'Ring up a 12 oz drip coffee with oat milk, for here.',
      success:{screens:['payment'], check: s => s.cart.items.length === 1 && s.cart.items[0].name === 'Drip Coffee' && s.cart.items[0].size === '12 oz' && s.cart.items[0].milk === 'Oat' && s.cart.items[0].qty === 1 && s.cart.fulfillment === 'For Here'},
      optimal:6,
      questions:[{id:'total', type:'choice', text:'What was the total on the payment screen?', options:['$3.75','$4.25','$4.63','Not sure'], correct:'$4.63'}, {type:'confidence'}, {type:'seq'}]}
];

Study.register({
  id: 'pos',
  version: 'v3.0',
  prototype: 'pos',
  title: 'Square Register — usability test',
  kicker: 'Usability study · about 7 minutes · laptop or tablet',
  summary: 'Café register: an interrupted sale, a declined card and a late clock-out.',
  minutes: 7,
  welcome: `<p>Thanks for helping! You’ll use a prototype of a café register and do three short tasks. We’re testing the <b>design</b>, not you.</p>
    <p class="muted">Please use a laptop, desktop or tablet held sideways. It’s a prototype, so some buttons don’t do anything.</p>`,
  scenarioTitle: 'You’re John Doe',
  scenario: `<p>You work as a <b>Cashier/Barista</b> at <b>Cafe Workplace</b>, on <b>Register 1</b>. Your manager is <b>Alex</b>. It’s <b>Tuesday, Sep 29</b>.</p>
    <p>When a passcode is needed, type any 4 digits.</p>`,
  pre: Study.common.background.concat([{id:'did_teams', type:'choice', text:'Did you already do the Square Team app (phone) test?', options:['Yes','No']}]),
  tasks: [
    {id:'P2', scenario:'interrupt', mode:'look', title:'Back from an interruption', when:'It’s 10:20 AM.',
      prompt:'You’re in the middle of a sale. Partway through, you’ll be pulled away for a moment. When you’re back, look at the register and answer a few questions.', short:'Look at the register after you come back.',
      interrupt:{at:2500, seconds:20, text:'A coworker needs help in the back. Wait here until the timer runs out.'},
      questions:[{id:'whose', type:'choice', text:'Whose sale is on the screen?', options:['Mine','A coworker’s','Nobody’s — it’s a new sale','Not sure'], correct:'Mine'},
        {id:'open', type:'choice', text:'Has it been paid?', options:['Yes, it’s paid','No, it’s still in progress','Not sure'], correct:'No, it’s still in progress'},
        {id:'how_long', type:'choice', text:'About how long has the sale been open?', options:['Under 30 seconds','About 1 to 2 minutes','More than 5 minutes','I can’t tell'], correct:'About 1 to 2 minutes'}, {type:'confidence'}]},
    {id:'P3', scenario:'declined', title:'Take a payment', when:'It’s 10:31 AM.',
      prompt:'The customer is paying for a latte and a croissant by card. Watch the screen and handle whatever happens until the sale is paid. (If you need it, the customer also has a $20 bill.)', short:'Get this sale paid.',
      success:{screens:['paid']}, optimal:1,
      questions:[{id:'charged', type:'choice', text:'Was the customer charged for their first card?', options:['Yes','No','Not sure'], correct:'No'}, {type:'confidence'}, {type:'seq'}]},
    {id:'P4', scenario:'clockout', title:'Clock out at the register', when:'It’s 3:12 PM. Your shift was 7:00 AM – 3:00 PM.',
      prompt:'Clock out using the register.', short:'Clock out at the register.',
      success:{screens:['clockedout']}, optimal:2,
      questions:[{id:'on_time', type:'choice', text:'Did you clock out on time?', options:['Yes, right on time','No — 12 minutes after my scheduled end','No — I left early','Not sure'], correct:'No — 12 minutes after my scheduled end'}, {type:'confidence'}, {type:'seq'}]}
  ],
  // Tasks cut in v2 to focus on the color and outline rules. To bring one back, move it into `tasks` and bump the version.
  spare: SPARE,
  post: Study.common.wrapUp('register'),
  thanks: ''
});
})();
