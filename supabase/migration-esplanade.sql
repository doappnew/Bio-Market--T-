-- Esplanade : publications marketing (accroches, pensées, promos) + photos réelles + nouvelles machines
create table if not exists marketing_posts (
  id uuid primary key default gen_random_uuid(),
  kind text not null default 'accroche' check (kind in ('accroche','pensee','promo')),
  title text not null,
  body text,
  image_url text,
  link text,
  position int not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
alter table marketing_posts enable row level security;

insert into marketing_posts (kind, title, body, image_url, link, position)
select * from (values
 ('accroche','Du champ à votre porte','Vivriers frais, produits bio, engrais naturels et machines : tout l''agricole au même endroit.','/photos/esplanade-arbre.jpg','/categories',1),
 ('accroche','Le bio, ça commence par la terre','Nourrissez votre sol avec du compost et des engrais biologiques.','/photos/engrais-gant.jpg','/categories?s=engrais',2),
 ('accroche','Louez la puissance, gardez vos économies','Tracteurs et outils de travail du sol à la journée : demandez un devis.','/photos/machines-flotte.jpg','/categories?s=machines&l=location',3),
 ('accroche','Le marché frais, sans quitter votre champ','Tomates, igname, légumes et condiments livrés chez vous.','/photos/marche-2.jpg','/categories?s=vivriers',4),
 ('pensee','La terre rend toujours ce qu''on lui donne.',null,null,null,5),
 ('pensee','Un sol vivant, c''est une récolte qui dure.',null,null,null,6),
 ('pensee','Semez aujourd''hui : vos enfants mangeront demain.',null,null,null,7),
 ('pensee','Le bon outil au bon moment fait gagner toute une saison.',null,null,null,8),
 ('promo','Panier bio de la semaine','Légumes de saison, directement des producteurs.','/photos/bio-panier.jpg','/categories?s=bio',9)
) as v(kind,title,body,image_url,link,position)
where not exists (select 1 from marketing_posts);

-- Photos réelles
create temporary table photo_map (name text, url text);
insert into photo_map values
 ('Compost organique','/photos/engrais-gant.jpg'),
 ('Fumier de volaille composté','/photos/engrais-fumier-main.jpg'),
 ('Fumier de bovin composté','/photos/engrais-gant.jpg'),
 ('Tracteur 50 CV','/photos/tracteur-dechaumeur.jpg');
update product_images pi set url = m.url
from photo_map m join products p on p.name = m.name and p.seller_id is null
where pi.product_id = p.id and pi.position = 0;

-- Nouvelles machines (vente et location, prix de test)
with src(name, cat, listing, descr, specs, feat, img) as (values
 ('Rotavator 3 points','machines-tracteurs','les_deux','Fraise rotative à atteler au tracteur : ameublit et prépare la terre en un passage.','Attelage 3 points · largeur de travail 1,5 à 2 m · prise de force',true,'/photos/rotavator.jpg'),
 ('Pulvériseur à disques','machines-tracteurs','les_deux','Disques pour casser les mottes et préparer le sol avant semis.','Attelage 3 points · disques dentés ou lisses · réglage de l''angle',false,'/photos/pulveriseur-disques.jpg'),
 ('Cultivateur à dents','machines-tracteurs','les_deux','Dents ressort pour désherber et aérer la terre entre les rangs.','Attelage 3 points · 7 dents ressort · profondeur réglable',false,'/photos/cultivateur-dents.jpg'),
 ('Cultivateur à rouleaux','machines-tracteurs','location','Prépare le lit de semence et rappuie le sol après le travail.','Grande largeur · rouleau packer · à atteler au tracteur',false,'/photos/cultivateur-rouleaux.jpg'),
 ('Semoir de précision tracté','machines-semis','location','Semoir multirangs pour semer maïs ou autres cultures en lignes régulières.','Multirangs · distribution de précision · à atteler au tracteur',true,'/photos/semoir-precision.jpg')
), ins as (
  insert into products (category_id, name, description, price_pi, unit, min_qty, step_qty, active, sale_mode, pricing_mode, available, listing, rent_price_pi, rent_deposit_pi, specs, featured)
  select (select id from categories where slug = s.cat), s.name, s.descr, 0.1, 'piece', 1, 1, true, 'piece', 'fixe', true, s.listing,
         0.1, 0.2, s.specs, s.feat
  from src s where not exists (select 1 from products p where p.name = s.name and p.seller_id is null)
  returning id, name
), img as (
  insert into product_images (product_id, url, position) select i.id, s.img, 0 from ins i join src s on s.name = i.name
), inv as (
  insert into inventory (product_id, stock) select i.id, 5 from ins i
)
insert into price_history (product_id, price_pi, reason) select id, 0.1, 'prix initial' from ins;
