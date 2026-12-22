const router = require('express').Router();
const db = require('../db');
const auth = require('../middleware/auth');
const { validateReading } = require('../utils/validation');
const { isValidDate } = require('../utils/dates');

router.use(auth); // every route below needs login; every query filters by user_id

router.get('/', async (req, res, next) => {
  try {
    const { date } = req.query;
    const params = [req.user.id];
    let sql = 'SELECT id, reading_date AS date, slot, value FROM readings WHERE user_id = $1';
    if (date) {
      if (!isValidDate(date)) return res.status(400).json({ error: 'Invalid date.' });
      params.push(date);
      sql += ' AND reading_date = $2';
    }
    sql += ' ORDER BY reading_date DESC, id';
    const { rows } = await db.query(sql, params);
    res.json(rows);
  } catch (e) { next(e); }
});

router.post('/', async (req, res, next) => {
  try {
    const error = validateReading(req.body);
    if (error) return res.status(400).json({ error });
    const { date, slot } = req.body;
    const value = Number(req.body.value);
    const uid = req.user.id;

    const count = await db.query(
      'SELECT COUNT(*)::int AS n FROM readings WHERE user_id=$1 AND reading_date=$2', [uid, date]);
    if (count.rows[0].n >= 4) return res.status(409).json({ error: 'You can add only 4 readings per day.' });

    const dup = await db.query(
      'SELECT 1 FROM readings WHERE user_id=$1 AND reading_date=$2 AND slot=$3', [uid, date, slot]);
    if (dup.rowCount) return res.status(409).json({ error: `You already have an ${slot} reading for this date.` });

    const { rows } = await db.query(
      `INSERT INTO readings (user_id, reading_date, slot, value) VALUES ($1,$2,$3,$4)
       RETURNING id, reading_date AS date, slot, value`, [uid, date, slot, value]);
    res.status(201).json(rows[0]);
  } catch (e) { next(e); }
});

router.put('/:id', async (req, res, next) => {
  try {
    const error = validateReading(req.body);
    if (error) return res.status(400).json({ error });
    const { date, slot } = req.body;
    const value = Number(req.body.value);
    const uid = req.user.id;

    const dup = await db.query(
      'SELECT 1 FROM readings WHERE user_id=$1 AND reading_date=$2 AND slot=$3 AND id<>$4',
      [uid, date, slot, req.params.id]);
    if (dup.rowCount) return res.status(409).json({ error: `You already have an ${slot} reading for this date.` });

    const count = await db.query(
      'SELECT COUNT(*)::int AS n FROM readings WHERE user_id=$1 AND reading_date=$2 AND id<>$3',
      [uid, date, req.params.id]);
    if (count.rows[0].n >= 4) return res.status(409).json({ error: 'You can add only 4 readings per day.' });

    const { rows } = await db.query(
      `UPDATE readings SET reading_date=$1, slot=$2, value=$3
       WHERE id=$4 AND user_id=$5 RETURNING id, reading_date AS date, slot, value`,
      [date, slot, value, req.params.id, uid]);
    if (!rows[0]) return res.status(404).json({ error: 'Reading not found.' });
    res.json(rows[0]);
  } catch (e) { next(e); }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const r = await db.query('DELETE FROM readings WHERE id=$1 AND user_id=$2', [req.params.id, req.user.id]);
    if (!r.rowCount) return res.status(404).json({ error: 'Reading not found.' });
    res.status(204).end();
  } catch (e) { next(e); }
});

module.exports = router;
