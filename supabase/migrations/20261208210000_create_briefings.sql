-- Briefing do cliente (moveai.tech/briefing). Acesso só pela Edge Function "briefing" (service_role).
-- Aplicada no projeto mcmsebonteugcunfrwze em 08/12/2026.
create table public.briefings (
  id uuid primary key default gen_random_uuid(),
  protocolo text not null unique,
  criado_em timestamptz not null default now(),
  servico text check (servico in ('site','marca','redes')),
  servico_origem text not null default 'nenhum' check (servico_origem in ('link','escolha','nenhum')),
  empresa text not null check (char_length(empresa) between 2 and 160),
  whatsapp text not null check (whatsapp ~ '^[0-9]{10,11}$'),
  respostas jsonb not null default '{}'::jsonb,
  versao_formulario smallint not null default 1,
  anexos jsonb not null default '[]'::jsonb,
  status text not null default 'novo' check (status in ('novo','lido','em_projeto','arquivado')),
  aviso_enviado_em timestamptz,
  aviso_erro text,
  central_item_id uuid,
  ip_hash text,
  apagar_em date not null default (current_date + interval '18 months')
);
comment on table public.briefings is 'Briefings enviados por clientes em /briefing. Gravação e leitura só pela Edge Function briefing. central_item_id fica nulo até existir a integração com a Central Move.';
create index briefings_ip_hora on public.briefings (ip_hash, criado_em desc);
create index briefings_whats on public.briefings (whatsapp, criado_em desc);
alter table public.briefings enable row level security;
revoke all on public.briefings from anon, authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('briefings', 'briefings', false, 10485760, array['image/png','image/jpeg','image/webp','image/svg+xml','application/pdf'])
on conflict (id) do nothing;
