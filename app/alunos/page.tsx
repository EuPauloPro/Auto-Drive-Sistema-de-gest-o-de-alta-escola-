'use client';

import { useEffect, useState, useMemo } from 'react';
import AdminLayout from '@/layouts/AdminLayout';
import { AlunosService } from '@/lib/alunosService';
import { Aluno } from '@/lib/types';
import Link from 'next/link';
import { Search, Plus, UserPlus, FileText, ChevronRight, CheckCircle2, Clock, AlertCircle, Edit2, Trash2 } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

export default function AlunosPage() {
  const [alunos, setAlunos] = useState<Aluno[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const { session, loading } = useAuth();

  useEffect(() => {
    if (session?.autoescolaId) {
      AlunosService.getAll(session.autoescolaId).then(setAlunos);
    }
  }, [session?.autoescolaId]);

  const filteredAlunos = useMemo(() => {
    return alunos.filter(a => 
      a.nomeCompleto.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.cpf.includes(searchTerm)
    );
  }, [alunos, searchTerm]);

  const handleDelete = async (id: string) => {
    if (confirm('Tem certeza que deseja excluir este aluno?')) {
      await AlunosService.delete(id);
      if (session?.autoescolaId) {
        setAlunos(await AlunosService.getAll(session.autoescolaId));
      }
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex h-[50vh] items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-900"></div>
        </div>
      </AdminLayout>
    );
  }

  if (!session?.autoescolaId) {
    return (
      <AdminLayout>
        <div className="p-8 text-center text-slate-500">
          Você não possui uma autoescola vinculada. Contate o administrador.
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Alunos</h1>
          <p className="text-slate-500">Gerencie todos os alunos cadastrados no sistema.</p>
        </div>
        <Link 
          href="/alunos/novo"
          className="bg-emerald-500 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-500/20"
        >
          <Plus className="w-5 h-5" />
          Novo Aluno
        </Link>
      </div>

      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input 
              type="text" 
              placeholder="Buscar por nome ou CPF..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider font-bold">
                <th className="px-8 py-4">Aluno</th>
                <th className="px-6 py-4">CPF / RG</th>
                <th className="px-6 py-4">Categoria</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Cadastro</th>
                <th className="px-8 py-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredAlunos.map((aluno) => (
                <tr key={aluno.id} className="hover:bg-slate-50 transition-colors group">
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center font-bold">
                        {aluno.nomeCompleto.charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-900">{aluno.nomeCompleto}</p>
                        <p className="text-xs text-slate-500">{aluno.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    <p className="text-sm text-slate-700 font-medium">{aluno.cpf}</p>
                    <p className="text-xs text-slate-400">{aluno.rg}</p>
                  </td>
                  <td className="px-6 py-5">
                    <span className="px-3 py-1 bg-slate-100 text-slate-700 rounded-full text-xs font-bold">
                      {aluno.categoria}
                    </span>
                  </td>
                  <td className="px-6 py-5">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                      aluno.status === 'Ativo' ? 'bg-emerald-100 text-emerald-700' : 
                      aluno.status === 'Inativo' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'
                    }`}>
                      {aluno.status}
                    </span>
                  </td>
                  <td className="px-6 py-5 text-sm text-slate-500">
                    {new Date(aluno.dataCadastro).toLocaleDateString('pt-BR')}
                  </td>
                  <td className="px-8 py-5 text-right">
                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Link href={`/alunos/${aluno.id}`} className="p-2 text-slate-400 hover:text-emerald-500 transition-colors">
                        <Edit2 className="w-4 h-4" />
                      </Link>
                      <button 
                        onClick={() => handleDelete(aluno.id)}
                        className="p-2 text-slate-400 hover:text-red-500 transition-colors"
                      >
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
    </AdminLayout>
  );
}
