import { Aluno, DashboardStats, DashboardActivity } from './types';
import { supabase } from './supabase';

export const AlunosService = {
  async getAll(autoescolaId: string, page: number = 1, limit: number = 20): Promise<Aluno[]> {
    const from = (page - 1) * limit;
    const to = from + limit - 1;

    const { data, error } = await supabase
      .from('alunos')
      .select('id, nome_completo, cpf, rg, email, categoria, status, created_at')
      .eq('autoescola_id', autoescolaId)
      .order('nome_completo')
      .range(from, to);
    
    if (error) throw error;
    
    return data.map(row => ({
      ...this.mapFromDb(row),
      dataCadastro: row.created_at
    }));
  },

  async getById(id: string, autoescolaId?: string): Promise<Aluno | undefined> {
    let query = supabase
      .from('alunos')
      .select('*')
      .eq('id', id);
      
    if (autoescolaId) {
      query = query.eq('autoescola_id', autoescolaId);
    }
    
    const { data, error } = await query.single();
    
    if (error) {
      if (error.code === 'PGRST116') return undefined;
      throw error;
    }
    
    return this.mapFromDb(data);
  },

  async create(aluno: Omit<Aluno, 'id' | 'dataCadastro'>, autoescolaId: string): Promise<Aluno> {
    const { data, error } = await supabase
      .from('alunos')
      .insert({
        nome_completo: aluno.nomeCompleto,
        cpf: aluno.cpf,
        rg: aluno.rg,
        data_nascimento: aluno.dataNascimento,
        telefone: aluno.telefone,
        email: aluno.email,
        endereco: aluno.endereco,
        categoria: aluno.categoria,
        valor_curso: aluno.valorCurso,
        status: aluno.status,
        autoescola_id: autoescolaId
      })
      .select()
      .single();
    
    if (error) throw error;
    
    return this.mapFromDb(data);
  },

  async update(id: string, data: Partial<Aluno>, autoescolaId?: string): Promise<Aluno | undefined> {
    const updateData: any = {};
    if (data.nomeCompleto) updateData.nome_completo = data.nomeCompleto;
    if (data.cpf) updateData.cpf = data.cpf;
    if (data.rg) updateData.rg = data.rg;
    if (data.dataNascimento) updateData.data_nascimento = data.dataNascimento;
    if (data.telefone) updateData.telefone = data.telefone;
    if (data.email) updateData.email = data.email;
    if (data.endereco) updateData.endereco = data.endereco;
    if (data.categoria) updateData.categoria = data.categoria;
    if (data.valorCurso !== undefined) updateData.valor_curso = data.valorCurso;
    if (data.status) updateData.status = data.status;

    let query = supabase
      .from('alunos')
      .update(updateData)
      .eq('id', id);
      
    if (autoescolaId) {
      query = query.eq('autoescola_id', autoescolaId);
    }
    
    const { data: updated, error } = await query.select().single();
    
    if (error) throw error;
    
    return this.mapFromDb(updated);
  },

  async delete(id: string): Promise<boolean> {
    const { error } = await supabase
      .from('alunos')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
    return true;
  },

  async getStats(autoescolaId: string): Promise<DashboardStats> {
    const { count: total, error: errorTotal } = await supabase
      .from('alunos')
      .select('*', { count: 'exact', head: true })
      .eq('autoescola_id', autoescolaId);
    
    const { count: ativos, error: errorAtivos } = await supabase
      .from('alunos')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'Ativo')
      .eq('autoescola_id', autoescolaId);
    
    const { count: concluidos, error: errorConcluidos } = await supabase
      .from('alunos')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'Concluído')
      .eq('autoescola_id', autoescolaId);
    
    if (errorTotal || errorAtivos || errorConcluidos) throw errorTotal || errorAtivos || errorConcluidos;

    const totalCount = total || 0;
    const concluidosCount = concluidos || 0;
    const taxa = totalCount > 0 ? Math.round((concluidosCount / totalCount) * 100) : 0;

    return {
      totalAlunos: totalCount,
      contratosGerados: totalCount,
      alunosAtivos: ativos || 0,
      taxaConclusao: taxa,
    };
  },

  async getRecentActivities(autoescolaId: string): Promise<DashboardActivity[]> {
    const { data, error } = await supabase
      .from('alunos')
      .select('id, nome_completo, created_at')
      .eq('autoescola_id', autoescolaId)
      .order('created_at', { ascending: false })
      .limit(5);
    
    if (error) throw error;

    return data.map(row => ({
      id: row.id,
      tipo: 'Novo aluno cadastrado',
      descricao: row.nome_completo,
      data: row.created_at
    }));
  },

  mapFromDb(row: any): Aluno {
    return {
      id: row.id,
      nomeCompleto: row.nome_completo,
      cpf: row.cpf,
      rg: row.rg,
      dataNascimento: row.data_nascimento,
      telefone: row.telefone,
      email: row.email,
      endereco: row.endereco,
      categoria: row.categoria,
      valorCurso: Number(row.valor_curso || 0),
      status: row.status,
      dataCadastro: row.created_at || row.data_cadastro,
    };
  }
};
