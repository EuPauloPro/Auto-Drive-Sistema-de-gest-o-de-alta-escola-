'use client';

import { useEffect, useState } from 'react';
import AdminLayout from '@/layouts/AdminLayout';
import { AlunosService } from '@/lib/alunosService';
import { Aluno } from '@/lib/types';
import { ChevronRight, FileText, Search, Plus, Filter, Download, MoreVertical, Edit2, Trash2 } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import Link from 'next/link';

export default function ContratosPage() {
  const [alunos, setAlunos] = useState<Aluno[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [isLoading, setIsLoading] = useState(true);
  const { session } = useAuth();

  useEffect(() => {
    const loadAlunos = async () => {
      if (!session?.autoescolaId) return;
      try {
        const data = await AlunosService.getAll(session.autoescolaId);
        setAlunos(data);
      } catch (error) {
        console.error('Erro ao carregar contratos:', error);
      } finally {
        setIsLoading(false);
      }
    };
    loadAlunos();
  }, [session?.autoescolaId]);

  const filteredAlunos = alunos.filter(a => 
    a.nomeCompleto.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <AdminLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Contratos</h1>
        <p className="text-slate-500">Gere e visualize contratos de prestação de serviços para seus alunos.</p>
      </div>

      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input 
              type="text" 
              placeholder="Buscar por nome do aluno..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
            />
          </div>
        </div>

        <div className="p-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAlunos.map((aluno) => (
            <div key={aluno.id} className="bg-slate-50 p-6 rounded-3xl border border-slate-200 hover:border-emerald-500 transition-all group">
              <div className="flex items-center gap-4 mb-6">
                <div className="bg-emerald-100 p-3 rounded-2xl text-emerald-600">
                  <FileText className="w-6 h-6" />
                </div>
                <div>
                  <p className="font-bold text-slate-900">{aluno.nomeCompleto}</p>
                  <p className="text-xs text-slate-500">Categoria {aluno.categoria}</p>
                </div>
              </div>
              
              <div className="flex items-center justify-between pt-4 border-t border-slate-200">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Ações</span>
                <Link 
                  href={`/alunos/${aluno.id}`}
                  className="bg-white text-slate-900 px-4 py-2 rounded-xl text-sm font-bold border border-slate-200 hover:bg-slate-900 hover:text-white transition-all flex items-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  Gerar PDF
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
}
