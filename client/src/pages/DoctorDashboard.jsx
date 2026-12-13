import { useEffect, useMemo, useState } from 'react';
import { api } from '../api';
import AppointmentCard from '../components/AppointmentCard';

const FILTERS = ['all', 'pending', 'confirmed', 'completed', 'cancelled', 'no_show'];

export default function DoctorDashboard() {
  const [appointments, setAppointments] = useState([]);
  const [filter, setFilter] = useState('all');
  const [error, setError] = useState('');

  useEffect(() => {
    api('/appointments').then(setAppointments).catch((e) => setError(e.message));
  }, []);

  // Derived data: recomputed only when appointments change
  const counts = useMemo(() => {
    const c = { all: appointments.length };
    appointments.forEach((a) => (c[a.status] = (c[a.status] || 0) + 1));
    return c;
  }, [appointments]);

  const visible = filter === 'all' ? appointments : appointments.filter((a) => a.status === filter);

  async function setStatus(appt, status) {
    let notes;
    if (status === 'completed') {
      notes = window.prompt('Visit notes (diagnosis / advice):', appt.notes || '');
      if (notes === null) return;
    }
    try {
      const updated = await api(`/appointments/${appt._id}/status`, { method: 'PATCH', body: { status, notes } });
      setAppointments((prev) => prev.map((a) => (a._id === updated._id ? updated : a)));
    } catch (err) {
      setError(err.message);
    }
  }

  const actionsFor = (a) => {
    if (a.status === 'pending')
      return [
        { label: 'Confirm', variant: 'primary', onClick: (x) => setStatus(x, 'confirmed') },
        { label: 'Decline', variant: 'danger', onClick: (x) => setStatus(x, 'cancelled') },
      ];
    if (a.status === 'confirmed')
      return [
        { label: 'Complete', variant: 'primary', onClick: (x) => setStatus(x, 'completed') },
        { label: 'No-show', onClick: (x) => setStatus(x, 'no_show') },
      ];
    return [];
  };

  return (
    <section>
      <h2>My patient queue</h2>
      {error && <div className="alert">{error}</div>}
      <div className="tabs">
        {FILTERS.map((f) => (
          <button key={f} className={`tab ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
            {f.replace('_', '-')} <span className="count">{counts[f] || 0}</span>
          </button>
        ))}
      </div>
      {!visible.length && <p className="muted card">Nothing here.</p>}
      {visible.map((a) => (
        <AppointmentCard key={a._id} appt={a} showPatient showDoctor={false} actions={actionsFor(a)} />
      ))}
    </section>
  );
}
