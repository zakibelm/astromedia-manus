# Configuration Neon PostgreSQL

Ce guide explique comment configurer Neon PostgreSQL pour AstroMedia Creative Suite.

---

## Pourquoi Neon ?

**Neon** est une base de données PostgreSQL serverless avec :
- ✅ **Plan gratuit généreux** (500 MB de stockage, 100 heures de compute/mois)
- ✅ **Serverless** : pas de gestion d'infrastructure
- ✅ **Branching** : créez des branches de votre base de données
- ✅ **Auto-scaling** : s'adapte automatiquement à la charge
- ✅ **PostgreSQL complet** : toutes les fonctionnalités de PostgreSQL

---

## Étape 1 : Créer un compte Neon

1. Rendez-vous sur [https://neon.tech](https://neon.tech)
2. Cliquez sur **Sign Up** (gratuit, pas de carte bancaire requise)
3. Connectez-vous avec GitHub, Google, ou email

---

## Étape 2 : Créer un projet

1. Une fois connecté, cliquez sur **New Project**
2. Configurez votre projet :
   - **Project name** : `astromedia-creative-suite`
   - **Region** : Choisissez la région la plus proche (ex: `EU Central (Frankfurt)`)
   - **PostgreSQL version** : Laissez la version par défaut (16+)
3. Cliquez sur **Create Project**

---

## Étape 3 : Obtenir la connection string

1. Sur la page du projet, vous verrez une **Connection String**
2. Copiez la connection string complète, elle ressemble à :
   ```
   postgresql://username:password@ep-cool-name-123456.eu-central-1.aws.neon.tech/neondb?sslmode=require
   ```

3. **Important** : Cette string contient votre mot de passe, ne la partagez jamais publiquement !

---

## Étape 4 : Configurer les variables d'environnement

### Pour le développement local

1. Créez un fichier `.env` à la racine du projet (s'il n'existe pas déjà)
2. Ajoutez la variable `DATABASE_URL` :

```env
DATABASE_URL="postgresql://username:password@ep-cool-name-123456.eu-central-1.aws.neon.tech/neondb?sslmode=require"
```

3. **Vérifiez** que `.env` est dans votre `.gitignore` (déjà configuré)

### Pour Manus (production)

1. Ouvrez le **Management UI** de votre projet Manus
2. Accédez à **Settings → Secrets**
3. Ajoutez une nouvelle variable :
   - **Key** : `DATABASE_URL`
   - **Value** : Votre connection string Neon
4. Sauvegardez

---

## Étape 5 : Appliquer les migrations

Une fois la connection string configurée, appliquez les migrations pour créer les tables :

```bash
# Dans le terminal, à la racine du projet
pnpm db:push
```

Cette commande va :
1. Générer les fichiers de migration SQL
2. Appliquer les migrations sur votre base Neon
3. Créer les 11 tables nécessaires :
   - `users`
   - `agents`
   - `workflows`
   - `agent_executions`
   - `agent_rag_contexts`
   - `vector_embeddings`
   - `creative_assets`
   - `brand_safety_rules`
   - `telemetry_events`
   - `prompt_templates`
   - `workflow_executions`

---

## Étape 6 : Vérifier la connexion

### Via le Dashboard Neon

1. Retournez sur [console.neon.tech](https://console.neon.tech)
2. Sélectionnez votre projet
3. Cliquez sur **Tables** dans le menu latéral
4. Vous devriez voir les 11 tables créées

### Via l'application

1. Démarrez l'application : `pnpm dev`
2. Ouvrez `http://localhost:3000`
3. Si tout fonctionne, la connexion est réussie !

---

## Gestion avancée

### Branching (optionnel)

Neon permet de créer des branches de votre base de données, idéal pour tester :

```bash
# Créer une branche "staging"
neon branches create --name staging

# Obtenir la connection string de la branche
neon connection-string staging
```

### Monitoring

1. Dans le Dashboard Neon, accédez à **Monitoring**
2. Consultez :
   - **Compute time** : temps d'exécution utilisé
   - **Storage** : espace disque utilisé
   - **Queries** : requêtes exécutées

### Limites du plan gratuit

- **Stockage** : 500 MB
- **Compute** : 100 heures/mois
- **Branches** : 1 branche principale + 10 branches de développement

Pour la plupart des projets, le plan gratuit est largement suffisant. Si vous dépassez, Neon propose des plans payants à partir de $19/mois.

---

## Dépannage

### Erreur : "connection refused"

**Cause** : La connection string est incorrecte ou le projet Neon est suspendu.

**Solution** :
1. Vérifiez que la connection string dans `.env` est correcte
2. Assurez-vous que le projet Neon est actif (pas suspendu)
3. Vérifiez que `?sslmode=require` est bien présent dans l'URL

### Erreur : "SSL connection required"

**Cause** : Neon nécessite SSL pour toutes les connexions.

**Solution** :
Ajoutez `?sslmode=require` à la fin de votre connection string :
```
postgresql://...neon.tech/neondb?sslmode=require
```

### Erreur : "too many connections"

**Cause** : Vous avez atteint la limite de connexions simultanées.

**Solution** :
1. Redémarrez votre serveur de développement
2. Fermez les connexions inutilisées
3. Configurez un pool de connexions dans `drizzle.config.ts`

### Migrations échouent

**Cause** : Conflit de schéma ou permissions insuffisantes.

**Solution** :
```bash
# Réinitialiser complètement (⚠️ SUPPRIME TOUTES LES DONNÉES)
pnpm db:push --force

# Ou créez un nouveau projet Neon et recommencez
```

---

## Ressources utiles

- **Documentation Neon** : [https://neon.tech/docs](https://neon.tech/docs)
- **Dashboard Neon** : [https://console.neon.tech](https://console.neon.tech)
- **Drizzle ORM** : [https://orm.drizzle.team](https://orm.drizzle.team)
- **Support Neon** : [https://neon.tech/discord](https://neon.tech/discord)

---

## Sécurité

### ⚠️ Ne jamais committer `.env`

Le fichier `.env` contient des secrets sensibles. Il est déjà dans `.gitignore`, mais vérifiez toujours avant de commit :

```bash
# Vérifier que .env n'est pas tracké
git status

# Si .env apparaît, ajoutez-le au .gitignore
echo ".env" >> .gitignore
```

### Rotation des secrets

Si votre connection string est compromise :
1. Allez dans le Dashboard Neon
2. **Settings → Reset password**
3. Mettez à jour la connection string dans `.env` et Manus Secrets

---

**Vous êtes prêt !** 🚀

Votre base de données Neon est maintenant configurée et prête à être utilisée avec AstroMedia Creative Suite.
