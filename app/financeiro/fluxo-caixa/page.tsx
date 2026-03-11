'use client';

import { useEffect, useState } from 'react';
import AdminLayout from '@/layouts/AdminLayout';
import { FinanceiroService } from '@/lib/financeiroService';
import { Movimentacao } from '@/lib/types';
import FinancialEntryModal from '@/components/FinancialEntryModal';
import { ArrowUpCircle, ArrowDownCircle, Search, Calendar } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

export default function FluxoCaixaPage() {
  const [movimentacoes, setMovimentacoes] = useState<Movimentacao[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalDefaultType, setModalDefaultType] = useState<'Entrada' | 'Saída'>('Entrada');
  const [loading, setLoading] = useState(true);
  const { session } = useAuth();

  const loadMovimentacoes = async () => {
    if (!session?.autoescolaId) {
      setLoading(false);
      return;
    }
    try {
      const data = await FinanceiroService.getMovimentacoes(session.autoescolaId);
      setMovimentacoes(data);
    } catch (error) {
      console.error('Erro ao carregar movimentações:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMovimentacoes();
  }, [session?.autoescolaId]);

  const handleNewEntry = async (data: any) => {
    if (!session?.autoescolaId) return;
    await FinanceiroService.addMovimentacao(data, session.autoescolaId);
    loadMovimentacoes();
  };

  const openModal = (type: 'Entrada' | 'Saída') => {
    setModalDefaultType(type);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!session?.autoescolaId) return;
    if (confirm('Tem certeza que deseja apagar esta movimentação?')) {
      try {
        await FinanceiroService.deleteMovimentacao(id, session.autoescolaId);
        loadMovimentacoes();
      } catch (error) {
        console.error('Erro ao deletar movimentação:', error);
        alert('Erro ao apagar movimentação.');
      }
    }
  };

  const filtered = movimentacoes.filter(m => 
    m.descricao.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.categoria.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.alunoNome?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <AdminLayout>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Fluxo de Caixa</h1>
          <p className="text-slate-500">Histórico de todas as entradas e saídas financeiras.</p>
        </div>
         <div className="flex gap-3">
          <button 
            onClick={() => openModal('Saída')}
            className="bg-red-50 text-red-600 px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-red-100 transition-all"
          >
            <ArrowDownCircle className="w-5 h-5" />
            Nova Saída
          </button>
          <button 
            onClick={() => openModal('Entrada')}
            className="bg-emerald-500 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-500/20"
          >
            <ArrowUpCircle className="w-5 h-5" />
            Nova Entrada
          </button>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input 
              type="text" 
              placeholder="Buscar por descrição ou categoria..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
            />
          </div>
          <button className="flex items-center gap-2 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-600">
            <Calendar className="w-4 h-4" />
            Março 2024
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider font-bold">
                <th className="px-8 py-4">Data</th>
                <th className="px-6 py-4">Descrição</th>
                <th className="px-6 py-4">Categoria</th>
                <th className="px-6 py-4">Forma</th>
                <th className="px-6 py-4">Valor</th>
                <th className="px-8 py-4 text-right">Tipo</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((m) => (
                <tr key={m.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-8 py-5">
                    <p className="text-sm text-slate-500">{new Date(m.data).toLocaleDateString('pt-BR')}</p>
                  </td>
                  <td className="px-6 py-5">
                    <p className="text-sm font-bold text-slate-900">
                      {m.alunoNome ? (
                        <>
                          {m.descricao.split(' - ')[0]} - <span className="text-emerald-600">{m.alunoNome}</span>
                        </>
                      ) : (
                        m.descricao
                      )}
                    </p>
                  </td>
                  <td className="px-6 py-5">
                    <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-[10px] font-bold uppercase">
                      {m.categoria}
                    </span>
                  </td>
                  <td className="px-6 py-5">
                    <p className="text-xs font-medium text-slate-500">{m.formaPagamento}</p>
                  </td>
                  <td className="px-6 py-5">
                    <p className={`text-sm font-bold ${m.tipo === 'Entrada' ? 'text-emerald-600' : 'text-red-600'}`}>
                      {m.tipo === 'Entrada' ? '+' : '-'} R$ {m.valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </p>
                  </td>
                  <td className="px-8 py-5 text-right">
                    <div className={`inline-flex p-2 rounded-lg ${m.tipo === 'Entrada' ? 'bg-emerald-100 text-emerald-600' : 'bg-red-100 text-red-600'}`}>
                      {m.tipo === 'Entrada' ? <ArrowUpCircle className="w-4 h-4" /> : <ArrowDownCircle className="w-4 h-4" />}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <FinancialEntryModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleNewEntry}
        defaultType={modalDefaultType}
      />
    </AdminLayout>
  );
}
