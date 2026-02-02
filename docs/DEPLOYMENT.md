# 📦 Documentation de Mise en Production

## Gmail Conversations Exporter - Guide de Déploiement

### 📋 Table des matières

1. [Prérequis](#prérequis)
2. [Préparation au déploiement](#préparation-au-déploiement)
3. [Procédure de déploiement interne](#procédure-de-déploiement-interne)
4. [Publication Chrome Web Store](#publication-chrome-web-store)
5. [Mise à jour de l'extension](#mise-à-jour-de-lextension)
6. [Recommandations de sécurité](#recommandations-de-sécurité)
7. [Maintenance](#maintenance)

---

## Prérequis

### Environnement de développement

```
- Node.js >= 14.x
- Chrome >= 88
- Git (optionnel)
```

### Fichiers requis

```
export-gmail-messages/
├── manifest.json          # Configuration de l'extension
├── content.js             # Script principal
├── styles.css             # Styles CSS
├── popup.html             # Interface popup
├── popup.js               # Script popup
└── icons/
    ├── icon16.png         # Icône 16x16
    ├── icon48.png         # Icône 48x48
    └── icon128.png        # Icône 128x128
```

### Vérification pré-déploiement

```bash
# Structure des fichiers
ls -la

# Validation du manifest
cat manifest.json | python3 -m json.tool

# Taille des fichiers (limite CWS: 2MB zippé)
du -sh .
```

---

## Préparation au déploiement

### 1. Vérification du manifest.json

```json
{
  "manifest_version": 3,
  "name": "Gmail Conversations Exporter",
  "version": "1.0.0",              // Incrémenter à chaque release
  "description": "...",            // Max 132 caractères
  "permissions": ["activeTab"],    // Permissions minimales
  "host_permissions": ["https://mail.google.com/*"]
}
```

### 2. Versioning

Suivre le [Semantic Versioning](https://semver.org/) :
- **MAJOR** : Changements incompatibles
- **MINOR** : Nouvelles fonctionnalités rétrocompatibles
- **PATCH** : Corrections de bugs

### 3. Création du package

```bash
# Méthode 1 : ZIP manuel
cd export-gmail-messages
zip -r ../gmail-exporter-v1.0.0.zip . -x "*.git*" -x "*.DS_Store" -x "docs/*" -x "scripts/*" -x "tests/*"

# Méthode 2 : Script automatisé
./scripts/build.sh
```

### 4. Script de build

Créer `scripts/build.sh` :

```bash
#!/bin/bash
set -e

VERSION=$(grep '"version"' manifest.json | sed 's/.*"version": "\(.*\)".*/\1/')
OUTPUT_DIR="dist"
PACKAGE_NAME="gmail-exporter-v${VERSION}"

echo "Building Gmail Exporter v${VERSION}..."

# Nettoyage
rm -rf $OUTPUT_DIR
mkdir -p $OUTPUT_DIR

# Copie des fichiers nécessaires
cp manifest.json $OUTPUT_DIR/
cp content.js $OUTPUT_DIR/
cp styles.css $OUTPUT_DIR/
cp popup.html $OUTPUT_DIR/
cp popup.js $OUTPUT_DIR/
cp -r icons $OUTPUT_DIR/

# Création du ZIP
cd $OUTPUT_DIR
zip -r "../${PACKAGE_NAME}.zip" .
cd ..

# Vérification
echo ""
echo "Package created: ${PACKAGE_NAME}.zip"
echo "Size: $(du -h ${PACKAGE_NAME}.zip | cut -f1)"
unzip -l "${PACKAGE_NAME}.zip"

echo ""
echo "✅ Build complete!"
```

---

## Procédure de déploiement interne

### Option A : Distribution manuelle

#### Étape 1 : Partager le dossier

```bash
# Via réseau partagé
cp -r export-gmail-messages /path/to/shared/drive/

# Via archive
zip -r gmail-exporter.zip export-gmail-messages/
```

#### Étape 2 : Instructions d'installation (pour les utilisateurs)

1. Télécharger le dossier de l'extension
2. Ouvrir `chrome://extensions/`
3. Activer le "Mode développeur"
4. Cliquer sur "Charger l'extension non empaquetée"
5. Sélectionner le dossier

### Option B : Déploiement via GPO (Entreprise)

#### Configuration de la politique Chrome

```json
// ExtensionInstallForcelist
{
  "ExtensionInstallForcelist": [
    "extension_id;https://your-server.com/updates.xml"
  ]
}
```

#### Fichier updates.xml

```xml
<?xml version='1.0' encoding='UTF-8'?>
<gupdate xmlns='http://www.google.com/update2/response' protocol='2.0'>
  <app appid='[EXTENSION_ID]'>
    <updatecheck codebase='https://your-server.com/gmail-exporter.crx' 
                 version='1.0.0' />
  </app>
</gupdate>
```

### Option C : Chrome Enterprise (recommandé)

1. Connectez-vous à [Google Admin Console](https://admin.google.com)
2. Allez dans Appareils → Chrome → Applications et extensions
3. Ajoutez l'extension par ID ou fichier

---

## Publication Chrome Web Store

### Prérequis

- Compte développeur Chrome Web Store ($5 une fois)
- Images promotionnelles :
  - Capture d'écran 1280x800 ou 640x400 (min 1, max 5)
  - Icône 128x128 (store icon)
  - Image promotionnelle 440x280 (optionnel)

### Étapes de publication

#### 1. Créer le compte développeur

1. Rendez-vous sur [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole)
2. Payez les frais d'inscription ($5)
3. Vérifiez votre identité

#### 2. Préparer les assets

```
assets/
├── screenshots/
│   ├── screenshot1.png (1280x800)
│   └── screenshot2.png (1280x800)
├── promo/
│   └── promo-440x280.png
└── store-icon-128.png
```

#### 3. Soumettre l'extension

1. Cliquez sur "Nouvel élément"
2. Uploadez le fichier ZIP
3. Remplissez les informations :
   - **Nom** : Gmail Conversations Exporter
   - **Description** : (voir ci-dessous)
   - **Catégorie** : Productivité
   - **Langue** : Français
   - **Captures d'écran** : Upload

#### 4. Description pour le Store

```
📤 Gmail Conversations Exporter - Exportez vos emails en un clic

Exportez facilement vos conversations Gmail sélectionnées vers un fichier texte téléchargeable.

✨ FONCTIONNALITÉS
• Sélectionnez des conversations via les cases à cocher Gmail
• Cliquez sur Export pour télécharger un fichier structuré
• Détection automatique de vos sélections
• Indicateurs visuels de progression

🔒 CONFIDENTIALITÉ
• Aucune donnée collectée
• Tout reste sur votre ordinateur
• Permissions minimales requises

📋 FORMAT D'EXPORT
• Sujet, date, participants
• Expéditeur et destinataires
• Contenu des messages
• Séparateurs clairs entre conversations

💡 CAS D'USAGE
• Archivage de conversations importantes
• Documentation de projets
• Sauvegarde locale
• Partage de threads complets

⚡ SIMPLE ET RAPIDE
1. Sélectionnez vos emails
2. Cliquez sur Export
3. C'est fait !

Support : [votre email]
```

#### 5. Politique de confidentialité

Créer une page avec :

```markdown
# Politique de Confidentialité - Gmail Conversations Exporter

**Dernière mise à jour : Février 2026**

## Données collectées
Cette extension ne collecte aucune donnée personnelle.

## Données traitées
- Les données des emails sont lues localement pour générer l'export
- Aucune donnée n'est transmise à des serveurs externes
- Les données ne sont jamais stockées par l'extension

## Permissions
- `activeTab` : Accéder à l'onglet Gmail actif
- `mail.google.com` : Interagir avec l'interface Gmail

## Contact
[Votre email de contact]
```

#### 6. Soumettre pour review

- Review initiale : 1-3 jours ouvrés
- Réponse par email si rejet

---

## Mise à jour de l'extension

### Processus de mise à jour

```bash
# 1. Mettre à jour le code

# 2. Incrémenter la version dans manifest.json
sed -i 's/"version": "1.0.0"/"version": "1.1.0"/' manifest.json

# 3. Créer le nouveau package
./scripts/build.sh

# 4. Tester localement

# 5. Déployer
```

### Pour le Chrome Web Store

1. Dashboard → Sélectionner l'extension
2. Package → Upload new package
3. Soumettre pour review

### Pour déploiement interne

1. Mettre à jour le fichier sur le serveur/partage
2. Les utilisateurs doivent recharger l'extension manuellement
   - Ou utiliser le fichier `updates.xml` pour auto-update

---

## Recommandations de sécurité

### Bonnes pratiques

| Pratique | Importance | Description |
|----------|------------|-------------|
| Permissions minimales | 🔴 Critique | N'utiliser que les permissions nécessaires |
| CSP stricte | 🟠 Haute | Content Security Policy dans manifest |
| Pas d'eval() | 🔴 Critique | Éviter l'exécution de code dynamique |
| HTTPS uniquement | 🟠 Haute | Pas de requêtes HTTP |
| Sanitization | 🟠 Haute | Nettoyer les données utilisateur |

### Audit de sécurité

Avant chaque release :

```bash
# Vérifier les permissions
grep -E "permissions|host_permissions" manifest.json

# Rechercher eval/Function
grep -rn "eval\|new Function" *.js

# Vérifier les URLs
grep -rn "http://" *.js
```

### Rapports de vulnérabilité

Mettre en place un canal de signalement :
- Email dédié : security@votredomaine.com
- Formulaire de contact
- Programme de bug bounty (optionnel)

---

## Maintenance

### Monitoring

- Surveiller les reviews Chrome Web Store
- Tracker les erreurs via console logs
- Monitorer les changements d'API Gmail

### Calendrier de maintenance

| Fréquence | Action |
|-----------|--------|
| Hebdomadaire | Vérifier les reviews |
| Mensuel | Test de l'extension sur Gmail |
| Trimestriel | Audit de sécurité |
| Annuel | Revue complète du code |

### Réponse aux incidents

1. **Détection** : Rapport utilisateur ou monitoring
2. **Évaluation** : Gravité et impact
3. **Correction** : Développement du fix
4. **Test** : Validation complète
5. **Déploiement** : Publication urgente si critique
6. **Communication** : Informer les utilisateurs si nécessaire

---

## Checklist de release

```markdown
## Pre-release Checklist v1.x.x

### Code
- [ ] Tous les tests passent
- [ ] Pas d'erreurs console
- [ ] Code review effectuée
- [ ] Version incrémentée

### Package
- [ ] ZIP créé correctement
- [ ] Taille < 2MB
- [ ] Tous les fichiers inclus
- [ ] Pas de fichiers sensibles

### Test
- [ ] Installation propre testée
- [ ] Mise à jour testée
- [ ] Chrome stable testé
- [ ] Fonctionnalités principales validées

### Documentation
- [ ] README à jour
- [ ] Changelog mis à jour
- [ ] Version notes préparées

### Déploiement
- [ ] Backup de la version précédente
- [ ] Package uploadé
- [ ] Review soumise / Déployé
- [ ] Vérification post-déploiement
```

---

*Document de référence pour le déploiement de Gmail Conversations Exporter*
*Version 1.0.0 - Février 2026*
