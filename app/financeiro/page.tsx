'use client';

import { useEffect, useState } from 'react';
import AdminLayout from '@/layouts/AdminLayout';
import { FinanceiroService } from '@/lib/financeiroService';
import { FinanceiroStats } from '@/lib/types';
import FinancialEntryModal from '@/components/FinancialEntryModal';
import { 
  TrendingUp, 
  ArrowUpCircle, 
  ArrowDownCircle, 
  AlertCircle, 
  Wallet,
  PieChart,
  BarChart3,
  List,
  Calendar,
  LayoutDashboard,
  Trash2,
  Edit3
} from 'lucide-react';
import { CSVUtils } from '@/lib/csvUtils';
import { Movimentacao, Parcela } from '@/lib/types';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import EditFinancialEntryModal from '@/components/EditFinancialEntryModal';
import EditInstallmentModal from '@/components/EditInstallmentModal';
import { useAuth } from '@/hooks/useAuth';
import Link from 'next/link';

export default function FinanceiroPage() {
  const [stats, setStats] = useState<FinanceiroStats | null>(null);
  const [monthlyRevenue, setMonthlyRevenue] = useState<{ label: string, value: number }[]>([]);
  const [paymentMethods, setPaymentMethods] = useState<{ label: string, value: number, color: string }[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [activeTab, setActiveTab] = useState<'painel' | 'movimentacoes' | 'parcelas'>('painel');
  const [movimentacoes, setMovimentacoes] = useState<Movimentacao[]>([]);
  const [allParcelas, setAllParcelas] = useState<Parcela[]>([]);

  const [isEditEntryModalOpen, setIsEditEntryModalOpen] = useState(false);
  const [entryIdToEdit, setEntryIdToEdit] = useState<string | null>(null);
  const [isEditInstallmentModalOpen, setIsEditInstallmentModalOpen] = useState(false);
  const [installmentIdToEdit, setInstallmentIdToEdit] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);
  const { session, loading: sessionLoading } = useAuth();

  const carregarDados = async () => {
    if (!session?.autoescolaId) return;
    try {
      setLoading(true);
      setError(null);
      const [
        statsData, 
        revenueChartData, 
        methodsChartData, 
        movimentacoesData, 
        parcelasData, 
        formasData
      ] = await Promise.all([
        FinanceiroService.getStats(session.autoescolaId),
        FinanceiroService.getMonthlyRevenueChart(session.autoescolaId),
        FinanceiroService.getPaymentMethodChart(session.autoescolaId),
        FinanceiroService.getMovimentacoes(session.autoescolaId),
        FinanceiroService.getParcelas(session.autoescolaId),
        FinanceiroService.getFormasPagamento(session.autoescolaId)
      ]);
      setStats(statsData);
      setMonthlyRevenue(revenueChartData);
      setPaymentMethods(methodsChartData);
      setMovimentacoes(movimentacoesData);
      setAllParcelas(parcelasData);
    } catch (err: any) {
      console.error('Erro ao carregar dados financeiros:', err);
      setError('Ocorreu um erro ao carregar as informações financeiras.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (session?.autoescolaId) {
      carregarDados();
    }
  }, [session?.autoescolaId]);

  const handleNewEntry = async (data: any) => {
    if (!session?.autoescolaId) return;
    try {
      await FinanceiroService.addMovimentacao(data, session.autoescolaId);
      carregarDados();
    } catch (err) {
      alert('Erro ao registrar lançamento.');
    }
  };

  const handleExport = async () => {
    if (!session?.autoescolaId) return;
    try {
      setExporting(true);
      const movs = await FinanceiroService.getMovimentacoes(session.autoescolaId);
      if (movs.length === 0) {
        alert('Não há movimentações para exportar.');
        return;
      }
      CSVUtils.exportToCSV(movs, `movimentacoes_${new Date().toISOString().split('T')[0]}`);
    } catch (err) {
      alert('Erro ao exportar dados.');
    } finally {
      setExporting(false);
    }
  };

  const handleDeleteMovimentacao = async (id: string) => {
    if (!session?.autoescolaId) return;
    if (confirm('Tem certeza que deseja apagar esta movimentação?')) {
      try {
        await FinanceiroService.deleteMovimentacao(id, session.autoescolaId);
        carregarDados();
      } catch (error) {
        console.error('Erro ao apagar movimentação:', error);
        alert('Erro ao apagar movimentação.');
      }
    }
  };

  const handleDeleteParcela = async (id: string) => {
    if (!session?.autoescolaId) return;
    if (confirm('Tem certeza que deseja apagar esta parcela?')) {
      try {
        await FinanceiroService.deleteParcela(id, session.autoescolaId);
        carregarDados();
      } catch (error) {
        console.error('Erro ao apagar parcela:', error);
        alert('Erro ao apagar parcela.');
      }
    }
  };

  if (sessionLoading || loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-emerald-500"></div>
          <span className="ml-3 text-slate-500 font-medium">Carregando financeiro...</span>
        </div>
      </AdminLayout>
    );
  }

  if (!session?.autoescolaId) {
    return (
      <AdminLayout>
        <div className="p-8 text-center text-slate-500">
          Você não possui uma autoescola vinculada. Contate o administrador.
        </div>
      </AdminLayout>
    );
  }

  if (error || !stats) {
    return (
      <AdminLayout>
        <div className="bg-red-50 p-6 rounded-2xl border border-red-100 flex flex-col items-center gap-4">
          <p className="text-red-600 font-medium text-center">{error || 'Erro ao carregar estatísticas.'}</p>
          <button 
            onClick={() => carregarDados()}
            className="bg-red-600 text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-red-700 transition-all"
          >
            Tentar Novamente
          </button>
        </div>
      </AdminLayout>
    );
  }

  const cards = [
    { label: 'Faturamento do Mês', value: stats.faturamentoMes, icon: TrendingUp, color: 'bg-indigo-500', isCount: false },
    { label: 'Total Recebido', value: stats.totalRecebido, icon: ArrowUpCircle, color: 'bg-emerald-500', isCount: false },
    { label: 'Total a Receber', value: stats.totalAReceber, icon: ArrowDownCircle, color: 'bg-blue-500', isCount: false },
    { label: 'Saldo em Caixa', value: stats.saldoCaixa, icon: Wallet, color: 'bg-slate-900', isCount: false },
    { label: 'Inadimplentes', value: stats.alunosInadimplentes, icon: AlertCircle, color: 'bg-red-500', isCount: true },
  ];

  return (
    <AdminLayout>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Financeiro</h1>
          <p className="text-slate-500">Controle de faturamento, recebimentos e fluxo de caixa.</p>
        </div>
        <div className="flex gap-3">
           <button 
             onClick={handleExport}
             disabled={exporting}
             className="bg-white text-slate-900 px-4 py-2 rounded-xl text-sm font-bold border border-slate-200 hover:bg-slate-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
           >
            {exporting ? 'Exportando...' : 'Exportar CSV'}
          </button>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-emerald-500 text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-500/20"
          >
            Novo Lançamento
          </button>
        </div>
      </div>

      <div className="flex gap-4 mb-8 border-b border-slate-100 pb-1">
        <button
          onClick={() => setActiveTab('painel')}
          className={`px-4 py-2 font-bold text-sm transition-all relative ${
            activeTab === 'painel' ? 'text-emerald-500' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <div className="flex items-center gap-2">
            <LayoutDashboard className="w-4 h-4" />
            Painel Geral
          </div>
          {activeTab === 'painel' && <div className="absolute bottom-[-5px] left-0 w-full h-1 bg-emerald-500 rounded-full"></div>}
        </button>
        <button
          onClick={() => setActiveTab('movimentacoes')}
          className={`px-4 py-2 font-bold text-sm transition-all relative ${
            activeTab === 'movimentacoes' ? 'text-emerald-500' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <div className="flex items-center gap-2">
            <List className="w-4 h-4" />
            Movimentações
          </div>
          {activeTab === 'movimentacoes' && <div className="absolute bottom-[-5px] left-0 w-full h-1 bg-emerald-500 rounded-full"></div>}
        </button>
        <button
          onClick={() => setActiveTab('parcelas')}
          className={`px-4 py-2 font-bold text-sm transition-all relative ${
            activeTab === 'parcelas' ? 'text-emerald-500' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            Parcelas / Inadimplência
          </div>
          {activeTab === 'parcelas' && <div className="absolute bottom-[-5px] left-0 w-full h-1 bg-emerald-500 rounded-full"></div>}
        </button>
      </div>

      {activeTab === 'painel' && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6 mb-10">
            {cards.map((card) => {
              const inner = (
                <>
                  <div className={`${card.color} w-10 h-10 rounded-xl flex items-center justify-center text-white mb-4 shadow-lg`}>
                    <card.icon className="w-5 h-5" />
                  </div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">{card.label}</p>
                  <p className="text-xl font-bold text-slate-900">
                    {card.isCount
                      ? `${card.value} aluno(s)`
                      : `R$ ${Number(card.value).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`
                    }
                  </p>
                  {card.isCount && Number(card.value) > 0 && (
                    <p className="text-[10px] font-bold text-red-400 mt-2 uppercase">Ver detalhes →</p>
                  )}
                </>
              );
              return card.isCount && Number(card.value) > 0 ? (
                <Link
                  key={card.label}
                  href="/financeiro/inadimplentes"
                  className="bg-red-50 border border-red-100 p-6 rounded-3xl shadow-sm hover:shadow-md hover:border-red-300 transition-all cursor-pointer block"
                >
                  {inner}
                </Link>
              ) : (
                <div key={card.label} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
                  {inner}
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-emerald-500" />
                  Receita Mensal
                </h2>
                <select className="text-sm bg-slate-50 border-none outline-none rounded-lg px-3 py-1 font-medium text-slate-600">
                  <option>Últimos 6 meses</option>
                  <option>Este ano</option>
                </select>
              </div>
              
              <div className="h-64 flex items-end justify-between gap-2 px-2 pb-2">
                {monthlyRevenue.length > 0 ? monthlyRevenue.map((item, i) => {
                  const values = monthlyRevenue.map(m => m.value);
                  const maxValue = Math.max(...values, 1);
                  const height = Math.max((item.value / maxValue) * 100, 2);
                  
                  return (
                    <div key={i} className="flex-1 h-full flex flex-col items-center justify-end group">
                      <div className="flex-1 w-full flex flex-col justify-end mb-2">
                        <div 
                          className="w-full bg-emerald-500 hover:bg-emerald-600 transition-all rounded-t-lg relative"
                          style={{ height: `${height}%` }}
                        >
                          <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10 shadow-lg">
                            R$ {item.value.toLocaleString('pt-BR')}
                          </div>
                        </div>
                      </div>
                      <span className="text-[9px] font-bold text-slate-400 uppercase truncate w-full text-center">
                        {item.label}
                      </span>
                    </div>
                  );
                }) : (
                  <p className="w-full text-center text-sm text-slate-400 italic py-20">Sem dados para o período.</p>
                )}
              </div>
            </div>

            <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                  <PieChart className="w-5 h-5 text-indigo-500" />
                  Pagamentos por Forma
                </h2>
              </div>

              <div className="space-y-6">
                {paymentMethods.length > 0 ? paymentMethods.map((item) => (
                  <div key={item.label}>
                    <div className="flex justify-between text-sm font-bold mb-2">
                      <span className="text-slate-600">{item.label}</span>
                      <span className="text-slate-900">{item.value}%</span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div className={`${item.color} h-full rounded-full`} style={{ width: `${item.value}%` }}></div>
                    </div>
                  </div>
                )) : (
                  <p className="text-sm text-slate-400 italic py-10">Sem dados de movimentação.</p>
                )}
              </div>
            </div>
          </div>
        </>
      )}

      {activeTab === 'movimentacoes' && (
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider font-bold">
                  <th className="px-8 py-4">Data</th>
                  <th className="px-6 py-4">Descrição</th>
                  <th className="px-6 py-4">Categoria</th>
                  <th className="px-6 py-4 text-right">Valor</th>
                  <th className="px-8 py-4 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {movimentacoes.map((mov) => (
                  <tr key={mov.id} className="hover:bg-slate-50 transition-colors group">
                    <td className="px-8 py-4 text-sm text-slate-500 font-medium">
                      {format(new Date(mov.data), 'dd/MM/yyyy', { locale: ptBR })}
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm font-bold text-slate-900">
                        {mov.alunoNome ? (
                          <>
                            {mov.descricao.split(' - ')[0]} - <span className="text-emerald-600">{mov.alunoNome}</span>
                          </>
                        ) : (
                          mov.descricao
                        )}
                      </p>
                      <p className={`text-[10px] font-bold uppercase ${mov.tipo === 'Entrada' ? 'text-emerald-500' : 'text-red-500'}`}>
                        {mov.tipo}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-xs font-bold">
                        {mov.categoria}
                      </span>
                    </td>
                    <td className={`px-6 py-4 text-sm font-bold text-right ${mov.tipo === 'Entrada' ? 'text-emerald-600' : 'text-red-600'}`}>
                      {mov.tipo === 'Saída' && '- '}
                      R$ {mov.valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="px-8 py-4 text-right">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={() => {
                            setEntryIdToEdit(mov.id);
                            setIsEditEntryModalOpen(true);
                          }}
                          className="p-2 text-slate-400 hover:text-emerald-500 transition-colors"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleDeleteMovimentacao(mov.id)}
                          className="p-2 text-slate-400 hover:text-red-500 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {movimentacoes.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-8 py-20 text-center text-slate-400 italic">Nenhuma movimentação encontrada.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'parcelas' && (
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider font-bold">
                  <th className="px-8 py-4">Vencimento</th>
                  <th className="px-6 py-4">Aluno</th>
                  <th className="px-6 py-4">Parcela</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Valor</th>
                  <th className="px-8 py-4 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {allParcelas.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50 transition-colors group">
                    <td className="px-8 py-4 text-sm text-slate-500 font-medium">
                      {format(new Date(p.dataVencimento), 'dd/MM/yyyy', { locale: ptBR })}
                    </td>
                    <td className="px-6 py-4 text-sm font-bold text-slate-900">
                      {p.alunoNome}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600">
                      #{p.numeroParcela}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase ${
                        p.status === 'Pago' ? 'bg-emerald-100 text-emerald-700' :
                        p.status === 'Atrasado' ? 'bg-red-100 text-red-700' :
                        'bg-blue-100 text-blue-700'
                      }`}>
                        {p.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm font-bold text-slate-900 text-right">
                      R$ {p.valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="px-8 py-4 text-right">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={() => {
                            setInstallmentIdToEdit(p.id);
                            setIsEditInstallmentModalOpen(true);
                          }}
                          className="p-2 text-slate-400 hover:text-emerald-500 transition-colors"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleDeleteParcela(p.id)}
                          className="p-2 text-slate-400 hover:text-red-500 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {allParcelas.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-8 py-20 text-center text-slate-400 italic">Nenhuma parcela encontrada.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <FinancialEntryModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleNewEntry}
        autoescolaId={session?.autoescolaId}
      />

      {isEditEntryModalOpen && (
        <EditFinancialEntryModal
          isOpen={isEditEntryModalOpen}
          onClose={() => {
            setIsEditEntryModalOpen(false);
            setEntryIdToEdit(null);
          }}
          entryId={entryIdToEdit!}
          onSuccess={carregarDados}
          autoescolaId={session?.autoescolaId}
        />
      )}

      {isEditInstallmentModalOpen && (
        <EditInstallmentModal
          isOpen={isEditInstallmentModalOpen}
          onClose={() => {
            setIsEditInstallmentModalOpen(false);
            setInstallmentIdToEdit(null);
          }}
          installmentId={installmentIdToEdit!}
          onSuccess={carregarDados}
          autoescolaId={session?.autoescolaId}
        />
      )}
    </AdminLayout>
  );
}
