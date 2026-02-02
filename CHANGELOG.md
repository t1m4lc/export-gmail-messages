# Changelog

Toutes les modifications notables de ce projet seront documentées dans ce fichier.

Le format est basé sur [Keep a Changelog](https://keepachangelog.com/fr/1.0.0/),
et ce projet adhère au [Semantic Versioning](https://semver.org/lang/fr/).

## [1.0.0] - 2026-02-02

### Ajouté
- 🎉 Version initiale de l'extension
- ✨ Détection automatique des conversations sélectionnées via les cases à cocher Gmail
- ✨ Bouton "Export" intégré dans la barre d'outils Gmail
- ✨ États dynamiques du bouton (désactivé/activé) selon la sélection
- ✨ Compteur en temps réel du nombre de conversations sélectionnées
- ✨ Export vers fichier texte structuré avec :
  - En-tête avec date d'export et nombre de conversations
  - Sujet, date et participants pour chaque conversation
  - Expéditeur, destinataires, date et contenu pour chaque message
  - Séparateurs clairs entre conversations et messages
- ✨ Nom de fichier horodaté (`gmail_export_YYYY-MM-DDTHH-MM-SS.txt`)
- ✨ Indicateur visuel de traitement pendant l'export
- ✨ Notifications de succès et d'erreur
- ✨ Popup informatif avec instructions d'utilisation
- ✨ Support du mode développeur Chrome
- 📚 Documentation utilisateur complète
- 📚 Documentation de déploiement
- 📚 Plan de tests fonctionnels

### Sécurité
- 🔒 Aucune collecte de données
- 🔒 Aucun stockage distant
- 🔒 Permissions minimales (activeTab, mail.google.com uniquement)
- 🔒 Manifest V3 (dernière version recommandée par Chrome)

### Technique
- Support Chrome 88+
- Compatible avec la navigation SPA de Gmail
- MutationObserver pour détection dynamique
- Debouncing pour optimisation des performances

---

## Types de changements

- `Ajouté` pour les nouvelles fonctionnalités.
- `Modifié` pour les changements dans les fonctionnalités existantes.
- `Obsolète` pour les fonctionnalités qui seront bientôt supprimées.
- `Supprimé` pour les fonctionnalités supprimées.
- `Corrigé` pour les corrections de bugs.
- `Sécurité` en cas de vulnérabilités.
