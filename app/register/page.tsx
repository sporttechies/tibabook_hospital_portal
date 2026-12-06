'use client';
import { useState, type ChangeEvent, type FormEvent } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { api, errorMessage } from '@/lib/api';

const EMPTY = { hospital_name: '', town: '', address: '', phone: '', pay_type: 'paybill', pay_number: '', pay_account: '', owner_name: '', email: '', password: '' };

export default function Register() {
  const [f, setF] = useState(EMPTY);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof EMPTY) => (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });

  async function submit(e: FormEvent) {
    e.preventDefault(); setError(''); setBusy(true);
    try { await api('/hospitals/register', { method: 'POST', body: f }); setDone(true); }
    catch (err) { setError(errorMessage(err)); setBusy(false); }
  }

  if (done) return (
    <div className="login"><div className="card auth">
      <Image src="/logo.jpg" alt="TibaBook" width={64} height={64} />
      <h1>Thank you</h1>
      <p>{f.hospital_name} is registered and waiting for approval. We sent a confirmation to {f.email} and will email you as soon as the TibaBook team has reviewed it.</p>
      <Link href="/login" className="btn block">Go to sign in</Link>
    </div></div>
  );

  return (
    <div className="login">
      <div style={{ width: '100%', maxWidth: 640 }}>
        <form className="card auth" style={{ maxWidth: 640 }} onSubmit={submit}>
          <Image src="/logo.jpg" alt="TibaBook" width={64} height={64} priority />
          <h1>Register your hospital</h1>
          <p className="muted">Free during our testing period. A TibaBook admin reviews every hospital before it goes live.</p>
          <h2 style={{ marginTop: '1.5rem' }}>Hospital</h2>
          <div className="form-grid">
            <div><label htmlFor="hn">Hospital name</label><input id="hn" required value={f.hospital_name} onChange={set('hospital_name')} /></div>
            <div><label htmlFor="t">Town</label><input id="t" required value={f.town} onChange={set('town')} /></div>
            <div><label htmlFor="a">Address</label><input id="a" value={f.address} onChange={set('address')} /></div>
            <div><label htmlFor="p">Hospital phone</label><input id="p" type="tel" value={f.phone} onChange={set('phone')} /></div>
            <div>
              <label htmlFor="pt">Payment type</label>
              <select id="pt" value={f.pay_type} onChange={set('pay_type')}><option value="paybill">Paybill</option><option value="till">Till number</option></select>
            </div>
            <div><label htmlFor="pn">Paybill / till number</label><input id="pn" required inputMode="numeric" pattern="\d{5,7}" title="5 to 7 digits" value={f.pay_number} onChange={set('pay_number')} /></div>
            {f.pay_type === 'paybill' && <div><label htmlFor="pa">Paybill account (optional)</label><input id="pa" value={f.pay_account} onChange={set('pay_account')} /></div>}
          </div>
          <h2 style={{ marginTop: '1.5rem' }}>Your admin account</h2>
          <div className="form-grid">
            <div><label htmlFor="on">Your full name</label><input id="on" required autoComplete="name" value={f.owner_name} onChange={set('owner_name')} /></div>
            <div><label htmlFor="e">Email</label><input id="e" type="email" required autoComplete="email" value={f.email} onChange={set('email')} /></div>
            <div><label htmlFor="pw">Password (8+ characters)</label><input id="pw" type="password" minLength={8} required autoComplete="new-password" value={f.password} onChange={set('password')} /></div>
          </div>
          {error && <p className="error">{error}</p>}
          <p><button className="btn block" type="submit" disabled={busy}>{busy ? 'Submitting…' : 'Submit for approval'}</button></p>
        </form>
        <p className="muted center">Already registered? <Link href="/login">Sign in</Link></p>
      </div>
    </div>
  );
}
