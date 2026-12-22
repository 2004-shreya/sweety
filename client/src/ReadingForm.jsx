import { useState, useEffect } from 'react';
import api, { errorMessage } from './api';

const SLOTS = ['Morning (fasting)', 'After breakfast', 'After lunch', 'After dinner'];

export default function ReadingForm({ date, editing, onSaved, onCancel }) {
  const [value, setValue] = useState('');
  const [slot, setSlot] = useState(SLOTS[0]);
  const [error, setError] = useState('');

  useEffect(() => {
    setValue(editing ? String(editing.value) : '');
    setSlot(editing ? editing.slot : SLOTS[0]);
    setError('');
  }, [editing, date]);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const body = { date, slot, value };
      if (editing) await api.put(`/readings/${editing.id}`, body);
      else await api.post('/readings', body);
      setValue('');
      onSaved();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  return (
    <form className="card" onSubmit={submit}>
      <h3>{editing ? 'Edit reading' : `Add reading for ${date}`}</h3>
      <select value={slot} onChange={(e) => setSlot(e.target.value)}>
        {SLOTS.map((s) => <option key={s}>{s}</option>)}
      </select>
      <input type="text" inputMode="numeric" placeholder="Glucose (mg/dl)"
             value={value} onChange={(e) => setValue(e.target.value)} />
      {error && <p className="error">{error}</p>}
      <button type="submit">{editing ? 'Update' : 'Save'}</button>
      {editing && <button type="button" className="secondary" onClick={onCancel}>Cancel</button>}
    </form>
  );
}
