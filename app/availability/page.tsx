'use client';
import { useEffect, useState } from 'react';
import { api, errorMessage } from '@/lib/api';
import type { DoctorRow, HoursBlock } from '@/lib/types';
import { useAuth } from '@/components/AuthProvider';

const DAYS = [
  { d: 1, n: 'Monday' }, { d: 2, n: 'Tuesday' }, { d: 3, n: 'Wednesday' }, { d: 4, n: 'Thursday' },
  { d: 5, n: 'Friday' }, { d: 6, n: 'Saturday' }, { d: 0, n: 'Sunday' },
];

export default function Availability() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'hospital_admin';
  const [doctors, setDoctors] = useState<DoctorRow[]>([]);
  const [doctorId, setDoctorId] = useState('');
  const [blocks, setBlocks] = useState<HoursBlock[]>([]);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!isAdmin) return;
    api<DoctorRow[]>('/hospital/doctors').then((d) => { setDoctors(d); if (d[0]) setDoctorId(d[0].id); }).catch((e) => setError(errorMessage(e)));
  }, [isAdmin]);

  useEffect(() => {
    if (isAdmin && !doctorId) return;
    setSaved(false);
    api<HoursBlock[]>(`/hospital/availability${isAdmin ? `?doctorId=${doctorId}` : ''}`).then(setBlocks).catch((e) => setError(errorMessage(e)));
  }, [isAdmin, doctorId]);

  const update = (i: number, patch: Partial<HoursBlock>) => { setSaved(false); setBlocks(blocks.map((b, j) => (j === i ? { ...b, ...patch } : b))); };
  const add = (weekday: number) => { setSaved(false); setBlocks([...blocks, { weekday, start_time: '09:00', end_time: '17:00', slot_minutes: 30 }]); };
  const remove = (i: number) => { setSaved(false); setBlocks(blocks.filter((_, j) => j !== i)); };

  async function save() {
    setError(''); setSaved(false);
    try { await api('/hospital/availability', { method: 'PUT', body: { doctorId: isAdmin ? doctorId : undefined, windows: blocks } }); setSaved(true); }
    catch (e) { setError(errorMessage(e)); }
  }

  return (
    <>
      <h1>Working hours</h1>
      <p className="muted">Patients can only book inside these blocks. Slots are created automatically at the length you choose.</p>
      {isAdmin && (
        <>
          <label htmlFor="doc">Doctor</label>
          <select id="doc" value={doctorId} onChange={(e) => setDoctorId(e.target.value)} style={{ maxWidth: 320 }}>
            {doctors.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
        </>
      )}
      <div className="days">
        {DAYS.map(({ d, n }) => (
          <section className="card day" key={d}>
            <div className="row"><h3>{n}</h3><button className="btn ghost small" onClick={() => add(d)}>Add hours</button></div>
            {blocks.map((b, i) => b.weekday !== d ? null : (
              <div className="block" key={i}>
                <input type="time" aria-label={`${n} start`} value={b.start_time} onChange={(e) => update(i, { start_time: e.target.value })} />
                <input type="time" aria-label={`${n} end`} value={b.end_time} onChange={(e) => update(i, { end_time: e.target.value })} />
                <select aria-label={`${n} slot length`} value={b.slot_minutes} onChange={(e) => update(i, { slot_minutes: Number(e.target.value) })}>
                  {[15, 20, 30, 45, 60].map((m) => <option key={m} value={m}>{m} min</option>)}
                </select>
                <button className="btn ghost small" onClick={() => remove(i)}>Remove</button>
              </div>
            ))}
            {!blocks.some((b) => b.weekday === d) && <p className="muted">Closed</p>}
          </section>
        ))}
      </div>
      {error && <p className="error">{error}</p>}
      {saved && <p className="ok">Working hours saved.</p>}
      <p><button className="btn" onClick={save}>Save working hours</button></p>
    </>
  );
}
