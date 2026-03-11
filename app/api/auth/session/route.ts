import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth-server';

export const runtime = 'edge';

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ authenticated: false }, { status: 401 });
    }
    return NextResponse.json({ authenticated: true, session });
  } catch (error) {
    return NextResponse.json({ error: 'Erro ao buscar sessão' }, { status: 500 });
  }
}
