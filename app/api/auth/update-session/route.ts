import { NextRequest, NextResponse } from 'next/server';
import { getSession, createSession } from '@/lib/auth-server';

export const runtime = 'edge';

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 });
    }

    const { deve_mudar_senha } = await request.json();

    // Atualiza apenas o campo necessário no payload existente
    await createSession({
      ...session,
      deve_mudar_senha: !!deve_mudar_senha
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Erro ao atualizar sessão:', error);
    return NextResponse.json({ error: 'Erro interno ao atualizar sessão.' }, { status: 500 });
  }
}
