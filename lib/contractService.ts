import { supabase } from './supabase';

export interface ContractTemplate {
  id: string;
  autoescola_id: string;
  nome_modelo: string;
  conteudo_html: string;
  tipo: 'CONTRATO' | 'RESCISAO' | 'PROCURACAO';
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

export const DEFAULT_RESCISAO_TEMPLATE = `
<h1 style="text-align: center; color: #ef4444;">TERMO DE RESCISÃO DE CONTRATO</h1>
<p style="text-align: center; color: #666;">PLATAFORMA AUTODRIVE - GESTÃO DE AUTOESCOLAS</p>

<p>Pelo presente instrumento, as partes <strong>{{nome_autoescola}}</strong>, inscrita no CNPJ {{cnpj_autoescola}}, e <strong>{{nome_aluno}}</strong>, inscrito(a) no CPF {{cpf}}, resolvem de comum acordo rescindir o contrato de prestação de serviços anteriormente firmado.</p>

<p>O(A) CONTRATANTE declara ter ciência de que a rescisão implica no cancelamento de todos os serviços e trâmites em andamento para a obtenção da CNH na categoria <strong>{{categoria_cnh}}</strong>.</p>

<p>As partes dão entre si plena, geral e irrevogável quitação de todos os direitos e obrigações decorrentes do contrato ora rescindido, nada mais tendo a reclamar uma da outra, a qualquer título e em qualquer tempo.</p>

<p style="text-align: right; margin-top: 50px;">{{data_contrato}}</p>

<table style="width: 100%; margin-top: 100px; border-collapse: collapse;">
  <tr>
    <td style="width: 45%; border-top: 1px solid #000; text-align: center; padding-top: 10px;">
      <p style="margin: 0; font-size: 14px;"><strong>{{nome_autoescola}}</strong></p>
    </td>
    <td style="width: 10%;"></td>
    <td style="width: 45%; border-top: 1px solid #000; text-align: center; padding-top: 10px;">
      <p style="margin: 0; font-size: 14px;"><strong>{{nome_aluno}}</strong></p>
    </td>
  </tr>
</table>
`;

export const DEFAULT_PROCURACAO_TEMPLATE = `
<h1 style="text-align: center; color: #334155;">PROCURAÇÃO</h1>
<p style="text-align: center; color: #666;">PLATAFORMA AUTODRIVE - GESTÃO DE AUTOESCOLAS</p>

<p><strong>OUTORGANTE:</strong> {{nome_aluno}}, residente e domiciliado(a) em {{endereco}}, portador(a) do CPF {{cpf}} e RG {{rg}}.</p>

<p><strong>OUTORGADO:</strong> {{nome_autoescola}}, pessoa jurídica de direito privado, inscrita no CNPJ sob o nº {{cnpj_autoescola}}, com sede em {{endereco_autoescola}}.</p>

<p><strong>PODERES:</strong> Pelo presente instrumento, o(a) outorgante nomeia e constitui o outorgado seu bastante procurador para o fim especial de representá-lo(a) junto ao órgão executivo de trânsito (DETRAN) e demais órgãos públicos, podendo praticar todos os atos necessários para os trâmites relativos ao processo de habilitação na categoria <strong>{{categoria_cnh}}</strong>.</p>

<p style="text-align: right; margin-top: 50px;">{{data_contrato}}</p>

<p style="text-align: center; margin-top: 100px;">
  _________________________________________________<br>
  <strong>{{nome_aluno}}</strong>
</p>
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
  }
];

export const ContractService = {
  async getTemplate(autoescolaId: string, tipo: string = 'CONTRATO'): Promise<ContractTemplate | null> {
    const { data, error } = await supabase
      .from('contract_templates')
      .select('*')
      .eq('autoescola_id', autoescolaId)
      .eq('tipo', tipo)
      .maybeSingle();

    if (error) throw error;
    return data;
  },

  async saveTemplate(autoescolaId: string, content: string, tipo: string = 'CONTRATO'): Promise<void> {
    const { error } = await supabase
      .from('contract_templates')
      .upsert({
        autoescola_id: autoescolaId,
        conteudo_html: content,
        tipo: tipo,
        nome_modelo: tipo === 'CONTRATO' ? 'Contrato padrão' : tipo === 'RESCISAO' ? 'Termo de Rescisão' : 'Procuração',
        data_atualizacao: new Date().toISOString()
      }, { onConflict: 'autoescola_id,tipo' });

    if (error) throw error;
  },

  async resetTemplate(autoescolaId: string, tipo: string = 'CONTRATO'): Promise<void> {
    const { error } = await supabase
      .from('contract_templates')
      .delete()
      .eq('autoescola_id', autoescolaId)
      .eq('tipo', tipo);

    if (error) throw error;
  },

  generateContractHtml(template: string, data: Record<string, string>): string {
    let html = template;
    // Embrulha em um container para estilo padrão no PDF
    html = `<div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 800px; margin: 0 auto; padding: 40px;">${html}</div>`;
    
    Object.entries(data).forEach(([key, value]) => {
      const placeholder = `{{${key}}}`;
      html = html.split(placeholder).join(value || '_________');
    });
    return html;
  }
};
