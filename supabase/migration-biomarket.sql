-- BIOMARKET — rayons (vivriers, bio, engrais, machines), location de machines, Esplanade (mise en avant).
-- Idempotent. RLS activé, sans policy (backend uniquement). À appliquer après schema.sql et migration-vivriers.sql.

-- ===== Rayons =====
alter table categories add column if not exists section text not null default 'vivriers';
alter table categories drop constraint if exists categories_section_check;
alter table categories add constraint categories_section_check check (section in ('vivriers','bio','engrais','machines'));

-- ===== Produits : vente / location, fiche technique, label bio, mise en avant =====
alter table products add column if not exists listing text not null default 'vente';
alter table products drop constraint if exists products_listing_check;
alter table products add constraint products_listing_check check (listing in ('vente','location','les_deux'));
alter table products add column if not exists rent_price_pi numeric(18,7) check (rent_price_pi is null or rent_price_pi > 0); -- prix par jour
alter table products add column if not exists rent_deposit_pi numeric(18,7) check (rent_deposit_pi is null or rent_deposit_pi >= 0);
alter table products add column if not exists specs text;
alter table products add column if not exists certification text;
alter table products add column if not exists featured boolean not null default false;
create index if not exists idx_products_featured on products(featured) where featured and active;

-- ===== Demandes de location de machines =====
create table if not exists rental_requests (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products(id) on delete cascade,
  seller_id uuid references sellers(id) on delete set null,
  user_id uuid not null references users(id) on delete cascade,
  start_date date not null,
  days int not null check (days between 1 and 90),
  place text not null,
  phone text,
  note text,
  daily_price_pi numeric(18,7) not null,
  estimate_pi numeric(18,7) not null,
  quote_pi numeric(18,7),
  seller_note text,
  status text not null default 'demandee' check (status in ('demandee','devis_envoye','acceptee','refusee','annulee','terminee')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_rentals_user on rental_requests(user_id, created_at desc);
create index if not exists idx_rentals_seller on rental_requests(seller_id, created_at desc);
alter table rental_requests enable row level security;

-- ===== Catégories BioMarket =====
update categories set section = 'vivriers' where section is null;
insert into categories (name, slug, icon, position, section) values
 ('Fruits et légumes bio','bio-fruits-legumes','🥕',20,'bio'),
 ('Céréales, farines et tubercules bio','bio-cereales','🌾',21,'bio'),
 ('Huiles, miels et produits de la ruche','bio-huiles-miels','🍯',22,'bio'),
 ('Épices, plantes et tisanes bio','bio-epices-plantes','🌿',23,'bio'),
 ('Semences et plants bio','bio-semences','🌱',24,'bio'),
 ('Engrais organiques et compost','engrais-organiques','🪱',30,'engrais'),
 ('Biofertilisants et stimulants','engrais-biofertilisants','🧪',31,'engrais'),
 ('Biopesticides et répulsifs naturels','engrais-biopesticides','🐞',32,'engrais'),
 ('Amendements, paillage et substrats','engrais-amendements','🪵',33,'engrais'),
 ('Tracteurs et motoculteurs','machines-tracteurs','🚜',40,'machines'),
 ('Semoirs, planteuses et outils de travail du sol','machines-semis','🌽',41,'machines'),
 ('Irrigation et pompes','machines-irrigation','💧',42,'machines'),
 ('Pulvérisateurs et traitement','machines-pulverisation','🧴',43,'machines'),
 ('Récolte, séchage et transformation','machines-transformation','⚙️',44,'machines'),
 ('Petit outillage agricole','machines-outillage','🛠️',45,'machines')
on conflict (slug) do nothing;
