'use client';

import { useEffect, useState } from 'react';
import AdminLayout from '@/layouts/AdminLayout';
import { FinanceiroService } from '@/lib/financeiroService';
import { Parcela } from '@/lib/types';
import { AlertTriangle, Phone, User, DollarSign, ExternalLink } from 'lucide-react';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';

export default function InadimplentesPage() {
  const [atrasados, setAtrasados] = useState<Parcela[]>([]);
  const [loading, setLoading] = useState(true);
  const { session } = useAuth();

  useEffect(() => {
    if (!session?.autoescolaId) return;
    FinanceiroService.getInadimplentes(session.autoescolaId)
      .then(setAtrasados)
      .finally(() => setLoading(false));
  }, [session?.autoescolaId]);

  const totalAtraso = atrasados.reduce((acc, p) => acc + p.valor, 0);

  return (
    <AdminLayout>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <div className="w-9 h-9 bg-red-100 text-red-500 rounded-xl flex items-center justify-center">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <h1 className="text-3xl font-bold text-slate-900">Inadimplentes</h1>
          </div>
          <p className="text-slate-500 ml-12">Alunos com parcelas vencidas e pendentes de pagamento.</p>
        </div>
        {atrasados.length > 0 && (
          <div className="bg-red-50 border border-red-100 px-6 py-3 rounded-2xl flex items-center gap-4">
            <div className="bg-red-500 p-2 rounded-xl text-white">
              <DollarSign className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-red-400 uppercase">Total em Atraso</p>
              <p className="text-xl font-bold text-red-600">
                {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(totalAtraso)}
              </p>
            </div>
          </div>
        )}
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-48">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-red-400" />
        </div>
      ) : atrasados.length === 0 ? (
        <div className="bg-white p-20 rounded-3xl border border-slate-100 shadow-sm text-center">
          <div className="bg-emerald-100 w-16 h-16 rounded-full flex items-center justify-center text-emerald-600 mx-auto mb-4">
            <AlertTriangle className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-slate-900">Tudo em dia! 🎉</h2>
          <p className="text-slate-500 mt-1">Não há alunos inadimplentes no momento.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {atrasados.map((p) => {
            const diasAtraso = Math.floor(
              (new Date().getTime() - new Date(p.dataVencimento + 'T12:00:00').getTime()) / (1000 * 3600 * 24)
            );
            const urgencia = diasAtraso > 30 ? 'border-red-300 bg-red-50' : diasAtraso > 10 ? 'border-orange-200 bg-orange-50/50' : 'border-slate-100 bg-white';

            return (
              <div key={p.id} className={`p-5 rounded-3xl border ${urgencia} shadow-sm flex flex-wrap items-center justify-between gap-4 transition-all`}>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center text-slate-400 shrink-0">
                    <User className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="font-bold text-slate-900">{p.alunoNome || '—'}</p>
                    <p className="text-xs text-slate-500">
                      Parcela #{p.numeroParcela} • Venceu em{' '}
                      <span className="text-red-600 font-semibold">
                        {new Date(p.dataVencimento + 'T12:00:00').toLocaleDateString('pt-BR')}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-8">
                  <div className="text-center">
                    <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Valor</p>
                    <p className="font-bold text-red-600 text-sm">
                      {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(p.valor)}
                    </p>
                  </div>

                  <div className="text-center">
                    <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Atraso</p>
                    <p className={`font-bold text-sm ${diasAtraso > 30 ? 'text-red-600' : 'text-orange-500'}`}>
                      {diasAtraso} dia(s)
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {(p as any).alunoTelefone && (
                    <a
                      href={`https://wa.me/55${((p as any).alunoTelefone || '').replace(/\D/g, '')}?text=Olá ${p.alunoNome}, sua parcela de ${new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(p.valor)} está em atraso. Por favor, entre em contato conosco.`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-3 bg-emerald-50 text-emerald-600 rounded-xl hover:bg-emerald-100 transition-all"
                      title="Contatar via WhatsApp"
                    >
                      <Phone className="w-5 h-5" />
                    </a>
                  )}
                  <Link
                    href={`/alunos/${p.alunoId}`}
                    className="p-3 bg-slate-100 text-slate-600 rounded-xl hover:bg-slate-200 transition-all"
                    title="Ver perfil do aluno"
                  >
                    <ExternalLink className="w-5 h-5" />
                  </Link>
                  <Link
                    href="/financeiro/parcelas"
                    className="bg-slate-900 text-white px-5 py-2.5 rounded-xl font-bold text-sm hover:bg-slate-800 transition-all"
                  >
                    Registrar Pagamento
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </AdminLayout>
  );
}
