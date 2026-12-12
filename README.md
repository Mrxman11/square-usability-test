# Square usability test site

A small website that runs your usability tests. Participants open a link, use a working copy of the Figma prototype, do tasks and answer questions. Every tap, screen change, task result and answer is sent to a Google Sheet. A results page turns that into task success rates, heatmaps, click-through and answer summaries.

It has two tests:

| Test | Link | What's in it |
|---|---|---|
| Team app (phone) | `study.html?s=teams` | 4 five-second "glance" reads of the time colors, then 3 tasks: late clock-out (amber), pick up a shift (requested, dashed), give away a shift (still yours, solid) |
| Register (POS) | `study.html?s=pos` | Interrupted sale (yours, in progress), declined card (red error), late clock-out at the register (amber) |

Version 2 keeps only tasks about the color and outline rules. The cut tasks (clock in, break, on-time clock-out, Friday change, earnings, ringing up an order) are kept in each study file under `SPARE`. To bring one back, move it into `tasks` and bump the version.

Both end with the comprehension questions: explain the colors and outlines in your own words, then match text-free samples (5 colors, 4 outlines) to meanings, then the SUS questionnaire.

---

## Setup (about 15 minutes, once)

### 1. Connect the Google Sheet

The Sheet **"Square usability tests — results"** is already in your Google Drive, with its tabs and headers. Its **Setup** tab repeats these steps.

1. Open the Sheet → **Extensions → Apps Script**.
2. Delete what's there, paste everything from `apps-script/Code.gs`, and change `RESULTS_KEY` to your own password. Save.
3. **Deploy → New deployment →** select type **Web app**. *Execute as:* **Me**. *Who has access:* **Anyone**. Deploy, then allow access when Google asks (choose your account → Advanced → Go to project).
4. Copy the **Web app URL** (ends in `/exec`).

### 2. Paste the URL into `config.js`

Open `config.js` in any text editor and paste the URL between the quotes of `SHEETS_URL`. Optionally fill in `RESEARCHER` and `CONTACT_EMAIL` (shown in the consent text).

### 3. Put the site online

**Netlify Drop (easiest, free):** go to app.netlify.com/drop, sign in, and drag this whole folder onto the page. You get a link like `https://something.netlify.app`. To update the site later, open the site in Netlify → **Deploys** → drag the folder in again. The link stays the same.

**GitHub Pages (also free):** create a repository, upload the folder's contents, then **Settings → Pages → Deploy from branch → main / root**.

### 4. Check it

Open your site's home page (`index.html`). The setup checklist turns green when the Sheet is connected and the site is online. Click **Try it (preview)** to run a test without saving anything, then run one real session yourself and open **Results** to see it arrive.

---

## Running sessions

- On the home page, **Copy participant link** for each test and send it.
- Add `&pid=P07` to a link to set the participant code yourself (handy for moderated sessions and for matching a person's Team and POS sessions).
- Add `&preview=1` to try it without saving.
- The Team app test works on a phone or a computer. The register test needs a laptop, desktop or a tablet held sideways (participants on a phone are warned).
- If the Sheet isn't connected, participants get a **Download results file** button at the end. You can load those files on the results page.

## What gets measured

| Metric | Where it comes from |
|---|---|
| Task success | Reached the task's goal screen |
| Skipped tasks | Participant pressed "Skip task" |
| Time on task | Start to end of each task |
| Taps, misclicks, taps on unbuilt parts | Every tap is recorded with whether it hit something that works, something not built yet, or nothing |
| First tap right | Whether the first tap of a task hit something that works |
| Extra steps | Screens visited beyond the shortest path |
| Paths | The sequence of screens per task, with the most common ones on the results page |
| Heatmaps and click-through | Tap positions per screen, drawn over the real screen; taps and people per element |
| Time on screen | How long people stay on each screen |
| Answer accuracy | The question after each task has a right answer |
| Confidence (1–7) and "sure but wrong" | Confidence of 6–7 with a wrong answer is flagged |
| Ease (SEQ, 1–7) | After each task |
| SUS (0–100) | At the end |
| Rule explanations and matching | Free text, plus matching samples that show only a color or an outline (no text) to their meanings |

Open `results.html`, enter your results password and click **Load from Google Sheet**. Filter by test and version, and download any table as CSV for your thesis.

---

## Changing things

| To change… | Edit this file |
|---|---|
| Task wording, order, goal screens, questions | `studies/teams.js`, `studies/pos.js` |
| Questions shared by both tests (background, matching, SUS) | `studies/registry.js` (`Study.common`) |
| Team app screens: text, data, links | `prototypes/teams/screens.js` |
| Team app components (cards, time clock, tags) | `prototypes/teams/components.js` and `teams.css` |
| Register screens, menu, prices, scenarios | `prototypes/pos/pos.js` and `pos.css` |
| Colors and type | `core/tokens.css` (values from your Figma variables) |
| Sheet URL, consent name, glance length | `config.js` |

**Pause after a task.** When someone reaches a task's goal screen, the screen stays up with a "Continue in 4…" button before the questions, so they can read what happened. Change the length for every task by adding `REVIEW_MS: 6000` to `config.js`, or for one task with `reviewMs: 6000` in its study file (`0` turns it off).

**Every time you change a design or a task, change `version`** at the top of the study file (`'v1'` → `'v2'`). Results are tagged with it, so you can compare iterations on the results page.

`gallery.html` shows every screen of a prototype side by side. Use it to review a new iteration before sending links.

Links between screens work like Figma prototype links: in a screen, `{go:'SD-Fri'}` goes to that screen, `{back:true}` goes back, and `{dead:'name'}` marks something that looks tappable but isn't built (those taps are counted separately).

## Adding another prototype (kiosk, manager dashboard…)

1. Make `prototypes/kiosk/` with a CSS file and a `screens.js` that calls `Proto.register('kiosk', { device:{w:1080,h:1920,kind:'tablet'}, cls:'kiosk', start:'home', screens:{…} })`. Copy `prototypes/teams/screens.js` as a starting point; each screen is a `render()` function that returns HTML.
2. Add it to `prototypes/registry.js`.
3. Make `studies/kiosk.js` with `Study.register({...})` (copy `studies/pos.js`) and add it to `studies/registry.js`.

It then appears on the home page with its own participant link, gallery and results.

## Folder map

```
index.html      researcher home: links, setup checklist
study.html      what participants open (?s=teams or ?s=pos)
results.html    dashboard
gallery.html    every screen of a prototype
screen.html     one screen at 100% (?p=teams&s=B)
config.js       your settings
core/           engine, tracker, test runner, results, styles, icons
prototypes/     the Team app and register prototypes
studies/        tasks and questions for each test
apps-script/    Code.gs for the Google Sheet
fonts/          Inter and DM Sans (self-hosted)
```

## Notes

- The screens are rebuilt in code from your Figma file, so they don't update when Figma changes. Change the matching file above (or ask Claude to update it from Figma).
- The register test uses John Doe / Cafe Workplace data that matches the phone. The "POS Screens V3" page in Figma still shows the older data.
- Nothing personal is collected: no names, emails, camera or microphone. The participant code is random unless you set `pid`.

### "Not available" note
Tapping something the prototype doesn't include (anything marked `data-dead`) shows a short note at the bottom of the screen for 2 seconds: "This feature isn't available right now." The tap still counts as a dead click in the data. Set `unavailable: false` in a prototype's definition to turn it off, change `bottom`/`ms` there, or list ids in `skip` for designed disabled states (e.g. the disabled Clock in button) and already-selected items.

### Free roam (explore.html)
A page for clicking around both apps without being tested: nothing is recorded. Pick **Square Team app** or **Square Register**, then a scenario (a moment of the shift, a schedule change, a sale or payment). **Restart scenario** resets it; links like `explore.html?app=pos&sc=declined` open a scenario directly.

The scenario lists live in each prototype's definition as `freeRoam` (Team app: `start` = a screen id; Register: `scenario` = an `initState` scenario). Add an entry there to add a scenario. The register time clock now follows the whole shift: before shift (clock in), on shift, paid break, ending soon, past scheduled end, clocked out.
