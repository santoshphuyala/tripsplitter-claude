const {test} = require('node:test');
const assert = require('node:assert/strict');
const C = require('../js/bs-calendar');
const data = require('../js/bs-calendar-data');

test('provided anchor, modern dates and bounds convert without time zones', () => {
  assert.equal(C.toAD(2000,1,1),'1943-04-14');
  assert.deepEqual(C.fromAD('1943-04-14'),{year:2000,month:1,day:1});
  assert.equal(C.toAD(2083,3,6),'2026-06-20');
  assert.deepEqual(C.fromAD('2026-06-20'),{year:2083,month:3,day:6});
  assert.equal(C.maxAD,'2043-04-13');
  assert.equal(C.toAD(2099,12,C.daysInMonth(2099,12)),C.maxAD);
  assert.throws(()=>C.fromAD('1943-04-13'),/supports/);
  assert.throws(()=>C.fromAD('2043-04-14'),/supports/);
  assert.throws(()=>C.fromAD('2026-02-31'),/Invalid/);
  assert.throws(()=>C.toAD(2083,1,32),/Invalid/);
  assert.throws(()=>C.toAD(2100,1,1),/2000/);
  assert.equal(C.formatAD('1900-01-01','BS'),'1900-01-01 AD (outside BS range)');
});

test('every day round-trips and every year matches the attached dataset anchors', () => {
  for (let year=2000;year<=2099;year++) {
    assert.equal(C.toAD(year,1,1),data.years[year].first_baishakh_ad);
    for (let month=1;month<=12;month++) for (let day=1;day<=C.daysInMonth(year,month);day++) {
      assert.deepEqual(C.fromAD(C.toAD(year,month,day)),{year,month,day});
    }
  }
});
