alter table public.briefings add column if not exists servicos text[] not null default '{}'::text[];
alter table public.briefings add constraint briefings_servicos_validos check (servicos <@ array['site','marca','redes']::text[]);
update public.briefings set servicos = array[servico] where servico is not null and servicos = '{}';
comment on column public.briefings.servicos is 'Todos os serviços escolhidos (o campo servico guarda o primeiro, por compatibilidade).';
