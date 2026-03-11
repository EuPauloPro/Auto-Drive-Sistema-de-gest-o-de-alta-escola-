'use client';

import { useEffect, useState } from 'react';
import AdminLayout from '@/layouts/AdminLayout';
import { FinanceiroService } from '@/lib/financeiroService';
import { Parcela } from '@/lib/types';
import PaymentModal from '@/components/PaymentModal';
import { Search, Filter, Download, CheckCircle, Clock, AlertCircle, FileText } from 'lucide-react';
import jsPDF from 'jspdf';
import { useAuth } from '@/hooks/useAuth';

export default function ParcelasPage() {
  const [parcelas, setParcelas] = useState<Parcela[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('Todos');
  const [selectedParcela, setSelectedParcela] = useState<Parcela | null>(null);
  const { session } = useAuth();
  const [loading, setLoading] = useState(true);

  const loadParcelas = async () => {
    if (!session?.autoescolaId) {
      setLoading(false);
      return;
    }
    try {
      const data = await FinanceiroService.getParcelas(session.autoescolaId);
      setParcelas(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadParcelas();
  }, [session?.autoescolaId]);

  const filtered = parcelas.filter(p => {
    const matchesSearch = p.alunoNome?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'Todos' || p.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const handlePagar = (p: Parcela) => {
    setSelectedParcela(p);
  };

  const handleConfirmPayment = async (data: { dataPagamento: string, formaPagamento: string, observacao?: string }) => {
    if (selectedParcela) {
      await FinanceiroService.registrarPagamento(selectedParcela.id, data);
      loadParcelas();
    }
  };

  const gerarRecibo = (parcela: Parcela) => {
    const doc = new jsPDF('p', 'mm', 'a4');
    
    doc.setFontSize(22);
    doc.text('RECIBO DE PAGAMENTO', 105, 30, { align: 'center' });
    
    doc.setFontSize(12);
    doc.text('Autoescola AutoDrive - Gestão de Condutores', 105, 40, { align: 'center' });
    doc.line(20, 45, 190, 45);

    doc.setFontSize(14);
    doc.text(`Recebemos de: ${parcela.alunoNome}`, 20, 60);
    doc.text(`A importância de: R$ ${parcela.valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, 20, 70);
    doc.text(`Referente à: Parcela #${parcela.numeroParcela}`, 20, 80);
    doc.text(`Forma de Pagamento: ${parcela.formaPagamento || 'N/A'}`, 20, 90);
    doc.text(`Data do Pagamento: ${parcela.dataPagamento ? new Date(parcela.dataPagamento).toLocaleDateString('pt-BR') : 'N/A'}`, 20, 100);

    doc.line(20, 130, 100, 130);
    doc.text('Assinatura do Responsável', 20, 135);

    doc.save(`Recibo_${parcela.alunoNome?.replace(/\s/g, '_')}_P${parcela.numeroParcela}.pdf`);
  };

  return (
    <AdminLayout>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Parcelas</h1>
          <p className="text-slate-500">Controle de mensalidades e pagamentos de alunos.</p>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex flex-wrap items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input 
              type="text" 
              placeholder="Buscar por aluno..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter className="w-5 h-5 text-slate-400" />
            <select 
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-medium text-slate-600 outline-none"
            >
              <option value="Todos">Todos os Status</option>
              <option value="Pendente">Pendentes</option>
              <option value="Pago">Pagos</option>
              <option value="Atrasado">Atrasados</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider font-bold">
                <th className="px-8 py-4">Aluno</th>
                <th className="px-6 py-4">Parcela</th>
                <th className="px-6 py-4">Valor</th>
                <th className="px-6 py-4">Vencimento</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-8 py-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50 transition-colors group">
                  <td className="px-8 py-5">
                    <p className="text-sm font-bold text-slate-900">{p.alunoNome}</p>
                  </td>
                  <td className="px-6 py-5">
                    <span className="text-sm font-medium text-slate-600">#{p.numeroParcela}</span>
                  </td>
                  <td className="px-6 py-5">
                    <p className="text-sm font-bold text-slate-900">
                      R$ {p.valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </p>
                  </td>
                  <td className="px-6 py-5">
                    <p className="text-sm text-slate-500">
                      {new Date(p.dataVencimento).toLocaleDateString('pt-BR')}
                    </p>
                  </td>
                  <td className="px-6 py-5">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 w-fit ${
                      p.status === 'Pago' ? 'bg-emerald-100 text-emerald-700' : 
                      p.status === 'Atrasado' ? 'bg-red-100 text-red-700' : 'bg-orange-100 text-orange-700'
                    }`}>
                      {p.status === 'Pago' && <CheckCircle className="w-3 h-3" />}
                      {p.status === 'Pendente' && <Clock className="w-3 h-3" />}
                      {p.status === 'Atrasado' && <AlertCircle className="w-3 h-3" />}
                      {p.status}
                    </span>
                  </td>
                  <td className="px-8 py-5 text-right">
                    <div className="flex items-center justify-end gap-2">
                      {p.status !== 'Pago' && (
                        <button 
                          onClick={() => handlePagar(p)}
                          className="bg-emerald-500 text-white px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-emerald-600 transition-all"
                        >
                          Pagar
                        </button>
                      )}
                      {p.status === 'Pago' && (
                        <button 
                          onClick={() => gerarRecibo(p)}
                          className="p-2 text-slate-400 hover:text-indigo-500 transition-colors"
                          title="Gerar Recibo"
                        >
                          <FileText className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selectedParcela && (
        <PaymentModal 
          isOpen={!!selectedParcela}
          onClose={() => setSelectedParcela(null)}
          onSubmit={handleConfirmPayment}
          valor={selectedParcela.valor}
        />
      )}
    </AdminLayout>
  );
}
