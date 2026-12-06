'use client';
import { fmtDate, fmtTime } from '@/lib/api';
import type { Appt, Status } from '@/lib/types';

const LABEL: Record<Status, string> = { booked: 'Booked', completed: 'Completed', cancelled: 'Cancelled', no_show: 'No show' };

interface Props { rows: Appt[]; showDoctor: boolean; onStatus: (id: string, status: 'completed' | 'no_show' | 'cancelled') => void }

export default function ApptTable({ rows, showDoctor, onStatus }: Props) {
  if (rows.length === 0) return <p className="muted">No appointments for this selection.</p>;
  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr><th>When</th><th>Patient</th>{showDoctor && <th>Doctor</th>}<th>Reason</th><th>Status</th><th><span className="sr">Actions</span></th></tr>
        </thead>
        <tbody>
          {rows.map((a) => (
            <tr key={a.id}>
              <td><strong>{fmtTime(a.starts_at)}</strong><br /><span className="muted">{fmtDate(a.starts_at)}</span></td>
              <td>{a.patient_name}<br /><span className="muted">{a.patient_phone || a.patient_email}</span></td>
              {showDoctor && <td>{a.doctor_name}<br /><span className="muted">{a.specialty}</span></td>}
              <td className="reason">{a.reason || <span className="muted">-</span>}</td>
              <td><span className={`status ${a.status}`}>{LABEL[a.status]}</span></td>
              <td>
                {a.status === 'booked' && (
                  <div className="actions">
                    <button className="btn teal small" onClick={() => onStatus(a.id, 'completed')}>Complete</button>
                    <button className="btn ghost small" onClick={() => onStatus(a.id, 'no_show')}>No show</button>
                    <button className="btn ghost small" onClick={() => onStatus(a.id, 'cancelled')}>Cancel</button>
                  </div>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
