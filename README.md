# Next-Step - Step 0

## Description
Voici les différentes étapes de la réalisation de notre projet 'Job Board' que nous avons baptisé **Next-Step** !
Cette étape 0 présente les tech utilisées et le processus d'installation/setup.

## Tech Stack
- **Frontend**: Next.js
- **Backend**: Flask
- **Database**: PostgreSQL (hebergé avec Docker)

# Step 1

## Base de Données

Cette base de données PostgreSQL a été conçue pour fonctionner sans aucune configuration manuelle. Elle se déploie automatiquement via Docker et s'initialise lors du premier lancement de l'application Flask. L'objectif est d'avoir un système de données opérationnel immédiatement, avec toutes les tables et relations créées automatiquement par SQLAlchemy.

## Setup depuis zéro

1. **Lancer l'environnement Docker** :
```bash
sudo docker-compose up -d
```

2. **Installer les dépendances Python** :
```bash
pip install -r flask/requirements.txt
```

3. **Lancer l'application Flask** :
```bash
python flask/app.py
```

Les tables et MinIO se configurent automatiquement au premier démarrage !

## Architecture Docker

L'environnement utilise **Docker Compose** pour isoler et orchestrer les services de base de données. Cette approche garantit un environnement reproductible, simplifie le déploiement et évite les conflits de versions entre les différents environnements de développement.

### PostgreSQL
- **Base** : `webapp` 
- **Utilisateur** : `user` / `password`
- **Port** : `5432` (mappé sur l'hôte)

### MinIO (Stockage document)
- **Ports** : `9000` (API) / `9001` (Console Web (admin))
- **Accès** : `minioadmin` / `minioadmin123`

## Choix des UUID

Les identifiants utilisent des **UUID v4** plutôt que des entiers auto-incrémentés. Cette approche garantit des identifiants uniques et imprévisibles, empêchant ainsi de deviner les IDs d'autres enregistrements par simple incrémentation. Les UUID sont également plus scalables car ils peuvent être générés côté application sans conflit, même avec plusieurs bases de données distribuées.
 
## Sécurité des Mots de Passe

Les mots de passe sont sécurisés avec **Flask-Bcrypt** qui utilise l'algorithme bcrypt pour le hachage. Les mots de passe ne sont jamais stockés en clair dans la base de données - seuls les hashs sont conservés. Le modèle `People` propose deux méthodes :
- `set_password(password)` : hache et stocke le mot de passe
- `check_password(password)` : vérifie si le mot de passe correspond au hash stocké

## Initialisation Automatique Flask (app.py)

```python
app.config['SQLALCHEMY_DATABASE_URI'] = Config.SQLALCHEMY_DATABASE_URI
db.init_app(app)

# Import des modèles
from models.people import People
from models.companies import Companies
# ...

# Création automatique des tables
with app.app_context():
    db.create_all()  # Analyse les modèles et crée le schéma
```

**Flask-SQLAlchemy** analyse automatiquement :
- Les classes de modèles
- Les relations entre les tables (`ForeignKey`, `relationship`)
- Les liens entre les données
- Génère les `CREATE TABLE` correspondants

## Tables

![Schéma de la base de données](next%20step%20bd.webp)

| Table | Contenu | Relations |
|-------|---------|-----------|
| **people** | Profils utilisateurs (UUID, nom, email, CV, photo) | → education, experience, skills, candidatures |
| **companies** | Entreprises (UUID, nom, logo, email) | → ads |
| **ads** | Offres (UUID, titre, description, salaire) | company_id, category_id |
| **category** | Catégories d'emploi (UUID, nom) | → ads |
| **candidatures** | Postulations (person_id, ads_id, date) | people ↔ ads |
| **education** | Formations (person_id, école, dates) | → people |
| **experience** | Expériences pro (person_id, entreprise, dates) | → people |
| **skills** | Compétences (person_id, nom) | → people |

## Stockage MinIOS3

**MinIO** sert de serveur de stockage de document pour gérer tous les fichiers de l'application. Ce choix permet de séparer les documents/images (images, PDFs) de la base de données relationnelle, offrant une meilleure performance et une scalabilité native avec distribution et réplication.

Les fichiers sont organisés dans un bucket principal `documents` avec des dossiers spécifiques : `CV_fichier` pour les CVs, `Photo_de_profile` pour les photos de profil, `Logo_entreprise` pour les logos des entreprises, et `Lettre_de_motivation` pour les lettres de motivation. Cette configuration se met en place automatiquement au démarrage.

## Implémentation Flask-SQLAlchemy

Exemple avec la table **Skills** qui démontre l'utilisation des UUID et des relations :

```python
class Skills(db.Model):
    __tablename__ = 'skills'
    
    id = db.Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    person_id = db.Column(UUID(as_uuid=True), ForeignKey('people.id'), nullable=False)
    name = db.Column(db.String(100), nullable=False)
    
    person = db.relationship('People', backref=db.backref('skills'))
```

Flask-SQLAlchemy génère automatiquement les liaisons entre les tables. La relation `backref` permet d'accéder aux compétences depuis un objet `People` via `person.skills`.

## Technologies

- **Flask-SQLAlchemy** : ORM Python ↔ PostgreSQL
- **UUID** : Identifiants cryptographiquement sûrs
- **Docker Compose** : Orchestration multi-conteneurs
- **MinIO** : Stockage de document
- **Flask-Bcrypt** : Hachage sécurisé des mots de passe

# Step 2

Dans cette étape, nous avons développé le composant `AdsCard.jsx` pour afficher les offres d'emploi sous forme de cartes. 
### Chaque carte inclut :
- Le titre de l'annonce
- Le type de contrat et la catégorie, affichés dans des bulles colorées
- La description de l'offre, tronquée si elle est trop longue
- Un bouton "Plus d'informations" (actuellement non fonctionnel)

Le composant utilise Tailwind CSS pour le style et FontAwesome pour les icônes.
On a également ajouté des données fictives dans `page.js` pour simuler quatre offres d'emploi et vérifier le bon fonctionnement des cartes.

# Step 3

Dans cette étape, nous avons rendu le bouton "Plus d'informations" fonctionnel dans le composant `AdsCard.jsx`. En utilisant l'état React (`useState`), le bouton permet désormais de basculer entre l'affichage condensé et l'affichage complet des détails de l'offre sans recharger la page.

### Fonctionnalités ajoutées :
- Un clic sur le bouton "Plus d'informations" révèle les détails supplémentaires (entreprise, localisation, salaire, durée, diplôme requis) avec une animation fluide.
- La description complète est affichée uniquement en mode étendu, et la description tronquée est cachée.
- Le bouton change de texte et d'icône (flèche vers le haut/bas) selon l'état d'expansion.