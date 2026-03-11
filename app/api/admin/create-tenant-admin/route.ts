import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { getSession } from '@/lib/auth-server';
import bcrypt from 'bcryptjs';

export const runtime = 'edge';
export const dynamic = 'force-dynamic';

/**
 * POST /api/admin/create-tenant-admin
 * Creates an admin user for a newly created autoescola.
 * Only accessible by SUPER_ADMIN.
 */
export async function POST(request: NextRequest) {
  try {
    const session = await getSession();

    if (!session || session.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ error: 'Não autorizado.' }, { status: 403 });
    }

    const { autoescolaId, email, nome } = await request.json();

    if (!autoescolaId || !email || !nome) {
      return NextResponse.json({ error: 'Dados incompletos.' }, { status: 400 });
    }

    const defaultPassword = 'mudar123';
    const senha_hash = await bcrypt.hash(defaultPassword, 10);

    // Check if a user with this email already exists
    const { data: existing } = await supabase
      .from('usuarios')
      .select('id')
      .eq('email', email)
      .single();

    if (existing) {
      // User already exists — just return the credentials info
      return NextResponse.json({ success: true, already_existed: true, defaultPassword });
    }

    const { error } = await supabase.from('usuarios').insert({
      id: crypto.randomUUID(),
      nome: `Admin - ${nome}`,
      email,
      senha_hash,
      role: 'ADMIN_AUTOESCOLA',
      autoescola_id: autoescolaId,
      status: 'Ativo',
      deve_mudar_senha: true,
    });

    if (error) {
      console.error('Erro ao criar usuario admin:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, defaultPassword });
  } catch (err: any) {
    console.error('Erro interno create-tenant-admin:', err);
    return NextResponse.json({ error: err.message || 'Erro interno.' }, { status: 500 });
  }
}
