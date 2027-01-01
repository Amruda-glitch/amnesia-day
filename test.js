const test = require('node:test'), assert = require('node:assert');
const A = require('./engine.js');

test('old dormant users share one date', () => {
  assert.equal(A.schedule('2022-01-01', 'publication').eraseOn, '2028-11-13');
  assert.equal(A.schedule('2025-01-01', 'publication').eraseOn, '2028-11-13');
  assert.equal(A.schedule('2022-01-01', 'rule8').eraseOn, '2030-05-13');
});
test('later contact restarts the clock', () => {
  const s = A.schedule('2026-07-22', 'publication');
  assert.equal(s.eraseOn, '2029-07-22');
  assert.equal(s.warnBy, '2029-07-19');
  assert.equal(s.sharedCohort, false);
});
test('leap day and invalid dates', () => {
  assert.equal(A.schedule('2028-02-29', 'publication').eraseOn, '2031-02-28');
  assert.equal(A.schedule('2026-02-30', 'publication'), null);
});
test('thresholds', () => {
  assert.equal(A.inScope('ecommerce', 20000000), true);
  assert.equal(A.inScope('social', 19999999), false);
  assert.equal(A.inScope('gaming', 5000000), true);
});
test('CSV parsing reports bad rows', () => {
  const r = A.analyse('user_id,last_contact,legal_hold\n"a,1",2022-01-01,yes\nb,nope,no', 'publication');
  assert.equal(r.rows[0].userId, 'a,1');
  assert.equal(r.rows[0].legalHold, true);
  assert.equal(r.errors.length, 1);
  assert.throws(() => A.analyse('x,y\n1,2', 'publication'));
});
test('export defuses spreadsheet formulas', () => {
  const r = A.analyse('user_id,last_contact\n=1+1,2022-01-01', 'publication');
  assert.ok(A.toCSV(r.rows).includes("\"'=1+1\""));
});
