'use client';

import { useEffect, useState } from 'react';
import AdminLayout from '@/layouts/AdminLayout';
import {
  ShieldCheck, Users, Building2, TrendingUp, Plus, Edit, Trash2,
  CreditCard, CheckCircle, XCircle, Ban, X, Save
} from 'lucide-react';
import { SuperAdminService, Autoescola, Plano } from '@/lib/superAdminService';
import AutoescolaModal from '@/components/AutoescolaModal';

// ─── Plano Modal ──────────────────────────────────────────────────────────────
function PlanoModal({ plano, onClose, onSaved }: { plano?: Plano | null; onClose: () => void; onSaved: () => void }) {
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    nome: plano?.nome || '',
    limite_alunos: plano?.limite_alunos || 100,
    limite_usuarios: plano?.limite_usuarios || 5,
    preco_mensal: plano?.preco_mensal || 0,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (plano?.id) {
        await SuperAdminService.updatePlano(plano.id, form);
      } else {
        await SuperAdminService.createPlano(form);
      }
      onSaved();
      onClose();
    } catch (err: any) {
      alert('Erro: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl border border-slate-100 overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900">{plano ? 'Editar Plano' : 'Novo Plano'}</h2>
            <p className="text-sm text-slate-500">Configure os limites e o preço do plano.</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full text-slate-400"><X className="w-5 h-5" /></button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Nome do Plano</label>
            <input required value={form.nome} onChange={e => setForm(p => ({ ...p, nome: e.target.value }))}
              placeholder="Ex: Básico, Pro, Enterprise..." className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Limite de Alunos</label>
              <input required type="number" min={1} value={form.limite_alunos} onChange={e => setForm(p => ({ ...p, limite_alunos: Number(e.target.value) }))}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none" />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Limite de Usuários</label>
              <input required type="number" min={1} value={form.limite_usuarios} onChange={e => setForm(p => ({ ...p, limite_usuarios: Number(e.target.value) }))}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Preço Mensal (R$)</label>
              <input required type="number" min={0} step="0.01" value={form.preco_mensal} onChange={e => setForm(p => ({ ...p, preco_mensal: Number(e.target.value) }))}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none" />
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 py-3 font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors">Cancelar</button>
            <button type="submit" disabled={loading}
              className="flex-1 py-3 bg-emerald-500 text-white font-bold rounded-xl hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-500/20 disabled:opacity-50 flex items-center justify-center gap-2">
              {loading ? <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Save className="w-5 h-5" />}
              {plano ? 'Atualizar' : 'Criar Plano'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────────
export default function SuperAdminDashboard() {
  const [tab, setTab] = useState<'autoescolas' | 'planos'>('autoescolas');
  const [autoescolas, setAutoescolas] = useState<Autoescola[]>([]);
  const [planos, setPlanos] = useState<Plano[]>([]);
  const [stats, setStats] = useState({ totalAutoescolas: 0, autoescolasAtivas: 0 });
  const [loading, setLoading] = useState(true);

  // Autoescola modal state
  const [isAutoescolaModalOpen, setIsAutoescolaModalOpen] = useState(false);
  const [selectedAutoescola, setSelectedAutoescola] = useState<Autoescola | null>(null);

  // Plano modal state
  const [isPlanoModalOpen, setIsPlanoModalOpen] = useState(false);
  const [selectedPlano, setSelectedPlano] = useState<Plano | null>(null);

  const loadData = async () => {
    try {
      setLoading(true);
      const [aData, sData, pData] = await Promise.all([
        SuperAdminService.getAutoescolas(),
        SuperAdminService.getStats(),
        SuperAdminService.getPlanos(),
      ]);
      setAutoescolas(aData);
      setStats(sData);
      setPlanos(pData);
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const handleDeleteAutoescola = async (a: Autoescola) => {
    if (!confirm(`Excluir a autoescola "${a.nome}"?\n\nATENÇÃO: Esta ação é irreversível e pode afetar os dados dos alunos vinculados.`)) return;
    try {
      await SuperAdminService.deleteAutoescola(a.id);
      loadData();
    } catch (err: any) {
      alert('Erro ao excluir: ' + err.message);
    }
  };

  const handleDeletePlano = async (p: Plano) => {
    if (!confirm(`Excluir o plano "${p.nome}"?\n\nAutoescolas vinculadas a este plano ficarão sem plano definido.`)) return;
    try {
      await SuperAdminService.deletePlano(p.id);
      loadData();
    } catch (err: any) {
      alert('Erro ao excluir: ' + err.message);
    }
  };

  // MRR calculation
  const mrr = planos.reduce((acc, p) => {
    const count = autoescolas.filter(a => a.plano_id === p.id && a.status === 'Ativa').length;
    return acc + (count * p.preco_mensal);
  }, 0);

  return (
    <AdminLayout>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
            <ShieldCheck className="w-8 h-8 text-emerald-500" />
            Portal Super Admin
          </h1>
          <p className="text-slate-500 mt-2">Gerencie todas as autoescolas e planos da plataforma AutoDrive.</p>
        </div>
        <button
          onClick={() => { if (tab === 'autoescolas') { setSelectedAutoescola(null); setIsAutoescolaModalOpen(true); } else { setSelectedPlano(null); setIsPlanoModalOpen(true); } }}
          className="bg-emerald-500 text-white px-6 py-3 rounded-xl font-bold hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-500/20 flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          {tab === 'autoescolas' ? 'Nova Autoescola' : 'Novo Plano'}
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {[
          { label: 'Total de Clientes', value: stats.totalAutoescolas, suffix: 'Autoescolas', icon: Building2, bg: 'bg-emerald-100', color: 'text-emerald-600' },
          { label: 'Clientes Ativos', value: stats.autoescolasAtivas, suffix: 'Operando', icon: Users, bg: 'bg-blue-100', color: 'text-blue-600' },
          { label: 'MRR Estimado', value: `R$ ${mrr.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, suffix: '/mês', icon: TrendingUp, bg: 'bg-violet-100', color: 'text-violet-600' },
        ].map(c => (
          <div key={c.label} className="bg-white p-6 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:scale-110 transition-transform">
              <c.icon className="w-24 h-24" />
            </div>
            <div className={`w-12 h-12 ${c.bg} rounded-2xl flex items-center justify-center mb-4`}>
              <c.icon className={`w-6 h-6 ${c.color}`} />
            </div>
            <p className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-1">{c.label}</p>
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-extrabold text-slate-900">{c.value}</span>
              <span className={`text-sm font-medium ${c.color}`}>{c.suffix}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-slate-100 p-1 rounded-2xl mb-6 w-fit">
        <button onClick={() => setTab('autoescolas')}
          className={`px-6 py-2.5 rounded-xl font-bold text-sm transition-all flex items-center gap-2 ${tab === 'autoescolas' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>
          <Building2 className="w-4 h-4" /> Autoescolas
        </button>
        <button onClick={() => setTab('planos')}
          className={`px-6 py-2.5 rounded-xl font-bold text-sm transition-all flex items-center gap-2 ${tab === 'planos' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>
          <CreditCard className="w-4 h-4" /> Planos SaaS
        </button>
      </div>

      {/* ── Autoescolas Tab ── */}
      {tab === 'autoescolas' && (
        <div className="bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">Autoescolas Cadastradas</h2>
            <span className="text-sm font-medium text-slate-400">{autoescolas.length} registro(s)</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50">
                  {['Autoescola', 'CNPJ', 'Contato', 'Plano', 'Status', 'Cadastrada', 'Ações'].map(h => (
                    <th key={h} className={`p-4 text-xs font-bold text-slate-500 uppercase tracking-wider border-b border-slate-100 ${h === 'Ações' ? 'text-right' : ''}`}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr><td colSpan={7} className="p-8 text-center text-slate-500">Carregando...</td></tr>
                ) : autoescolas.length === 0 ? (
                  <tr><td colSpan={7} className="p-8 text-center text-slate-500">Nenhuma autoescola cadastrada.</td></tr>
                ) : autoescolas.map(a => (
                  <tr key={a.id} className="hover:bg-slate-50 transition-colors">
                    <td className="p-4">
                      <div className="font-bold text-slate-900">{a.nome}</div>
                      <div className="text-xs text-slate-500">{a.email}</div>
                    </td>
                    <td className="p-4 text-sm font-medium text-slate-600">{a.cnpj}</td>
                    <td className="p-4 text-sm text-slate-600">{a.telefone}</td>
                    <td className="p-4">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-800">
                        {a.planos?.nome || 'Sem plano'}
                      </span>
                    </td>
                    <td className="p-4">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${
                        a.status === 'Ativa' ? 'bg-emerald-100 text-emerald-800' :
                        a.status === 'Inativa' ? 'bg-slate-100 text-slate-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {a.status === 'Ativa' ? <CheckCircle className="w-3 h-3" /> : a.status === 'Bloqueada' ? <Ban className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                        {a.status}
                      </span>
                    </td>
                    <td className="p-4 text-sm text-slate-500">{new Date(a.created_at || '').toLocaleDateString('pt-BR')}</td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => { setSelectedAutoescola(a); setIsAutoescolaModalOpen(true); }}
                          className="p-2 text-slate-400 hover:text-emerald-500 transition-colors" title="Editar">
                          <Edit className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleDeleteAutoescola(a)}
                          className="p-2 text-slate-400 hover:text-red-500 transition-colors" title="Excluir">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── Planos Tab ── */}
      {tab === 'planos' && (
        <div className="bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">Planos SaaS</h2>
            <span className="text-sm font-medium text-slate-400">{planos.length} plano(s)</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50">
                  {['Nome', 'Alunos', 'Veículos', 'Preço/mês', 'Autoescolas ativas', 'Status', 'Ações'].map(h => (
                    <th key={h} className={`p-4 text-xs font-bold text-slate-500 uppercase tracking-wider border-b border-slate-100 ${h === 'Ações' ? 'text-right' : ''}`}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr><td colSpan={7} className="p-8 text-center text-slate-500">Carregando...</td></tr>
                ) : planos.length === 0 ? (
                  <tr><td colSpan={7} className="p-8 text-center text-slate-500">Nenhum plano cadastrado. Clique em "Novo Plano" para criar.</td></tr>
                ) : planos.map(p => {
                  const activeSubs = autoescolas.filter(a => a.plano_id === p.id && a.status === 'Ativa').length;
                  return (
                    <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                      <td className="p-4 font-bold text-slate-900">{p.nome}</td>
                      <td className="p-4 text-sm text-slate-600">{p.limite_alunos?.toLocaleString()}</td>
                      <td className="p-4 text-sm text-slate-600">{p.limite_usuarios}</td>
                      <td className="p-4 text-sm font-bold text-emerald-600">
                        R$ {Number(p.preco_mensal).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="p-4">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                          {activeSubs} autoescola(s)
                        </span>
                      </td>
                      <td className="p-4">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800">
                          <CheckCircle className="w-3 h-3" />
                          Ativo
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button onClick={() => { setSelectedPlano(p); setIsPlanoModalOpen(true); }}
                            className="p-2 text-slate-400 hover:text-emerald-500 transition-colors" title="Editar">
                            <Edit className="w-4 h-4" />
                          </button>
                          <button onClick={() => handleDeletePlano(p)}
                            className="p-2 text-slate-400 hover:text-red-500 transition-colors" title="Excluir"
                            disabled={activeSubs > 0}>
                            <Trash2 className={`w-4 h-4 ${activeSubs > 0 ? 'opacity-30 cursor-not-allowed' : ''}`} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modals */}
      <AutoescolaModal
        isOpen={isAutoescolaModalOpen}
        onClose={() => setIsAutoescolaModalOpen(false)}
        onSaved={loadData}
        autoescola={selectedAutoescola}
      />

      {isPlanoModalOpen && (
        <PlanoModal
          plano={selectedPlano}
          onClose={() => setIsPlanoModalOpen(false)}
          onSaved={loadData}
        />
      )}
    </AdminLayout>
  );
}
