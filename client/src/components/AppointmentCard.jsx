import StatusBadge from './StatusBadge';

const fmtDate = (d) =>
  new Date(`${d}T00:00`).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });

// Reusable card. Data comes in through props; the parent decides which buttons (actions) to show.
export default function AppointmentCard({ appt, showPatient = false, showDoctor = true, actions = [] }) {
  return (
    <div className={`card appt ${appt.status === 'cancelled' ? 'faded' : ''}`}>
      <div className="appt-time">
        <div className="appt-slot">{appt.slot}</div>
        <div className="muted small">{fmtDate(appt.date)}</div>
      </div>
      <div className="appt-body">
        {showDoctor && (
          <div>
            <b>{appt.doctor?.name || 'Deleted doctor'}</b>{' '}
            <span className="muted small">{appt.doctor?.specialization}</span>
          </div>
        )}
        {showPatient && (
          <div>
            <b>{appt.patient?.name || 'Deleted patient'}</b>{' '}
            <span className="muted small">{appt.patient?.email}</span>
          </div>
        )}
        {appt.reason && <div className="small">Reason: {appt.reason}</div>}
        {appt.notes && <div className="small notes">Notes: {appt.notes}</div>}
      </div>
      <div className="appt-side">
        <StatusBadge status={appt.status} />
        <div className="actions">
          {actions.map((a) => (
            <button key={a.label} className={`btn small ${a.variant || ''}`} onClick={() => a.onClick(appt)}>
              {a.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
