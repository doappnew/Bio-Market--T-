-- Photos réelles des machines (appliquée sur biomarket-test le 2026-12-19). Idempotente pour les mises à jour d'images.
create temporary table pm (name text, url text, pos int);
insert into pm values
 ('Motoculteur diesel 12 CV','/photos/motoculteur-1.jpg',0),('Motoculteur diesel 12 CV','/photos/motoculteur-2.jpg',1),
 ('Mini-tracteur 25 CV','/photos/mini-tracteur.jpg',0),('Charrue à disques','/photos/charrue-tracteur.jpg',0),
 ('Semoir à maïs 4 rangs','/photos/semoir-4-rangs.jpg',0),('Planteuse de manioc','/photos/planteuse.jpg',0),
 ('Pompe d''irrigation thermique 3 pouces','/photos/pompe-thermique.jpg',0),
 ('Kit d''irrigation goutte à goutte (1 ha)','/photos/kit-goutte-1.jpg',0),('Kit d''irrigation goutte à goutte (1 ha)','/photos/kit-goutte-2.jpg',1),
 ('Atomiseur motorisé','/photos/atomiseur.jpg',0),('Décortiqueuse à riz','/photos/moulin-decortiqueuse.jpg',0),
 ('Égrenoir à maïs','/photos/egrenoir.jpg',0),('Séchoir solaire','/photos/sechoir-1.jpg',0),('Séchoir solaire','/photos/sechoir-2.jpg',1),
 ('Lot d''outils agricoles (houe, bêche, machette)','/photos/houe.jpg',0),('Brouette renforcée','/photos/brouette.jpg',0);
update product_images pi set url = pm.url from pm join products p on p.name = pm.name and p.seller_id is null where pi.product_id = p.id and pi.position = pm.pos;
insert into product_images (product_id, url, position) select p.id, pm.url, pm.pos from pm join products p on p.name = pm.name and p.seller_id is null
 where pm.pos > 0 and not exists (select 1 from product_images x where x.product_id = p.id and x.position = pm.pos);
-- Nouveaux produits : Charrue réversible 5 socs, Batteuse polyvalente (voir l'historique des migrations Supabase).
