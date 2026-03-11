'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { UsuariosService, Usuario } from '@/lib/usuariosService';
import { Shield, User, X, Save, Edit2, Trash2, Plus } from 'lucide-react';

interface EditUserModalProps {
  isOpen: boolean;
  onClose: () => void;
  usuario?: Usuario | null;
  onSuccess: () => void;
  autoescolaId: string;
}

function EditUserModal({ isOpen, onClose, usuario, onSuccess, autoescolaId }: EditUserModalProps) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    nome: '',
    email: '',
    role: 'FUNCIONARIO' as 'SUPER_ADMIN' | 'ADMIN_AUTOESCOLA' | 'FUNCIONARIO',
    ativo: true
  });

  useEffect(() => {
    if (usuario) {
      setFormData({
        nome: usuario.nome,
        email: usuario.email,
        role: usuario.role,
        ativo: usuario.ativo
      });
    } else {
      setFormData({
        nome: '',
        email: '',
        role: 'FUNCIONARIO',
        ativo: true
      });
    }
  }, [usuario, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (usuario) {
        await UsuariosService.updateUsuario(usuario.id, {
          nome: formData.nome,
          role: formData.role,
          ativo: formData.ativo
        }, autoescolaId);
      } else {
        // Gerar uma senha padrão (ex: 123456) para novos funcionários
        const defaultPassword = 'mudar123';
        const res = await fetch('/api/auth/hash', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ password: defaultPassword })
        });
        
        if (!res.ok) throw new Error('Falha ao gerar credenciais de acesso.');
        const { hash } = await res.json();

        await UsuariosService.createUsuario({
          autoescola_id: autoescolaId,
          email: formData.email,
          nome: formData.nome,
          senha_hash: hash,
          role: formData.role,
          ativo: formData.ativo
        });
        
        alert(`Usuário criado com sucesso!\n\nE-mail de login: ${formData.email}\nSenha provisória: ${defaultPassword}\n\nO funcionário poderá alterar depois.`);
      }
      onSuccess();
      onClose();
    } catch (error: any) {
      console.error('Erro ao salvar usuário:', error);
      alert(error.message || 'Erro ao salvar usuário. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden border border-slate-100">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">{usuario ? 'Editar Usuário' : 'Novo Usuário'}</h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-400">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Nome Completo</label>
            <input
              required
              value={formData.nome}
              onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
              placeholder="Ex: Ana Silva"
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">E-mail (Login)</label>
            <input
              required
              type="email"
              disabled={!!usuario} // Prevents changing email for existing user
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="ana.silva@autoescola.com.br"
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none disabled:opacity-50 disabled:cursor-not-allowed"
            />
            {usuario && <p className="text-[10px] text-slate-400 mt-1">O e-mail não pode ser alterado após o cadastro.</p>}
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Nível de Acesso</label>
            <select
              required
              disabled={usuario?.role === 'SUPER_ADMIN'}
              value={formData.role}
              onChange={(e) => setFormData({ ...formData, role: e.target.value as any })}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
            >
              <option value="FUNCIONARIO">Funcionário (Acesso Padrão)</option>
              <option value="ADMIN_AUTOESCOLA">Administrador (Acesso Total à Autoescola)</option>
              {usuario?.role === 'SUPER_ADMIN' && <option value="SUPER_ADMIN">Super Administrador</option>}
            </select>
          </div>

          <div className="space-y-2 flex items-center justify-between bg-slate-50 p-4 border border-slate-200 rounded-xl">
            <div>
              <label className="font-bold text-slate-900 block">Status do Acesso</label>
              <p className="text-xs text-slate-500">Permitir que este usuário faça login</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input 
                type="checkbox" 
                className="sr-only peer"
                checked={formData.ativo}
                onChange={(e) => setFormData({ ...formData, ativo: e.target.checked })}
              />
              <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-emerald-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500"></div>
            </label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-emerald-500 text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-500/20 disabled:opacity-50 mt-4"
          >
            {loading ? <span className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></span> : (
              <>
                <Save className="w-5 h-5" />
                {usuario ? 'Salvar Alterações' : 'Criar Usuário'}
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}

export default function UsuariosManager() {
  const { session } = useAuth();
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<Usuario | null>(null);

  const loadUsuarios = async () => {
    if (!session?.autoescolaId) return;
    try {
      setLoading(true);
      const data = await UsuariosService.getUsuariosByAutoescola(session.autoescolaId);
      setUsuarios(data);
    } catch (error) {
      console.error('Erro ao carregar usuários:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsuarios();
  }, [session?.autoescolaId]);

  const handleEdit = (usuario: Usuario) => {
    setSelectedUser(usuario);
    setIsModalOpen(true);
  };

  const handleNew = () => {
    setSelectedUser(null);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!session?.autoescolaId) return;
    
    // Prevent self-deletion
    if (session.userId === id) {
      alert('Você não pode se excluir da plataforma.');
      return;
    }

    if (confirm('Tem certeza que deseja apagar este usuário? O login dele será revogado.')) {
      try {
        await UsuariosService.deleteUsuario(id, session.autoescolaId);
        loadUsuarios();
      } catch (error) {
        console.error('Erro ao excluir usuário:', error);
        alert('Erro ao excluir usuário.');
      }
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-slate-500">Carregando usuários...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Gerenciar Equipe</h2>
          <p className="text-sm text-slate-500">Adicione e remova acessos ao sistema.</p>
        </div>
        <button 
          onClick={handleNew}
          className="bg-slate-900 text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-slate-800 transition-all flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Novo Membro
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <ul className="divide-y divide-slate-100">
          {usuarios.length === 0 ? (
            <li className="p-8 text-center text-slate-500">Nenhum membro cadastrado nesta autoescola.</li>
          ) : (
            usuarios.map(user => (
              <li key={user.id} className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-white ${
                    user.role === 'ADMIN_AUTOESCOLA' ? 'bg-indigo-500' : 'bg-slate-400'
                  }`}>
                    {user.nome.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 flex items-center gap-2">
                      {user.nome}
                      {user.role === 'ADMIN_AUTOESCOLA' && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-indigo-100 text-indigo-800">
                          <Shield className="w-3 h-3 mr-1" />
                          Admin
                        </span>
                      )}
                      {!user.ativo && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-red-100 text-red-800">
                          Inativo
                        </span>
                      )}
                    </h3>
                    <p className="text-xs text-slate-500 flex items-center gap-1">
                      <User className="w-3 h-3" />
                      {user.email}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => handleEdit(user)}
                    className="p-2 text-slate-400 hover:text-emerald-500 transition-colors"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => handleDelete(user.id)}
                    className="p-2 text-slate-400 hover:text-red-500 transition-colors"
                    disabled={session?.userId === user.id}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </li>
            ))
          )}
        </ul>
      </div>

      {isModalOpen && session?.autoescolaId && (
        <EditUserModal 
          isOpen={isModalOpen} 
          onClose={() => setIsModalOpen(false)} 
          usuario={selectedUser} 
          onSuccess={loadUsuarios}
          autoescolaId={session.autoescolaId}
        />
      )}
    </div>
  );
}
