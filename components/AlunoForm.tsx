'use client';

import { useState, useEffect } from 'react';
import { Aluno, CategoriaCNH, StatusAluno, FormaPagamento } from '@/lib/types';
import { Save, X } from 'lucide-react';
import { FinanceiroService } from '@/lib/financeiroService';
import { useAuth } from '@/hooks/useAuth';

interface AlunoFormProps {
  initialData?: Aluno;
  onSubmit: (data: any) => void;
  onCancel: () => void;
}

export default function AlunoForm({ initialData, onSubmit, onCancel }: AlunoFormProps) {
  const [formData, setFormData] = useState({
    nomeCompleto: initialData?.nomeCompleto || '',
    cpf: initialData?.cpf || '',
    rg: initialData?.rg || '',
    dataNascimento: initialData?.dataNascimento || '',
    telefone: initialData?.telefone || '',
    email: initialData?.email || '',
    endereco: initialData?.endereco || '',
    categoria: initialData?.categoria || 'B' as CategoriaCNH,
    valorCurso: initialData?.valorCurso || 0,
    status: initialData?.status || 'Ativo' as StatusAluno,
    // Novos campos para o plano financeiro (apenas para novos alunos)
    entrada: 0,
    numParcelas: 1,
    dataVencimentoInicial: new Date().toISOString().split('T')[0],
    formaPagamentoEntrada: '',
  });

  const [formas, setFormas] = useState<FormaPagamento[]>([]);
  const { session } = useAuth();

  useEffect(() => {
    if (session?.autoescolaId) {
      FinanceiroService.getFormasPagamento(session.autoescolaId).then(setFormas);
    }
  }, [session?.autoescolaId]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <label className="text-sm font-bold text-slate-700">Nome Completo</label>
          <input
            name="nomeCompleto"
            value={formData.nomeCompleto}
            onChange={handleChange}
            required
            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-bold text-slate-700">E-mail</label>
          <input
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            required
            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-bold text-slate-700">CPF</label>
          <input
            name="cpf"
            value={formData.cpf}
            onChange={handleChange}
            required
            placeholder="000.000.000-00"
            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-bold text-slate-700">RG</label>
          <input
            name="rg"
            value={formData.rg}
            onChange={handleChange}
            required
            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-bold text-slate-700">Data de Nascimento</label>
          <input
            name="dataNascimento"
            type="date"
            value={formData.dataNascimento}
            onChange={handleChange}
            required
            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-bold text-slate-700">Telefone</label>
          <input
            name="telefone"
            value={formData.telefone}
            onChange={handleChange}
            required
            placeholder="(00) 00000-0000"
            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
          />
        </div>

        <div className="md:col-span-2 space-y-2">
          <label className="text-sm font-bold text-slate-700">Endereço Completo</label>
          <input
            name="endereco"
            value={formData.endereco}
            onChange={handleChange}
            required
            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-bold text-slate-700">Categoria CNH</label>
          <select
            name="categoria"
            value={formData.categoria}
            onChange={handleChange}
            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
          >
            <option value="A">Categoria A</option>
            <option value="B">Categoria B</option>
            <option value="AB">Categoria AB</option>
            <option value="C">Categoria C</option>
            <option value="D">Categoria D</option>
            <option value="E">Categoria E</option>
          </select>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-bold text-slate-700">Valor do Curso (R$)</label>
          <input
            name="valorCurso"
            type="number"
            value={formData.valorCurso}
            onChange={handleChange}
            required
            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-bold text-slate-700">Status</label>
          <select
            name="status"
            value={formData.status}
            onChange={handleChange}
            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
          >
            <option value="Ativo">Ativo</option>
            <option value="Inativo">Inativo</option>
            <option value="Concluído">Concluído</option>
          </select>
        </div>
      </div>

      {!initialData && (
        <div className="pt-8 border-t border-slate-100">
          <h3 className="text-lg font-bold text-slate-900 mb-6">Plano de Pagamento</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">Valor da Entrada (R$)</label>
              <input
                name="entrada"
                type="number"
                value={formData.entrada}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">Nº de Parcelas</label>
              <input
                name="numParcelas"
                type="number"
                min="1"
                max="24"
                value={formData.numParcelas}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">1º Vencimento</label>
              <input
                name="dataVencimentoInicial"
                type="date"
                value={formData.dataVencimentoInicial}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">Forma (Entrada)</label>
              <select
                name="formaPagamentoEntrada"
                value={formData.formaPagamentoEntrada}
                onChange={handleChange}
                required={formData.entrada > 0}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
              >
                <option value="">Selecione...</option>
                {formas.map(f => (
                  <option key={f.id} value={f.id}>{f.nome}</option>
                ))}
              </select>
            </div>
          </div>
          
          <div className="mt-4 p-4 bg-emerald-50 rounded-2xl border border-emerald-100 italic text-sm text-emerald-800">
            {formData.numParcelas > 0 && (
              <p>
                Serão geradas <strong>{formData.numParcelas} parcelas</strong> de 
                <strong> R$ {((formData.valorCurso - formData.entrada) / formData.numParcelas).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</strong> cada.
              </p>
            )}
          </div>
        </div>
      )}

      <div className="flex items-center justify-end gap-4 pt-6 border-t border-slate-100">
        <button
          type="button"
          onClick={onCancel}
          className="px-6 py-3 text-slate-600 font-bold hover:bg-slate-100 rounded-xl transition-all"
        >
          Cancelar
        </button>
        <button
          type="submit"
          className="bg-emerald-500 text-white px-8 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-500/20"
        >
          <Save className="w-5 h-5" />
          Salvar Aluno
        </button>
      </div>
    </form>
  );
}
