'use client';
import { useCallback, useEffect, useState } from 'react';
import { api, addDays, errorMessage, todayISO } from '@/lib/api';
import type { Appt, DoctorRow } from '@/lib/types';
import { useAuth } from '@/components/AuthProvider';
import ApptTable from '@/components/ApptTable';

export default function Appointments() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'hospital_admin';
  const [from, setFrom] = useState(todayISO());
  const [to, setTo] = useState(addDays(todayISO(), 14));
  const [status, setStatus] = useState('');
  const [doctorId, setDoctorId] = useState('');
  const [doctors, setDoctors] = useState<DoctorRow[]>([]);
  const [rows, setRows] = useState<Appt[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => { if (isAdmin) api<DoctorRow[]>('/hospital/doctors').then(setDoctors).catch(() => {}); }, [isAdmin]);

  const load = useCallback(() => {
    const p = new URLSearchParams({ from, to });
    if (status) p.set('status', status);
    if (doctorId) p.set('doctorId', doctorId);
    api<Appt[]>('/hospital/appointments?' + p).then(setRows).catch((e) => setError(errorMessage(e)));
  }, [from, to, status, doctorId]);
  useEffect(load, [load]);

  async function change(id: string, s: 'completed' | 'no_show' | 'cancelled') {
    setError('');
    try { await api(`/hospital/appointments/${id}/status`, { method: 'PATCH', body: { status: s } }); load(); }
    catch (e) { setError(errorMessage(e)); }
  }

  return (
    <>
      <h1>Appointments</h1>
      <div className="filters">
        <div><label htmlFor="from">From</label><input id="from" type="date" value={from} onChange={(e) => setFrom(e.target.value)} /></div>
        <div><label htmlFor="to">To</label><input id="to" type="date" value={to} min={from} onChange={(e) => setTo(e.target.value)} /></div>
        <div>
          <label htmlFor="status">Status</label>
          <select id="status" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All</option><option value="booked">Booked</option><option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option><option value="no_show">No show</option>
          </select>
        </div>
        {isAdmin && (
          <div>
            <label htmlFor="doctor">Doctor</label>
            <select id="doctor" value={doctorId} onChange={(e) => setDoctorId(e.target.value)}>
              <option value="">All doctors</option>
              {doctors.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </div>
        )}
      </div>
      {error && <p className="error">{error}</p>}
      {rows && <ApptTable rows={rows} showDoctor={isAdmin} onStatus={change} />}
    </>
  );
}
