# Instruções para Deploy no Cloudflare Pages

O projeto foi preparado para ser compatível com o **Edge Runtime** do Cloudflare. Siga os passos abaixo para realizar o deploy:

## 1. Configurações no Dashboard do Cloudflare
Ao criar um novo projeto no Cloudflare Pages vinculado ao seu GitHub:

- **Framework Preset**: `Next.js`
- **Build command**: `npm run build:cf` ou `next build`
- **Build output directory**: `.next`
- **Node.js Version**: Recomendado `20.x` ou superior.

## 2. Variáveis de Ambiente (Environment Variables)
No menu **Settings > Environment variables**, adicione:
- `NEXT_PUBLIC_SUPABASE_URL`: Sua URL do Supabase.
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Sua chave anon do Supabase.
- `JWT_SECRET`: Uma chave secreta longa e aleatória para as sessões.
- `NEXT_PUBLIC_ADMIN_EMAIL`: E-mail do Super Admin.
- `NEXT_PUBLIC_ADMIN_PASSWORD`: Senha do Super Admin.

## 3. Informações Técnicas
- Todas as rotas de API (`app/api/*`) foram configuradas com `export const runtime = 'edge'`.
- O uso de `bcryptjs` garante compatibilidade total com o Edge Runtime (diferente da biblioteca `bcrypt` nativa).
- O gerenciamento de sessões utiliza a biblioteca `jose`, focada em performance e Web Crypto API.
