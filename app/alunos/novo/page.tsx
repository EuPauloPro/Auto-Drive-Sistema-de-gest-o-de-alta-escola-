'use client';

import AdminLayout from '@/layouts/AdminLayout';
import AlunoForm from '@/components/AlunoForm';
import { AlunosService } from '@/lib/alunosService';
import { FinanceiroService } from '@/lib/financeiroService';
import { useRouter } from 'next/navigation';
import { ChevronLeft } from 'lucide-react';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import { useState } from 'react';

export default function NovoAlunoPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const { session } = useAuth();

  const handleSubmit = async (data: any) => {
    if (!session?.autoescolaId) {
      alert('Você precisa estar vinculado a uma autoescola.');
      return;
    }

    try {
      setLoading(true);
      // Parse data types correctly
      const parsedData = {
        ...data,
        valorCurso: Number(data.valorCurso),
        entrada: Number(data.entrada),
        numParcelas: Number(data.numParcelas)
      };

      const novoAluno = await AlunosService.create(parsedData, session.autoescolaId);
      
      // Gerar plano financeiro se houver parcelas configuradas
      if (parsedData.numParcelas > 0) {
        if (parsedData.entrada > 0 && !parsedData.formaPagamentoEntrada) {
          throw new Error('Selecione a forma de pagamento da entrada.');
        }

        await FinanceiroService.gerarParcelasAluno(
          novoAluno.id, 
          {
            total: parsedData.valorCurso,
            entrada: parsedData.entrada,
            parcelas: parsedData.numParcelas,
            dataPrimeira: parsedData.dataVencimentoInicial,
            forma: parsedData.formaPagamentoEntrada
          },
          session.autoescolaId
        );
      }

      router.push('/alunos');
    } catch (error: any) {
      console.error('Erro ao cadastrar aluno:', error);
      const msg = error.message?.includes('alunos_cpf_key')
        ? '❌ Este CPF já está cadastrado para outro aluno. Verifique o CPF e tente novamente.'
        : error.message?.includes('alunos_email_key')
        ? '❌ Este e-mail já está cadastrado para outro aluno.'
        : error.message?.includes('Selecione a forma')
        ? '❌ ' + error.message
        : 'Erro ao cadastrar aluno: ' + (error.message || 'Erro inesperado. Verifique os campos e tente novamente.');
      alert(msg);
    }
  };

  return (
    <AdminLayout>
      <div className="mb-8">
        <Link 
          href="/alunos"
          className="text-emerald-500 font-bold flex items-center gap-1 mb-4 hover:underline"
        >
          <ChevronLeft className="w-4 h-4" />
          Voltar para lista
        </Link>
        <h1 className="text-3xl font-bold text-slate-900">Novo Aluno</h1>
        <p className="text-slate-500">Preencha os dados abaixo para cadastrar um novo aluno.</p>
      </div>

      <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm max-w-4xl">
        <AlunoForm 
          onSubmit={handleSubmit}
          onCancel={() => router.push('/alunos')}
        />
      </div>
    </AdminLayout>
  );
}
