'use client';

import { useState, useEffect } from 'react';
import { X, Save } from 'lucide-react';
import { FinanceiroService } from '@/lib/financeiroService';
import { Movimentacao, FormaPagamento } from '@/lib/types';

interface EditFinancialEntryModalProps {
  isOpen: boolean;
  onClose: () => void;
  entryId: string;
  onSuccess: () => void;
  autoescolaId?: string;
}

export default function EditFinancialEntryModal({ isOpen, onClose, entryId, onSuccess, autoescolaId }: EditFinancialEntryModalProps) {
  const [loading, setLoading] = useState(false);
  const [formas, setFormas] = useState<FormaPagamento[]>([]);
  const [formData, setFormData] = useState({
    tipo: 'Entrada' as 'Entrada' | 'Saída',
    descricao: '',
    valor: '',
    categoria: '',
    formaPagamento: '',
    data: '',
  });
  const [movimentacao, setMovimentacao] = useState<Movimentacao | null>(null);

  const loadData = async () => {
    if (!isOpen || !entryId) return;

    setLoading(true);
    try {
      const [formasResponse, movimentacoesResponse] = await Promise.all([
        FinanceiroService.getFormasPagamento(autoescolaId || ''),
        FinanceiroService.getMovimentacoes(autoescolaId || '')
      ]);
      setFormas(formasResponse);

      const mov = movimentacoesResponse.find(m => m.id === entryId);
      if (mov) {
        setMovimentacao(mov);
        setFormData({
          tipo: mov.tipo,
          descricao: mov.descricao,
          valor: mov.valor.toString(),
          categoria: mov.categoria,
          formaPagamento: mov.formaPagamento,
          data: mov.data.split('T')[0],
        });
      } else {
        console.error('Movimentação não encontrada:', entryId);
        onClose(); // Close if not found
      }
    } catch (error) {
      console.error('Erro ao carregar dados para edição:', error);
      alert('Erro ao carregar dados para edição.');
      onClose();
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadData();
    }
  }, [isOpen, entryId, autoescolaId]);

  if (!isOpen || !movimentacao) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await FinanceiroService.updateMovimentacao(entryId, {
        tipo: formData.tipo,
        descricao: formData.descricao,
        valor: Number(formData.valor),
        categoria: formData.categoria,
        formaPagamento: formData.formaPagamento,
        data: formData.data,
      }, autoescolaId);
      await onSuccess();
      onClose();
    } catch (error) {
      console.error('Erro ao atualizar lançamento:', error);
      alert('Erro ao atualizar lançamento.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden border border-slate-100">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">Editar Lançamento</h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-400">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Descrição</label>
            <input
              required
              value={formData.descricao}
              onChange={(e) => setFormData({ ...formData, descricao: e.target.value })}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Valor (R$)</label>
              <input
                required
                type="number"
                step="0.01"
                value={formData.valor}
                onChange={(e) => setFormData({ ...formData, valor: e.target.value })}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Data</label>
              <input
                required
                type="date"
                value={formData.data}
                onChange={(e) => setFormData({ ...formData, data: e.target.value })}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Forma de Pagamento</label>
            <select
              required
              value={formData.formaPagamento}
              onChange={(e) => setFormData({ ...formData, formaPagamento: e.target.value })}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
            >
              <option value="">Selecione...</option>
              {formas.map(f => (
                <option key={f.id} value={f.id}>{f.nome}</option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-slate-900 text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-slate-800 transition-all shadow-lg disabled:opacity-50 mt-4"
          >
            {loading ? <span className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></span> : (
              <>
                <Save className="w-5 h-5" />
                Salvar Alterações
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
