# Bingo des analogies

Une petite application née d'une blague entre collègues : on note les analogies et métaphores qui reviennent en réunion, l'appli les compte, en tire des statistiques et génère des grilles de bingo pour la prochaine réunion.

**Démo :** [bingo-rose.vercel.app](https://bingo-rose.vercel.app)

## Fonctionnalités

- **Saisie et compteur** : chaque analogie ajoutée est dédoublonnée (texte normalisé : casse, ponctuation, espaces). Si elle existe déjà, son compteur augmente et la date de l'occurrence est enregistrée.
- **Likes** : on peut voter pour ses analogies préférées.
- **Grille de bingo 5 × 5** : générée au hasard à partir des analogies enregistrées, avec une case libre au centre et la détection automatique des lignes, colonnes et diagonales gagnantes.
- **Statistiques** : occurrences par jour, semaine et mois, classement des analogies les plus fréquentes, graphiques.

## Stack

Next.js 16 (App Router, Server Actions) · React 19 · TypeScript · MongoDB / Mongoose · Tailwind CSS 4 · Recharts · Vercel

Points techniques :
- écriture atomique en base (`findOneAndUpdate` avec `upsert`, `$inc`, `$push`) pour éviter les doublons en cas de saisies simultanées ;
- connexion MongoDB mise en cache pour les fonctions serverless ;
- pages rendues côté serveur et revalidées après chaque action.

## Lancer en local

```bash
npm install
# créer un fichier .env.local avec MONGODB_URI=<votre chaîne de connexion MongoDB>
npm run dev
```

Puis ouvrir [http://localhost:3000](http://localhost:3000).
