// Date logic for DPDP Rules 2025, Rule 8 and Third Schedule. Not legal advice.
(function (root) {
  const READINGS = { publication: '2025-11-13', rule8: '2027-05-13' };
  const THRESHOLDS = { ecommerce: 20000000, social: 20000000, gaming: 5000000 };

  function parseDate(s) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s).trim());
    if (!m) return null;
    const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
    return d.toISOString().slice(0, 10) === m[0] ? d : null;
  }
  const iso = d => d.toISOString().slice(0, 10);

  // 29 Feb + 3 years is clamped to 28 Feb, so a warning is never scheduled late.
  function addYears(d, n) {
    const y = d.getUTCFullYear() + n, m = d.getUTCMonth();
    const last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
    return new Date(Date.UTC(y, m, Math.min(d.getUTCDate(), last)));
  }

  function inScope(type, registered) {
    return Object.prototype.hasOwnProperty.call(THRESHOLDS, type) && registered >= THRESHOLDS[type];
  }

  // The warning date is 3 days ahead: with dates only, this always leaves 48 full hours.
  function schedule(lastContact, reading) {
    const last = parseDate(lastContact), start = parseDate(READINGS[reading]);
    if (!last || !start) return null;
    const clock = last > start ? last : start;
    const erase = addYears(clock, 3);
    return { clockStart: iso(clock), eraseOn: iso(erase),
             warnBy: iso(new Date(erase - 3 * 86400000)), sharedCohort: last <= start };
  }

  function splitLine(line) {
    const out = []; let cur = '', q = false;
    for (let i = 0; i < line.length; i++) {
      const c = line[i];
      if (q) { if (c === '"' && line[i + 1] === '"') { cur += '"'; i++; } else if (c === '"') q = false; else cur += c; }
      else if (c === '"') q = true;
      else if (c === ',') { out.push(cur); cur = ''; }
      else cur += c;
    }
    out.push(cur);
    return out.map(s => s.trim());
  }

  function analyse(csv, reading) {
    const lines = csv.replace(/^\uFEFF/, '').split(/\r?\n/).filter(l => l.trim());
    const head = splitLine(lines.shift() || '').map(h => h.toLowerCase());
    const id = head.indexOf('user_id'), lc = head.indexOf('last_contact'), hold = head.indexOf('legal_hold');
    if (id < 0 || lc < 0) throw new Error('CSV needs columns: user_id,last_contact');
    const rows = [], errors = [];
    lines.forEach((line, i) => {
      const c = splitLine(line), s = schedule(c[lc] || '', reading);
      if (!c[id] || !s) { errors.push('Row ' + (i + 2) + ': missing user_id or bad date (use YYYY-MM-DD)'); return; }
      rows.push(Object.assign({ userId: c[id], lastContact: c[lc],
        legalHold: hold >= 0 && /^(yes|true|1)$/i.test(c[hold] || '') }, s));
    });
    const byDate = {};
    rows.forEach(r => { byDate[r.eraseOn] = (byDate[r.eraseOn] || 0) + 1; });
    const peak = Object.entries(byDate).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0] || null;
    return { rows, errors, byDate, peak, shared: rows.filter(r => r.sharedCohort).length };
  }

  // Quote every cell and defuse spreadsheet formulas.
  function cell(v) {
    let s = String(v);
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
    return '"' + s.replace(/"/g, '""') + '"';
  }
  function toCSV(rows) {
    const head = ['user_id', 'last_contact', 'warn_by', 'erase_on', 'legal_hold_review'];
    return [head.join(',')].concat(rows.map(r =>
      [r.userId, r.lastContact, r.warnBy, r.eraseOn, r.legalHold ? 'yes' : 'no'].map(cell).join(','))).join('\n');
  }

  const api = { READINGS, THRESHOLDS, parseDate, inScope, schedule, analyse, toCSV };
  if (typeof module !== 'undefined') module.exports = api; else root.Amnesia = api;
})(this);
