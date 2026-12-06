'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { api, errorMessage, fmtDateTime } from '@/lib/api';
import type { NoticeList } from '@/lib/types';

export default function Notifications() {
  const [data, setData] = useState<NoticeList | null>(null);
  const [error, setError] = useState('');
  const load = useCallback(() => { api<NoticeList>('/notifications').then(setData).catch((e) => setError(errorMessage(e))); }, []);
  useEffect(load, [load]);

  const markRead = async (id: string) => { await api(`/notifications/${id}/read`, { method: 'PATCH' }).catch(() => {}); load(); };
  const markAll = async () => { await api('/notifications/read-all', { method: 'POST' }).catch(() => {}); load(); };

  return (
    <>
      <div className="row head"><h1>Notifications</h1>{data && data.unread > 0 && <button className="btn ghost small" onClick={markAll}>Mark all read</button>}</div>
      {error && <p className="error">{error}</p>}
      {data && data.items.length === 0 && <p className="muted">Nothing yet. Updates about your hospital and bookings will show up here.</p>}
      <div style={{ display: 'grid', gap: '.75rem' }}>
        {(data?.items || []).map((n) => (
          <article key={n.id} className={`card notice ${n.read_at ? '' : 'unread'}`}>
            <div>
              <h3>{n.title}</h3>
              {n.body && <p>{n.body}</p>}
              <span className="muted">{fmtDateTime(n.created_at)}</span>
            </div>
            <div className="actions">
              {n.link && <Link href={n.link} className="btn ghost small" onClick={() => markRead(n.id)}>Open</Link>}
              {!n.read_at && <button className="btn ghost small" onClick={() => markRead(n.id)}>Mark read</button>}
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
