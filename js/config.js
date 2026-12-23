/*
 * Waypin UEQ — study settings. This is the only file you need to edit.
 * See README.md → "Saving answers" for how to get the endpoint URL.
 */
window.WAYPIN_UEQ_CONFIG = {
  // Google Apps Script web-app URL (ends in /exec). Leave empty to keep answers
  // only on this device (export them from ?admin=1).
  endpoint: 'https://script.google.com/macros/s/AKfycbyv6tYNxwQZHBCD5I9xdpE1qK2Ww5MxVKB0nDkqkFkSmHMsnJPrrkMaIsoElnFRJ4E79g/exec',

  // Must match TOKEN in backend/Code.gs. Keeps random bots out of your sheet.
  token: 'waypin-ueq-2026',

  // 'full' = UEQ, 26 items · 'short' = UEQ-S, 8 items. Override per link with ?v=short
  defaultVersion: 'full',

  // 'en' or 'es'. Override per link with ?lang=es
  defaultLanguage: 'en',

  // Name stored with every response so you can run several studies on one sheet.
  study: 'Waypin prototype test · Dec 2026',

  // Ask testers to type a short free-text comment at the end (optional field).
  askComment: true,

  // Show each tester their six UEQ scale scores after saving.
  showResults: true,
};
