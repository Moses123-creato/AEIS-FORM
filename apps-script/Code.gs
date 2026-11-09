const SHEET_NAME = 'Leads';
const HEADERS = ['Timestamp', 'First Name', 'Last Name', 'Date of Birth', 'Email',
  'Country', 'Level of Education', 'Course of Study', 'Program', 'Academic Referee'];
const FIELDS = ['firstName', 'lastName', 'dateOfBirth', 'email', 'country',
  'educationLevel', 'courseOfStudy', 'program', 'academicReferee'];

function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  if (sh.getLastRow() === 0) {
    sh.appendRow(HEADERS);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
  }
}

function doGet() {
  return json_({ result: 'ok', message: 'Lead endpoint is live' });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const p = (e && e.parameter) || {};
    if (p.website) return json_({ result: 'success' }); // honeypot: silently drop bots

    const missing = FIELDS.filter(function (f) { return !String(p[f] || '').trim(); });
    if (missing.length) return json_({ result: 'error', error: 'Missing: ' + missing.join(', ') });

    const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
    if (!sh) return json_({ result: 'error', error: 'Run setup() first' });

    const row = [new Date()].concat(FIELDS.map(function (f) { return clean_(p[f]); }));
    sh.appendRow(row);
    return json_({ result: 'success' });
  } catch (err) {
    return json_({ result: 'error', error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

// Trim, and neutralise spreadsheet formula injection (=, +, -, @ at start)
function clean_(v) {
  let s = String(v).trim();
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
