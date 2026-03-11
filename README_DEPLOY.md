# Instruções para Deploy no Cloudflare Pages

O projeto foi preparado para ser compatível com o **Edge Runtime** do Cloudflare. Siga os passos abaixo para realizar o deploy:

## 1. Configurações no Dashboard do Cloudflare
Ao criar um novo projeto no Cloudflare Pages vinculado ao seu GitHub:

- **Framework Preset**: `Next.js`
- **Build command**: `npm run build` ou `npx opennextjs-cloudflare build`
- **Build output directory**: `.next` ou `.open-next` (O Cloudflare agora usa OpenNext automaticamente)
- **Node.js Version**: Recomendado `20.x` ou superior.

## 2. Variáveis de Ambiente (Environment Variables)
No menu **Settings > Environment variables**, adicione:
- `NEXT_PUBLIC_SUPABASE_URL`: Sua URL do Supabase.
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Sua chave anon do Supabase.
- `JWT_SECRET`: Uma chave secreta longa e aleatória para as sessões.
- `NEXT_PUBLIC_ADMIN_EMAIL`: E-mail do Super Admin.
- `NEXT_PUBLIC_ADMIN_PASSWORD`: Senha do Super Admin.

## 3. Informações Técnicas
- O projeto agora utiliza o **@opennextjs/cloudflare**, que é o novo padrão para rodar Next.js no Cloudflare.
- O uso de `export const runtime = 'edge'` foi removido das rotas de API, pois o OpenNext lida com isso automaticamente através da flag `nodejs_compat`.
- A compatibilidade com Node.js está ativada no arquivo `wrangler.jsonc`.
