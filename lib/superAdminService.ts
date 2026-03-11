import { supabase } from './supabase';

export interface Plano {
  id: string;
  nome: string;
  limite_alunos: number;
  limite_usuarios: number;
  preco_mensal: number;
  recursos_habilitados?: Record<string, any>;
  created_at?: string;
}

export interface Autoescola {
  id: string;
  nome: string;
  cnpj: string;
  telefone: string;
  email: string;
  endereco: string;
  plano_id: string;
  status: 'Ativa' | 'Inativa' | 'Bloqueada';
  created_at?: string;
  planos?: { nome: string }; // For joins
}

export const SuperAdminService = {
  async getAutoescolas(): Promise<Autoescola[]> {
    // Fetch autoescolas and planos separately to avoid FK join dependency
    const [{ data: aData, error: aErr }, { data: pData, error: pErr }] = await Promise.all([
      supabase.from('autoescolas').select('*').order('nome'),
      supabase.from('planos').select('id, nome')
    ]);

    if (aErr) throw aErr;
    if (pErr) console.warn('Aviso: não foi possível carregar planos:', pErr.message);

    const planosMap = new Map((pData || []).map(p => [p.id, p]));

    return (aData || []).map(a => ({
      ...a,
      planos: a.plano_id ? planosMap.get(a.plano_id) ?? null : null
    })) as Autoescola[];
  },

  async createAutoescola(autoescola: Omit<Autoescola, 'id' | 'created_at' | 'planos'>): Promise<Autoescola> {
    const { data, error } = await supabase
      .from('autoescolas')
      .insert(autoescola)
      .select()
      .single();
      
    if (error) throw error;
    return data as Autoescola;
  },

  async updateAutoescola(id: string, updates: Partial<Autoescola>): Promise<Autoescola> {
    const { data, error } = await supabase
      .from('autoescolas')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
      
    if (error) throw error;
    return data as Autoescola;
  },

  async deleteAutoescola(id: string): Promise<void> {
    const { error } = await supabase
      .from('autoescolas')
      .delete()
      .eq('id', id);
      
    if (error) throw error;
  },

  async createPlano(plano: Omit<Plano, 'id' | 'created_at'>): Promise<Plano> {
    const { data, error } = await supabase
      .from('planos')
      .insert(plano)
      .select()
      .single();
    if (error) throw error;
    return data as Plano;
  },

  async updatePlano(id: string, updates: Partial<Plano>): Promise<Plano> {
    const { data, error } = await supabase
      .from('planos')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data as Plano;
  },

  async deletePlano(id: string): Promise<void> {
    const { error } = await supabase
      .from('planos')
      .delete()
      .eq('id', id);
    if (error) throw error;
  },

  async getPlanos(): Promise<Plano[]> {
    const { data, error } = await supabase
      .from('planos')
      .select('*')
      .order('preco_mensal');
      
    if (error) throw error;
    return data as Plano[];
  },

  async getStats() {
    const { count: totalAutoescolas, error: err1 } = await supabase
      .from('autoescolas')
      .select('*', { count: 'exact', head: true });
      
    const { count: autoescolasAtivas, error: err2 } = await supabase
      .from('autoescolas')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'Ativa');
      
    if (err1 || err2) throw err1 || err2;

    return {
      totalAutoescolas: totalAutoescolas || 0,
      autoescolasAtivas: autoescolasAtivas || 0,
    };
  }
};
