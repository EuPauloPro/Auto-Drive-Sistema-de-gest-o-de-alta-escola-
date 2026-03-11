# Instruções para Deploy na Vercel

O projeto foi configurado para subir na **Vercel** usando as configurações padrão do Next.js.

## 1. Configurações no Dashboard da Vercel
Ao importar seu repositório do GitHub na Vercel:

- **Framework Preset**: `Next.js` (é automático)
- **Build Command**: `next build`
- **Output Directory**: `.next`
- **Install Command**: `npm install`

## 2. Variáveis de Ambiente (Environment Variables)
No painel do seu projeto na Vercel, acesse **Settings > Environment Variables** e adicione:

| Key | Value |
| :--- | :--- |
| `NEXT_PUBLIC_SUPABASE_URL` | `https://rdiquxdxryzuozkpfadu.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `sb_publishable_kXUMOttGx69mPl5or3THkg_LIJvZCHn` |
| `NEXT_PUBLIC_ADMIN_EMAIL` | `contatosnuky@gmail.com` |
| `NEXT_PUBLIC_ADMIN_PASSWORD` | `21121940` |
| `JWT_SECRET` | `4a8f9b2c7e1d0f3a6b5c8d9e2f1a0b3c4d5e6f7` |

## 3. Informações Técnicas
- As rotas voltaram a usar o **Node.js Runtime** padrão, que é mais robusto na Vercel por não ter limites de tamanho ou APIs restritas.
- O arquivo `next.config.ts` foi otimizado com `output: 'standalone'`.
