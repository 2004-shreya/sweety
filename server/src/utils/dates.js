const pad = (n) => String(n).padStart(2, '0');
const fmt = (y, m, d) => `${y}-${pad(m)}-${pad(d)}`;

function todayStr() {
  const n = new Date();
  return fmt(n.getFullYear(), n.getMonth() + 1, n.getDate());
}

function isValidDate(s) {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const [y, m, d] = s.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

// Date ranges for the three reports, based on the selected date
function getRanges(date) {
  const [y, m] = date.split('-').map(Number);
  const prev = new Date(Date.UTC(y, m - 2, 1));
  const py = prev.getUTCFullYear();
  const pm = prev.getUTCMonth() + 1;
  const prevLastDay = new Date(Date.UTC(y, m - 1, 0)).getUTCDate();
  return {
    daily:       { from: date,           to: date },
    monthToDate: { from: fmt(y, m, 1),   to: date },
    monthly:     { from: fmt(py, pm, 1), to: fmt(py, pm, prevLastDay) },
  };
}

module.exports = { todayStr, isValidDate, getRanges };
