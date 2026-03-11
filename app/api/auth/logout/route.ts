import { NextResponse } from 'next/server';
import { deleteSession } from '@/lib/auth-server';

export const runtime = 'edge';

export async function POST() {
  try {
    await deleteSession();
    return NextResponse.json({ success: true, redirect: '/login' });
  } catch (error) {
    return NextResponse.json({ error: 'Erro ao deslogar' }, { status: 500 });
  }
}
