# AstroMedia Creative Suite - TODO

## Architecture & Base de données
- [x] Concevoir le schéma de base de données pour agents, workflows, RAG, et résultats
- [x] Implémenter les migrations Drizzle pour Neon PostgreSQL
- [x] Créer les helpers de base de données pour agents et workflows

## Système d'abstraction IA OpenRouter
- [x] Créer les types TypeScript pour AIRequest, AIResponse, et modalités
- [x] Implémenter l'abstraction OpenRouter côté backend (FastAPI)
- [x] Créer le service de sélection dynamique de modèles
- [x] Implémenter le système de gestion des tokens et coûts

## Moteur d'agents autonomes
- [x] Implémenter le pattern Execute → Observe → Validate → Conform (EOVC)
- [x] Créer les contrats JSON stricts pour agents (Echo-ACM, Vinci-X, etc.)
- [x] Développer le système d'orchestration d'agents
- [x] Implémenter les stop conditions et la gestion d'erreurs

## Système RAG personnalisé
- [x] Implémenter la vectorisation de documents (embeddings)
- [x] Créer le système de stockage vectoriel par agent
- [x] Développer la recherche sémantique avec scoring
- [x] Implémenter l'ingestion de documents (PDF, texte, URLs)

## Gestionnaire de prompts système
- [ ] Créer l'interface de gestion des templates de prompts
- [ ] Implémenter le système de variables et substitution
- [ ] Développer la configuration par agent (modèle, température, etc.)
- [ ] Créer la bibliothèque de prompts réutilisables

## Wizard d'orchestration de workflows
- [ ] Créer l'interface drag-and-drop pour composer les workflows
- [ ] Implémenter la sidebar avec liste des agents disponibles
- [ ] Développer le système de nœuds logiques type n8n
- [ ] Créer le prompt système global pour workflows
- [ ] Implémenter la définition d'objectifs et sélection de canaux

## Creative Lab
- [ ] Développer le Studio de génération multimodale (image/vidéo)
- [ ] Implémenter la sélection de modèles OpenRouter pour génération
- [ ] Créer les paramètres avancés (seed, style, duration)
- [ ] Développer NanoBanana pour morphing image-to-image itératif
- [ ] Implémenter le feedback immédiat et prévisualisation

## Command Center (HUD)
- [ ] Créer le tableau de bord temps réel avec Recharts
- [ ] Implémenter l'affichage de l'état des agents en temps réel
- [ ] Développer les graphiques de scores de performance
- [ ] Créer le système de monitoring des erreurs
- [ ] Implémenter les indicateurs de conformité

## Moteur de validation et Brand Safety
- [x] Créer le système d'analyse du ton et image de marque
- [x] Implémenter l'évaluation du risque réputationnel
- [x] Développer le système de scoring et seuils de blocage
- [x] Créer les règles de validation pré-diffusion
- [x] Implémenter la validation avec modèle IA dédié

## Système multilingue (i18n)
- [x] Configurer i18next pour React (français/anglais)
- [x] Créer les fichiers de traduction pour l'interface
- [ ] Implémenter le sélecteur de langue dans l'UI
- [ ] Traduire tous les messages backend
- [x] Configurer le français comme langue par défaut

## Intégration Neon PostgreSQL
- [ ] Configurer la connexion Neon dans les variables d'environnement
- [ ] Tester la persistence des agents et workflows
- [ ] Implémenter le système de backup et récupération
- [ ] Optimiser les requêtes pour performance

## Interface utilisateur
- [ ] Créer le design system avec Tailwind CSS (glassmorphism, HUD)
- [ ] Implémenter la navigation principale
- [ ] Développer les pages principales (Dashboard, Agents, Workflows, Creative Lab)
- [ ] Créer les composants réutilisables
- [ ] Implémenter le système de notifications et toasts

## Tests et validation
- [ ] Créer les tests unitaires pour agents et workflows
- [ ] Tester l'intégration OpenRouter
- [ ] Valider le système RAG avec documents de test
- [ ] Tester les workflows end-to-end
- [ ] Vérifier la performance et optimiser

## Documentation
- [ ] Documenter l'architecture du système
- [ ] Créer le guide d'utilisation des agents
- [ ] Documenter l'API OpenRouter et les modèles supportés
- [ ] Créer des exemples de workflows

## Déploiement et GitHub
- [ ] Créer le repository GitHub "astromedia-manus"
- [ ] Configurer le .gitignore
- [ ] Pousser le code sur GitHub
- [ ] Créer le README.md avec documentation
