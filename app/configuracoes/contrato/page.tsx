'use client';

import { useState, useEffect } from 'react';
import AdminLayout from '@/layouts/AdminLayout';
import { FileText, Save, RotateCcw, Eye, Info, CheckCircle2, AlertCircle, Loader2, ChevronRight } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { ContractService, DEFAULT_CONTRACT_TEMPLATE, DEFAULT_RESCISAO_TEMPLATE, DEFAULT_PROCURACAO_TEMPLATE, ContractTemplate, CONTRACT_PRESETS } from '@/lib/contractService';
import { supabase } from '@/lib/supabase';
import RichTextEditor, { RichTextEditorHandle } from '@/components/RichTextEditor';
import { useRef } from 'react';

export default function ContratoConfigPage() {
  const { session } = useAuth();
  const [docType, setDocType] = useState<'CONTRATO' | 'RESCISAO' | 'PROCURACAO'>('CONTRATO');
  const [template, setTemplate] = useState<ContractTemplate | null>(null);
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [msg, setMsg] = useState<{ type: 'success' | 'error', text: string } | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [editMode, setEditMode] = useState<'visual' | 'code'>('visual');
  const editorRef = useRef<RichTextEditorHandle>(null);

  const variables = [
    { key: '{{nome_aluno}}', desc: 'Nome completo do aluno' },
    { key: '{{cpf}}', desc: 'CPF do aluno' },
    { key: '{{rg}}', desc: 'RG do aluno' },
    { key: '{{data_nascimento}}', desc: 'Data de nascimento' },
    { key: '{{telefone}}', desc: 'Telefone do aluno' },
    { key: '{{endereco}}', desc: 'Endereço residencial' },
    { key: '{{categoria_cnh}}', desc: 'Categoria (A, B, AB, C, D, E)' },
    { key: '{{valor_curso}}', desc: 'Valor total do curso' },
    { key: '{{data_contrato}}', desc: 'Data de hoje (extenso)' },
    { key: '{{nome_autoescola}}', desc: 'Nome da sua autoescola' },
    { key: '{{cnpj_autoescola}}', desc: 'CNPJ da sua autoescola' },
    { key: '{{telefone_autoescola}}', desc: 'Telefone da autoescola' },
    { key: '{{endereco_autoescola}}', desc: 'Endereço da autoescola' },
  ];

  useEffect(() => {
    if (!session?.autoescolaId) return;
    loadTemplate();
  }, [session?.autoescolaId, docType]);

  const loadTemplate = async () => {
    try {
      setLoading(true);
      const data = await ContractService.getTemplate(session!.autoescolaId!, docType);
      setTemplate(data);
      
      if (data?.conteudo_html) {
        setContent(data.conteudo_html);
      } else {
        // Fallback para os templates padrão
        const defaults = {
          CONTRATO: DEFAULT_CONTRACT_TEMPLATE,
          RESCISAO: DEFAULT_RESCISAO_TEMPLATE,
          PROCURACAO: DEFAULT_PROCURACAO_TEMPLATE
        };
        setContent(defaults[docType]);
      }
    } catch (error) {
      console.error('Erro ao carregar template:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!session?.autoescolaId) return;
    setSaving(true);
    setMsg(null);
    try {
      await ContractService.saveTemplate(session.autoescolaId, content, docType);
      setMsg({ type: 'success', text: 'Modelo salvo com sucesso!' });
      setTimeout(() => setMsg(null), 3000);
    } catch (error: any) {
      setMsg({ type: 'error', text: 'Erro ao salvar: ' + error.message });
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    if (!confirm('Tem certeza que deseja restaurar o modelo padrão para este tipo de documento?')) return;
    if (!session?.autoescolaId) return;
    setResetting(true);
    try {
      await ContractService.resetTemplate(session.autoescolaId, docType);
      const defaults = {
        CONTRATO: DEFAULT_CONTRACT_TEMPLATE,
        RESCISAO: DEFAULT_RESCISAO_TEMPLATE,
        PROCURACAO: DEFAULT_PROCURACAO_TEMPLATE
      };
      setContent(defaults[docType]);
      setMsg({ type: 'success', text: 'Modelo padrão restaurado com sucesso!' });
      setTimeout(() => setMsg(null), 3000);
    } catch (error: any) {
      setMsg({ type: 'error', text: 'Erro ao restaurar: ' + error.message });
    } finally {
      setResetting(false);
    }
  };

  const getPreviewHtml = () => {
    const mockData = {
      nome_aluno: 'João da Silva Oliveira',
      cpf: '123.456.789-00',
      rg: '12.345.678-9',
      data_nascimento: '15/05/1995',
      telefone: '(11) 98888-7777',
      endereco: 'Rua das Palmeiras, 123 - Centro - São Paulo/SP',
      categoria_cnh: 'AB',
      valor_curso: '2.500,00',
      data_contrato: new Date().toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' }),
      nome_autoescola: 'Autoescola Modelo Drive',
      cnpj_autoescola: '00.000.000/0001-00',
      telefone_autoescola: '(11) 3333-4444',
      endereco_autoescola: 'Av. Brasil, 500 - Jardim América - São Paulo/SP'
    };
    return ContractService.generateContractHtml(content, mockData);
  };

  return (
    <AdminLayout>
      <div className="max-w-[1400px] mx-auto">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div>
            <div className="flex items-center gap-3 text-emerald-500 font-bold text-sm uppercase tracking-widest mb-2">
              <FileText className="w-5 h-5" />
              <span>Gestão de Documentos</span>
            </div>
            <h1 className="text-4xl font-extrabold text-slate-900 leading-none">Modelos de Documentos</h1>
            <p className="text-slate-500 mt-3 text-lg">Personalize os contratos, termos e procurações.</p>
          </div>
          
          <div className="flex items-center gap-3">
            <button
              onClick={handleReset}
              disabled={resetting || loading}
              className="px-6 py-3.5 bg-white text-slate-600 font-bold rounded-2xl border border-slate-200 hover:bg-slate-50 transition-all flex items-center gap-2 hover:shadow-lg disabled:opacity-50"
            >
              {resetting ? <Loader2 className="w-5 h-5 animate-spin" /> : <RotateCcw className="w-5 h-5" />}
              Restaurar Padrão
            </button>
            <button
              onClick={handleSave}
              disabled={saving || loading}
              className="px-8 py-3.5 bg-emerald-500 text-white font-black rounded-2xl hover:bg-emerald-600 transition-all shadow-xl shadow-emerald-500/25 flex items-center gap-2 disabled:opacity-50"
            >
              {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
              Salvar Alterações
            </button>
          </div>
        </div>

        {/* Tabs Section */}
        <div className="flex items-center gap-2 mb-8 bg-slate-100 p-2 rounded-2xl w-fit">
          <button
            onClick={() => setDocType('CONTRATO')}
            className={`px-6 py-3 rounded-xl text-sm font-bold transition-all ${
              docType === 'CONTRATO' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            Contrato Padrão
          </button>
          <button
            onClick={() => setDocType('RESCISAO')}
            className={`px-6 py-3 rounded-xl text-sm font-bold transition-all ${
              docType === 'RESCISAO' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            Termo de Rescisão
          </button>
          <button
            onClick={() => setDocType('PROCURACAO')}
            className={`px-6 py-3 rounded-xl text-sm font-bold transition-all ${
              docType === 'PROCURACAO' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            Procuração
          </button>
        </div>

        {msg && (
          <div className={`p-4 mb-6 rounded-2xl flex items-center gap-3 border shadow-sm animate-in slide-in-from-top duration-300 ${
            msg.type === 'success' ? 'bg-emerald-50 border-emerald-100 text-emerald-700' : 'bg-red-50 border-red-100 text-red-700'
          }`}>
            {msg.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
            <span className="font-bold">{msg.text}</span>
          </div>
        )}


        <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
          {/* Main Editor Section */}
          <div className="xl:col-span-3 space-y-6">
            <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex items-center justify-between">
               <div className="flex items-center gap-3">
                 <div className="w-10 h-10 bg-emerald-100 text-emerald-600 rounded-xl flex items-center justify-center">
                    <FileText className="w-5 h-5" />
                 </div>
                 <div>
                    <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Modelos Prontos</p>
                    <p className="text-sm font-bold text-slate-900">Comece com um modelo pré-preenchido</p>
                 </div>
               </div>
               <div className="flex items-center gap-2">
                 {CONTRACT_PRESETS.map(preset => (
                   <button
                    key={preset.id}
                      onClick={() => {
                        if (confirm(`Deseja carregar o modelo "${preset.nome}"? Isso substituirá o conteúdo atual.`)) {
                          setContent(preset.html);
                          setEditMode('visual');
                        }
                      }}
                    className="px-4 py-2 bg-slate-50 hover:bg-emerald-50 text-slate-600 hover:text-emerald-600 border border-slate-200 hover:border-emerald-200 rounded-xl text-xs font-bold transition-all"
                   >
                     {preset.nome}
                   </button>
                 ))}
               </div>
            </div>

            <div className="bg-white rounded-[2.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.05)] border border-slate-100 overflow-hidden min-h-[700px] flex flex-col">
              <div className="p-6 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-2 bg-white p-1 rounded-xl border border-slate-200">
                  <button
                    onClick={() => setEditMode('visual')}
                    className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all ${
                      editMode === 'visual' ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20' : 'text-slate-400 hover:text-slate-600 font-bold'
                    }`}
                  >
                    Editor Visual
                  </button>
                  <button
                    onClick={() => setEditMode('code')}
                    className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all ${
                      editMode === 'code' ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-400 hover:text-slate-600 font-bold'
                    }`}
                  >
                    Editor de Código
                  </button>
                </div>

                <button 
                  onClick={() => setShowPreview(!showPreview)}
                  className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center gap-2 ${
                    showPreview ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 border border-slate-200'
                  }`}
                >
                  <Eye className="w-4 h-4" />
                  {showPreview ? 'Ver Editor' : 'Pré-visualizar'}
                </button>
              </div>
              
              <div className="flex-1 relative">
                {loading ? (
                  <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex items-center justify-center z-10">
                    <Loader2 className="w-10 h-10 text-emerald-500 animate-spin" />
                  </div>
                ) : null}

                {showPreview ? (
                  <div className="absolute inset-0 overflow-y-auto p-12 bg-slate-100">
                    <div className="bg-white shadow-2xl mx-auto min-h-[1100px] max-w-[800px] p-[80px]" 
                         dangerouslySetInnerHTML={{ __html: getPreviewHtml() }} />
                  </div>
                ) : editMode === 'visual' ? (
                  <div className="p-8 bg-slate-50 min-h-[600px]">
                    <RichTextEditor 
                      key={editMode} // Força re-render para garantir sincronia
                      ref={editorRef}
                      value={content} 
                      onChange={setContent}
                      className="min-h-[500px]"
                    />
                  </div>
                ) : (
                  <textarea
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="Cole seu código HTML aqui..."
                    className="w-full h-full min-h-[600px] p-8 font-mono text-sm leading-relaxed text-slate-700 bg-white outline-none focus:ring-4 focus:ring-emerald-500/5 transition-all resize-none"
                    spellCheck="false"
                  />
                )}
              </div>
            </div>
          </div>

          {/* Sidebar / Variable List */}
          <div className="space-y-6">
            <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-xl shadow-slate-200/20">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-blue-50 text-blue-500 rounded-xl flex items-center justify-center">
                  <Info className="w-5 h-5" />
                </div>
                <h3 className="text-xl font-extrabold text-slate-900">Variáveis</h3>
              </div>
              
              <p className="text-sm text-slate-500 mb-6 leading-relaxed">
                Use os códigos abaixo no contrato. Eles serão substituídos automaticamente pelos dados reais.
              </p>

              <div className="space-y-3">
                {variables.map((v) => (
                  <div 
                    key={v.key} 
                    className="group flex flex-col p-4 bg-slate-50 hover:bg-emerald-50 border border-slate-100 hover:border-emerald-100 rounded-2xl transition-all cursor-pointer active:scale-95"
                    onClick={() => {
                      if (editMode === 'visual' && editorRef.current) {
                        editorRef.current.insertHTML(`<strong style="color: #10b981">${v.key}</strong>`);
                      } else {
                        navigator.clipboard.writeText(v.key);
                        alert(`Variável ${v.key} copiada!`);
                      }
                    }}
                  >
                    <code className="text-[13px] font-black text-emerald-600 mb-1 flex items-center justify-between">
                      {v.key}
                      <ChevronRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transform group-hover:translate-x-1 transition-all" />
                    </code>
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-tight">{v.desc}</span>
                  </div>
                ))}
              </div>
              
              <div className="mt-8 p-6 bg-slate-900 rounded-[1.5rem] border border-slate-800 text-white relative overflow-hidden">
                <div className="relative z-10">
                  <p className="text-xs font-black text-emerald-400 uppercase tracking-widest mb-2">Dica Pro</p>
                  <p className="text-xs text-slate-400 leading-relaxed font-bold">
                    Nosso editor aceita HTML puro. Você pode usar estilos CSS inline para deixar o contrato com a cara da sua escola.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
