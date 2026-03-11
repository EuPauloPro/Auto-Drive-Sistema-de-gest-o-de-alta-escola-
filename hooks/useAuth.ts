import { useState, useEffect } from 'react';

export interface SessionData {
  userId: string;
  email: string;
  role: 'SUPER_ADMIN' | 'ADMIN_AUTOESCOLA' | 'FUNCIONARIO';
  autoescolaId?: string;
  deve_mudar_senha?: boolean;
}

export function useAuth() {
  const [session, setSession] = useState<SessionData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/auth/session')
      .then(res => res.json())
      .then(data => {
        if (data.authenticated) {
          setSession(data.session);
        } else {
          setSession(null);
        }
      })
      .catch(() => setSession(null))
      .finally(() => setLoading(false));
  }, []);

  return { session, loading };
}
