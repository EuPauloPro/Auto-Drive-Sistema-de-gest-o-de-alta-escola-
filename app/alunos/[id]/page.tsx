'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import AdminLayout from '@/layouts/AdminLayout';
import AlunoForm from '@/components/AlunoForm';
import { AlunosService } from '@/lib/alunosService';
import { Aluno } from '@/lib/types';
import { ChevronLeft, FileText, Download } from 'lucide-react';
import Link from 'next/link';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { ContractService, DEFAULT_CONTRACT_TEMPLATE } from '@/lib/contractService';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabase';

export default function EditarAlunoPage() {
  const params = useParams();
  const router = useRouter();
  const { session } = useAuth();
  const [aluno, setAluno] = useState<Aluno | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    if (params.id) {
      AlunosService.getById(params.id as string).then(res => {
        if (res) setAluno(res);
        else router.push('/alunos');
      });
    }
  }, [params.id, router]);

  const handleSubmit = async (data: any) => {
    if (aluno) {
      await AlunosService.update(aluno.id, data);
      router.push('/alunos');
    }
  };

  const generatePDF = async () => {
    if (!aluno || !session?.autoescolaId) return;
    setIsGenerating(true);
    
    try {
      // 1. Buscar o template da autoescola (ou usar o padrão)
      const templateData = await ContractService.getTemplate(session.autoescolaId);
      const templateHtml = templateData?.conteudo_html || DEFAULT_CONTRACT_TEMPLATE;

      // 2. Preparar dados para substituição
      const contractData: any = {
        nome_aluno: aluno.nomeCompleto,
        cpf: aluno.cpf,
        rg: aluno.rg || '_________',
        data_nascimento: aluno.dataNascimento ? new Date(aluno.dataNascimento).toLocaleDateString('pt-BR') : '_________',
        telefone: aluno.telefone,
        endereco: aluno.endereco,
        categoria_cnh: aluno.categoria,
        valor_curso: aluno.valorCurso.toLocaleString('pt-BR', { minimumFractionDigits: 2 }),
        data_contrato: new Date().toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' }),
        nome_autoescola: (session as any).tenantName || 'Autoescola', 
        cnpj_autoescola: '_________', 
        endereco_autoescola: '_________',
        telefone_autoescola: '_________',
      };

      // Tentar buscar dados reais da autoescola se possível
      const { data: school } = await supabase
        .from('autoescolas')
        .select('nome, cnpj, endereco, telefone')
        .eq('id', session.autoescolaId)
        .single();
      
      if (school) {
        contractData.nome_autoescola = school.nome;
        contractData.cnpj_autoescola = school.cnpj;
        contractData.endereco_autoescola = school.endereco;
        contractData.telefone_autoescola = school.telefone;
      }

      // 3. Gerar o HTML final
      const finalHtml = ContractService.generateContractHtml(templateHtml, contractData as any);

      // 4. Criar elemento temporário para o PDF
      const element = document.createElement('div');
      element.style.width = '800px';
      element.innerHTML = finalHtml;
      document.body.appendChild(element);
      
      const canvas = await html2canvas(element, { scale: 2 });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgProps = pdf.getImageProperties(imgData);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
      
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`Contrato_${aluno.nomeCompleto.replace(/\s/g, '_')}.pdf`);
      
      document.body.removeChild(element);
    } catch (err) {
      console.error('Erro ao gerar PDF:', err);
      alert('Erro ao gerar contrato. Verifique o modelo em Configurações.');
    } finally {
      setIsGenerating(false);
    }
  };

  if (!aluno) return null;

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-8">
        <div>
          <Link 
            href="/alunos"
            className="text-emerald-500 font-bold flex items-center gap-1 mb-4 hover:underline"
          >
            <ChevronLeft className="w-4 h-4" />
            Voltar para lista
          </Link>
          <h1 className="text-3xl font-bold text-slate-900">Editar Aluno</h1>
          <p className="text-slate-500">Atualize as informações de {aluno.nomeCompleto}.</p>
        </div>
        
        <button
          onClick={generatePDF}
          disabled={isGenerating}
          className="bg-slate-900 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-slate-800 transition-all shadow-lg shadow-slate-900/20 disabled:opacity-50"
        >
          {isGenerating ? (
            <span className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></span>
          ) : (
            <Download className="w-5 h-5" />
          )}
          Gerar Contrato PDF
        </button>
      </div>

      <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm max-w-4xl">
        <AlunoForm 
          initialData={aluno}
          onSubmit={handleSubmit}
          onCancel={() => router.push('/alunos')}
        />
      </div>
    </AdminLayout>
  );
}
