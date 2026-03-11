import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';

export const runtime = 'edge';
import { getSession } from '@/lib/auth-server';

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    
    // Only logged in admins can hash passwords for new users
    if (!session || (session.role !== 'SUPER_ADMIN' && session.role !== 'ADMIN_AUTOESCOLA')) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 403 });
    }

    const { password } = await request.json();

    if (!password) {
      return NextResponse.json({ error: 'Senha é obrigatória' }, { status: 400 });
    }

    const hash = await bcrypt.hash(password, 10);

    return NextResponse.json({ hash });
  } catch (error) {
    console.error('Error hashing password:', error);
    return NextResponse.json({ error: 'Erro interno ao processar a senha' }, { status: 500 });
  }
}
