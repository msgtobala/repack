# Re:Mark - Chrome Extension (Vite + React + TypeScript)

A modern Chrome extension built with Vite, React, and TypeScript that extracts web pages as clean Markdown files and provides AI-powered SEO analysis using GPT and Gemini models.

## 🚀 Features

- **Markdown Extraction**: Convert any web page to clean, structured Markdown using Turndown
- **Save Functionality**: Save extracted Markdown files with metadata
- **AI-Powered SEO Analysis**: Analyze content using OpenAI GPT or Google Gemini
- **SEO Scoring**: Get a comprehensive SEO score (0-100) for your content
- **Improvement Suggestions**: Receive detailed before/after recommendations
- **Modern Stack**: Built with Vite, React, TypeScript, and Tailwind CSS
- **Modern UI**: Clean, spacious design with Material Design icons
- **Type Safety**: Full TypeScript coverage with proper type definitions

## 📦 Tech Stack

- **Vite** - Fast build tool and dev server
- **React 19** - UI framework
- **TypeScript** - Type safety
- **Tailwind CSS v4** - Utility-first CSS framework
- **Material Symbols** - Google Material Icons
- **Turndown** - HTML to Markdown converter
- **@google/generative-ai** - Official Google Gemini SDK
- **CRXJS** - Vite plugin for Chrome extensions

## 🛠️ Development

### Prerequisites

- Node.js 20.19.0+ or 22.12.0+
- npm or yarn

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Package for Chrome Web Store deployment
npm run package
```

### Loading the Extension

1. Build the extension: `npm run build`
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable "Developer mode" (toggle in top right)
4. Click "Load unpacked"
5. Select the `dist` folder from the project root

## 📁 Project Structure

```
remark-extension/
├── src/
│   ├── components/         # React components
│   │   ├── ExtractTab.tsx  # Markdown extraction UI
│   │   ├── AnalyzeTab.tsx  # SEO analysis UI
│   │   └── SEOResults.tsx  # SEO results display
│   ├── content/           # Content script
│   │   └── content.ts      # Injected into web pages
│   ├── background/         # Background service worker
│   │   └── background.ts   # Handles downloads
│   ├── utils/              # Utility functions
│   │   ├── markdown-converter.ts  # HTML to Markdown
│   │   └── seo-analyzer.ts        # AI SEO analysis
│   ├── types/              # TypeScript type definitions
│   │   ├── extract.ts
│   │   ├── seo.ts
│   │   └── index.ts
│   ├── App.tsx             # Main app component
│   ├── main.tsx            # React entry point
│   ├── index.html          # HTML entry point
│   ├── index.css           # Tailwind CSS styles
│   └── manifest.json       # Extension manifest
├── public/
│   └── icons/              # Extension icons (16, 48, 128)
├── dist/                   # Build output (generated)
├── vite.config.ts          # Vite configuration
├── tailwind.config.js      # Tailwind configuration
├── package.json
└── manifest.json           # Root manifest (used by build)
```

## 🎨 Styling

This project uses **Tailwind CSS v4** for styling with a modern, Mac-app inspired design:
- Clean, spacious interface
- Professional typography hierarchy
- Material Design icons (Google Material Symbols)
- Smooth animations and transitions
- Custom color palette with primary purple/violet theme

The configuration is in `tailwind.config.js` and `src/index.css`.

## 🔑 API Keys

### OpenAI
- Get your API key from: https://platform.openai.com/api-keys
- Supported models: GPT-4o, GPT-4 Turbo, GPT-3.5 Turbo

### Google Gemini
- Get your API key from: https://makersuite.google.com/app/apikey
- Supported models: Gemini 2.5 Pro, Gemini 2.5 Flash

**Note**: API keys are stored locally in your browser and never shared.

## 📝 Usage

### Extracting Markdown

1. Navigate to any web page
2. Click the Re:Mark extension icon
3. Click "Extract as Markdown" in the Extract tab
4. Preview the extracted content
5. Click "Save Markdown" to download the file

### Analyzing SEO

1. First, extract markdown from a page
2. Switch to the "Analyze" tab
3. Select your model provider (OpenAI or Google Gemini)
4. Choose a model
5. Enter your API key
6. Click "Analyze SEO"
7. View your SEO score and improvement suggestions

## 🐛 Troubleshooting

### Build Issues

- Make sure Node.js version matches requirements
- Delete `node_modules` and `dist` folders, then run `npm install` again

### Extension Not Loading

- Check that `dist` folder exists after building
- Verify `manifest.json` is valid
- Check Chrome's extension error page for details

### Content Extraction Fails

- Make sure you're on a regular website (not chrome:// pages)
- Try refreshing the page and extracting again

### API Key Issues

- Verify your API key is correct and has sufficient credits
- For OpenAI: Check your API key at https://platform.openai.com/api-keys
- For Gemini: Check your API key at https://makersuite.google.com/app/apikey
- Ensure the selected model is available for your API key

## 🚀 Deployment

To deploy to the Chrome Web Store:

1. **Build and package:**
   ```bash
   npm run package
   ```
   This creates `remark-extension.zip` ready for upload.

2. **Upload to Chrome Web Store:**
   - Go to https://chrome.google.com/webstore/devconsole
   - Click "New Item"
   - Upload the ZIP file
   - Fill out the store listing (see `STORE_LISTING.md` for ready-to-use descriptions)
   - Submit for review

For detailed deployment instructions, see [`DEPLOYMENT.md`](./DEPLOYMENT.md).

## 📚 Additional Documentation

- [`DEPLOYMENT.md`](./DEPLOYMENT.md) - Complete deployment guide
- [`STORE_LISTING.md`](./STORE_LISTING.md) - Chrome Web Store listing content

## 📄 License

MIT License - feel free to use and modify as needed.
