import { useState, useEffect } from 'react';
import api, { errorMessage } from './api';

function Stats({ title, data }) {
  return (
    <div className="card">
      <h3>{title}</h3>
      <small>{data.from === data.to ? data.from : `${data.from} to ${data.to}`}</small>
      {data.count === 0 ? (
        <p className="empty">No readings for this period yet.</p>
      ) : (
        <ul>
          <li>Highest: <b>{data.highest}</b> mg/dl</li>
          <li>Lowest: <b>{data.lowest}</b> mg/dl</li>
          <li>Average: <b>{data.average.toFixed(1)}</b> mg/dl</li>
          <li>Readings: <b>{data.count}</b></li>
        </ul>
      )}
    </div>
  );
}

export default function Reports({ date, version }) {
  const [report, setReport] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    setError('');
    api.get('/reports', { params: { date } })
      .then((r) => setReport(r.data))
      .catch((err) => { setReport(null); setError(errorMessage(err)); });
  }, [date, version]);

  if (error) return <p className="error">{error}</p>;
  if (!report) return <p>Loading reports...</p>;

  return (
    <div className="reports">
      <Stats title="Daily report" data={report.daily} />
      {report.daily.count > 0 && (
        <div className="card">
          <h4>Readings on {date}</h4>
          <ul>{report.daily.readings.map((r) => <li key={r.id}>{r.slot}: <b>{r.value}</b> mg/dl</li>)}</ul>
        </div>
      )}
      <Stats title="Month-to-date" data={report.monthToDate} />
      <Stats title="Previous month" data={report.monthly} />
    </div>
  );
}
