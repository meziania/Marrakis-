# Marrakissé

Boutique Next.js avec demandes de commande et confirmation manuelle par WhatsApp. Le site ne débite aucune carte.

## Démarrage local

Utiliser Node.js 24, puis exécuter `npm ci` et `npm run dev`. Ouvrir [la boutique](http://localhost:3000) et [la gestion](http://localhost:3000/admin).

Dans `.env.local`, définir `ADMIN_PASSWORD` et `ADMIN_SECRET` avec deux valeurs distinctes et confidentielles. Générer le secret avec `openssl rand -hex 32`. Redémarrer le serveur après modification.

Sans stockage distant, les écritures vont dans `data/store.local.json`, ignoré par Git. Le fichier initial `data/store.json` sert de modèle. Ne jamais y ajouter de données client. Sauvegarder les données locales existantes avant toute migration.

## Mise en service sur Vercel

1. Préparer un environnement de prévisualisation avec un stockage Vercel Blob privé dédié. Vérifier la présence de `BLOB_READ_WRITE_TOKEN` et des deux variables administrateur. Garder des valeurs et des espaces de stockage distincts en production.
2. Exécuter `npm run lint` puis `npm run build`. Déployer la branche en prévisualisation. Vérifier les coordonnées, les prix en DH, les stocks et les conditions de livraison avec la personne responsable.
3. Sur téléphone, choisir une étape du rituel, ouvrir le produit et envoyer une demande avec des données de test. Vérifier dans une autre session que la demande apparaît dans /admin. Vérifier le message WhatsApp avant envoi. Une demande en attente doit compter pour zéro achat.
4. Cliquer sur « Confirm purchase » après validation. Vérifier le montant et le passage à un achat dans /loyalty. Vérifier la persistance après redéploiement.
5. Avant ouverture publique, valider les informations de confidentialité, les modalités de retour et la protection des consultations de fidélité. La recherche actuelle repose sur le seul numéro de téléphone.

Le stockage distant repose sur un document JSON privé partagé. Une écriture concurrente peut nécessiter une nouvelle tentative. Pour une activité à forte concurrence, prévoir une base transactionnelle.
