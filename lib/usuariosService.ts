import { supabase } from './supabase';

export interface Usuario {
  id: string;
  autoescola_id: string;
  email: string;
  role: 'SUPER_ADMIN' | 'ADMIN_AUTOESCOLA' | 'FUNCIONARIO';
  nome: string;
  senha_hash?: string;
  ativo: boolean;
  created_at?: string;
  last_login?: string;
}

export const UsuariosService = {
  async getUsuariosByAutoescola(autoescolaId: string): Promise<Usuario[]> {
    const { data, error } = await supabase
      .from('usuarios')
      .select('id, autoescola_id, email, role, nome, status, created_at')
      .eq('autoescola_id', autoescolaId)
      .neq('role', 'SUPER_ADMIN')
      .order('nome');
      
    if (error) throw error;
    // Map status TEXT from DB → ativo boolean for the UI
    return (data || []).map(u => ({ ...u, ativo: u.status === 'Ativo' })) as Usuario[];
  },

  async getUsuarioById(id: string, autoescolaId: string): Promise<Usuario | null> {
    const { data, error } = await supabase
      .from('usuarios')
      .select('*')
      .eq('id', id)
      .eq('autoescola_id', autoescolaId)
      .single();
      
    if (error) {
      if (error.code === 'PGRST116') return null;
      throw error;
    }
    return data as Usuario;
  },

  async createUsuario(usuario: Omit<Usuario, 'id' | 'created_at' | 'last_login'>): Promise<Usuario> {
    if (usuario.role === 'SUPER_ADMIN') {
      throw new Error('Não é possível criar usuários com nível Super Admin.');
    }

    // Map ativo → status for the DB
    const { ativo, ...rest } = usuario as any;
    const dbPayload = { ...rest, status: ativo === false ? 'Inativo' : 'Ativo' };

    const { data, error } = await supabase
      .from('usuarios')
      .insert(dbPayload)
      .select()
      .single();
      
    if (error) throw error;
    return { ...(data as any), ativo: data.status === 'Ativo' } as Usuario;
  },

  async updateUsuario(id: string, updates: Partial<Usuario>, autoescolaId: string): Promise<Usuario> {
    if (updates.role === 'SUPER_ADMIN') {
      throw new Error('Não é possível alterar nível para Super Admin.');
    }

    // Map ativo → status if present
    const { ativo, ...rest } = updates as any;
    const dbUpdates = ativo !== undefined
      ? { ...rest, status: ativo ? 'Ativo' : 'Inativo' }
      : rest;

    const { data, error } = await supabase
      .from('usuarios')
      .update(dbUpdates)
      .eq('id', id)
      .eq('autoescola_id', autoescolaId)
      .select()
      .single();
      
    if (error) throw error;
    return { ...(data as any), ativo: data.status === 'Ativo' } as Usuario;
  },

  async deleteUsuario(id: string, autoescolaId: string): Promise<void> {
    const { error } = await supabase
      .from('usuarios')
      .delete()
      .eq('id', id)
      .eq('autoescola_id', autoescolaId);
      
    if (error) throw error;
  }
};
