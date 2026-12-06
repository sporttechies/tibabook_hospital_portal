'use client';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { api, errorMessage, todayISO } from '@/lib/api';
import type { Appt, Stats } from '@/lib/types';
import { useAuth } from '@/components/AuthProvider';
import ApptTable from '@/components/ApptTable';

export default function Overview() {
  const { user } = useAuth();
  const [stats, setStats] = useState<Stats | null>(null);
  const [rows, setRows] = useState<Appt[] | null>(null);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    const t = todayISO();
    Promise.all([api<Stats>('/hospital/stats'), api<Appt[]>(`/hospital/appointments?from=${t}&to=${t}`)])
      .then(([s, r]) => { setStats(s); setRows(r); })
      .catch((e) => setError(errorMessage(e)));
  }, []);
  useEffect(load, [load]);

  async function setStatus(id: string, status: 'completed' | 'no_show' | 'cancelled') {
    setError('');
    try { await api(`/hospital/appointments/${id}/status`, { method: 'PATCH', body: { status } }); load(); }
    catch (e) { setError(errorMessage(e)); }
  }

  const cards: [string, number | undefined][] = [
    ['Today', stats?.today], ['Upcoming', stats?.upcoming], ['All bookings', stats?.total], ['Patients', stats?.patients],
  ];
  return (
    <>
      <h1>Hello, {user?.name.split(' ')[0]}</h1>
      <p className="muted" style={{ marginTop: '-.5rem', marginBottom: '1.25rem' }}>{user?.hospital.name}</p>
      <div className="stats">
        {cards.map(([label, n]) => (
          <div className="stat" key={label}><span className="num">{n ?? '-'}</span><span className="muted">{label}</span></div>
        ))}
      </div>
      <div className="row head">
        <h2>Today&apos;s appointments</h2>
        <Link href="/appointments" className="btn ghost small">All appointments</Link>
      </div>
      {error && <p className="error">{error}</p>}
      {rows && <ApptTable rows={rows} showDoctor={user?.role === 'hospital_admin'} onStatus={setStatus} />}
    </>
  );
}
