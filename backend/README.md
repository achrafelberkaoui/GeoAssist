# GeoAssist - Backend

## 1. Présentation

GeoAssist est une application de gestion et de suivi des interventions techniques.

Elle permet aux clients de signaler des pannes sur leurs sites et aux techniciens de rechercher, prendre en charge et traiter les interventions à proximité grâce à la géolocalisation.

Le backend fournit une API REST développée avec Node.js, Express et MongoDB.

## 2. Technologies utilisées

- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Token (JWT)
- bcrypt
- cookie-parser
- GeoJSON
- MongoDB 2dsphere
- Vitest
- MongoDB Memory Server

## 3. Architecture du projet

```text
backend/
│
├── src/
│   ├── config/
│   ├── controllers/
│   ├── middlewares/
│   ├── models/
│   ├── routes/
│   ├── seeders/
│   └── services/
│
├── tests/
│   └── intervention.test.js
│
├── .env
├── .gitignore
├── app.js
├── server.js
├── package.json
└── README.md
```

## 4. Installation

Cloner le projet :

```bash
git clone URL_DU_REPOSITORY
```

Accéder au backend :

```bash
cd backend
```

Installer les dépendances :

```bash
npm install
```

## 5. Configuration

Créer un fichier `.env` à la racine :

```env
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27017/geoassist
JWT_SECRET=YOUR_SECRET_KEY
JWT_EXPIRES_IN=7d
```

Remplacer `YOUR_SECRET_KEY` par une clé secrète sécurisée.

Vérifier que MongoDB est démarré.

## 6. Démarrage

Lancer le serveur en développement :

```bash
npm run dev
```

Le serveur est accessible à l'adresse :

```text
http://localhost:3000
```

## 7. Authentification

L'authentification utilise JWT stocké dans un cookie HTTP-only.

### Connexion

POST `/api/auth/login`

### Déconnexion

POST `/api/auth/logout`

### Utilisateur connecté

GET `/api/auth/me`

Les routes protégées nécessitent une authentification.

Les rôles disponibles sont :

- client
- technicien

## 8. Principales fonctionnalités

### Client

- Consulter les secteurs actifs.
- Créer un site.
- Modifier un site.
- Consulter ses sites.
- Signaler une panne.
- Consulter ses interventions.
- Filtrer les interventions.
- Consulter les détails d'une intervention.
- Ajouter une observation.
- Consulter l'historique.
- Consulter les statistiques par secteur.

### Technicien

- Enregistrer sa position géographique.
- Modifier sa disponibilité.
- Consulter son profil.
- Rechercher les interventions proches.
- Prendre en charge une intervention.
- Consulter ses missions.
- Démarrer une mission.
- Terminer une mission.
- Ajouter une observation.
- Consulter l'historique des interventions auxquelles il participe.

## 9. Routes API

### Authentification

| Méthode | Route            | Description     |
| ------- | ---------------- | --------------- |
| POST    | /api/auth/login  | Connexion       |
| POST    | /api/auth/logout | Déconnexion     |
| GET     | /api/auth/me     | Profil connecté |

### Secteurs

| Méthode | Route                | Description                   |
| ------- | -------------------- | ----------------------------- |
| GET     | /api/secteurs/actifs | Consulter les secteurs actifs |

### Sites

| Méthode | Route                | Description         |
| ------- | -------------------- | ------------------- |
| GET     | /api/sites/mes-sites | Consulter ses sites |
| POST    | /api/sites           | Créer un site       |
| PATCH   | /api/sites/:id       | Modifier un site    |

### Interventions

| Méthode | Route                                | Description                 |
| ------- | ------------------------------------ | --------------------------- |
| POST    | /api/interventions                   | Signaler une panne          |
| GET     | /api/interventions/mes-interventions | Consulter ses interventions |
| GET     | /api/interventions/:id               | Consulter un détail         |
| POST    | /api/interventions/:id/observations  | Ajouter une observation     |
| GET     | /api/interventions/:id/historique    | Consulter l'historique      |

### Techniciens

| Méthode | Route                                                | Description                          |
| ------- | ---------------------------------------------------- | ------------------------------------ |
| PATCH   | /api/techniciens/ma-position                         | Enregistrer sa position              |
| PATCH   | /api/techniciens/ma-disponibilite                    | Modifier sa disponibilité            |
| GET     | /api/techniciens/mon-profil                          | Consulter son profil                 |
| GET     | /api/techniciens/interventions-proches               | Rechercher les interventions proches |
| PATCH   | /api/techniciens/interventions/:id/prendre-en-charge | Prendre en charge                    |
| GET     | /api/techniciens/mes-missions                        | Consulter ses missions               |
| PATCH   | /api/techniciens/missions/:id/demarrer               | Démarrer une mission                 |
| PATCH   | /api/techniciens/missions/:id/terminer               | Terminer une mission                 |

### Statistiques

| Méthode | Route                      | Description              |
| ------- | -------------------------- | ------------------------ |
| GET     | /api/statistiques/secteurs | Statistiques par secteur |

## 10. Géolocalisation

GeoAssist utilise le format GeoJSON Point.

Exemple :

```json
{
  "type": "Point",
  "coordinates": [-7.5898, 33.5731]
}
```

Important :

- Première valeur : longitude.
- Deuxième valeur : latitude.

MongoDB utilise un index `2dsphere` pour les recherches géographiques.

La recherche des interventions proches utilise `$geoNear`.

## 11. Seeder

Créer les données de démonstration :

```bash
npm run seed
```

Comptes de démonstration :

| Rôle       | Email                     | Mot de passe |
| ---------- | ------------------------- | ------------ |
| Client     | client1@geoassist.com     | 123456       |
| Client     | client2@geoassist.com     | 123456       |
| Technicien | technicien1@geoassist.com | 123456       |
| Technicien | technicien2@geoassist.com | 123456       |

Attention : le seeder supprime les anciennes données des collections concernées avant de les recréer.

## 12. Tests

Exécuter les tests automatisés :

```bash
npm test
```

Les tests utilisent Vitest et MongoDB Memory Server.

## 13. Sécurité

- Mots de passe hachés avec bcrypt.
- Authentification JWT.
- Cookie HTTP-only.
- Vérification des rôles.
- Vérification de propriété des sites et interventions.
- Validation des données.
- Protection des routes.
- Vérification des transitions de statut.

## 14. Statuts d'une intervention

Une intervention suit le cycle suivant :

```text
a_prendre_en_charge
        |
        v
     affectee
        |
        v
     en_cours
        |
        v
     terminee
```

Une intervention terminée ne peut pas être rouverte par les fonctionnalités prévues.

## 15. Auteur

Projet GeoAssist - Backend

Développé dans le cadre d'un projet de développement web.
