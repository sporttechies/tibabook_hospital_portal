'use client';
import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { api, errorMessage } from '@/lib/api';
import type { AuthResponse } from '@/lib/types';
import { useAuth } from '@/components/AuthProvider';

export default function Login() {
  const { signIn } = useAuth();
  const router = useRouter();
  const [f, setF] = useState({ email: '', password: '' });
  const [error, setError] = useState('');

  async function submit(e: FormEvent) {
    e.preventDefault(); setError('');
    try { signIn(await api<AuthResponse>('/hospital/login', { method: 'POST', body: f })); router.push('/'); }
    catch (err) { setError(errorMessage(err)); }
  }

  return (
    <div className="login">
      <div>
        <div className="card auth">
          <Image src="/logo.jpg" alt="TibaBook" width={64} height={64} priority />
          <h1>Hospital sign in</h1>
          <p className="muted">For hospital admins and doctors.</p>
          <form onSubmit={submit}>
            <label htmlFor="email">Email</label>
            <input id="email" type="email" required autoComplete="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
            <label htmlFor="password">Password</label>
            <input id="password" type="password" required autoComplete="current-password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />
            {error && <p className="error">{error}</p>}
            <p><button className="btn block" type="submit">Sign in</button></p>
          </form>
        </div>
        <p className="muted center">New hospital? <Link href="/register">Register your hospital</Link></p>
      </div>
    </div>
  );
}
