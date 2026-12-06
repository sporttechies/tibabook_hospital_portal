'use client';
import { useEffect, useState, type ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import type { NoticeList } from '@/lib/types';
import { useAuth } from './AuthProvider';

const PUBLIC_PATHS = ['/login', '/register'];
const OPEN_WHEN_PENDING = ['/profile', '/notifications'];
const NAV = [
  { href: '/', label: 'Overview', owner: false },
  { href: '/appointments', label: 'Appointments', owner: false },
  { href: '/doctors', label: 'Doctors', owner: true },
  { href: '/availability', label: 'Working hours', owner: false },
  { href: '/profile', label: 'Hospital & booking link', owner: true },
  { href: '/notifications', label: 'Notifications', owner: false },
];

function StatusCard() {
  const { user, refresh } = useAuth();
  const [busy, setBusy] = useState(false);
  if (!user) return null;
  const h = user.hospital;
  const check = async () => { setBusy(true); await refresh(); setBusy(false); };
  return (
    <div className="card status-card">
      {h.status === 'pending' && (<>
        <h1>Waiting for approval</h1>
        <p>{h.name} is registered. The TibaBook team is reviewing it and we will email you as soon as it is approved. You can start adding doctors and taking bookings after that.</p>
        <p className="muted">In the meantime you can check your hospital details and payment number.</p>
      </>)}
      {h.status === 'rejected' && (<>
        <h1>Registration not approved</h1>
        <p>We could not approve {h.name}.</p>
        {h.status_reason && <p><strong>Reason:</strong> {h.status_reason}</p>}
        <p className="muted">Reply to the email we sent you if you would like to correct something and try again.</p>
      </>)}
      {h.status === 'suspended' && (<>
        <h1>Account suspended</h1>
        <p>{h.name} is hidden from patients.</p>
        {h.status_reason && <p><strong>Reason:</strong> {h.status_reason}</p>}
      </>)}
      <div className="actions">
        <button className="btn" onClick={check} disabled={busy}>{busy ? 'Checking…' : 'Check status'}</button>
        {user.role === 'hospital_admin' && <Link href="/profile" className="btn ghost">Hospital details</Link>}
      </div>
    </div>
  );
}

export default function Shell({ children }: { children: ReactNode }) {
  const { user, ready, signOut } = useAuth();
  const path = usePathname();
  const router = useRouter();
  const [unread, setUnread] = useState(0);
  const isPublic = PUBLIC_PATHS.includes(path);

  useEffect(() => { if (ready && !user && !isPublic) router.replace('/login'); }, [ready, user, isPublic, router]);
  useEffect(() => {
    if (!user) return;
    const poll = () => api<NoticeList>('/notifications').then((r) => setUnread(r.unread)).catch(() => {});
    poll();
    const t = setInterval(poll, 60000);
    return () => clearInterval(t);
  }, [user, path]);

  if (isPublic) return <>{children}</>;
  if (!ready || !user) return <div className="page"><p className="muted">Loading…</p></div>;

  const approved = user.hospital.status === 'approved';
  const gated = !approved && !OPEN_WHEN_PENDING.includes(path);
  const items = NAV.filter((n) => !n.owner || user.role === 'hospital_admin').filter((n) => approved || OPEN_WHEN_PENDING.includes(n.href));

  return (
    <div className="shell">
      <aside className="side">
        <div className="side-brand"><Image src="/logo.jpg" alt="" width={40} height={40} priority /><span>TibaBook</span></div>
        <nav aria-label="Hospital portal">
          {items.map((n) => (
            <Link key={n.href} href={n.href} aria-current={path === n.href ? 'page' : undefined}>
              {n.label}{n.href === '/notifications' && unread > 0 && <span className="badge">{unread}</span>}
            </Link>
          ))}
        </nav>
        <div className="side-foot">
          <strong>{user.name}</strong>
          <span>{user.hospital.name}</span>
          <button onClick={signOut}>Sign out</button>
        </div>
      </aside>
      <main className="page">{gated ? <StatusCard /> : children}</main>
    </div>
  );
}
