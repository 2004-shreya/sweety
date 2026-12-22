import { useState, useEffect } from 'react';
import api, { todayStr } from './api';
import AuthForm from './AuthForm';
import ReadingForm from './ReadingForm';
import Reports from './Reports';

function Dashboard({ user, onLogout }) {
  const [date, setDate] = useState(todayStr());
  const [readings, setReadings] = useState([]);
  const [editing, setEditing] = useState(null);
  const [version, setVersion] = useState(0);
  const refresh = () => { setEditing(null); setVersion((v) => v + 1); };

  useEffect(() => {
    if (!date) return;
    api.get('/readings', { params: { date } }).then((r) => setReadings(r.data));
  }, [date, version]);

  const remove = async (id) => {
    if (!window.confirm('Delete this reading?')) return;
    await api.delete(`/readings/${id}`);
    refresh();
  };

  return (
    <div className="container">
      <header>
        <h1>Sweety</h1>
        <span>Hi, {user.name} <button className="secondary" onClick={onLogout}>Log out</button></span>
      </header>

      <label>Date: <input type="date" value={date} max={todayStr()}
                          onChange={(e) => setDate(e.target.value)} /></label>

      {date && (
        <div className="grid">
          <div>
            <ReadingForm date={date} editing={editing} onSaved={refresh} onCancel={() => setEditing(null)} />
            <div className="card">
              <h3>Readings on {date}</h3>
              {readings.length === 0 && <p className="empty">No readings yet.</p>}
              {readings.map((r) => (
                <div key={r.id} className="row">
                  <span>{r.slot}: <b>{r.value}</b> mg/dl</span>
                  <span>
                    <button className="secondary" onClick={() => setEditing(r)}>Edit</button>{' '}
                    <button className="danger" onClick={() => remove(r.id)}>Delete</button>
                  </span>
                </div>
              ))}
            </div>
          </div>
          <Reports date={date} version={version} />
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(() => {
    const u = localStorage.getItem('user');
    return u && localStorage.getItem('token') ? JSON.parse(u) : null;
  });
  const logout = () => { localStorage.clear(); setUser(null); };

  return user ? <Dashboard user={user} onLogout={logout} /> : <AuthForm onLogin={setUser} />;
}
