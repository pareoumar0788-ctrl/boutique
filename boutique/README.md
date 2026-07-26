# Wôrô•Marché — Boutique en ligne (produits physiques + fichiers PDF)

Site e-commerce complet : catalogue de produits physiques et numériques,
panier, commande avec adresse de livraison, paiement Mobile Money, et
back-office pour gérer produits et commandes.

## Stack technique

- **Next.js 16** (React, App Router, TypeScript)
- **Base de données** : SQLite via le module natif `node:sqlite` de Node.js
  (aucun service externe a configurer, le fichier `data/boutique.db` est cree
  automatiquement)
- **Tailwind CSS 4** pour le style
- **Authentification admin** : JWT + cookie securise

## Demarrer en local

Prerequis : **Node.js 22 ou plus recent** (pour `node:sqlite`).

```bash
npm install
cp .env.example .env.local   # puis modifier les valeurs (voir plus bas)
npm run build
npm run start
```

Le site est accessible sur http://localhost:3000
Le back-office est sur http://localhost:3000/admin/login

Au premier demarrage, un compte admin est cree automatiquement avec les
identifiants definis dans `.env.local` (par defaut : `admin` / `changeme123`).
**Change ce mot de passe avant de mettre le site en ligne.**

Pour le developpement (rechargement a chaud) : `npm run dev`

## Variables d'environnement (`.env.local`)

| Variable | Role |
|---|---|
| `ADMIN_USERNAME` | Identifiant du compte admin cree au premier demarrage |
| `ADMIN_PASSWORD` | Mot de passe de ce compte |
| `JWT_SECRET` | Secret pour signer les sessions admin — **change cette valeur en production**, utilise une longue chaine aleatoire |

## Deploiement en production

Ce site a besoin d'un hebergement qui execute un vrai serveur Node.js 22+ en
continu (contrairement a un simple hebergement statique), car il utilise une
base de donnees SQLite locale et ecrit des fichiers uploades sur le disque.

Options recommandees :
- **Railway** ou **Render** : simple, un clic pour deployer un projet Node.js,
  avec un disque persistant (indispensable pour conserver `data/` entre les
  redemarrages).
- **VPS** (ex. Contabo, Hetzner, DigitalOcean) : installer Node.js 22+, cloner
  le projet, `npm install && npm run build`, puis lancer avec un gestionnaire
  de process comme `pm2` (`pm2 start npm --name boutique -- start`) derriere
  un reverse proxy Nginx avec certificat HTTPS (obligatoire pour que les
  cookies de session admin fonctionnent correctement).

Important : le dossier `data/` (base de donnees + fichiers uploades)
doit etre sur un **disque persistant**. Sur certaines plateformes serverless
(Vercel notamment), le systeme de fichiers est ephemere et ce projet ne
fonctionnera pas tel quel — Railway, Render ou un VPS classique conviennent
mieux a cette architecture.

Pensez a sauvegarder regulierement le dossier `data/` (c'est la que se trouvent
toutes vos commandes et vos fichiers).

## Activer les vrais paiements Mobile Money

Actuellement, le paiement Mobile Money est **simule** : la commande est creee
avec le statut "En attente de paiement", et c'est l'administrateur qui la
marque manuellement comme "Payee" depuis le back-office (apres avoir verifie
la reception du paiement par un autre moyen, par exemple).

Pour automatiser cela avec de vrais paiements :

1. Ouvrir un compte marchand chez Orange Money, MTN MoMo et/ou Wave (chaque
   operateur a son propre programme marchand/API).
2. Renseigner les identifiants obtenus dans `.env.local`.
3. Modifier `src/lib/payment.ts` : remplacer la simulation par un vrai appel a
   l'API de l'operateur (voir les commentaires dans ce fichier).
4. Ajouter une route de webhook (ex. `/api/webhooks/mobile-money`) qui recoit
   la confirmation de paiement de l'operateur et met a jour automatiquement
   le statut de la commande a "Payee" — a ce moment-la, les liens de
   telechargement des fichiers PDF s'activent automatiquement pour le client.

## Utilisation du back-office

- **Produits** (`/admin/produits`) : ajouter un produit physique (avec stock)
  ou un fichier PDF (avec upload du fichier). Chaque produit peut avoir une
  image.
- **Commandes** (`/admin/commandes`) : voir toutes les commandes, leurs
  articles, l'adresse de livraison si besoin, et changer le statut
  (Payee -> En preparation -> Expediee -> Livree).
- Des qu'une commande est marquee **Payee**, les fichiers PDF qu'elle contient
  deviennent telechargeables par le client depuis sa page de confirmation ou
  de suivi.

## Structure du projet

```
src/
  app/
    (shop)/          -> pages publiques (accueil, produit, panier, commande, suivi)
    admin/           -> back-office (protege par mot de passe)
    api/             -> routes API (produits, commandes, upload, telechargement, auth)
  components/        -> composants reutilisables
  context/            -> panier (React Context + localStorage)
  lib/
    db.ts            -> connexion et schema de la base de donnees
    auth.ts          -> authentification admin
    payment.ts       -> integration Mobile Money (a completer)
    types.ts         -> types partages
data/                 -> base de donnees SQLite + fichiers uploades (cree automatiquement)
```

## Prochaines ameliorations possibles

- Emails/SMS de confirmation automatiques au client
- Webhook de paiement automatique (voir ci-dessus)
- Statistiques de ventes dans le back-office
- Gestion de plusieurs comptes admin avec des roles differents
- Zone de commentaires / avis clients sur les produits
