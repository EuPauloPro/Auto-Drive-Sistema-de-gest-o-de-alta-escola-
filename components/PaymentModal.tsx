'use client';

import { useState, useEffect } from 'react';
import { X, Check } from 'lucide-react';
import { FinanceiroService } from '@/lib/financeiroService';
import { FormaPagamento } from '@/lib/types';
import { useAuth } from '@/hooks/useAuth';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: { dataPagamento: string, formaPagamento: string, observacao?: string }) => Promise<void>;
  valor: number;
}

export default function PaymentModal({ isOpen, onClose, onSubmit, valor }: PaymentModalProps) {
  const [loading, setLoading] = useState(false);
  const [formas, setFormas] = useState<FormaPagamento[]>([]);
  const [formData, setFormData] = useState({
    dataPagamento: new Date().toISOString().split('T')[0],
    formaPagamento: '',
    observacao: '',
  });
  const { session } = useAuth();

  useEffect(() => {
    if (isOpen && session?.autoescolaId) {
      FinanceiroService.getFormasPagamento(session.autoescolaId).then(setFormas);
    }
  }, [isOpen, session?.autoescolaId]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onSubmit(formData);
      onClose();
    } catch (error) {
      console.error('Erro ao registrar pagamento:', error);
      alert('Erro ao registrar pagamento.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-sm rounded-3xl shadow-2xl overflow-hidden border border-slate-100">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Registrar Pagamento</h2>
            <p className="text-sm text-slate-500 text-left">Confirmar recebimento de <strong>R$ {valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</strong></p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-400">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider text-left block">Data do Pagamento</label>
            <input
              required
              type="date"
              value={formData.dataPagamento}
              onChange={(e) => setFormData({ ...formData, dataPagamento: e.target.value })}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider text-left block">Forma de Pagamento</label>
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

          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider text-left block">Observação (Opcional)</label>
            <input
              value={formData.observacao}
              onChange={(e) => setFormData({ ...formData, observacao: e.target.value })}
              placeholder="Ex: Pago via transferência Pix"
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading || !formData.formaPagamento}
              className="w-full py-4 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg shadow-emerald-500/20 disabled:opacity-50"
            >
              {loading ? (
                <span className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></span>
              ) : (
                <>
                  <Check className="w-5 h-5" />
                  Confirmar Pagamento
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
