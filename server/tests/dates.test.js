const { getRanges } = require('../src/utils/dates');

test('ranges for 15 Oct 2026', () => {
  const r = getRanges('2026-10-15');
  expect(r.daily).toEqual({ from: '2026-10-15', to: '2026-10-15' });
  expect(r.monthToDate).toEqual({ from: '2026-10-01', to: '2026-10-15' });
  expect(r.monthly).toEqual({ from: '2026-09-01', to: '2026-09-30' });
});
test('January goes back to December of previous year', () => {
  expect(getRanges('2026-01-20').monthly).toEqual({ from: '2025-12-01', to: '2025-12-31' });
});
test('March handles February length (2028 is a leap year)', () => {
  expect(getRanges('2028-03-05').monthly).toEqual({ from: '2028-02-01', to: '2028-02-29' });
});
