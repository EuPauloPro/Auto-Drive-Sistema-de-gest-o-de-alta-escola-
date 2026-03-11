/**
 * Sistema de autenticação simples para fins administrativos.
 * Em um cenário real, utilize NextAuth.js ou similar com JWT/Cookies seguros.
 */

export const Auth = {
  login: (email: string, pass: string) => {
    // Credenciais para o administrador vindas de variáveis de ambiente
    const adminEmail = process.env.NEXT_PUBLIC_ADMIN_EMAIL || 'admin@autoescola.com';
    const adminPass = process.env.NEXT_PUBLIC_ADMIN_PASSWORD || 'admin123';

    if (email === adminEmail && pass === adminPass) {
      if (typeof window !== 'undefined') {
        localStorage.setItem('auth_session', 'true');
        localStorage.setItem('auth_user', adminEmail);
      }
      return true;
    }
    return false;
  },

  logout: () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('auth_session');
      localStorage.removeItem('auth_user');
    }
  },

  isAuthenticated: () => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('auth_session') === 'true';
    }
    return false;
  },

  getUserEmail: () => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('auth_user');
    }
    return null;
  }
};
