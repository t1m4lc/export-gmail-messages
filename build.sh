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