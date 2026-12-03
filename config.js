/* ============================================================
   SITE SETTINGS — the only file you need to edit after setup.
   ============================================================ */
window.CONFIG = {
  // Paste your Google Apps Script web app URL here (ends in /exec). See README → step 2.
  // Leave empty and participants download a results file at the end instead.
  SHEETS_URL: 'https://script.google.com/macros/s/AKfycbwLPykvThokgg04ImF4SotPg61yNT4iJmjER8usJYx-Pfye0klVXNNuqZAjai4poQhhzA/exec',

  // Shown in the consent text.
  RESEARCHER: 'the researcher',
  CONTACT_EMAIL: '',

  // How long the 5-second "glance" tasks show a screen (milliseconds).
  GLANCE_MS: 5000
};
/* The results password lives in apps-script/Code.gs (RESULTS_KEY), not here,
   because everything in this file is public once the site is online. */
