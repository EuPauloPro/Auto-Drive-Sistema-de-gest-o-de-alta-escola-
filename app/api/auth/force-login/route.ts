import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { createSession } from '@/lib/auth-server';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const email = searchParams.get('email');

  if (!email) {
    return NextResponse.json({ error: 'E-mail é obrigatório.' }, { status: 400 });
  }

  // Buscar usuário no banco
  const { data: user, error } = await supabase
    .from('usuarios')
    .select('id, email, role, autoescola_id, status, deve_mudar_senha')
    .eq('email', email)
    .single();

  if (error || !user) {
    return NextResponse.json({ error: 'Usuário não encontrado.' }, { status: 404 });
  }

  // Criar sessão segura sem verificar senha
  await createSession({
    userId: user.id,
    email: user.email,
    role: user.role as any,
    autoescolaId: user.autoescola_id,
    deve_mudar_senha: user.deve_mudar_senha
  });

  // Direcionar com base na role
  const redirectPath = user.role === 'SUPER_ADMIN' ? '/super-admin' : '/dashboard';

  return NextResponse.redirect(new URL(redirectPath, request.url));
}
