-- ============================================================
-- Amei Cosméticos - Central de Catálogos
-- Schema SQL Completo para Supabase
-- ============================================================

-- Habilitar extensões necessárias
create extension if not exists "uuid-ossp";

-- ============================================================
-- 1. PROFILES (estende auth.users)
-- ============================================================
create table public.profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  role text not null default 'reseller' check (role in ('admin', 'reseller')),
  name text not null,
  whatsapp text,
  instagram text,
  avatar_url text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- Políticas RLS para profiles
create policy "Profiles são visíveis para usuários autenticados"
  on public.profiles for select
  to authenticated
  using (true);

create policy "Usuários podem editar seu próprio perfil"
  on public.profiles for update
  to authenticated
  using (id = auth.uid());

create policy "Admins podem inserir profiles"
  on public.profiles for insert
  to authenticated
  with check (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
    or id = auth.uid()
  );

create policy "Admins podem deletar profiles"
  on public.profiles for delete
  to authenticated
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );

-- Trigger para criar profile automaticamente no signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'name', new.email),
    coalesce(new.raw_user_meta_data ->> 'role', 'reseller')
  );
  return new;
end;
$$;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============================================================
-- 2. CATALOG_MODELS (modelos de catálogo)
-- ============================================================
create table public.catalog_models (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  banner_url text,
  logo_url text,
  theme_primary_color text not null default '#D4AF37',
  theme_secondary_color text not null default '#000000',
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.catalog_models enable row level security;

create policy "Modelos visíveis para todos"
  on public.catalog_models for select
  using (true);

create policy "Admins podem gerenciar modelos"
  on public.catalog_models for all
  to authenticated
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );

-- ============================================================
-- 3. CATEGORIES (categorias de produtos)
-- ============================================================
create table public.categories (
  id uuid primary key default uuid_generate_v4(),
  catalog_model_id uuid references public.catalog_models(id) on delete set null,
  name text not null,
  order_index integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.categories enable row level security;

create policy "Categorias visíveis para todos"
  on public.categories for select
  using (true);

create policy "Admins podem gerenciar categorias"
  on public.categories for all
  to authenticated
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );

-- ============================================================
-- 4. PRODUCTS (produtos)
-- ============================================================
create table public.products (
  id uuid primary key default uuid_generate_v4(),
  catalog_model_id uuid references public.catalog_models(id) on delete set null,
  category_id uuid references public.categories(id) on delete set null,
  name text not null,
  description text,
  image_url text,
  suggested_price numeric(10,2) not null default 0,
  is_featured boolean not null default false,
  is_active boolean not null default true,
  order_index integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.products enable row level security;

create policy "Produtos visíveis para todos"
  on public.products for select
  using (true);

create policy "Admins podem gerenciar produtos"
  on public.products for all
  to authenticated
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );

-- Índices para performance
create index idx_products_catalog_model on public.products(catalog_model_id);
create index idx_products_category on public.products(category_id);
create index idx_products_active on public.products(is_active);

-- ============================================================
-- 5. RESELLER_CATALOGS (catálogos personalizados)
-- ============================================================
create table public.reseller_catalogs (
  id uuid primary key default uuid_generate_v4(),
  reseller_id uuid references public.profiles(id) on delete cascade not null,
  catalog_model_id uuid references public.catalog_models(id) on delete set null,
  catalog_name text not null,
  slug text not null unique,
  custom_banner_url text,
  custom_logo_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.reseller_catalogs enable row level security;

create policy "Catálogos visíveis para todos (público)"
  on public.reseller_catalogs for select
  using (true);

create policy "Revendedores podem editar seus catálogos"
  on public.reseller_catalogs for update
  to authenticated
  using (reseller_id = auth.uid());

create policy "Admins podem gerenciar todos os catálogos"
  on public.reseller_catalogs for all
  to authenticated
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );

create index idx_reseller_catalogs_slug on public.reseller_catalogs(slug);
create index idx_reseller_catalogs_reseller on public.reseller_catalogs(reseller_id);

-- ============================================================
-- 6. RESELLER_PRODUCT_SETTINGS (preços customizados)
-- ============================================================
create table public.reseller_product_settings (
  id uuid primary key default uuid_generate_v4(),
  reseller_catalog_id uuid references public.reseller_catalogs(id) on delete cascade not null,
  product_id uuid references public.products(id) on delete cascade not null,
  custom_price numeric(10,2),
  is_hidden boolean not null default false,
  unique(reseller_catalog_id, product_id)
);

alter table public.reseller_product_settings enable row level security;

create policy "Settings visíveis para todos"
  on public.reseller_product_settings for select
  using (true);

create policy "Revendedores podem editar seus settings"
  on public.reseller_product_settings for all
  to authenticated
  using (
    exists (
      select 1 from public.reseller_catalogs
      where id = reseller_catalog_id and reseller_id = auth.uid()
    )
  );

create policy "Admins podem gerenciar todos os settings"
  on public.reseller_product_settings for all
  to authenticated
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );

-- ============================================================
-- 7. CAMPAIGNS (campanhas promocionais)
-- ============================================================
create table public.campaigns (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  banner_url text,
  start_date timestamptz not null,
  end_date timestamptz not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.campaigns enable row level security;

create policy "Campanhas visíveis para todos"
  on public.campaigns for select
  using (true);

create policy "Admins podem gerenciar campanhas"
  on public.campaigns for all
  to authenticated
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );

-- ============================================================
-- 8. CAMPAIGN_PRODUCTS (produtos de campanhas)
-- ============================================================
create table public.campaign_products (
  id uuid primary key default uuid_generate_v4(),
  campaign_id uuid references public.campaigns(id) on delete cascade not null,
  product_id uuid references public.products(id) on delete cascade not null,
  unique(campaign_id, product_id)
);

alter table public.campaign_products enable row level security;

create policy "Campaign products visíveis para todos"
  on public.campaign_products for select
  using (true);

create policy "Admins podem gerenciar campaign products"
  on public.campaign_products for all
  to authenticated
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );

-- ============================================================
-- 9. ORDERS (pedidos)
-- ============================================================
create table public.orders (
  id uuid primary key default uuid_generate_v4(),
  reseller_catalog_id uuid references public.reseller_catalogs(id) on delete set null,
  customer_name text not null,
  customer_phone text,
  customer_neighborhood text,
  observation text,
  status text not null default 'new' check (status in ('new', 'attended', 'finished')),
  total numeric(10,2) not null default 0,
  created_at timestamptz not null default now()
);

alter table public.orders enable row level security;

-- Pedidos podem ser criados por qualquer pessoa (catálogo público)
create policy "Qualquer pessoa pode criar pedidos"
  on public.orders for insert
  with check (true);

-- Pedidos visíveis para o revendedor dono e admins
create policy "Revendedores veem seus pedidos"
  on public.orders for select
  to authenticated
  using (
    exists (
      select 1 from public.reseller_catalogs
      where id = reseller_catalog_id and reseller_id = auth.uid()
    )
    or exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );

create policy "Revendedores e admins podem atualizar pedidos"
  on public.orders for update
  to authenticated
  using (
    exists (
      select 1 from public.reseller_catalogs
      where id = reseller_catalog_id and reseller_id = auth.uid()
    )
    or exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );

create index idx_orders_reseller_catalog on public.orders(reseller_catalog_id);
create index idx_orders_status on public.orders(status);
create index idx_orders_created on public.orders(created_at desc);

-- ============================================================
-- 10. ORDER_ITEMS (itens dos pedidos)
-- ============================================================
create table public.order_items (
  id uuid primary key default uuid_generate_v4(),
  order_id uuid references public.orders(id) on delete cascade not null,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  quantity integer not null default 1,
  unit_price numeric(10,2) not null
);

alter table public.order_items enable row level security;

-- Itens podem ser criados junto com o pedido
create policy "Qualquer pessoa pode criar order items"
  on public.order_items for insert
  with check (true);

create policy "Order items visíveis para donos e admins"
  on public.order_items for select
  to authenticated
  using (
    exists (
      select 1 from public.orders o
      join public.reseller_catalogs rc on rc.id = o.reseller_catalog_id
      where o.id = order_id and (rc.reseller_id = auth.uid()
        or exists (
          select 1 from public.profiles
          where id = auth.uid() and role = 'admin'
        ))
    )
  );

-- ============================================================
-- IMPORTANTE: Criando o usuário admin inicial
-- ============================================================
-- Após rodar este schema, crie um usuário pelo painel do Supabase:
-- 1. Vá em Authentication > Users > Add User
-- 2. Email: othonsantanaoficial@gmail.com  Senha: rh336699
-- 3. Depois rode o SQL abaixo para promover a admin:
--
-- UPDATE public.profiles
-- SET role = 'admin', name = 'Administrador'
-- WHERE id = (SELECT id FROM auth.users WHERE email = 'othonsantanaoficial@gmail.com');
