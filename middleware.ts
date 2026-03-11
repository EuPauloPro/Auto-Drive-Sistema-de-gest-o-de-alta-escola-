import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';

const secretKey = process.env.JWT_SECRET || 'a-very-secure-fallback-secret-key-for-autodrive';
const key = new TextEncoder().encode(secretKey);

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;

  // Paths that don't require authentication
  const publicPaths = ['/login', '/api/auth/login'];
  
  // API base paths that might be public
  if (path.startsWith('/api/') && !path.startsWith('/api/auth/')) {
    // Other APIs should be protected, but let's keep it simple for now
  }

  const isPublicPath = publicPaths.some(p => path === p || path.startsWith(p + '/'));

  const session = request.cookies.get('session')?.value;
  let payload: any = null;

  if (session) {
    try {
      const verified = await jwtVerify(session, key, {
        algorithms: ['HS256'],
      });
      payload = verified.payload;
    } catch (error) {
      // Invalid token
    }
  }

  // Redirect to login if accessing a protected route without session
  if (!isPublicPath && !payload) {
    // Permitir assets estáticos, etc
    if (path.startsWith('/_next') || path.includes('.')) {
      return NextResponse.next();
    }
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // Se estiver logado e tentar acessar o login, redireciona para a home correta
  if (isPublicPath && payload && path === '/login') {
    if (payload.role === 'SUPER_ADMIN') {
      return NextResponse.redirect(new URL('/super-admin', request.url));
    }
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  // RBAC (Role-Based Access Control)
  if (payload) {
    // Proteger rotas de autoescola (não-super-admin)
    if (path.startsWith('/super-admin') && payload.role !== 'SUPER_ADMIN') {
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }

    // Se for um Request de API que precisa de injeção de Tenant ID, poderíamos
    // definir headers com o Tenant ID aqui para acessar depois, mas Next.js 14+ 
    // lida bem lendo o cookie diretamente no servidor (cookies() do next/headers).
    
    // Create cloned headers to pass user info downstream
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set('x-user-id', payload.userId);
    requestHeaders.set('x-user-role', payload.role);
    if (payload.autoescolaId) {
      requestHeaders.set('x-tenant-id', payload.autoescolaId);
    }

    return NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    });
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
};
