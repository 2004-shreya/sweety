const { validateReading } = require('../src/utils/validation');

const base = { value: 120, date: '2026-10-10', slot: 'After lunch' };
const today = '2026-10-15';

test('accepts a valid reading', () => {
  expect(validateReading(base, today)).toBeNull();
});
test('value required', () => {
  expect(validateReading({ ...base, value: '' }, today)).toBe('Please enter a glucose value.');
});
test.each([39, 601, 100.5, 'abc'])('rejects value %p', (v) => {
  expect(validateReading({ ...base, value: v }, today)).toBe('Value must be between 40 and 600 mg/dl.');
});
test.each([40, 600])('accepts boundary %p', (v) => {
  expect(validateReading({ ...base, value: v }, today)).toBeNull();
});
test('future date rejected, today allowed', () => {
  expect(validateReading({ ...base, date: '2026-10-16' }, today)).toBe('Date cannot be in the future.');
  expect(validateReading({ ...base, date: '2026-10-15' }, today)).toBeNull();
});
