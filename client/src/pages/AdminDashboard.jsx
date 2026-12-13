import { useEffect, useState } from 'react';
import { api } from '../api';
import { useAuth } from '../auth/AuthContext';
import AppointmentCard from '../components/AppointmentCard';

const EMPTY = { name: '', email: '', password: '', role: 'doctor', specialization: '', consultationFee: 500 };

export default function AdminDashboard() {
  const { user: me } = useAuth();
  const [users, setUsers] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [msg, setMsg] = useState({ type: '', text: '' });

  const load = () => {
    api('/users').then(setUsers);
    api('/appointments').then(setAppointments);
  };
  useEffect(load, []);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function addStaff(e) {
    e.preventDefault();
    try {
      const created = await api('/users/staff', { method: 'POST', body: { ...form, consultationFee: Number(form.consultationFee) } });
      setUsers((prev) => [...prev, created]);
      setForm(EMPTY);
      setMsg({ type: 'ok', text: `Created ${created.role} account for ${created.name}` });
    } catch (err) {
      setMsg({ type: 'error', text: err.message });
    }
  }

  async function removeUser(u) {
    if (!window.confirm(`Delete ${u.name}? Their appointments are removed too.`)) return;
    try {
      const res = await api(`/users/${u._id}`, { method: 'DELETE' });
      setMsg({ type: 'ok', text: `${res.message} (${res.appointmentsRemoved} appointments removed)` });
      load();
    } catch (err) {
      setMsg({ type: 'error', text: err.message });
    }
  }

  async function removeAppointment(a) {
    if (!window.confirm('Permanently delete this appointment record?')) return;
    await api(`/appointments/${a._id}`, { method: 'DELETE' });
    setAppointments((prev) => prev.filter((x) => x._id !== a._id));
  }

  const stats = {
    patients: users.filter((u) => u.role === 'patient').length,
    doctors: users.filter((u) => u.role === 'doctor').length,
    appointments: appointments.length,
    noShows: appointments.filter((a) => a.status === 'no_show').length,
  };

  return (
    <>
      <div className="stats">
        {Object.entries(stats).map(([k, v]) => (
          <div key={k} className="card stat">
            <div className="stat-num">{v}</div>
            <div className="muted small">{k.replace('noShows', 'no-shows')}</div>
          </div>
        ))}
      </div>

      {msg.text && <div className={msg.type === 'ok' ? 'alert ok' : 'alert'}>{msg.text}</div>}

      <div className="grid-2">
        <section className="card">
          <h2>Add staff</h2>
          <form onSubmit={addStaff}>
            <label>Name<input name="name" value={form.name} onChange={onChange} required /></label>
            <label>Email<input name="email" type="email" value={form.email} onChange={onChange} required /></label>
            <label>Temporary password<input name="password" minLength={6} value={form.password} onChange={onChange} required /></label>
            <label>
              Role
              <select name="role" value={form.role} onChange={onChange}>
                <option value="doctor">Doctor</option>
                <option value="admin">Admin</option>
              </select>
            </label>
            {form.role === 'doctor' && (
              <>
                <label>Specialization<input name="specialization" value={form.specialization} onChange={onChange} required /></label>
                <label>Consultation fee (₹)<input name="consultationFee" type="number" min="0" value={form.consultationFee} onChange={onChange} /></label>
              </>
            )}
            <button className="btn primary full">Create account</button>
          </form>
        </section>

        <section className="card">
          <h2>Users</h2>
          <table className="table">
            <thead>
              <tr><th>Name</th><th>Role</th><th></th></tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id}>
                  <td>
                    {u.name}
                    <div className="muted small">{u.email}</div>
                  </td>
                  <td><span className={`role role-${u.role}`}>{u.role}</span></td>
                  <td className="right">
                    {u._id !== me._id && (
                      <button className="btn small danger" onClick={() => removeUser(u)}>Delete</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>

      <section>
        <h2>All appointments</h2>
        {!appointments.length && <p className="muted card">No appointments yet.</p>}
        {appointments.map((a) => (
          <AppointmentCard
            key={a._id}
            appt={a}
            showPatient
            actions={[{ label: 'Delete', variant: 'danger', onClick: removeAppointment }]}
          />
        ))}
      </section>
    </>
  );
}
