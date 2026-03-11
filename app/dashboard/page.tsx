'use client';

import { useEffect, useState } from 'react';
import AdminLayout from '@/layouts/AdminLayout';
import { AlunosService } from '@/lib/alunosService';
import { FinanceiroService } from '@/lib/financeiroService';
import { DashboardStats, FinanceiroStats, Parcela } from '@/lib/types';
import { Users, FileText, CheckCircle, TrendingUp, Clock } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useAuth } from '@/hooks/useAuth';

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [finStats, setFinStats] = useState<FinanceiroStats | null>(null);
  const [upcomingDueDates, setUpcomingDueDates] = useState<Parcela[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { session, loading: sessionLoading } = useAuth();

  useEffect(() => {
    const loadData = async () => {
      if (!session?.autoescolaId) {
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        const [alunosStats, financeiro, dueDates] = await Promise.all([
          AlunosService.getStats(session.autoescolaId),
          FinanceiroService.getStats(session.autoescolaId),
          FinanceiroService.getUpcomingDueDates(session.autoescolaId)
        ]);
        setStats(alunosStats);
        setFinStats(financeiro);
        setUpcomingDueDates(dueDates);
      } catch (err: any) {
        console.error('Erro ao carregar dados do dashboard:', err);
        setError('Ocorreu um erro ao carregar os dados. Por favor, recarregue a página.');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [session?.autoescolaId]);

  if (loading || sessionLoading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-emerald-500"></div>
          <span className="ml-3 text-slate-500 font-medium">Carregando painel...</span>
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
          <p className="text-red-600 font-medium text-center">{error || 'Erro inesperado ao carregar estatísticas.'}</p>
          <button
            onClick={() => window.location.reload()}
            className="bg-red-600 text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-red-700 transition-all"
          >
            Tentar Novamente
          </button>
        </div>
      </AdminLayout>
    );
  }

  const cards = [
    { label: 'Total de Alunos', value: stats.totalAlunos, icon: Users, color: 'bg-blue-500' },
    { label: 'Contratos Gerados', value: stats.contratosGerados, icon: FileText, color: 'bg-emerald-500' },
    { label: 'Alunos Ativos', value: stats.alunosAtivos, icon: CheckCircle, color: 'bg-orange-500' },
    { label: 'Taxa de Conclusão', value: `${stats.taxaConclusao}%`, icon: TrendingUp, color: 'bg-purple-500' },
  ];

  return (
    <AdminLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-slate-500">Bem-vindo de volta ao painel administrativo.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((card) => (
          <div key={card.label} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-5">
            <div className={`${card.color} p-4 rounded-2xl text-white shadow-lg`}>
              <card.icon className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">{card.label}</p>
              <p className="text-2xl font-bold text-slate-900">{card.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-10 grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Próximos Vencimentos */}
        <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
          <h3 className="font-bold text-slate-900 mb-6">Próximos Vencimentos</h3>
          <div className="space-y-4">
            {upcomingDueDates.length > 0 ? upcomingDueDates.map((p) => {
              const hoje = new Date().toISOString().split('T')[0];
              const atrasada = p.dataVencimento < hoje;
              return (
                <div key={p.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                      atrasada ? 'bg-red-100 text-red-600' : 'bg-orange-100 text-orange-600'
                    }`}>
                      <Clock className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900">{p.alunoNome}</h4>
                      <p className="text-sm text-slate-500">Parcela #{p.numeroParcela}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-slate-900">
                      {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(p.valor)}
                    </p>
                    <p className={`text-xs font-semibold ${atrasada ? 'text-red-500' : 'text-slate-500'}`}>
                      {atrasada
                        ? 'Atrasada'
                        : p.dataVencimento === hoje
                        ? 'Vence hoje'
                        : `Vence ${formatDistanceToNow(new Date(p.dataVencimento + 'T12:00:00'), { addSuffix: true, locale: ptBR })}`
                      }
                    </p>
                  </div>
                </div>
              );
            }) : (
              <p className="text-sm text-slate-500 text-center py-4">Nenhum vencimento nos próximos 30 dias.</p>
            )}
          </div>
        </div>

        {/* Resumo Financeiro */}
        <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
          <h3 className="font-bold text-slate-900 mb-6">Resumo Financeiro do Mês</h3>
          {finStats ? (
            <div className="space-y-4">
              {[
                { label: 'Recebido no Mês', value: finStats.totalRecebido, color: 'text-emerald-600', bg: 'bg-emerald-50', border: 'border-emerald-100' },
                { label: 'A Receber', value: finStats.totalAReceber, color: 'text-blue-600', bg: 'bg-blue-50', border: 'border-blue-100' },
                { label: 'Saldo em Caixa', value: finStats.saldoCaixa, color: 'text-violet-600', bg: 'bg-violet-50', border: 'border-violet-100' },
              ].map(item => (
                <div key={item.label} className={`flex items-center justify-between p-4 ${item.bg} rounded-2xl border ${item.border}`}>
                  <p className="font-medium text-slate-700">{item.label}</p>
                  <p className={`text-lg font-extrabold ${item.color}`}>
                    {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(item.value)}
                  </p>
                </div>
              ))}
              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100 mt-2 hover:bg-red-50 hover:border-red-200 transition-all group cursor-pointer" onClick={() => window.location.href = '/financeiro/inadimplentes'}>
                <div>
                  <p className="font-medium text-slate-700">Alunos Inadimplentes</p>
                  <p className="text-[10px] font-bold text-red-400 opacity-0 group-hover:opacity-100 transition-opacity">CLIQUE PARA VER LISTA →</p>
                </div>
                <p className="text-lg font-extrabold text-red-600">{finStats.alunosInadimplentes}</p>
              </div>
            </div>
          ) : (
            <p className="text-sm text-slate-500 text-center py-8">Sem dados financeiros disponíveis.</p>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}

