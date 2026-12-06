'use client';
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { api, TOKEN_KEY } from '@/lib/api';
import type { AuthResponse, StaffUser } from '@/lib/types';

interface AuthCtx { user: StaffUser | null; ready: boolean; signIn: (r: AuthResponse) => void; signOut: () => void; refresh: () => Promise<void> }
const Ctx = createContext<AuthCtx | null>(null);

export function useAuth(): AuthCtx {
  const c = useContext(Ctx);
  if (!c) throw new Error('useAuth must be used inside AuthProvider');
  return c;
}

export default function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<StaffUser | null>(null);
  const [ready, setReady] = useState(false);

  const refresh = useCallback(async () => {
    try { setUser(await api<StaffUser>('/hospital/me')); } catch { localStorage.removeItem(TOKEN_KEY); setUser(null); }
  }, []);

  useEffect(() => {
    if (!localStorage.getItem(TOKEN_KEY)) { setReady(true); return; }
    refresh().finally(() => setReady(true));
  }, [refresh]);

  const signIn = ({ token, user }: AuthResponse) => { localStorage.setItem(TOKEN_KEY, token); setUser(user); };
  const signOut = () => { localStorage.removeItem(TOKEN_KEY); setUser(null); };

  return <Ctx.Provider value={{ user, ready, signIn, signOut, refresh }}>{children}</Ctx.Provider>;
}
