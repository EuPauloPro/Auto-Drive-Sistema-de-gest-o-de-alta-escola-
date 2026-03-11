import { Parcela, Movimentacao, FormaPagamento, FinanceiroStats, StatusParcela } from './types';
import { supabase } from './supabase';
import { AlunosService } from './alunosService';

export const FinanceiroService = {
  async getParcelas(autoescolaId: string, limit: number = 50): Promise<Parcela[]> {
    const { data, error } = await supabase
      .from('parcelas')
      .select(`
        id, aluno_id, numero_parcela, valor, data_vencimento, data_pagamento, status, observacao, forma_pagamento_id,
        alunos (nome_completo)
      `)
      .eq('autoescola_id', autoescolaId)
      .order('data_vencimento', { ascending: true })
      .limit(limit);
    
    if (error) throw error;
    
    return data.map(row => ({
      id: row.id,
      alunoId: row.aluno_id,
      alunoNome: (() => {
        const a = (row as any).alunos;
        return Array.isArray(a) ? a[0]?.nome_completo : a?.nome_completo;
      })(),
      numeroParcela: row.numero_parcela,
      valor: Number(row.valor),
      dataVencimento: row.data_vencimento,
      dataPagamento: row.data_pagamento,
      status: row.status,
      formaPagamento: row.forma_pagamento_id,
      observacao: row.observacao
    }));
  },

  async registrarPagamento(parcelaId: string, dados: { dataPagamento: string, formaPagamento: string, observacao?: string }) {
    // 1. Fetch parcela to get info for movimentacao
    const { data: parcela, error: fetchError } = await supabase
      .from('parcelas')
      .select(`
        *,
        alunos (nome_completo)
      `)
      .eq('id', parcelaId)
      .single();
    
    if (fetchError) throw fetchError;

    // 2. Update parcela status
    const { error: updateError } = await supabase
      .from('parcelas')
      .update({
        status: 'Pago',
        data_pagamento: dados.dataPagamento,
        observacao: dados.observacao
      })
      .eq('id', parcelaId);
    
    if (updateError) throw updateError;

    // 3. Register movimentacao
    const { error: movError } = await supabase
      .from('movimentacoes')
      .insert({
        tipo: 'Entrada',
        descricao: `Mensalidade #${parcela.numero_parcela}`, // Clean description
        valor: parcela.valor,
        categoria: 'Mensalidade',
        data: dados.dataPagamento,
        forma_pagamento_id: dados.formaPagamento,
        aluno_id: parcela.aluno_id,
        autoescola_id: parcela.autoescola_id
      });
    
    if (movError) throw movError;
  },

  async getMovimentacoes(autoescolaId: string, limit: number = 50): Promise<Movimentacao[]> {
    const { data, error } = await supabase
      .from('movimentacoes')
      .select('id, tipo, descricao, valor, categoria, forma_pagamento_id, data, aluno_id, alunos(nome_completo), formas_pagamento(nome)')
      .eq('autoescola_id', autoescolaId)
      .order('data', { ascending: false })
      .limit(limit);
    
    if (error) throw error;
    
    return data.map(row => ({
      id: row.id,
      tipo: row.tipo,
      descricao: row.descricao,
      valor: Number(row.valor),
      categoria: row.categoria,
      formaPagamento: (row.formas_pagamento as any)?.nome || 'Outros',
      data: row.data,
      alunoId: row.aluno_id,
      alunoNome: Array.isArray(row.alunos) ? row.alunos[0]?.nome_completo : (row.alunos as any)?.nome_completo
    }));
  },

  async addMovimentacao(movimentacao: Omit<Movimentacao, 'id'>, autoescolaId: string): Promise<void> {
    const dbData: any = {
      tipo: movimentacao.tipo,
      descricao: movimentacao.descricao,
      valor: movimentacao.valor,
      categoria: movimentacao.categoria,
      forma_pagamento_id: movimentacao.formaPagamento, // Changed from formaPagamentoId to formaPagamento
      data: movimentacao.data,
      aluno_id: movimentacao.alunoId, // Added aluno_id
      autoescola_id: autoescolaId
    };
    
    const { error } = await supabase
      .from('movimentacoes')
      .insert(dbData);
    
    if (error) throw error;
  },

  async updateMovimentacao(id: string, updates: Partial<Movimentacao>, autoescolaId?: string): Promise<void> {
    const dbData: any = {};
    if (updates.tipo) dbData.tipo = updates.tipo;
    if (updates.descricao) dbData.descricao = updates.descricao;
    if (updates.valor !== undefined) dbData.valor = updates.valor;
    if (updates.categoria) dbData.categoria = updates.categoria;
    if (updates.formaPagamento) dbData.forma_pagamento_id = updates.formaPagamento; // Changed from formaPagamentoId to formaPagamento
    if (updates.data) dbData.data = updates.data;

    let query = supabase.from('movimentacoes').update(dbData).eq('id', id);
    if (autoescolaId) query = query.eq('autoescola_id', autoescolaId);
    
    const { error } = await query;
    if (error) throw error;
  },

  async deleteMovimentacao(id: string, autoescolaId?: string): Promise<void> {
    let query = supabase.from('movimentacoes').delete().eq('id', id);
    if (autoescolaId) query = query.eq('autoescola_id', autoescolaId);
    
    const { error } = await query;
    if (error) throw error;
  },

  async getFormasPagamento(autoescolaId: string): Promise<FormaPagamento[]> {
    // First try autoescola-specific records
    let query = supabase.from('formas_pagamento').select('*').eq('ativo', true);
    if (autoescolaId) {
      query = query.eq('autoescola_id', autoescolaId);
    }
    let { data, error } = await query.order('nome');
    
    if (error) throw error;
    
    // Fallback: if no records for this autoescola, return all active forms
    if (!data || data.length === 0) {
      const fallback = await supabase.from('formas_pagamento').select('*').eq('ativo', true).order('nome');
      if (!fallback.error) data = fallback.data;
    }
    
    return (data || []).map(row => ({
      id: row.id,
      nome: row.nome,
      taxa: Number(row.taxa),
      ativo: row.ativo
    }));
  },

  async getStats(autoescolaId: string): Promise<FinanceiroStats> {
    const hoje = new Date();
    const primeiroDiaMes = new Date(hoje.getFullYear(), hoje.getMonth(), 1).toISOString();
    const ultimoDiaMes = new Date(hoje.getFullYear(), hoje.getMonth() + 1, 0, 23, 59, 59).toISOString();
    const hojeStr = hoje.toISOString().split('T')[0];

    // Fetch all movimentacoes and parcelas for the autoescola to calculate stats
    const { data: movs, error: errorMovs } = await supabase
      .from('movimentacoes')
      .select('tipo, valor, data')
      .eq('autoescola_id', autoescolaId);
    
    const { data: pars, error: errorPars } = await supabase
      .from('parcelas')
      .select('status, valor, data_vencimento')
      .eq('autoescola_id', autoescolaId);
    
    if (errorMovs || errorPars) throw errorMovs || errorPars;

    const recebidoTotal = movs?.filter(m => m.tipo === 'Entrada').reduce((acc, m) => acc + Number(m.valor), 0) || 0;
    const recebidoMes = movs?.filter(m => m.tipo === 'Entrada' && m.data >= primeiroDiaMes && m.data <= ultimoDiaMes).reduce((acc, m) => acc + Number(m.valor), 0) || 0;
    const saidasTotal = movs?.filter(m => m.tipo === 'Saída').reduce((acc, m) => acc + Number(m.valor), 0) || 0;
    const aReceberMes = pars?.filter(p => (p.status === 'Pendente' || p.status === 'Atrasado') && p.data_vencimento >= primeiroDiaMes.split('T')[0] && p.data_vencimento <= ultimoDiaMes.split('T')[0]).reduce((acc, p) => acc + Number(p.valor), 0) || 0;
    const aReceberTotal = pars?.filter(p => p.status === 'Pendente' || p.status === 'Atrasado').reduce((acc, p) => acc + Number(p.valor), 0) || 0;
    const inadimplentesCount = pars?.filter(p => p.status === 'Atrasado' || (p.status === 'Pendente' && p.data_vencimento < hojeStr)).length || 0;

    return {
      faturamentoMes: recebidoMes + aReceberMes,
      totalRecebido: recebidoTotal,
      totalAReceber: aReceberTotal,
      alunosInadimplentes: inadimplentesCount,
      saldoCaixa: recebidoTotal - saidasTotal
    };
  },

  async getMonthlyRevenueChart(autoescolaId: string): Promise<{ label: string; value: number }[]> {
    const MONTHS_PT = ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ'];
    const hoje = new Date();

    // Build last 6 months list
    const months: { label: string; year: number; month: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(hoje.getFullYear(), hoje.getMonth() - i, 1);
      months.push({ label: MONTHS_PT[d.getMonth()], year: d.getFullYear(), month: d.getMonth() });
    }

    // Fetch all 'Entrada' movimentacoes for this autoescola in the last 6 months
    const sixMonthsAgo = new Date(hoje.getFullYear(), hoje.getMonth() - 5, 1).toISOString().split('T')[0];
    const { data, error } = await supabase
      .from('movimentacoes')
      .select('valor, data')
      .eq('autoescola_id', autoescolaId)
      .eq('tipo', 'Entrada')
      .gte('data', sixMonthsAgo);

    if (error) {
      console.warn('Erro ao carregar receita mensal:', error.message);
      return months.map(m => ({ label: m.label, value: 0 }));
    }

    // Group by month
    return months.map(m => {
      const valor = (data || [])
        .filter(row => {
          // Parse YYYY-MM-DD string safely without local timezone shift
          const [year, month, day] = row.data.split('-').map(Number);
          // month from split is 1-indexed, d.getMonth() is 0-indexed
          return year === m.year && (month - 1) === m.month;
        })
        .reduce((acc, row) => acc + Number(row.valor), 0);
      return { label: m.label, value: valor };
    });
  },

  async getUpcomingDueDates(autoescolaId: string): Promise<Parcela[]> {
    const hoje = new Date();
    const em30Dias = new Date();
    em30Dias.setDate(em30Dias.getDate() + 30);
    const em30DiasStr = em30Dias.toISOString().split('T')[0];
    const hojeStr = hoje.toISOString().split('T')[0];

    const { data, error } = await supabase
      .from('parcelas')
      .select(`
        id, valor, data_vencimento, status, aluno_id, numero_parcela,
        alunos (nome_completo)
      `)
      .eq('status', 'Pendente')
      .eq('autoescola_id', autoescolaId)
      .gte('data_vencimento', hojeStr)
      .lte('data_vencimento', em30DiasStr)
      .order('data_vencimento', { ascending: true })
      .limit(5);
    
    if (error) throw error;

    return data.map(row => ({
      id: row.id,
      alunoId: row.aluno_id,
      alunoNome: (() => {
        const a = (row as any).alunos;
        return Array.isArray(a) ? a[0]?.nome_completo : a?.nome_completo;
      })(),
      numeroParcela: row.numero_parcela,
      valor: Number(row.valor),
      dataVencimento: row.data_vencimento,
      status: row.status
    }));
  },

  async deleteParcela(id: string, autoescolaId?: string): Promise<void> {
    let query = supabase
      .from('parcelas')
      .delete()
      .eq('id', id);
    
    if (autoescolaId) query = query.eq('autoescola_id', autoescolaId);

    const { error } = await query;
    
    if (error) throw error;
  },

  async updateParcela(id: string, updates: Partial<Parcela>, autoescolaId?: string): Promise<void> {
    const dbData: any = {};
    if (updates.status) dbData.status = updates.status;
    if (updates.valor !== undefined) dbData.valor = updates.valor;
    if (updates.dataVencimento) dbData.data_vencimento = updates.dataVencimento;
    if (updates.dataPagamento) dbData.data_pagamento = updates.dataPagamento;
    if (updates.observacao !== undefined) dbData.observacao = updates.observacao;

    let query = supabase
      .from('parcelas')
      .update(dbData)
      .eq('id', id);
    
    if (autoescolaId) query = query.eq('autoescola_id', autoescolaId);
    
    const { error } = await query;
    if (error) throw error;
  },

  async getPaymentMethodChart(autoescolaId: string): Promise<{ label: string, value: number, color: string }[]> {
    const { data, error } = await supabase
      .from('movimentacoes')
      .select(`
        valor,
        forma_pagamento_id
      `)
      .eq('tipo', 'Entrada') // Changed from 'Receita' to 'Entrada' to match existing code
      .eq('autoescola_id', autoescolaId);
    
    if (error) throw error;

    // Fetch payment methods separately to map IDs to names safely
    const { data: methodsNames, error: methodsError } = await supabase
      .from('formas_pagamento')
      .select('id, nome')
      .eq('autoescola_id', autoescolaId); // Filter payment methods by autoescolaId
    
    if (methodsError) throw methodsError;

    const methodMap = (methodsNames || []).reduce((acc: any, curr: any) => {
      acc[curr.id] = curr.nome;
      return acc;
    }, {});

    const methods: Record<string, number> = {};
    let total = 0;

    data.forEach(row => {
      const nome = methodMap[row.forma_pagamento_id] || 'Outros';
      const valor = Number(row.valor);
      methods[nome] = (methods[nome] || 0) + valor;
      total += valor;
    });

    const colors = ['bg-emerald-500', 'bg-indigo-500', 'bg-orange-500', 'bg-slate-400', 'bg-blue-400'];
    
    return Object.entries(methods).map(([label, value], i) => ({
      label,
      value: total > 0 ? Math.round((value / total) * 100) : 0,
      color: colors[i % colors.length]
    })).sort((a, b) => b.value - a.value);
  },

  async gerarParcelasAluno(alunoId: string, plano: { total: number, entrada: number, parcelas: number, dataPrimeira: string, forma: string }, autoescolaId: string) {
    const valorParcela = (plano.total - plano.entrada) / plano.parcelas;
    
    // 1. Record down payment (Entrada) if > 0
    if (plano.entrada > 0) {
      await this.addMovimentacao({
        tipo: 'Entrada',
        descricao: `Entrada Matrícula`, // Cleaned description
        valor: plano.entrada,
        categoria: 'Matrícula',
        formaPagamento: plano.forma,
        data: new Date().toISOString().split('T')[0],
        alunoId: alunoId
      }, autoescolaId);
    }

    // 2. Generate installments
    const parcelasToInsert = [];
    for (let i = 1; i <= plano.parcelas; i++) {
      const dataVenc = new Date(plano.dataPrimeira);
      dataVenc.setMonth(dataVenc.getMonth() + (i - 1));
      const dataVencimentoStr = dataVenc.toISOString().split('T')[0];

      parcelasToInsert.push({
        aluno_id: alunoId,
        numero_parcela: i,
        valor: valorParcela,
        data_vencimento: dataVencimentoStr,
        status: 'Pendente',
        autoescola_id: autoescolaId
      });
    }

    if (parcelasToInsert.length > 0) {
      const { error } = await supabase
        .from('parcelas')
        .insert(parcelasToInsert);
      
      if (error) throw error;
    }
  },

  async getInadimplentes(autoescolaId?: string): Promise<Parcela[]> {
    const hoje = new Date().toISOString().split('T')[0];
    let query = supabase
      .from('parcelas')
      .select(`
        id, aluno_id, numero_parcela, valor, data_vencimento, status,
        alunos (nome_completo, telefone)
      `)
      .eq('status', 'Pendente')
      .lt('data_vencimento', hoje)
      .order('data_vencimento', { ascending: true });

    if (autoescolaId) query = (query as any).eq('autoescola_id', autoescolaId);

    const { data, error } = await query;
    if (error) throw error;

    return (data || []).map((row: any) => ({
      id: row.id,
      alunoId: row.aluno_id,
      alunoNome: Array.isArray(row.alunos) ? row.alunos[0]?.nome_completo : row.alunos?.nome_completo,
      alunoTelefone: Array.isArray(row.alunos) ? row.alunos[0]?.telefone : row.alunos?.telefone,
      numeroParcela: row.numero_parcela,
      valor: Number(row.valor),
      dataVencimento: row.data_vencimento,
      status: row.status,
    }));
  }
};
