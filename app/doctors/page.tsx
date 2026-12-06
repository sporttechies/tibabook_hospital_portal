'use client';
import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { api, errorMessage, money } from '@/lib/api';
import type { DoctorRow } from '@/lib/types';
import { useAuth } from '@/components/AuthProvider';

const EMPTY = { name: '', email: '', phone: '', password: '', specialty: '', bio: '', fee: '' };
type Form = typeof EMPTY;

export default function Doctors() {
  const { user } = useAuth();
  const [rows, setRows] = useState<DoctorRow[]>([]);
  const [form, setForm] = useState<Form | null>(null);
  const [editing, setEditing] = useState<DoctorRow | null>(null);
  const [error, setError] = useState('');

  const load = useCallback(() => { api<DoctorRow[]>('/hospital/doctors').then(setRows).catch((e) => setError(errorMessage(e))); }, []);
  useEffect(load, [load]);

  if (user && user.role !== 'hospital_admin') return <p>Only the hospital admin can manage doctors.</p>;

  const set = (k: keyof Form) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => form && setForm({ ...form, [k]: e.target.value });
  const startNew = () => { setEditing(null); setForm(EMPTY); setError(''); };
  const startEdit = (d: DoctorRow) => {
    setEditing(d); setError('');
    setForm({ name: d.name, email: d.email, phone: d.phone || '', password: '', specialty: d.specialty, bio: d.bio || '', fee: String(d.fee_cents / 100) });
  };

  async function submit(e: FormEvent) {
    e.preventDefault(); if (!form) return; setError('');
    const body = {
      name: form.name, phone: form.phone, specialty: form.specialty, bio: form.bio,
      fee_cents: Math.round((parseFloat(form.fee) || 0) * 100), ...(form.password ? { password: form.password } : {}),
    };
    try {
      if (editing) await api(`/hospital/doctors/${editing.id}`, { method: 'PATCH', body });
      else await api('/hospital/doctors', { method: 'POST', body: { ...body, email: form.email } });
      setForm(null); setEditing(null); load();
    } catch (err) { setError(errorMessage(err)); }
  }
  async function toggle(d: DoctorRow) {
    try { await api(`/hospital/doctors/${d.id}`, { method: 'PATCH', body: { active: !d.active } }); load(); }
    catch (err) { setError(errorMessage(err)); }
  }

  return (
    <>
      <div className="row head"><h1>Doctors</h1>{!form && <button className="btn" onClick={startNew}>Add doctor</button>}</div>
      {error && <p className="error">{error}</p>}
      {form && (
        <form className="card" onSubmit={submit}>
          <h2>{editing ? `Edit ${editing.name}` : 'New doctor'}</h2>
          <div className="form-grid">
            <div><label htmlFor="n">Full name</label><input id="n" required value={form.name} onChange={set('name')} placeholder="Dr. Jane Doe" /></div>
            <div><label htmlFor="e">Email (their login)</label><input id="e" type="email" required disabled={!!editing} value={form.email} onChange={set('email')} /></div>
            <div><label htmlFor="p">Phone</label><input id="p" type="tel" value={form.phone} onChange={set('phone')} /></div>
            <div><label htmlFor="pw">{editing ? 'New password (leave blank to keep)' : 'Password (8+ characters)'}</label><input id="pw" type="password" minLength={8} required={!editing} value={form.password} onChange={set('password')} /></div>
            <div><label htmlFor="s">Specialty</label><input id="s" required value={form.specialty} onChange={set('specialty')} /></div>
            <div><label htmlFor="f">Consultation fee</label><input id="f" type="number" min="0" step="1" value={form.fee} onChange={set('fee')} /></div>
          </div>
          <label htmlFor="b">Short bio</label>
          <textarea id="b" rows={3} value={form.bio} onChange={set('bio')} />
          <div className="actions" style={{ marginTop: '1rem' }}>
            <button className="btn" type="submit">{editing ? 'Save changes' : 'Add doctor'}</button>
            <button className="btn ghost" type="button" onClick={() => { setForm(null); setEditing(null); }}>Cancel</button>
          </div>
        </form>
      )}
      <div className="table-wrap" style={{ marginTop: '1rem' }}>
        <table className="table">
          <thead><tr><th>Doctor</th><th>Specialty</th><th>Fee</th><th>Status</th><th><span className="sr">Actions</span></th></tr></thead>
          <tbody>
            {rows.map((d) => (
              <tr key={d.id}>
                <td>{d.name}<br /><span className="muted">{d.email}</span></td>
                <td>{d.specialty}</td>
                <td>{money(d.fee_cents)}</td>
                <td><span className={`status ${d.active ? 'completed' : 'cancelled'}`}>{d.active ? 'Visible to patients' : 'Hidden'}</span></td>
                <td><div className="actions">
                  <button className="btn ghost small" onClick={() => startEdit(d)}>Edit</button>
                  <button className="btn ghost small" onClick={() => toggle(d)}>{d.active ? 'Hide' : 'Show'}</button>
                </div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
