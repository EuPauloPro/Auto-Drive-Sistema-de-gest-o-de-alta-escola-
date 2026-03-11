'use client';

import { useState, useEffect } from 'react';
import { X, Save } from 'lucide-react';
import { FinanceiroService } from '@/lib/financeiroService';
import { Parcela } from '@/lib/types';

interface EditInstallmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  installmentId: string;
  onSuccess: () => void;
  autoescolaId?: string;
}

export default function EditInstallmentModal({ isOpen, onClose, installmentId, onSuccess, autoescolaId }: EditInstallmentModalProps) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    status: 'Pendente' as any,
    valor: '',
    dataVencimento: '',
    observacao: '',
  });
  const [parcela, setParcela] = useState<Parcela | null>(null);

  const loadData = async () => {
    if (!installmentId || !autoescolaId) return;
    setLoading(true);
    try {
      const parcelas = await FinanceiroService.getParcelas(autoescolaId, 1000);
      const foundParcela = parcelas.find(p => p.id === installmentId);
      if (foundParcela) {
        setParcela(foundParcela);
        setFormData({
          status: foundParcela.status,
          valor: foundParcela.valor.toString(),
          dataVencimento: foundParcela.dataVencimento.split('T')[0],
          observacao: foundParcela.observacao || '',
        });
      }
    } catch (error) {
      console.error('Erro ao carregar parcela:', error);
      alert('Erro ao carregar parcela.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && installmentId && autoescolaId) {
      loadData();
    }
  }, [isOpen, installmentId, autoescolaId]);

  if (!isOpen || !parcela) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await FinanceiroService.updateParcela(parcela.id, {
        status: formData.status,
        valor: Number(formData.valor),
        dataVencimento: formData.dataVencimento,
        observacao: formData.observacao
      });
      await onSuccess();
      onClose();
    } catch (error) {
      console.error('Erro ao atualizar parcela:', error);
      alert('Erro ao atualizar parcela.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden border border-slate-100">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">Editar Parcela</h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-400">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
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
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Vencimento</label>
              <input
                required
                type="date"
                value={formData.dataVencimento}
                onChange={(e) => setFormData({ ...formData, dataVencimento: e.target.value })}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Status</label>
            <select
              required
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
            >
              <option value="Pendente">Pendente</option>
              <option value="Pago">Pago</option>
              <option value="Atrasado">Atrasado</option>
              <option value="Cancelado">Cancelado</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Observação</label>
            <textarea
              value={formData.observacao}
              onChange={(e) => setFormData({ ...formData, observacao: e.target.value })}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none h-24 resize-none"
            />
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
