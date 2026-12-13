import { useEffect, useState } from 'react';
import { api } from '../api';
import { useAuth } from '../auth/AuthContext';
import SlotPicker from '../components/SlotPicker';
import AppointmentCard from '../components/AppointmentCard';

const today = () => new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD in local time

export default function PatientDashboard() {
  const { user } = useAuth();

  // ---- state ----
  const [doctors, setDoctors] = useState([]);
  const [doctor, setDoctor] = useState('');
  const [date, setDate] = useState(today());
  const [slots, setSlots] = useState([]);
  const [slot, setSlot] = useState('');
  const [reason, setReason] = useState('');
  const [appointments, setAppointments] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [msg, setMsg] = useState({ type: '', text: '' });

  // Load doctors + my appointments once, when the page opens
  useEffect(() => {
    api('/users/doctors').then((d) => {
      setDoctors(d);
      if (d.length) setDoctor(d[0]._id);
    });
    loadAppointments();
  }, []);

  // Re-fetch free slots whenever the selected doctor or date changes
  useEffect(() => {
    if (!doctor || !date) return;
    setSlot('');
    setLoadingSlots(true);
    api(`/appointments/slots?doctor=${doctor}&date=${date}`)
      .then(setSlots)
      .catch((e) => setMsg({ type: 'error', text: e.message }))
      .finally(() => setLoadingSlots(false));
  }, [doctor, date]);

  function loadAppointments() {
    api('/appointments').then(setAppointments);
  }

  async function book(e) {
    e.preventDefault();
    setMsg({ type: '', text: '' });
    try {
      const appt = await api('/appointments', { method: 'POST', body: { doctor, date, slot, reason } });
      setAppointments((prev) => [appt, ...prev]); // update state -> list re-renders instantly
      setSlots((prev) => prev.filter((s) => s !== slot));
      setSlot('');
      setReason('');
      setMsg({ type: 'ok', text: `Booked ${appt.doctor.name} on ${appt.date} at ${appt.slot}` });
    } catch (err) {
      setMsg({ type: 'error', text: err.message });
      // slot may have just been taken by someone else -> refresh the list
      api(`/appointments/slots?doctor=${doctor}&date=${date}`).then(setSlots);
    }
  }

  async function cancel(appt) {
    if (!window.confirm(`Cancel your ${appt.slot} appointment?`)) return;
    try {
      const updated = await api(`/appointments/${appt._id}/status`, { method: 'PATCH', body: { status: 'cancelled' } });
      setAppointments((prev) => prev.map((a) => (a._id === updated._id ? updated : a)));
    } catch (err) {
      setMsg({ type: 'error', text: err.message });
    }
  }

  const selectedDoctor = doctors.find((d) => d._id === doctor);
  const upcoming = appointments.filter((a) => ['pending', 'confirmed'].includes(a.status));
  const past = appointments.filter((a) => !['pending', 'confirmed'].includes(a.status));

  return (
    <div className="grid-2">
      <section className="card">
        <h2>Book an appointment</h2>
        <p className="muted small">Hi {user.name.split(' ')[0]}, pick a doctor, a date and a free slot.</p>
        {msg.text && <div className={msg.type === 'ok' ? 'alert ok' : 'alert'}>{msg.text}</div>}
        <form onSubmit={book}>
          <label>
            Doctor
            <select value={doctor} onChange={(e) => setDoctor(e.target.value)}>
              {doctors.map((d) => (
                <option key={d._id} value={d._id}>
                  {d.name} — {d.specialization}
                </option>
              ))}
            </select>
          </label>
          {selectedDoctor && (
            <p className="muted small">
              Fee ₹{selectedDoctor.consultationFee} · {selectedDoctor.slotMinutes}-minute slots
            </p>
          )}
          <label>
            Date
            <input type="date" min={today()} value={date} onChange={(e) => setDate(e.target.value)} />
          </label>
          <div className="label">Free slots</div>
          <SlotPicker slots={slots} selected={slot} onSelect={setSlot} loading={loadingSlots} />
          <label>
            Reason (optional)
            <input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. fever since 2 days" />
          </label>
          <button className="btn primary full" disabled={!slot}>
            {slot ? `Book ${slot}` : 'Select a slot'}
          </button>
        </form>
      </section>

      <section>
        <h2>My appointments</h2>
        {!upcoming.length && <p className="muted card">No upcoming visits. Book one on the left.</p>}
        {upcoming.map((a) => (
          <AppointmentCard key={a._id} appt={a} actions={[{ label: 'Cancel', variant: 'danger', onClick: cancel }]} />
        ))}
        {past.length > 0 && <h3 className="muted">History</h3>}
        {past.map((a) => (
          <AppointmentCard key={a._id} appt={a} />
        ))}
      </section>
    </div>
  );
}
