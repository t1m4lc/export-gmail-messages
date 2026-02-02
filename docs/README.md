# 📤 Gmail Conversations Exporter

## Documentation Utilisateur

### 📋 Table des matières

1. [Présentation](#présentation)
2. [Installation](#installation)
3. [Utilisation](#utilisation)
4. [Format d'export](#format-dexport)
5. [Limitations connues](#limitations-connues)
6. [FAQ](#faq)
7. [Support](#support)

---

## Présentation

**Gmail Conversations Exporter** est une extension Chrome qui vous permet d'exporter facilement vos conversations Gmail sélectionnées vers un fichier texte téléchargeable.

### ✨ Fonctionnalités principales

- ✅ Export des conversations sélectionnées via les cases à cocher Gmail
- ✅ Détection automatique et dynamique des sélections
- ✅ Bouton d'export intégré dans l'interface Gmail
- ✅ Fichier texte structuré et lisible
- ✅ Indicateurs visuels de progression
- ✅ Aucune collecte de données (100% local)

---

## Installation

### Méthode 1 : Installation manuelle (Mode développeur)

1. **Téléchargez l'extension**
   - Téléchargez ou clonez le dossier de l'extension
   - Décompressez si nécessaire

2. **Ouvrez les extensions Chrome**
   - Allez dans `chrome://extensions/`
   - Ou Menu → Plus d'outils → Extensions

3. **Activez le mode développeur**
   - Activez le toggle "Mode développeur" en haut à droite

4. **Chargez l'extension**
   - Cliquez sur "Charger l'extension non empaquetée"
   - Sélectionnez le dossier de l'extension

5. **Vérification**
   - L'icône 📤 apparaît dans la barre d'extensions
   - L'extension est prête à l'emploi

### Méthode 2 : Installation via fichier CRX (pour déploiement interne)

1. Générez le fichier `.crx` (voir documentation de déploiement)
2. Glissez-déposez le fichier `.crx` sur `chrome://extensions/`
3. Confirmez l'installation

---

## Utilisation

### Étape 1 : Ouvrir Gmail

1. Rendez-vous sur [Gmail](https://mail.google.com)
2. Connectez-vous à votre compte
3. L'extension s'active automatiquement

### Étape 2 : Sélectionner des conversations

1. Cochez les cases à gauche des conversations souhaitées
2. Le bouton **📤 Export** apparaît dans la barre d'outils
3. Le compteur affiche le nombre de conversations sélectionnées

![Sélection de conversations](docs/images/selection.png)

### Étape 3 : Exporter

1. Cliquez sur le bouton **📤 Export**
2. Attendez le traitement (indicateur de chargement)
3. Le fichier est automatiquement téléchargé

### Étape 4 : Récupérer le fichier

1. Le fichier apparaît dans votre dossier Téléchargements
2. Nom du fichier : `gmail_export_YYYY-MM-DDTHH-MM-SS.txt`
3. Ouvrez avec n'importe quel éditeur de texte

---

## Format d'export

Le fichier exporté suit une structure claire et lisible :

```
════════════════════════════════════════════════════════════════════════════════
EXPORT GMAIL - CONVERSATIONS SÉLECTIONNÉES
Date d'export: 02/02/2026 à 14:30:00
Nombre de conversations: 3
════════════════════════════════════════════════════════════════════════════════

CONVERSATION 1/3
════════════════════════════════════════════════════════════════════════════════
Sujet: Réunion projet Q1
Date: 1 février 2026
Participants: Jean Dupont <jean.dupont@example.com>

Message 1:
De: Jean Dupont <jean.dupont@example.com>
À: Marie Martin <marie.martin@example.com>
Date: 1 février 2026
Sujet: Réunion projet Q1

Contenu:
Bonjour Marie,

Je vous propose de nous retrouver mardi pour discuter du projet...

────────────────────────────────────────────────────────────────

Message 2:
De: Marie Martin <marie.martin@example.com>
À: Jean Dupont <jean.dupont@example.com>
Date: 1 février 2026

Contenu:
Bonjour Jean,

Mardi me convient parfaitement...


CONVERSATION 2/3
════════════════════════════════════════════════════════════════════════════════
...

════════════════════════════════════════════════════════════════════════════════
FIN DE L'EXPORT
════════════════════════════════════════════════════════════════════════════════
```

### Informations incluses

Pour chaque conversation :
- ✅ Sujet
- ✅ Date
- ✅ Participants

Pour chaque message :
- ✅ Expéditeur (nom et email)
- ✅ Destinataire(s)
- ✅ Date
- ✅ Sujet
- ✅ Contenu texte

---

## Limitations connues

### Limitations techniques

| Limitation | Description | Contournement |
|------------|-------------|---------------|
| Contenu limité | Seul l'aperçu est disponible depuis la liste | Ouvrir les conversations pour un export complet |
| Pièces jointes | Non incluses dans l'export | Télécharger manuellement |
| Images inline | Non exportées | Copier manuellement |
| HTML | Converti en texte brut | Utiliser "Enregistrer sous" de Gmail |
| Limite sélection | Performances dégradées au-delà de 100 emails | Exporter en plusieurs lots |

### Limitations Gmail

- L'extension dépend de la structure DOM de Gmail (peut changer)
- Certaines fonctionnalités Gmail Labs peuvent interférer
- Non compatible avec Gmail hors-ligne

### Environnements supportés

- ✅ Chrome (v88+)
- ✅ Chromium
- ✅ Edge (Chromium)
- ❌ Firefox (non supporté)
- ❌ Safari (non supporté)

---

## FAQ

### ❓ Le bouton Export n'apparaît pas

**Solutions :**
1. Rafraîchissez la page Gmail (F5)
2. Vérifiez que l'extension est activée dans `chrome://extensions/`
3. Désactivez/réactivez l'extension
4. Videz le cache du navigateur

### ❓ L'export est vide ou incomplet

**Causes possibles :**
- Les conversations n'étaient pas correctement sélectionnées
- Gmail a mis à jour son interface

**Solutions :**
1. Attendez quelques secondes après la sélection
2. Vérifiez que les cases sont bien cochées (bleu)
3. Réessayez avec moins de conversations

### ❓ Le fichier ne se télécharge pas

**Solutions :**
1. Vérifiez les paramètres de téléchargement de Chrome
2. Désactivez temporairement les bloqueurs de publicités
3. Essayez en mode navigation privée

### ❓ L'extension ralentit Gmail

**Solutions :**
1. Réduisez le nombre de conversations affichées par page
2. Fermez les autres onglets Gmail
3. Désactivez les autres extensions Gmail

### ❓ Message "Erreur d'extraction"

**Causes :**
- Structure Gmail modifiée
- Problème de timing

**Solutions :**
1. Attendez le chargement complet de la page
2. Réessayez l'export
3. Mettez à jour l'extension si disponible

---

## Support

### Signaler un bug

1. Notez le message d'erreur exact
2. Décrivez les étapes pour reproduire le problème
3. Indiquez votre version de Chrome (`chrome://version/`)
4. Contactez l'équipe de développement

### Demander une fonctionnalité

Créez une issue avec :
- Description de la fonctionnalité souhaitée
- Cas d'usage
- Priorité suggérée

---

## Sécurité & Confidentialité

- 🔒 **Aucune donnée collectée** - Tout reste sur votre machine
- 🔒 **Aucun serveur distant** - Pas de communication externe
- 🔒 **Permissions minimales** - Uniquement `mail.google.com`
- 🔒 **Code source ouvert** - Vérifiable par tous

---

*Version 1.0.0 - Dernière mise à jour : Février 2026*
