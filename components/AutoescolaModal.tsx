'use client';

import { useState, useEffect } from 'react';
import { X, Save } from 'lucide-react';
import { SuperAdminService, Plano, Autoescola } from '@/lib/superAdminService';

interface AutoescolaModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaved: () => void;
  autoescola?: Autoescola | null;
}

export default function AutoescolaModal({ isOpen, onClose, onSaved, autoescola }: AutoescolaModalProps) {
  const [planos, setPlanos] = useState<Plano[]>([]);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    nome: '',
    cnpj: '',
    telefone: '',
    email: '',
    endereco: '',
    plano_id: '',
    status: 'Ativa' as 'Ativa' | 'Inativa' | 'Bloqueada'
  });

  useEffect(() => {
    if (isOpen) {
      SuperAdminService.getPlanos().then(setPlanos).catch(console.error);

      if (autoescola) {
        setFormData({
          nome: autoescola.nome,
          cnpj: autoescola.cnpj,
          telefone: autoescola.telefone,
          email: autoescola.email,
          endereco: autoescola.endereco,
          plano_id: autoescola.plano_id || '',
          status: autoescola.status
        });
      } else {
        setFormData({
          nome: '',
          cnpj: '',
          telefone: '',
          email: '',
          endereco: '',
          plano_id: '',
          status: 'Ativa'
        });
      }
    }
  }, [isOpen, autoescola]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Strip empty plano_id before sending
      const payload = { ...formData, plano_id: formData.plano_id || undefined } as any;

      if (autoescola?.id) {
        await SuperAdminService.updateAutoescola(autoescola.id, payload);
        onSaved();
        onClose();
      } else {
        // 1. Create the school
        const novaAutoescola = await SuperAdminService.createAutoescola(payload);

        // 2. Create admin user via secure server-side API (handles hashing atomically)
        const adminRes = await fetch('/api/admin/create-tenant-admin', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            autoescolaId: novaAutoescola.id,
            email: formData.email,
            nome: novaAutoescola.nome
          })
        });

        const adminData = await adminRes.json();

        if (!adminRes.ok) {
          console.warn('Autoescola criada, mas erro ao criar usuário admin:', adminData.error);
          onSaved();
          onClose();
          alert(`⚠️ Autoescola cadastrada, mas não foi possível criar o login automático.\n\nCrie um usuário manualmente nas Configurações da autoescola.\nErro: ${adminData.error}`);
          return;
        }

        onSaved();
        onClose();
        alert(`✅ Autoescola cadastrada com sucesso!\n\n🔑 CREDENCIAIS DE ACESSO DO ADMINISTRADOR:\nE-mail: ${formData.email}\nSenha provisória: ${adminData.defaultPassword}\n\nGuarde essas informações e repasse ao responsável da autoescola.`);
      }
    } catch (error: any) {
      console.error('Erro ao salvar autoescola:', error);
      const msg = error.message?.includes('autoescolas_cnpj_key')
        ? 'Este CNPJ já está cadastrado na plataforma. Verifique e tente com um CNPJ diferente.'
        : error.message?.includes('usuarios')
        ? 'Autoescola criada, porém houve um erro ao gerar o usuário admin. Crie manualmente.'
        : 'Erro ao salvar os dados: ' + (error.message || 'Verifique sua conexão.');
      alert(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden border border-slate-100 flex flex-col max-h-[90vh]">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between shrink-0">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              {autoescola ? 'Editar Autoescola' : 'Nova Autoescola'}
            </h2>
            <p className="text-sm text-slate-500">
              {autoescola ? 'Altere os dados da empresa cadastrada.' : 'Preencha os dados do novo cliente SaaS.'}
            </p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-400">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-6 flex-1">
          <form id="autoescola-form" onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Nome / Razão Social</label>
                <input
                  required
                  name="nome"
                  value={formData.nome}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                  placeholder="Autoescola Exemplo"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">CNPJ</label>
                <input
                  required
                  name="cnpj"
                  value={formData.cnpj}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                  placeholder="00.000.000/0000-00"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Telefone</label>
                <input
                  required
                  name="telefone"
                  value={formData.telefone}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                  placeholder="(00) 00000-0000"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">E-mail de Contato</label>
                <input
                  required
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                  placeholder="contato@autoescola.com"
                />
              </div>

              <div className="space-y-2 md:col-span-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Endereço Completo</label>
                <input
                  name="endereco"
                  value={formData.endereco}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                  placeholder="Rua Exemplo, 123 - Bairro - Cidade/UF"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Plano SaaS <span className="text-slate-400 font-normal normal-case">(opcional)</span></label>
                <select
                  name="plano_id"
                  value={formData.plano_id}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                >
                  <option value="">Sem plano definido</option>
                  {planos.map(p => (
                    <option key={p.id} value={p.id}>{p.nome} - R$ {Number(p.preco_mensal).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Status da Conta</label>
                <select
                  required
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                >
                  <option value="Ativa">Ativa</option>
                  <option value="Inativa">Inativa (Manutenção)</option>
                  <option value="Bloqueada">Bloqueada (Inadimplência)</option>
                </select>
              </div>
            </div>
          </form>
        </div>

        <div className="p-6 border-t border-slate-100 bg-slate-50 shrink-0 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-3 font-bold text-slate-600 hover:bg-slate-200/50 rounded-xl transition-colors"
          >
            Cancelar
          </button>
          <button
            form="autoescola-form"
            type="submit"
            disabled={loading}
            className="px-8 py-3 bg-emerald-500 text-white font-bold rounded-xl hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-500/20 disabled:opacity-50 flex items-center gap-2"
          >
            {loading ? (
              <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
            ) : (
              <Save className="w-5 h-5" />
            )}
            {autoescola ? 'Atualizar Cliente' : 'Cadastrar Cliente'}
          </button>
        </div>
      </div>
    </div>
  );
}
