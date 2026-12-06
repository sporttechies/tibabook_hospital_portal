'use client';
import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import QRCode from 'qrcode';
import { api, errorMessage, PUBLIC_URL } from '@/lib/api';
import { useAuth } from '@/components/AuthProvider';

interface Form { name: string; town: string; address: string; phone: string; email: string; pay_type: string; pay_number: string; pay_account: string; fee: string }

export default function Profile() {
  const { user, refresh } = useAuth();
  const h = user?.hospital;
  const [f, setF] = useState<Form | null>(null);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const [qr, setQr] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!h) return;
    setF({ name: h.name, town: h.town, address: h.address || '', phone: h.phone || '', email: h.email || '', pay_type: h.pay_type, pay_number: h.pay_number, pay_account: h.pay_account || '', fee: String(h.registration_fee_cents / 100) });
  }, [h]);

  const link = h ? `${PUBLIC_URL}/h/${h.slug}` : '';
  const approved = h?.status === 'approved';
  useEffect(() => {
    if (!approved || !link) return;
    QRCode.toDataURL(link, { width: 320, margin: 2, color: { dark: '#0f2a43', light: '#ffffff' } }).then(setQr).catch(() => {});
  }, [approved, link]);

  if (!user || !h || !f) return <p className="muted">Loading…</p>;
  if (user.role !== 'hospital_admin') return <p>Only the hospital admin can edit hospital details.</p>;

  const set = (k: keyof Form) => (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => { setSaved(false); setF({ ...f, [k]: e.target.value }); };
  async function submit(e: FormEvent) {
    e.preventDefault(); if (!f) return; setError(''); setSaved(false);
    try {
      await api('/hospital/profile', { method: 'PUT', body: { ...f, registration_fee_cents: Math.round((parseFloat(f.fee) || 0) * 100) } });
      setSaved(true); await refresh();
    } catch (err) { setError(errorMessage(err)); }
  }
  const copy = async () => { await navigator.clipboard.writeText(link).catch(() => {}); setCopied(true); setTimeout(() => setCopied(false), 1500); };

  return (
    <>
      <h1>Hospital &amp; booking link</h1>
      {approved && (
        <div className="card link-card">
          <div>
            <h2>Your booking link</h2>
            <p className="muted">Share this link or print the QR code. Patients who use it book straight with {h.name}.</p>
            <input readOnly value={link} aria-label="Booking link" onFocus={(e) => e.currentTarget.select()} />
            <div className="actions" style={{ marginTop: '.75rem' }}>
              <button className="btn small" onClick={copy}>{copied ? 'Copied' : 'Copy link'}</button>
              {qr && <a className="btn ghost small" href={qr} download={`${h.slug}-booking-qr.png`}>Download QR code</a>}
            </div>
          </div>
          {qr && /* eslint-disable-next-line @next/next/no-img-element */ <img src={qr} alt={`QR code for ${link}`} width={180} height={180} className="qr" />}
        </div>
      )}
      <form className="card" style={{ maxWidth: 720, marginTop: '1rem' }} onSubmit={submit}>
        <h2>Hospital details</h2>
        <div className="form-grid">
          <div><label htmlFor="n">Hospital name</label><input id="n" required value={f.name} onChange={set('name')} /></div>
          <div><label htmlFor="t">Town</label><input id="t" required value={f.town} onChange={set('town')} /></div>
          <div><label htmlFor="a">Address</label><input id="a" value={f.address} onChange={set('address')} /></div>
          <div><label htmlFor="p">Phone</label><input id="p" type="tel" value={f.phone} onChange={set('phone')} /></div>
          <div><label htmlFor="e">Contact email</label><input id="e" type="email" value={f.email} onChange={set('email')} /></div>
          <div><label htmlFor="fee">Registration fee patients pay (KES)</label><input id="fee" type="number" min="0" step="1" value={f.fee} onChange={set('fee')} /></div>
        </div>
        <h2 style={{ marginTop: '1.5rem' }}>Payment details</h2>
        <p className="muted">This is where TibaBook pays out the registration fees collected for you. Changes alert the TibaBook team.</p>
        <div className="form-grid">
          <div><label htmlFor="pt">Type</label><select id="pt" value={f.pay_type} onChange={set('pay_type')}><option value="paybill">Paybill</option><option value="till">Till number</option></select></div>
          <div><label htmlFor="pn">Paybill / till number</label><input id="pn" required inputMode="numeric" pattern="\d{5,7}" title="5 to 7 digits" value={f.pay_number} onChange={set('pay_number')} /></div>
          {f.pay_type === 'paybill' && <div><label htmlFor="pa">Account (optional)</label><input id="pa" value={f.pay_account} onChange={set('pay_account')} /></div>}
        </div>
        {error && <p className="error">{error}</p>}
        {saved && <p className="ok">Saved.</p>}
        <p><button className="btn" type="submit">Save</button></p>
      </form>
    </>
  );
}
