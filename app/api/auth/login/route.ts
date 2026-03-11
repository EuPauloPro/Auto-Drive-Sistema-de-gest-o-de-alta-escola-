import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { createSession } from '@/lib/auth-server';
import bcrypt from 'bcryptjs';

export const runtime = 'edge';

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json({ error: 'E-mail e senha são obrigatórios.' }, { status: 400 });
    }

    // Buscar usuário no banco
    const { data: user, error } = await supabase
      .from('usuarios')
      .select('id, email, senha_hash, role, autoescola_id, status, deve_mudar_senha')
      .eq('email', email)
      .single();

    if (error || !user) {
      // Fallback para as credenciais antigas (Admin legado/Super Admin hardcoded) se não tiver banco configurado ainda
      const superAdminEmail = process.env.NEXT_PUBLIC_ADMIN_EMAIL || 'contatosnuky@gmail.com';
      const superAdminPass = process.env.NEXT_PUBLIC_ADMIN_PASSWORD || '21121940';
      const legacyAdminEmail = 'admin@autoescola.com';
      const legacyAdminPass = '21121940';

      let fallbackRole: any = null;
      let fallbackAutoescolaId: any = null;

      if (email === superAdminEmail && password === superAdminPass) {
        fallbackRole = 'SUPER_ADMIN';
      } else if (email === legacyAdminEmail && password === legacyAdminPass) {
        fallbackRole = 'ADMIN_AUTOESCOLA';
        fallbackAutoescolaId = '00000000-0000-0000-0000-000000000000';
      }

      if (fallbackRole) {
        await createSession({
          userId: 'fallback-id',
          email,
          role: fallbackRole,
          autoescolaId: fallbackAutoescolaId
        });
        return NextResponse.json({ success: true, redirect: fallbackRole === 'SUPER_ADMIN' ? '/super-admin' : '/dashboard' });
      }

      return NextResponse.json({ error: 'Credenciais inválidas.' }, { status: 401 });
    }

    if (user.status !== 'Ativo') {
      return NextResponse.json({ error: 'Usuário desativado. Contate o suporte.' }, { status: 403 });
    }

    // Verificar hash da senha
    let passwordMatch = false;
    if (user.senha_hash === 'hasheada_no_app') {
       // Fallback de segurança para usuários que não rodaram o script de update
       if (password === '21121940' || password === process.env.NEXT_PUBLIC_ADMIN_PASSWORD) {
         passwordMatch = true;
       }
    } else {
       passwordMatch = await bcrypt.compare(password, user.senha_hash);
    }

    if (!passwordMatch) {
      return NextResponse.json({ error: 'Credenciais inválidas.' }, { status: 401 });
    }

    // Criar sessão segura
    await createSession({
      userId: user.id,
      email: user.email,
      role: user.role as any,
      autoescolaId: user.autoescola_id,
      deve_mudar_senha: user.deve_mudar_senha
    });

    // Direcionar com base na role
    const redirectPath = user.role === 'SUPER_ADMIN' ? '/super-admin' : '/dashboard';

    return NextResponse.json({ 
      success: true, 
      redirect: redirectPath,
      deve_mudar_senha: user.deve_mudar_senha 
    });

  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json({ error: 'Ocorreu um erro interno. Tente novamente mais tarde.' }, { status: 500 });
  }
}
