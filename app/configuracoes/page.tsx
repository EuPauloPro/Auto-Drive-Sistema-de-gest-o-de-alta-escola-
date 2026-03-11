'use client';

import AdminLayout from '@/layouts/AdminLayout';
import { Settings, Users, Building, Bell, Edit2, Check, X, Loader2, Lock, Eye, EyeOff, ShieldCheck, AlertCircle, CheckCircle2, Save } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useState, useEffect } from 'react';
import UsuariosManager from '@/components/UsuariosManager';
import { supabase } from '@/lib/supabase';
import { AuthService } from '@/lib/authService';

export default function ConfiguracoesPage() {
  const { session } = useAuth();
  const [activeTab, setActiveTab] = useState<'geral' | 'equipe'>('geral');

  // Autoescola name state
  const [autoescolaNome, setAutoescolaNome] = useState('');
  const [loadingNome, setLoadingNome] = useState(true);
  const [editingNome, setEditingNome] = useState(false);
  const [nomeInput, setNomeInput] = useState('');
  const [savingNome, setSavingNome] = useState(false);
  
  // Password change state
  const [showPassForm, setShowPassForm] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [savingPass, setSavingPass] = useState(false);
  const [passError, setPassError] = useState('');
  const [passSuccess, setPassSuccess] = useState(false);

  useEffect(() => {
    if (!session?.autoescolaId) return;
    supabase
      .from('autoescolas')
      .select('nome')
      .eq('id', session.autoescolaId)
      .single()
      .then(({ data }) => {
        if (data?.nome) {
          setAutoescolaNome(data.nome);
          setNomeInput(data.nome);
        }
        setLoadingNome(false);
      });
  }, [session?.autoescolaId]);

  const handleSaveNome = async () => {
    if (!nomeInput.trim() || !session?.autoescolaId) return;
    setSavingNome(true);
    const { error } = await supabase
      .from('autoescolas')
      .update({ nome: nomeInput.trim() })
      .eq('id', session.autoescolaId);

    if (error) {
      alert('Erro ao atualizar nome: ' + error.message);
    } else {
      setAutoescolaNome(nomeInput.trim());
      setEditingNome(false);
    }
    setSavingNome(false);
  };

  const handleCancelNome = () => {
    setNomeInput(autoescolaNome);
    setEditingNome(false);
  };

  const handleSavePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassError('');
    setPassSuccess(false);

    if (newPassword.length < 6) {
      setPassError('A senha deve ter pelo menos 6 caracteres.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setPassError('As senhas não coincidem.');
      return;
    }

    if (!session?.userId) return;

    setSavingPass(true);
    try {
      await AuthService.changePassword(session.userId, newPassword);
      setPassSuccess(true);
      setNewPassword('');
      confirmPassword;
      setConfirmPassword('');
      setTimeout(() => {
        setPassSuccess(false);
        setShowPassForm(false);
      }, 3000);
    } catch (error: any) {
      setPassError('Erro ao atualizar senha: ' + error.message);
    } finally {
      setSavingPass(false);
    }
  };

  return (
    <AdminLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Configurações</h1>
        <p className="text-slate-500">Ajuste as preferências do sistema.</p>
      </div>

      <div className="flex gap-8">
        {/* Sidebar */}
        <div className="w-64 shrink-0 space-y-1">
          <button
            onClick={() => setActiveTab('geral')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all text-left ${
              activeTab === 'geral' ? 'bg-emerald-50 text-emerald-600' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Settings className="w-5 h-5" />
            Configurações Gerais
          </button>

          {(session?.role === 'ADMIN_AUTOESCOLA' || session?.role === 'SUPER_ADMIN') && (
            <button
              onClick={() => setActiveTab('equipe')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all text-left ${
                activeTab === 'equipe' ? 'bg-emerald-50 text-emerald-600' : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Users className="w-5 h-5" />
              Gestão de Equipe
            </button>
          )}
        </div>

        {/* Main Content */}
        <div className="flex-1 bg-white p-8 rounded-3xl border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
          {activeTab === 'geral' ? (
            <div className="space-y-6 max-w-2xl">

              {/* Nome da Autoescola */}
              <div className="flex items-center justify-between p-6 bg-slate-50 rounded-2xl border border-slate-200">
                <div className="flex items-center gap-4 flex-1 min-w-0">
                  <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-xl flex items-center justify-center shrink-0">
                    <Building className="w-6 h-6" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-slate-900">Nome da Autoescola</p>
                    {editingNome ? (
                      <input
                        autoFocus
                        value={nomeInput}
                        onChange={e => setNomeInput(e.target.value)}
                        onKeyDown={e => { if (e.key === 'Enter') handleSaveNome(); if (e.key === 'Escape') handleCancelNome(); }}
                        className="mt-1 w-full text-sm px-3 py-2 border border-emerald-400 rounded-lg outline-none focus:ring-2 focus:ring-emerald-300 bg-white"
                        placeholder="Nome da autoescola"
                      />
                    ) : (
                      <p className="text-sm text-slate-500 truncate">
                        {loadingNome ? 'Carregando...' : (autoescolaNome || 'Sem nome definido')}
                      </p>
                    )}
                  </div>
                </div>

                <div className="ml-4 flex items-center gap-2 shrink-0">
                  {editingNome ? (
                    <>
                      <button
                        onClick={handleSaveNome}
                        disabled={savingNome}
                        className="flex items-center gap-1.5 px-3 py-2 bg-emerald-500 text-white rounded-lg text-sm font-bold hover:bg-emerald-600 transition-all disabled:opacity-50"
                      >
                        {savingNome ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                        Salvar
                      </button>
                      <button
                        onClick={handleCancelNome}
                        className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-all"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={() => setEditingNome(true)}
                      className="flex items-center gap-1.5 text-emerald-500 font-bold hover:underline"
                    >
                      <Edit2 className="w-4 h-4" />
                      Editar
                    </button>
                  )}
                </div>
              </div>

              {/* E-mail */}
              <div className="flex items-center justify-between p-6 bg-slate-50 rounded-2xl border border-slate-200">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center">
                    <Settings className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="font-bold text-slate-900">E-mail de Acesso</p>
                    <p className="text-sm text-slate-500">{session?.email || 'Carregando...'}</p>
                  </div>
                </div>
                <span className="text-sm text-slate-400 font-medium">Não editável</span>
              </div>

              {/* Notificações */}
              <div className="flex items-center justify-between p-6 bg-slate-50 rounded-2xl border border-slate-200">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-orange-100 text-orange-600 rounded-xl flex items-center justify-center">
                    <Bell className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="font-bold text-slate-900">Notificações por E-mail</p>
                    <p className="text-sm text-slate-500">Receber alertas do sistema</p>
                  </div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" className="sr-only peer" defaultChecked />
                  <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-emerald-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500"></div>
                </label>
              </div>

              {/* Segurança e Senha */}
              <div className="p-6 bg-slate-50 rounded-2xl border border-slate-200 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-xl flex items-center justify-center">
                      <Lock className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="font-bold text-slate-900">Segurança da Conta</p>
                      <p className="text-sm text-slate-500">Altere sua senha de acesso</p>
                    </div>
                  </div>
                  {!showPassForm && (
                    <button
                      onClick={() => setShowPassForm(true)}
                      className="px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-xl text-sm font-bold hover:bg-slate-100 transition-all flex items-center gap-2"
                    >
                      Alterar Senha
                    </button>
                  )}
                </div>

                {showPassForm && (
                  <form onSubmit={handleSavePassword} className="pt-4 border-t border-slate-200 space-y-4 animate-in slide-in-from-top duration-300">
                    {passError && (
                      <div className="p-3 bg-red-50 text-red-600 rounded-lg text-xs font-bold border border-red-100 flex items-center gap-2">
                        <AlertCircle className="w-4 h-4" />
                        {passError}
                      </div>
                    )}
                    {passSuccess && (
                      <div className="p-3 bg-emerald-50 text-emerald-700 rounded-lg text-xs font-bold border border-emerald-100 flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4" />
                        Senha atualizada com sucesso!
                      </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider ml-1">Nova Senha</label>
                        <div className="relative">
                          <input
                            required
                            type={showPassword ? 'text' : 'password'}
                            value={newPassword}
                            onChange={e => setNewPassword(e.target.value)}
                            className="w-full pl-4 pr-10 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-sm font-medium"
                            placeholder="Mínimo 6 caracteres"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                          >
                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider ml-1">Confirmar Senha</label>
                        <input
                          required
                          type={showPassword ? 'text' : 'password'}
                          value={confirmPassword}
                          onChange={e => setConfirmPassword(e.target.value)}
                          className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-sm font-medium"
                          placeholder="Repita a nova senha"
                        />
                      </div>
                    </div>

                    <div className="flex justify-end gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => { setShowPassForm(false); setPassError(''); }}
                        className="px-4 py-2 text-slate-500 font-bold text-sm hover:bg-slate-100 rounded-xl transition-all"
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        disabled={savingPass}
                        className="px-6 py-2 bg-emerald-500 text-white font-bold rounded-xl text-sm hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-500/20 disabled:opacity-50 flex items-center gap-2"
                      >
                        {savingPass ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                        Salvar Nova Senha
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          ) : (
            <UsuariosManager />
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
