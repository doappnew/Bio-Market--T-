# BioMarket — Du champ à votre porte

Marketplace agricole payée 100 % en Pi (SDK + Platform API officiels). Version **Testnet** (prix fictifs de 0,1 π).

## Rayons
- **Produits vivriers** : igname, tomates, gari, huile, poisson fumé… (modes de vente, conditionnements, poids variable)
- **Produits biologiques** : fruits et légumes, céréales, huiles et miels, épices et plantes, semences
- **Engrais biologiques** : compost, biofertilisants, biopesticides naturels, amendements et substrats
- **Machines agricoles** : tracteurs, irrigation, pulvérisation, transformation, outillage — **à acheter ou à louer**
- **Esplanade** : la vitrine de l'application (à la une, promotions, machines à louer, nouveautés par rayon, boutiques)

## Location de machines
Le client envoie dates, durée et lieu. Le serveur lit le prix par jour du produit et calcule l'estimation. Le vendeur répond par un devis,
le client l'accepte ou le refuse. Le règlement de la location se convient avec le vendeur (paiement Pi de la location : étape suivante).

## Structure
- `client/` React + Vite, mobile-first (Pi Browser)
- `server/` Express : auth Pi, catalogue, commandes, paiements, locations, vendeur, admin
- `supabase/` base PostgreSQL (RLS activé, accès backend uniquement)

## Mise en route
1. Supabase : nouveau projet. Exécuter dans l'ordre : `schema.sql`, `migration-vivriers.sql`, `migration-notifications.sql`,
   `migration-test-receive.sql`, `migration-biomarket.sql`, puis `seed-catalogue.sql`.
2. Render : Web Service depuis ce dépôt. Variables : `PI_API_KEY`, `PI_VALIDATION_KEY` (clé de vérification du domaine),
   `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` (ou `SUPABASE_SERVICE_KEY`), `JWT_SECRET`, `ADMIN_PI_USERNAME`, `NODE_VERSION=22`.
3. Pi Developer Portal : enregistrer l'app (Self Hosted) avec l'URL Render, vérifier le domaine, créer l'app wallet et la clé API.
4. Tester dans le Pi Browser sur Testnet.

## Sécurité
Prix, stock, frais et estimations de location sont calculés côté serveur ; une commande n'est « payée » qu'après approve/complete
côté serveur ; les clés ne sont jamais côté navigateur ; le rôle est relu en base à chaque appel. Tests : `cd server && npm test`.

## Avant l'ouverture au public
Les noms « bio » du catalogue de départ sont des modèles : vérifier les labels réels. Remplacer les prix fictifs. Relire les pages légales.
Rétablir une CSP compatible Pi Browser (désactivée pour que l'authentification Pi fonctionne). Copie Mainnet sans mention de test.
