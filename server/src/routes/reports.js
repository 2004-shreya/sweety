const router = require('express').Router();
const db = require('../db');
const auth = require('../middleware/auth');
const { todayStr, isValidDate, getRanges } = require('../utils/dates');

router.use(auth);

async function stats(userId, { from, to }) {
  const { rows } = await db.query(
    `SELECT COUNT(*)::int AS count, MAX(value) AS highest, MIN(value) AS lowest,
            ROUND(AVG(value), 1)::float AS average
     FROM readings WHERE user_id=$1 AND reading_date BETWEEN $2 AND $3`,
    [userId, from, to]);
  return { from, to, ...rows[0] };
}

// GET /api/reports?date=2026-10-15
router.get('/', async (req, res, next) => {
  try {
    const date = req.query.date || todayStr();
    if (!isValidDate(date)) return res.status(400).json({ error: 'Invalid date.' });
    if (date > todayStr()) return res.status(400).json({ error: 'Date cannot be in the future.' });

    const r = getRanges(date);
    const uid = req.user.id;
    const [daily, monthToDate, monthly, list] = await Promise.all([
      stats(uid, r.daily), stats(uid, r.monthToDate), stats(uid, r.monthly),
      db.query('SELECT id, slot, value FROM readings WHERE user_id=$1 AND reading_date=$2 ORDER BY id', [uid, date]),
    ]);
    res.json({ daily: { ...daily, readings: list.rows }, monthToDate, monthly });
  } catch (e) { next(e); }
});

module.exports = router;
