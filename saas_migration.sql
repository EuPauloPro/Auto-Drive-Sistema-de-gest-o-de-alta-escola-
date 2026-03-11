-- ==============================================================================
-- MIGRAÇÃO PARA ARQUITETURA MULTI-TENANT (SaaS)
-- ==============================================================================

-- 1. Criação das Tabelas de Estrutura SaaS

CREATE TABLE IF NOT EXISTS public.planos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome TEXT NOT NULL,
  limite_alunos INTEGER NOT NULL DEFAULT 100,
  limite_usuarios INTEGER NOT NULL DEFAULT 5,
  preco_mensal NUMERIC(10,2) NOT NULL DEFAULT 0.00,
  recursos_habilitados JSONB DEFAULT '{}'::jsonb
);

CREATE TABLE IF NOT EXISTS public.autoescolas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome TEXT NOT NULL,
  cnpj TEXT UNIQUE NOT NULL,
  telefone TEXT,
  email TEXT NOT NULL,
  endereco TEXT,
  plano_id UUID REFERENCES public.planos(id),
  status TEXT DEFAULT 'Ativo', -- 'Ativo', 'Suspenso', 'Cancelado'
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.usuarios (
  id UUID PRIMARY KEY, -- Será vinculado ao auth.users do Supabase se usar Supabase Auth, ou ID próprio
  nome TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  senha_hash TEXT NOT NULL, -- Usado caso a autenticação seja customizada, remover se usar Supabase Auth puro
  role TEXT NOT NULL DEFAULT 'FUNCIONARIO', -- 'SUPER_ADMIN', 'ADMIN_AUTOESCOLA', 'FUNCIONARIO'
  autoescola_id UUID REFERENCES public.autoescolas(id),
  status TEXT DEFAULT 'Ativo',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Inserção de Dados Iniciais Padrão (Fallback para dados legados)

INSERT INTO public.planos (id, nome, limite_alunos, limite_usuarios) 
VALUES ('11111111-1111-1111-1111-111111111111'::uuid, 'Plano Ilimitado Legacy', 999999, 999999)
ON CONFLICT DO NOTHING;

INSERT INTO public.autoescolas (id, nome, cnpj, email, plano_id) 
VALUES ('00000000-0000-0000-0000-000000000000'::uuid, 'Autoescola Principal (Legado)', '00.000.000/0000-00', 'admin@autoescola.com', '11111111-1111-1111-1111-111111111111'::uuid)
ON CONFLICT DO NOTHING;

-- Conta Super Admin
INSERT INTO public.usuarios (id, nome, email, senha_hash, role)
VALUES (gen_random_uuid(), 'Super Admin', 'contatosnuky@gmail.com', '$2b$10$Yd0cIG2pAxrMmH4OuBJUMOFaof.L7XBjHxvumDMMsRTtSzMHMkT92', 'SUPER_ADMIN')
ON CONFLICT (email) DO NOTHING;

-- Conta Admin Local
INSERT INTO public.usuarios (id, nome, email, senha_hash, role, autoescola_id)
VALUES (gen_random_uuid(), 'Admin Principal', 'admin@autoescola.com', '$2b$10$Yd0cIG2pAxrMmH4OuBJUMOFaof.L7XBjHxvumDMMsRTtSzMHMkT92', 'ADMIN_AUTOESCOLA', '00000000-0000-0000-0000-000000000000'::uuid)
ON CONFLICT (email) DO NOTHING;


-- 3. Alteração das Tabelas Operacionais (Adição de autoescola_id)

-- Alunos
ALTER TABLE public.alunos ADD COLUMN IF NOT EXISTS autoescola_id UUID REFERENCES public.autoescolas(id) DEFAULT '00000000-0000-0000-0000-000000000000'::uuid;
CREATE INDEX IF NOT EXISTS idx_alunos_autoescola_id ON public.alunos(autoescola_id);

-- Movimentações
ALTER TABLE public.movimentacoes ADD COLUMN IF NOT EXISTS autoescola_id UUID REFERENCES public.autoescolas(id) DEFAULT '00000000-0000-0000-0000-000000000000'::uuid;
CREATE INDEX IF NOT EXISTS idx_movimentacoes_autoescola_id ON public.movimentacoes(autoescola_id);

-- Parcelas
ALTER TABLE public.parcelas ADD COLUMN IF NOT EXISTS autoescola_id UUID REFERENCES public.autoescolas(id) DEFAULT '00000000-0000-0000-0000-000000000000'::uuid;
CREATE INDEX IF NOT EXISTS idx_parcelas_autoescola_id ON public.parcelas(autoescola_id);

-- Formas de Pagamento
ALTER TABLE public.formas_pagamento ADD COLUMN IF NOT EXISTS autoescola_id UUID REFERENCES public.autoescolas(id) DEFAULT '00000000-0000-0000-0000-000000000000'::uuid;
CREATE INDEX IF NOT EXISTS idx_formas_pagamento_autoescola_id ON public.formas_pagamento(autoescola_id);

-- Instrutores (Se existir)
DO $$ 
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'instrutores') THEN
        ALTER TABLE public.instrutores ADD COLUMN IF NOT EXISTS autoescola_id UUID REFERENCES public.autoescolas(id) DEFAULT '00000000-0000-0000-0000-000000000000'::uuid;
        CREATE INDEX IF NOT EXISTS idx_instrutores_autoescola_id ON public.instrutores(autoescola_id);
    END IF;
END $$;

-- Veículos (Se existir)
DO $$ 
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'veiculos') THEN
        ALTER TABLE public.veiculos ADD COLUMN IF NOT EXISTS autoescola_id UUID REFERENCES public.autoescolas(id) DEFAULT '00000000-0000-0000-0000-000000000000'::uuid;
        CREATE INDEX IF NOT EXISTS idx_veiculos_autoescola_id ON public.veiculos(autoescola_id);
    END IF;
END $$;


-- 4. ROW LEVEL SECURITY (RLS) - Exemplo opcional se implementado no Supabase Server
-- (Isso seria ativado posteriormente em conjunto com o auth.uid() do Supabase, mas no frontend vamos implementar filtragem nas consultas via middleware e policy).

-- ALTER TABLE public.alunos ENABLE ROW LEVEL SECURITY;
-- CREATE POLICY "Tenant Isolation Layer for Alunos" ON public.alunos 
-- FOR ALL USING (autoescola_id = (SELECT autoescola_id FROM public.usuarios WHERE email = get_current_user_email())); -- Simplificação conceitual

SELECT 'Migração estrutural do SaaS concluída com sucesso!' as status;
