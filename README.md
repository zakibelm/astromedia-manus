# AstroMedia Creative Suite

**Plateforme d'orchestration IA avancée pour la gestion d'agents autonomes et la génération multimodale**

AstroMedia Creative Suite est une solution complète permettant de créer, orchestrer et monitorer des agents IA spécialisés avec RAG personnalisé, workflows drag-and-drop, génération multimodale via OpenRouter, et validation Brand Safety intégrée.

---

## 🌟 Fonctionnalités principales

### 🤖 Agents autonomes spécialisés
- **Pattern EOVC** (Execute → Observe → Validate → Conform) pour une exécution fiable
- **RAG personnalisé** par agent avec vectorisation et recherche sémantique
- **Templates pré-configurés** : Echo-ACM, Vinci-X, et autres agents spécialisés
- **Configuration flexible** : choix du modèle, prompt système, et paramètres d'exécution

### 🔄 Orchestration de workflows
- **Interface drag-and-drop** pour composer des workflows complexes
- **Nœuds logiques** inspirés de n8n pour une orchestration visuelle
- **Prompt système global** pour guider l'orchestrateur
- **Définition d'objectifs** et sélection de canaux de diffusion

### 🎨 Creative Lab
- **Studio de génération** : images et vidéos via OpenRouter
- **NanoBanana** : morphing image-to-image itératif
- **Sélection de modèles** : Stable Diffusion, DALL-E, Midjourney, etc.
- **Galerie d'assets** avec métadonnées et historique

### 📊 Command Center (HUD)
- **Télémétrie temps réel** avec Recharts
- **Monitoring des agents** : état, performance, erreurs
- **Métriques clés** : taux de succès, confiance moyenne, tokens utilisés
- **Graphiques interactifs** : performance par agent, évolution temporelle

### 🛡️ Brand Safety
- **Validation automatique** du ton et de l'image de marque
- **Analyse du risque réputationnel** avant diffusion
- **Règles personnalisables** avec seuils et actions
- **Scoring en temps réel** avec blocage automatique

### 🌍 Multilingue
- **Français par défaut** avec support complet de l'anglais
- **i18n intégré** sur frontend et backend
- **Sélecteur de langue** dans l'interface

---

## 🏗️ Architecture technique

### Stack technologique
- **Frontend** : React 19 + TypeScript + Tailwind CSS 4
- **Backend** : Express + tRPC 11 (typage end-to-end)
- **Base de données** : Neon PostgreSQL (gratuit)
- **ORM** : Drizzle ORM
- **IA** : OpenRouter (abstraction multi-modèles)
- **Graphiques** : Recharts
- **Workflows** : ReactFlow

### Structure du projet
```
astromedia_creative_suite/
├── client/                 # Frontend React
│   ├── src/
│   │   ├── pages/          # Pages de l'application
│   │   ├── components/     # Composants réutilisables
│   │   ├── i18n/           # Traductions FR/EN
│   │   └── lib/            # Utilitaires (tRPC, etc.)
├── server/                 # Backend tRPC
│   ├── routers.ts          # Routes API
│   ├── db-helpers.ts       # Helpers base de données
│   ├── agent-engine.ts     # Moteur d'agents EOVC
│   ├── rag-service.ts      # Système RAG
│   ├── validation-engine.ts # Brand Safety
│   └── openrouter.ts       # Abstraction OpenRouter
├── drizzle/                # Schémas et migrations
│   └── schema.ts           # 11 tables (agents, workflows, RAG, etc.)
├── shared/                 # Types partagés
│   └── ai-types.ts         # Types IA
└── todo.md                 # Suivi des fonctionnalités
```

---

## 🚀 Installation et démarrage

### Prérequis
- Node.js 22+
- pnpm 10+
- Compte Neon PostgreSQL (gratuit)
- Clé API OpenRouter

### Installation
```bash
# Cloner le repository
git clone https://github.com/VOTRE_USERNAME/astromedia-manus.git
cd astromedia-manus

# Installer les dépendances
pnpm install
```

### Configuration

#### 1. Base de données Neon

1. Créez un compte sur [Neon](https://neon.tech) (gratuit)
2. Créez un nouveau projet PostgreSQL
3. Copiez la connection string

#### 2. Variables d'environnement

Créez un fichier `.env` à la racine :

```env
# Base de données Neon
DATABASE_URL="postgresql://user:password@host.neon.tech/dbname?sslmode=require"

# OpenRouter (pour génération IA)
OPENROUTER_API_KEY="sk-or-v1-..."

# JWT Secret (générez-en un aléatoire)
JWT_SECRET="votre-secret-jwt-aleatoire"

# Autres variables (fournies par Manus)
VITE_APP_ID="..."
OAUTH_SERVER_URL="..."
# ... (voir template README pour la liste complète)
```

#### 3. Migrations de base de données

```bash
# Générer et appliquer les migrations
pnpm db:push
```

### Démarrage

```bash
# Mode développement
pnpm dev

# Build production
pnpm build

# Démarrer en production
pnpm start
```

L'application sera accessible sur `http://localhost:3000`

---

## 📚 Guide d'utilisation

### 1. Créer un agent

1. Accédez à **Agents** dans le menu principal
2. Cliquez sur **Créer un agent**
3. Configurez :
   - Nom et rôle de l'agent
   - Prompt système (instructions)
   - Modèle IA (via OpenRouter)
   - Politique de sélection de modèle
4. Ajoutez un **contexte RAG** (optionnel) :
   - Téléchargez des documents (PDF, texte)
   - Ajoutez des URLs à indexer
   - Le système vectorise automatiquement le contenu

### 2. Créer un workflow

1. Accédez à **Workflows**
2. Cliquez sur **Créer un workflow**
3. Utilisez le **wizard drag-and-drop** :
   - Glissez des agents depuis la sidebar
   - Connectez-les pour définir le flux
   - Définissez le prompt système global
4. Sauvegardez et exécutez

### 3. Générer du contenu

1. Accédez à **Creative Lab**
2. Onglet **Studio** :
   - Entrez un prompt de génération
   - Sélectionnez un modèle (Stable Diffusion, DALL-E, etc.)
   - Ajustez les paramètres (résolution, style)
   - Générez et téléchargez
3. Onglet **NanoBanana** :
   - Téléchargez une image source
   - Décrivez la transformation souhaitée
   - Choisissez le nombre d'itérations
   - Lancez le morphing

### 4. Monitorer les performances

1. Accédez à **Command Center**
2. Consultez :
   - Métriques en temps réel (exécutions, taux de succès)
   - Graphiques de performance par agent
   - Événements récents du système
   - État des agents actifs

### 5. Configurer Brand Safety

1. Accédez à **Brand Safety**
2. Créez des règles de validation :
   - Catégorie (ton, légal, culturel, réputationnel)
   - Seuil de blocage (0-1)
   - Action (bloquer, alerter, journaliser)
3. Les contenus générés sont automatiquement validés

---

## 🗄️ Schéma de base de données

### Tables principales

#### `agents`
Agents IA autonomes avec configuration et RAG

#### `workflows`
Workflows orchestrés avec nœuds et edges

#### `agent_executions`
Historique d'exécution des agents (pattern EOVC)

#### `agent_rag_contexts`
Contextes RAG par agent avec embeddings

#### `vector_embeddings`
Vecteurs pour recherche sémantique

#### `creative_assets`
Assets générés (images, vidéos) avec métadonnées

#### `brand_safety_rules`
Règles de validation Brand Safety

#### `telemetry_events`
Événements système pour monitoring

#### `prompt_templates`
Templates de prompts réutilisables

#### `workflow_executions`
Historique d'exécution des workflows

---

## 🔧 API et intégrations

### OpenRouter
Le système utilise OpenRouter comme abstraction unique pour tous les modèles IA :
- **Texte** : GPT-4, Claude, Gemini, Llama, etc.
- **Image** : Stable Diffusion, DALL-E, Midjourney
- **Vidéo** : Runway, Pika (via OpenRouter)

Configuration dans `server/openrouter.ts`

### tRPC Routes
Toutes les routes API sont typées end-to-end :
- `agents.*` : CRUD agents
- `workflows.*` : CRUD workflows
- `creative.*` : Génération multimodale
- `brandSafety.*` : Validation
- `telemetry.*` : Monitoring
- `prompts.*` : Templates

---

## 🌐 Déploiement

### Manus (recommandé)
Le projet est optimisé pour Manus avec hosting intégré :
1. Créez un checkpoint via l'interface
2. Cliquez sur **Publish** dans le Management UI
3. Configurez votre domaine personnalisé

### Autres plateformes
Compatible avec :
- Vercel
- Netlify
- Railway
- Render

**Note** : Des ajustements peuvent être nécessaires pour la compatibilité.

---

## 🤝 Contribution

Les contributions sont les bienvenues ! Pour contribuer :

1. Forkez le repository
2. Créez une branche feature (`git checkout -b feature/ma-fonctionnalite`)
3. Committez vos changements (`git commit -m 'Ajout de ma fonctionnalité'`)
4. Pushez vers la branche (`git push origin feature/ma-fonctionnalite`)
5. Ouvrez une Pull Request

---

## 📝 Licence

MIT License - voir le fichier [LICENSE](LICENSE) pour plus de détails.

---

## 🙏 Remerciements

- **Manus** pour la plateforme de développement
- **OpenRouter** pour l'abstraction multi-modèles
- **Neon** pour la base de données PostgreSQL gratuite
- **React Flow** pour le système de workflows
- **Recharts** pour les graphiques

---

## 📧 Contact

Pour toute question ou suggestion :
- **GitHub Issues** : [https://github.com/VOTRE_USERNAME/astromedia-manus/issues](https://github.com/VOTRE_USERNAME/astromedia-manus/issues)
- **Email** : votre-email@example.com

---

**Développé avec ❤️ par AstroMedia**
