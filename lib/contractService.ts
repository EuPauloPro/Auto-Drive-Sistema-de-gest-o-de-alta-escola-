import { supabase } from './supabase';

export interface ContractTemplate {
  id: string;
  autoescola_id: string;
  nome_modelo: string;
  conteudo_html: string;
  ativo: boolean;
  data_criacao?: string;
  data_atualizacao?: string;
}

export const DEFAULT_CONTRACT_TEMPLATE = `
<h1 style="text-align: center; color: #10b981;">CONTRATO DE PRESTAÇÃO DE SERVIÇOS</h1>
<p style="text-align: center; color: #666;">PLATAFORMA AUTODRIVE - GESTÃO DE AUTOESCOLAS</p>

<h3>1. IDENTIFICAÇÃO DAS PARTES</h3>
<p><strong>CONTRATADA:</strong> {{nome_autoescola}}, inscrita no CNPJ sob o nº {{cnpj_autoescola}}, com sede em {{endereco_autoescola}}.</p>
<p><strong>CONTRATANTE:</strong> {{nome_aluno}}, inscrito(a) no CPF sob o nº {{cpf}} e RG {{rg}}, residente em {{endereco}}.</p>

<h3>2. DO OBJETO</h3>
<p>O presente contrato tem como objeto a prestação de serviços de ensino para obtenção de CNH na categoria <strong>{{categoria_cnh}}</strong>.</p>

<h3>3. DO VALOR E PAGAMENTO</h3>
<p>Pelo serviço contratado, o(a) CONTRATANTE pagará à CONTRATADA o valor total de <strong>R$ {{valor_curso}}</strong>, conforme condições acordadas no momento da matrícula.</p>

<p style="text-align: right; margin-top: 50px;">{{data_contrato}}</p>

<table style="width: 100%; margin-top: 100px; border-collapse: collapse;">
  <tr>
    <td style="width: 45%; border-top: 1px solid #000; text-align: center; padding-top: 10px;">
      <p style="margin: 0; font-size: 14px;"><strong>{{nome_autoescola}}</strong></p>
      <p style="margin: 0; font-size: 12px;">CONTRATADA</p>
    </td>
    <td style="width: 10%;"></td>
    <td style="width: 45%; border-top: 1px solid #000; text-align: center; padding-top: 10px;">
      <p style="margin: 0; font-size: 14px;"><strong>{{nome_aluno}}</strong></p>
      <p style="margin: 0; font-size: 12px;">CONTRATANTE</p>
    </td>
  </tr>
</table>
`;

export const CONTRACT_PRESETS = [
  {
    id: 'padrao',
    nome: 'Contrato Padrão Completo',
    html: DEFAULT_CONTRACT_TEMPLATE
  },
  {
    id: 'simplificado',
    nome: 'Recibo / Termo Simplificado',
    html: `
      <h2 style="text-align: center; color: #333;">RECIBO E TERMO DE COMPROMISSO</h2>
      <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;">
      <p>Recebemos de <strong>{{nome_aluno}}</strong>, CPF <strong>{{cpf}}</strong>, a importância de <strong>R$ {{valor_curso}}</strong> referente à matrícula para o curso de habilitação na categoria <strong>{{categoria_cnh}}</strong>.</p>
      <p>A <strong>{{nome_autoescola}}</strong> se compromete a iniciar os trâmites legais assim que a documentação for validada pelo órgão competente.</p>
      <p style="margin-top: 50px;">Local/Data: {{data_contrato}}</p>
      <br><br>
      <p style="text-align: center;">_________________________________________________<br>Assinatura do Responsável</p>
    `
  },
  {
    id: 'renovacao',
    nome: 'Termo de Renovação / Aditivo',
    html: `
      <h2 style="text-align: center; color: #10b981;">ADITIVO CONTRATUAL - RENOVAÇÃO</h2>
      <p>Pelo presente instrumento, o(a) CONTRATANTE <strong>{{nome_aluno}}</strong> e a CONTRATADA <strong>{{nome_autoescola}}</strong> acordam em prorrogar o prazo de prestação de serviços por mais 12 meses.</p>
      <p>Fica acordado o valor de taxa de renovação de <strong>R$ {{valor_curso}}</strong>, mantendo-se as demais cláusulas do contrato original.</p>
      <p style="text-align: right; margin-top: 50px;">{{data_contrato}}</p>
      <br><br>
      <p style="text-align: center;">__________________________ &nbsp;&nbsp;&nbsp;&nbsp; __________________________</p>
      <p style="text-align: center;">Assinatura Contratada &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; Assinatura Contratante</p>
    `
  }
];

export const ContractService = {
  async getTemplate(autoescolaId: string): Promise<ContractTemplate | null> {
    const { data, error } = await supabase
      .from('contract_templates')
      .select('*')
      .eq('autoescola_id', autoescolaId)
      .maybeSingle();

    if (error) throw error;
    return data;
  },

  async saveTemplate(autoescolaId: string, content: string): Promise<void> {
    const { error } = await supabase
      .from('contract_templates')
      .upsert({
        autoescola_id: autoescolaId,
        conteudo_html: content,
        data_atualizacao: new Date().toISOString()
      }, { onConflict: 'autoescola_id' });

    if (error) throw error;
  },

  async resetTemplate(autoescolaId: string): Promise<void> {
    const { error } = await supabase
      .from('contract_templates')
      .delete()
      .eq('autoescola_id', autoescolaId);

    if (error) throw error;
  },

  generateContractHtml(template: string, data: Record<string, string>): string {
    let html = template;
    // Embrulha em um container para estilo padrão no PDF
    html = `<div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 800px; margin: 0 auto; padding: 40px;">${html}</div>`;
    
    Object.entries(data).forEach(([key, value]) => {
      // Procura pelo placeholder mesmo que tenha tags HTML dentro (ex: strong ou cores)
      // Usamos uma estratégia de substituição de texto simples no HTML final
      const placeholder = `{{${key}}}`;
      html = html.split(placeholder).join(value || '_________');
    });
    return html;
  }
};
