/**
 * Bmohanaudit — Audit findings tracker backend.
 * Paste this into Extensions > Apps Script of a Google Sheet, then
 * Deploy > New deployment > Web app (Execute as: Me, Who has access: Anyone).
 * Copy the web app URL into the tracker page (findings.html > Connect).
 *
 * Optional team key: Project Settings > Script properties > add TEAM_KEY = any secret word.
 * The tracker then asks for that word once on each computer.
 */
const SHEET = 'Findings';
const COLS = ['id','code','date','area','dept','finding','risk','status','impact','recovered',
  'owner','target','closed','cause','recommendation','response','createdAt','updatedAt'];

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET);
  if (!sh) {
    sh = ss.insertSheet(SHEET);
    sh.getRange(1, 1, 1, COLS.length).setValues([COLS]).setFontWeight('bold');
    sh.setFrozenRows(1);
  }
  return sh;
}
function out_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
function keyOk_(k) {
  const want = PropertiesService.getScriptProperties().getProperty('TEAM_KEY');
  return !want || k === want;
}
function rows_() {
  const sh = sheet_();
  const n = sh.getLastRow() - 1;
  if (n < 1) return [];
  const tz = Session.getScriptTimeZone();
  return sh.getRange(2, 1, n, COLS.length).getValues()
    .filter(r => r[0] !== '')
    .map(r => {
      const o = {};
      COLS.forEach((c, i) => {
        let v = r[i];
        if (v instanceof Date) v = Utilities.formatDate(v, tz, 'yyyy-MM-dd');
        o[c] = v;
      });
      return o;
    });
}

function doGet(e) {
  if (!keyOk_(e.parameter.key)) return out_({ ok: false, error: 'key' });
  return out_({ ok: true, rows: rows_() });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const b = JSON.parse(e.postData.contents || '{}');
    if (!keyOk_(b.key)) return out_({ ok: false, error: 'key' });
    const sh = sheet_();
    const ids = sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, 1).getValues().map(r => String(r[0])) : [];
    if (b.action === 'delete') {
      const i = ids.indexOf(String(b.id));
      if (i >= 0) sh.deleteRow(i + 2);
      return out_({ ok: true, rows: rows_() });
    }
    if (b.action === 'save' && b.row) {
      const r = b.row;
      if (!r.id) r.id = 'f' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      r.updatedAt = new Date().toISOString();
      if (!r.createdAt) r.createdAt = r.updatedAt;
      // dates and IDs are kept as text so the Sheet never reformats them
      const vals = COLS.map(c => {
        const v = r[c] == null ? '' : r[c];
        return (c === 'impact' || c === 'recovered') ? (Number(v) || 0) : "'" + String(v).replace(/^'/, '');
      });
      vals[0] = String(r.id);
      const i = ids.indexOf(String(r.id));
      if (i >= 0) sh.getRange(i + 2, 1, 1, COLS.length).setValues([vals]);
      else sh.appendRow(vals);
      return out_({ ok: true, rows: rows_() });
    }
    return out_({ ok: false, error: 'bad request' });
  } finally {
    lock.releaseLock();
  }
}
