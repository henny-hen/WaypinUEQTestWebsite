/**
 * Waypin UEQ — Google Apps Script backend (free).
 * Saves every questionnaire response as one row in a Google Sheet.
 *
 * Setup (5 minutes, see README.md for screenshots-free steps):
 *  1. Create a Google Sheet → Extensions → Apps Script → paste this file.
 *  2. Change TOKEN below (and the same value in js/config.js).
 *  3. Deploy → New deployment → type "Web app"
 *       Execute as: Me · Who has access: Anyone
 *  4. Copy the web-app URL (ends in /exec) into js/config.js → endpoint.
 */

const TOKEN = 'waypin-ueq-2026';     // must match js/config.js
const SHEET_NAME = 'Responses';
const FULL_ITEMS = 26;
const SHORT_ITEMS = 8;
const SCALES = ['attractiveness', 'perspicuity', 'efficiency', 'dependability', 'stimulation', 'novelty', 'pragmatic', 'hedonic', 'overall'];

const HEADERS = [
  'responseId', 'receivedAt', 'submittedAt', 'startedAt', 'durationSec', 'study',
  'participant', 'platform', 'language', 'version', 'changes',
  ...Array.from({ length: FULL_ITEMS }, (_, i) => 'item_' + (i + 1)),
  ...Array.from({ length: SHORT_ITEMS }, (_, i) => 'ueqs_' + (i + 1)),
  ...SCALES.map((s) => 'score_' + s),
  'comment', 'itemTimesMs', 'viewport', 'timezone', 'userAgent',
];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const data = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (TOKEN && data.token !== TOKEN) return json({ ok: false, error: 'unauthorized' });
    if (!data.responseId || !data.answers) return json({ ok: false, error: 'invalid' });

    const sheet = getSheet();
    // Ignore repeats: the site retries pending responses when it comes back online.
    const last = sheet.getLastRow();
    if (last > 1) {
      const ids = sheet.getRange(2, 1, last - 1, 1).getValues();
      for (let i = 0; i < ids.length; i++) if (ids[i][0] === data.responseId) return json({ ok: true, duplicate: true });
    }

    const a = data.answers || {};
    const sc = data.scores || {};
    const isFull = data.version === 'full';
    const row = [
      data.responseId, new Date(), data.submittedAt || '', data.startedAt || '', num(data.durationSec), clean(data.study),
      clean(data.participant), clean(data.platform), clean(data.language), clean(data.version), num(data.changes),
      ...Array.from({ length: FULL_ITEMS }, (_, i) => (isFull ? answer(a[i + 1]) : '')),
      ...Array.from({ length: SHORT_ITEMS }, (_, i) => (!isFull ? answer(a[i + 1]) : '')),
      ...SCALES.map((s) => (sc[s] == null ? '' : Number(sc[s]))),
      clean(data.comment, 1500), JSON.stringify(data.itemTimesMs || {}), clean(data.viewport), clean(data.timezone), clean(data.userAgent, 400),
    ];
    sheet.appendRow(row);
    return json({ ok: true });
  } catch (err) {
    return json({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

// Visit the web-app URL in a browser to check it is live.
function doGet() {
  return json({ ok: true, service: 'waypin-ueq', rows: Math.max(0, getSheet().getLastRow() - 1) });
}

function getSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) sheet = ss.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold').setBackground('#3D47A1').setFontColor('#FFFFFF');
  }
  return sheet;
}

function answer(v) { const n = Number(v); return n >= 1 && n <= 7 ? n : ''; }
function num(v) { const n = Number(v); return isFinite(n) ? n : ''; }
// Strip leading = + - @ so nothing in a response can run as a spreadsheet formula.
function clean(v, max) { return String(v == null ? '' : v).slice(0, max || 200).replace(/^[=+\-@]+/, ''); }
function json(obj) { return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON); }
