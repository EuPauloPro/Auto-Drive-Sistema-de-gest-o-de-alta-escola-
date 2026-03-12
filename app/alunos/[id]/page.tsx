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
import { ContractService, DEFAULT_CONTRACT_TEMPLATE, DEFAULT_RESCISAO_TEMPLATE, DEFAULT_PROCURACAO_TEMPLATE } from '@/lib/contractService';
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

  const generatePDF = async (tipo: 'CONTRATO' | 'RESCISAO' | 'PROCURACAO' = 'CONTRATO') => {
    if (!aluno || !session?.autoescolaId) return;
    setIsGenerating(true);
    
    try {
      // 1. Buscar o template da autoescola (ou usar o padrão)
      const templateData = await ContractService.getTemplate(session.autoescolaId, tipo);
      let templateHtml = templateData?.conteudo_html;

      if (!templateHtml) {
        const defaults = {
          CONTRATO: DEFAULT_CONTRACT_TEMPLATE,
          RESCISAO: DEFAULT_RESCISAO_TEMPLATE,
          PROCURACAO: DEFAULT_PROCURACAO_TEMPLATE
        };
        templateHtml = (defaults as any)[tipo];
      }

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
      const finalHtml = ContractService.generateContractHtml(templateHtml!, contractData as any);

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
      
      const fileName = tipo === 'CONTRATO' ? 'Contrato' : tipo === 'RESCISAO' ? 'Termo_Rescisao' : 'Procuracao';
      pdf.save(`${fileName}_${aluno.nomeCompleto.replace(/\s/g, '_')}.pdf`);
      
      document.body.removeChild(element);
    } catch (err) {
      console.error('Erro ao gerar PDF:', err);
      alert('Erro ao gerar documento. Verifique o modelo em Configurações.');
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
        
        <div className="flex items-center gap-3">
          <div className="relative group">
            <button
              disabled={isGenerating}
              className="bg-slate-900 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-slate-800 transition-all shadow-lg shadow-slate-900/20 disabled:opacity-50"
            >
              {isGenerating ? (
                <span className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></span>
              ) : (
                <Download className="w-5 h-5" />
              )}
              Gerar Documentos
            </button>
            
            <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">
              <button
                onClick={() => generatePDF('CONTRATO')}
                className="w-full px-5 py-4 text-left text-sm font-bold text-slate-700 hover:bg-slate-50 border-b border-slate-50 flex items-center gap-3"
              >
                <div className="bg-emerald-100 p-2 rounded-lg text-emerald-600">
                  <FileText className="w-4 h-4" />
                </div>
                Contrato de Serviço
              </button>
              <button
                onClick={() => generatePDF('RESCISAO')}
                className="w-full px-5 py-4 text-left text-sm font-bold text-slate-700 hover:bg-slate-50 border-b border-slate-50 flex items-center gap-3"
              >
                <div className="bg-red-100 p-2 rounded-lg text-red-600">
                  <FileText className="w-4 h-4" />
                </div>
                Termo de Rescisão
              </button>
              <button
                onClick={() => generatePDF('PROCURACAO')}
                className="w-full px-5 py-4 text-left text-sm font-bold text-slate-700 hover:bg-slate-50 flex items-center gap-3"
              >
                <div className="bg-blue-100 p-2 rounded-lg text-blue-600">
                  <FileText className="w-4 h-4" />
                </div>
                Procuração
              </button>
            </div>
          </div>
        </div>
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
