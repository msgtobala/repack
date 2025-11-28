#!/bin/bash

# Script to package the Chrome extension for deployment
# Usage: ./package-extension.sh

set -e

echo "📦 Packaging Re:Mark Chrome Extension..."

# Build the extension
echo "🔨 Building extension..."
npm run build

# Check if dist folder exists
if [ ! -d "dist" ]; then
    echo "❌ Error: dist folder not found. Build failed?"
    exit 1
fi

# Get version from manifest
VERSION=$(node -p "require('./dist/manifest.json').version")
EXTENSION_NAME="remark-extension-v${VERSION}"

# Create zip file
echo "📦 Creating ZIP file..."
cd dist
zip -r "../${EXTENSION_NAME}.zip" . -x "*.DS_Store" -x "__MACOSX/*"

cd ..

echo "✅ Extension packaged successfully!"
echo "📁 Package: ${EXTENSION_NAME}.zip"
echo ""
echo "Next steps:"
echo "1. Go to https://chrome.google.com/webstore/devconsole"
echo "2. Click 'New Item'"
echo "3. Upload ${EXTENSION_NAME}.zip"
echo "4. Fill out the store listing form"
echo "5. Submit for review"

