const { todayStr, isValidDate } = require('./dates');

const SLOTS = ['Morning (fasting)', 'After breakfast', 'After lunch', 'After dinner'];

// Returns the first error message, or null if everything is valid
function validateReading({ value, date, slot }, today = todayStr()) {
  if (value === undefined || value === null || String(value).trim() === '') {
    return 'Please enter a glucose value.';
  }
  const n = Number(value);
  if (!Number.isInteger(n) || n < 40 || n > 600) {
    return 'Value must be between 40 and 600 mg/dl.';
  }
  if (!SLOTS.includes(slot)) return 'Please choose a time slot.';
  if (!isValidDate(date)) return 'Please choose a valid date.';
  if (date > today) return 'Date cannot be in the future.';
  return null;
}

module.exports = { SLOTS, validateReading };
