# 🧪 Plan de Tests Fonctionnels

## Gmail Conversations Exporter

### 📋 Table des matières

1. [Objectifs](#objectifs)
2. [Environnement de test](#environnement-de-test)
3. [Tests d'installation](#tests-dinstallation)
4. [Tests fonctionnels](#tests-fonctionnels)
5. [Tests d'interface](#tests-dinterface)
6. [Tests de performance](#tests-de-performance)
7. [Tests de sécurité](#tests-de-sécurité)
8. [Tests de compatibilité](#tests-de-compatibilité)
9. [Cas limites](#cas-limites)
10. [Rapport de test](#rapport-de-test)

---

## Objectifs

### Couverture des tests

- ✅ Vérifier toutes les fonctionnalités décrites dans le périmètre
- ✅ S'assurer de la stabilité de l'extension
- ✅ Valider l'expérience utilisateur
- ✅ Identifier les cas limites et comportements inattendus

### Critères d'acceptation globaux

- L'extension fonctionne sur Chrome 88+
- Aucune erreur JavaScript en console
- Temps de réponse < 3 secondes pour export de 10 conversations
- Interface intuitive sans documentation

---

## Environnement de test

### Configuration matérielle

| Élément | Minimum | Recommandé |
|---------|---------|------------|
| RAM | 4 GB | 8 GB |
| CPU | Dual-core | Quad-core |
| Connexion | 1 Mbps | 10 Mbps |

### Configuration logicielle

| Élément | Versions à tester |
|---------|-------------------|
| Chrome | 88, 100, Latest |
| OS | Windows 10/11, macOS, Linux |
| Gmail | Version standard (pas Basic HTML) |

### Comptes de test

- Compte Gmail standard avec historique d'emails
- Compte avec conversations multiples (5+ messages)
- Compte avec caractères spéciaux dans les emails
- Compte avec emails en différentes langues

---

## Tests d'installation

### TI-001 : Installation mode développeur

| ID | TI-001 |
|----|--------|
| **Objectif** | Vérifier l'installation en mode développeur |
| **Prérequis** | Chrome installé, fichiers de l'extension |
| **Étapes** | 1. Ouvrir `chrome://extensions/`<br>2. Activer "Mode développeur"<br>3. Cliquer "Charger l'extension non empaquetée"<br>4. Sélectionner le dossier |
| **Résultat attendu** | Extension visible avec icône, popup fonctionnel |
| **Critères de succès** | ✅ Pas d'erreur, icône visible |

### TI-002 : Vérification des permissions

| ID | TI-002 |
|----|--------|
| **Objectif** | Vérifier que les permissions sont correctes |
| **Étapes** | 1. Aller dans détails de l'extension<br>2. Vérifier les permissions affichées |
| **Résultat attendu** | Seul `mail.google.com` listé |

### TI-003 : Activation sur Gmail uniquement

| ID | TI-003 |
|----|--------|
| **Objectif** | Vérifier que l'extension n'agit que sur Gmail |
| **Étapes** | 1. Ouvrir différents sites (Google, YouTube, etc.)<br>2. Vérifier l'absence du bouton Export |
| **Résultat attendu** | Bouton visible uniquement sur Gmail |

### TI-004 : Désinstallation propre

| ID | TI-004 |
|----|--------|
| **Objectif** | Vérifier la désinstallation |
| **Étapes** | 1. Supprimer l'extension<br>2. Rafraîchir Gmail |
| **Résultat attendu** | Aucune trace de l'extension |

---

## Tests fonctionnels

### TF-001 : Détection de sélection simple

| ID | TF-001 |
|----|--------|
| **Objectif** | Vérifier la détection d'une conversation sélectionnée |
| **Prérequis** | Gmail ouvert avec emails |
| **Étapes** | 1. Cocher une conversation<br>2. Observer le bouton Export |
| **Résultat attendu** | Bouton activé, compteur = (1) |
| **Priorité** | 🔴 Haute |

### TF-002 : Détection de sélection multiple

| ID | TF-002 |
|----|--------|
| **Objectif** | Vérifier la détection de plusieurs conversations |
| **Étapes** | 1. Cocher 5 conversations<br>2. Observer le compteur |
| **Résultat attendu** | Compteur = (5), bouton activé |
| **Priorité** | 🔴 Haute |

### TF-003 : Détection de désélection

| ID | TF-003 |
|----|--------|
| **Objectif** | Vérifier la mise à jour lors de désélection |
| **Étapes** | 1. Sélectionner 3 conversations<br>2. Désélectionner 1<br>3. Observer le compteur |
| **Résultat attendu** | Compteur passe de (3) à (2) |
| **Priorité** | 🔴 Haute |

### TF-004 : Bouton désactivé sans sélection

| ID | TF-004 |
|----|--------|
| **Objectif** | Vérifier l'état désactivé du bouton |
| **Étapes** | 1. S'assurer qu'aucune conversation n'est cochée<br>2. Observer le bouton |
| **Résultat attendu** | Bouton grisé, non cliquable, compteur = (0) |
| **Priorité** | 🔴 Haute |

### TF-005 : Export d'une conversation

| ID | TF-005 |
|----|--------|
| **Objectif** | Vérifier l'export d'une seule conversation |
| **Étapes** | 1. Sélectionner 1 conversation<br>2. Cliquer Export<br>3. Vérifier le fichier téléchargé |
| **Résultat attendu** | Fichier .txt contenant la conversation |
| **Priorité** | 🔴 Haute |

### TF-006 : Export de plusieurs conversations

| ID | TF-006 |
|----|--------|
| **Objectif** | Vérifier l'export de plusieurs conversations |
| **Étapes** | 1. Sélectionner 5 conversations<br>2. Exporter<br>3. Vérifier le fichier |
| **Résultat attendu** | 5 conversations dans le fichier, séparées clairement |
| **Priorité** | 🔴 Haute |

### TF-007 : Contenu de l'export

| ID | TF-007 |
|----|--------|
| **Objectif** | Vérifier le contenu du fichier exporté |
| **Étapes** | 1. Exporter une conversation connue<br>2. Ouvrir le fichier<br>3. Vérifier les champs |
| **Résultat attendu** | Présence de : sujet, date, expéditeur, destinataire, contenu |
| **Priorité** | 🔴 Haute |

### TF-008 : Format du nom de fichier

| ID | TF-008 |
|----|--------|
| **Objectif** | Vérifier le format du nom de fichier |
| **Étapes** | 1. Exporter<br>2. Vérifier le nom du fichier |
| **Résultat attendu** | Format : `gmail_export_YYYY-MM-DDTHH-MM-SS.txt` |
| **Priorité** | 🟡 Moyenne |

### TF-009 : Navigation sans rechargement

| ID | TF-009 |
|----|--------|
| **Objectif** | Vérifier le comportement lors de la navigation Gmail |
| **Étapes** | 1. Sélectionner des conversations<br>2. Changer de dossier (Envoyés, Spam...)<br>3. Revenir à la boîte de réception<br>4. Sélectionner d'autres conversations |
| **Résultat attendu** | Le bouton reste présent et fonctionnel |
| **Priorité** | 🟠 Haute |

### TF-010 : Sélection "Tout sélectionner"

| ID | TF-010 |
|----|--------|
| **Objectif** | Vérifier avec la case "Tout sélectionner" |
| **Étapes** | 1. Cliquer sur la case "Tout sélectionner" de Gmail<br>2. Observer le compteur |
| **Résultat attendu** | Compteur = nombre de conversations de la page |
| **Priorité** | 🟠 Haute |

---

## Tests d'interface

### TUI-001 : Apparence du bouton (état normal)

| ID | TUI-001 |
|----|--------|
| **Objectif** | Vérifier l'apparence du bouton désactivé |
| **Étapes** | Observer le bouton sans sélection |
| **Résultat attendu** | Gris, icône 📤, texte "Export (0)" |

### TUI-002 : Apparence du bouton (état actif)

| ID | TUI-002 |
|----|--------|
| **Objectif** | Vérifier l'apparence du bouton activé |
| **Étapes** | Sélectionner une conversation |
| **Résultat attendu** | Bleu (#1a73e8), style Gmail |

### TUI-003 : Indicateur de traitement

| ID | TUI-003 |
|----|--------|
| **Objectif** | Vérifier l'indicateur pendant l'export |
| **Étapes** | 1. Sélectionner plusieurs conversations<br>2. Cliquer Export<br>3. Observer |
| **Résultat attendu** | Icône animée ⏳, texte "Export...", couleur jaune |

### TUI-004 : Notification de succès

| ID | TUI-004 |
|----|--------|
| **Objectif** | Vérifier la notification de succès |
| **Étapes** | Effectuer un export réussi |
| **Résultat attendu** | Notification verte avec ✅, message clair |

### TUI-005 : Notification d'erreur

| ID | TUI-005 |
|----|--------|
| **Objectif** | Vérifier la notification d'erreur |
| **Étapes** | Provoquer une erreur (si possible) |
| **Résultat attendu** | Notification rouge avec ❌, message explicite |

### TUI-006 : Fermeture de notification

| ID | TUI-006 |
|----|--------|
| **Objectif** | Vérifier la fermeture des notifications |
| **Étapes** | 1. Déclencher une notification<br>2. Cliquer sur × |
| **Résultat attendu** | Notification disparaît immédiatement |

### TUI-007 : Auto-fermeture notification

| ID | TUI-007 |
|----|--------|
| **Objectif** | Vérifier l'auto-fermeture |
| **Étapes** | 1. Déclencher une notification<br>2. Attendre 5 secondes |
| **Résultat attendu** | Notification disparaît automatiquement |

### TUI-008 : Popup de l'extension

| ID | TUI-008 |
|----|--------|
| **Objectif** | Vérifier le popup |
| **Étapes** | 1. Cliquer sur l'icône de l'extension<br>2. Vérifier le contenu |
| **Résultat attendu** | Instructions claires, statut affiché |

---

## Tests de performance

### TP-001 : Export rapide (1-5 conversations)

| ID | TP-001 |
|----|--------|
| **Objectif** | Mesurer le temps d'export pour peu de conversations |
| **Étapes** | 1. Sélectionner 5 conversations<br>2. Chronométrer l'export |
| **Critère** | < 2 secondes |

### TP-002 : Export moyen (10-20 conversations)

| ID | TP-002 |
|----|--------|
| **Objectif** | Mesurer le temps d'export moyen |
| **Étapes** | 1. Sélectionner 20 conversations<br>2. Chronométrer |
| **Critère** | < 5 secondes |

### TP-003 : Export important (50+ conversations)

| ID | TP-003 |
|----|--------|
| **Objectif** | Mesurer le temps pour un gros export |
| **Étapes** | 1. Sélectionner 50 conversations<br>2. Chronométrer |
| **Critère** | < 15 secondes |

### TP-004 : Impact mémoire

| ID | TP-004 |
|----|--------|
| **Objectif** | Vérifier l'utilisation mémoire |
| **Étapes** | 1. Ouvrir le gestionnaire de tâches Chrome<br>2. Noter la mémoire avant/après export |
| **Critère** | Pas d'augmentation significative (> 50MB) |

### TP-005 : Pas de fuite mémoire

| ID | TP-005 |
|----|--------|
| **Objectif** | Vérifier l'absence de fuite mémoire |
| **Étapes** | 1. Effectuer 10 exports consécutifs<br>2. Observer la mémoire |
| **Critère** | Mémoire stable après chaque export |

---

## Tests de sécurité

### TS-001 : Pas de requêtes externes

| ID | TS-001 |
|----|--------|
| **Objectif** | Vérifier qu'aucune donnée n'est envoyée |
| **Étapes** | 1. Ouvrir les DevTools > Network<br>2. Effectuer un export<br>3. Vérifier les requêtes |
| **Résultat attendu** | Aucune requête vers des serveurs tiers |
| **Priorité** | 🔴 Critique |

### TS-002 : Pas de stockage persistant

| ID | TS-002 |
|----|--------|
| **Objectif** | Vérifier qu'aucune donnée n'est stockée |
| **Étapes** | 1. Exporter<br>2. Vérifier localStorage/IndexedDB<br>3. Vérifier chrome.storage |
| **Résultat attendu** | Aucune donnée d'email stockée |
| **Priorité** | 🔴 Critique |

### TS-003 : Permissions minimales

| ID | TS-003 |
|----|--------|
| **Objectif** | Vérifier les permissions de l'extension |
| **Étapes** | Examiner manifest.json et les permissions effectives |
| **Résultat attendu** | Uniquement `activeTab` et `mail.google.com` |
| **Priorité** | 🔴 Critique |

### TS-004 : Pas d'injection de code

| ID | TS-004 |
|----|--------|
| **Objectif** | Vérifier l'absence de eval() ou code dangereux |
| **Étapes** | Rechercher dans le code : eval, innerHTML, document.write |
| **Résultat attendu** | Aucune utilisation dangereuse |

---

## Tests de compatibilité

### TC-001 : Chrome Windows

| ID | TC-001 |
|----|--------|
| **Environnement** | Chrome Latest / Windows 10 |
| **Tests** | TF-001 à TF-010 |
| **Statut** | ⬜ À tester |

### TC-002 : Chrome macOS

| ID | TC-002 |
|----|--------|
| **Environnement** | Chrome Latest / macOS |
| **Tests** | TF-001 à TF-010 |
| **Statut** | ⬜ À tester |

### TC-003 : Chrome Linux

| ID | TC-003 |
|----|--------|
| **Environnement** | Chrome Latest / Ubuntu |
| **Tests** | TF-001 à TF-010 |
| **Statut** | ⬜ À tester |

### TC-004 : Edge Chromium

| ID | TC-004 |
|----|--------|
| **Environnement** | Edge Latest / Windows |
| **Tests** | TF-001 à TF-010 |
| **Statut** | ⬜ À tester |

### TC-005 : Gmail différentes langues

| ID | TC-005 |
|----|--------|
| **Objectif** | Vérifier avec Gmail en différentes langues |
| **Langues** | Français, Anglais, Allemand, Espagnol |
| **Statut** | ⬜ À tester |

---

## Cas limites

### TCL-001 : Conversation sans sujet

| ID | TCL-001 |
|----|--------|
| **Objectif** | Exporter une conversation sans sujet |
| **Résultat attendu** | "Sans sujet" dans l'export |

### TCL-002 : Email avec caractères spéciaux

| ID | TCL-002 |
|----|--------|
| **Objectif** | Exporter avec émojis, accents, caractères spéciaux |
| **Résultat attendu** | Caractères préservés dans l'export |

### TCL-003 : Très longue conversation

| ID | TCL-003 |
|----|--------|
| **Objectif** | Exporter une conversation avec 50+ messages |
| **Résultat attendu** | Export complet, pas de troncature |

### TCL-004 : Email très long

| ID | TCL-004 |
|----|--------|
| **Objectif** | Exporter un email de plusieurs pages |
| **Résultat attendu** | Contenu complet exporté |

### TCL-005 : Multiples destinataires

| ID | TCL-005 |
|----|--------|
| **Objectif** | Exporter avec CC, BCC multiples |
| **Résultat attendu** | Tous les destinataires listés |

### TCL-006 : Sélection puis désélection totale

| ID | TCL-006 |
|----|--------|
| **Objectif** | Sélectionner puis tout désélectionner |
| **Résultat attendu** | Bouton revient à l'état désactivé |

### TCL-007 : Changement de compte Gmail

| ID | TCL-007 |
|----|--------|
| **Objectif** | Changer de compte pendant l'utilisation |
| **Résultat attendu** | Extension fonctionne sur le nouveau compte |

### TCL-008 : Mode sombre Gmail

| ID | TCL-008 |
|----|--------|
| **Objectif** | Vérifier l'affichage en mode sombre |
| **Résultat attendu** | Bouton et notifications visibles |

### TCL-009 : Zoom du navigateur

| ID | TCL-009 |
|----|--------|
| **Objectif** | Tester avec zoom 50%, 100%, 150%, 200% |
| **Résultat attendu** | Interface reste utilisable |

### TCL-010 : Fenêtre étroite

| ID | TCL-010 |
|----|--------|
| **Objectif** | Tester avec fenêtre de navigateur étroite |
| **Résultat attendu** | Bouton reste accessible |

---

## Rapport de test

### Template de rapport

```markdown
# Rapport de Test - Gmail Exporter v1.0.0

## Informations générales
- **Date** : JJ/MM/AAAA
- **Testeur** : [Nom]
- **Environnement** : Chrome [version] / [OS]
- **Version extension** : 1.0.0

## Résumé
- Tests exécutés : X/Y
- Tests réussis : X
- Tests échoués : X
- Tests bloqués : X

## Résultats détaillés

| ID Test | Nom | Résultat | Commentaire |
|---------|-----|----------|-------------|
| TI-001 | Installation | ✅ Pass | - |
| TF-001 | Détection sélection | ✅ Pass | - |
| ... | ... | ... | ... |

## Bugs identifiés

### BUG-001 : [Titre]
- **Sévérité** : Critique / Haute / Moyenne / Basse
- **Description** : 
- **Étapes de reproduction** :
- **Résultat attendu** :
- **Résultat observé** :
- **Capture d'écran** :

## Conclusion
[Recommandation : Go / No-Go pour release]

## Signature
Testeur : _______________
Date : _______________
```

### Critères de Go/No-Go

#### Go (Prêt pour production)
- ✅ 100% des tests critiques passent
- ✅ > 95% des tests haute priorité passent
- ✅ Aucun bug bloquant
- ✅ Tous les bugs critiques résolus

#### No-Go (Retour en développement)
- ❌ Test critique échoué
- ❌ > 2 bugs haute sévérité
- ❌ Problème de sécurité identifié

---

## Annexes

### Checklist rapide de validation

```markdown
## Quick Validation Checklist

### Installation
- [ ] Extension s'installe sans erreur
- [ ] Icône visible dans la barre Chrome
- [ ] Popup s'affiche correctement

### Fonctionnalités de base
- [ ] Bouton apparaît sur Gmail
- [ ] Sélection détectée
- [ ] Désélection détectée
- [ ] Export fonctionne
- [ ] Fichier téléchargé
- [ ] Contenu correct

### Interface
- [ ] Bouton lisible
- [ ] États visuels corrects
- [ ] Notifications s'affichent
- [ ] Pas d'erreur console

### Sécurité
- [ ] Pas de requêtes externes
- [ ] Pas de stockage de données
- [ ] Permissions minimales
```

---

*Plan de tests fonctionnels - Gmail Conversations Exporter v1.0.0*
*Dernière mise à jour : Février 2026*
