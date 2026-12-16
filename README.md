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

## Boutique interactive

- Depuis le bouton de langue, choisir français, arabe ou anglais. La langue est mémorisée par cookie. Les coordonnées saisies ne sont pas enregistrées dans le panier local.
- Les montants en EUR, USD et AED sont indicatifs. Le navigateur demande les taux à ExchangeRate-API uniquement pour ces devises et revient au MAD si les cours sont indisponibles. Le serveur recalcule chaque commande en MAD.
- Le sélecteur de rituel combine les produits au prix du catalogue. Les commandes groupées ont une ligne par produit dans `items`, une seule confirmation et un seul tampon. Les commandes antérieures restent lisibles.
- Les trois modèles 3D sont des interprétations des photos de référence. Ils utilisent des matériaux procéduraux et se chargent sur demande. Pour un nouveau produit, fournir les textes traduits dans `productText` et une représentation adaptée avant d'activer sa vue 3D.
- La galerie utilise des images du film de la marque. Pour publier des avis et comparaisons, remplir `approved` dans `src/app/page.tsx` uniquement après vérification de l'achat et autorisation de publication. Les images avant et après doivent avoir le même cadrage, avec des chemins sous `public`. Ne jamais publier de coordonnées ni de preuves d'achat dans le dépôt.
