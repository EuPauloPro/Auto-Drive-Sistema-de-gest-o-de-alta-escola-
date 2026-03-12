export type CategoriaCNH = 'A' | 'B' | 'AB' | 'C' | 'D' | 'E';
export type StatusAluno = 'Ativo' | 'Inativo' | 'Concluído';

export interface Aluno {
  id: string;
  nomeCompleto: string;
  cpf: string;
  rg: string;
  dataNascimento: string;
  telefone: string;
  email: string;
  endereco: string;
  categoria: CategoriaCNH;
  valorCurso: number;
  status: StatusAluno;
  dataCadastro: string;
}

export interface DashboardStats {
  totalAlunos: number;
  contratosGerados: number;
  alunosAtivos: number;
  taxaConclusao: number;
}

// --- Financeiro ---

export type StatusParcela = 'Pendente' | 'Pago' | 'Atrasado' | 'Cancelado';
export type TipoMovimentacao = 'Entrada' | 'Saída';

export interface Parcela {
  id: string;
  alunoId: string;
  alunoNome?: string;
  numeroParcela: number;
  valor: number;
  dataVencimento: string;
  dataPagamento?: string;
  status: StatusParcela;
  formaPagamento?: string;
  observacao?: string;
}

export interface FormaPagamento {
  id: string;
  nome: string;
  taxa: number;
  ativo: boolean;
}

export interface Movimentacao {
  id: string;
  tipo: TipoMovimentacao;
  descricao: string;
  valor: number;
  categoria: string;
  formaPagamento: string;
  data: string;
  alunoId?: string;
  alunoNome?: string;
}

export interface FinanceiroStats {
  faturamentoMes: number;
  totalRecebido: number;
  totalAReceber: number;
  alunosInadimplentes: number;
  saldoCaixa: number;
}

export interface DashboardActivity {
  id: string;
  tipo: string;
  descricao: string;
  data: string;
}
