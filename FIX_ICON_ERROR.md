# Fix: Icon Loading Error

## The Problem

You're getting this error:
- `Could not load icon 'icons/icon16.png' specified in 'icons'.`
- `Could not load manifest.`

## The Solution

**You're loading the wrong folder!** 

The error shows you're trying to load from:
```
~/Documents/workspace/balaji/remark-extension
```

But you need to load from:
```
~/Documents/workspace/balaji/remark-extension/dist
```

## ✅ Correct Steps

1. **First, make sure you've built the extension:**
   ```bash
   cd remark-extension
   npm run build
   ```

2. **Then load the DIST folder in Chrome:**
   - Open Chrome → `chrome://extensions/`
   - Enable "Developer mode"
   - Click "Load unpacked"
   - Navigate to: `~/Documents/workspace/balaji/remark-extension/dist`
   - Select the `dist` folder (NOT the `remark-extension` folder)

## 🔍 How to Verify

After loading `dist`, you should see:
- ✅ No error messages
- ✅ Re:Mark extension appears in the list
- ✅ Extension icon shows in Chrome toolbar
- ✅ All icons are in `dist/icons/` folder

## 📁 Folder Structure

```
remark-extension/
├── src/              ← Source code (don't load this)
├── dist/             ← Compiled extension (LOAD THIS!)
│   ├── manifest.json
│   ├── icons/
│   │   ├── icon16.png
│   │   ├── icon48.png
│   │   └── icon128.png
│   └── ...
└── manifest.json     ← Source manifest (don't load this)
```

## ⚠️ Important

- The `dist` folder is created by `npm run build`
- Always load the `dist` folder, never the source folder
- If you make code changes, rebuild with `npm run build` first

## 🐛 Still Having Issues?

1. Make sure you built: `npm run build`
2. Check icons exist: `ls dist/icons/icon*.png`
3. Check manifest exists: `ls dist/manifest.json`
4. Try removing and reloading the extension
5. Check Chrome's error console for more details

