# How to Load the Extension

## ✅ Fixed Issues

The manifest file issue has been resolved! The extension should now load correctly.

## 📦 Loading Steps

1. **Build the extension:**
   ```bash
   cd remark-extension
   npm run build
   ```

2. **Load in Chrome:**
   - Open Chrome → `chrome://extensions/`
   - Enable "Developer mode" (toggle in top right)
   - Click "Load unpacked"
   - **IMPORTANT:** Select the `dist` folder, NOT the `remark-extension` folder
   - The path should be: `~/Documents/workspace/balaji/remark-extension/dist`

## ⚠️ Common Mistakes

- ❌ **Don't load** `remark-extension` folder
- ✅ **Do load** `remark-extension/dist` folder

The `dist` folder contains the compiled extension with the correct manifest.json file.

## 🔍 Verify It's Working

After loading, you should see:
- Re:Mark extension in your extensions list
- No error messages
- Extension icon appears in Chrome toolbar
- Clicking the icon opens the popup

## 🐛 If You Still See Errors

1. Make sure you're loading the `dist` folder
2. Check that `dist/manifest.json` exists
3. Try reloading the extension (click the reload icon)
4. Check Chrome's extension error page for details

## 📝 Note

The manifest.json is now in the project root (not in src/), which is what CRXJS expects. The build process handles all the path transformations automatically.

