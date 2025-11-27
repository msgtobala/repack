# Re:Mark - Chrome Extension (Vite + React + TypeScript)

A modern Chrome extension built with Vite, React, and TypeScript that extracts web pages as clean Markdown files and provides AI-powered SEO analysis using GPT and Gemini models.

## 🚀 Features

- **Markdown Extraction**: Convert any web page to clean, structured Markdown using Turndown
- **Save Functionality**: Save extracted Markdown files with metadata
- **AI-Powered SEO Analysis**: Analyze content using OpenAI GPT or Google Gemini
- **SEO Scoring**: Get a comprehensive SEO score (0-100) for your content
- **Improvement Suggestions**: Receive detailed before/after recommendations
- **Modern Stack**: Built with Vite, React, TypeScript, and Tailwind CSS

## 📦 Tech Stack

- **Vite** - Fast build tool and dev server
- **React 18** - UI framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Utility-first CSS
- **Turndown** - HTML to Markdown converter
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
│   ├── popup/              # Popup UI
│   │   ├── popup.html
│   │   ├── popup.tsx
│   │   ├── App.tsx
│   │   └── components/
│   │       ├── ExtractTab.tsx
│   │       ├── AnalyzeTab.tsx
│   │       └── SEOResults.tsx
│   ├── content/           # Content script
│   │   └── content.ts
│   ├── background/         # Background service worker
│   │   └── background.ts
│   ├── utils/              # Utilities
│   │   ├── markdown-converter.ts
│   │   └── seo-analyzer.ts
│   ├── manifest.json       # Extension manifest
│   └── index.css           # Tailwind CSS
├── public/
│   └── icons/              # Extension icons
├── vite.config.ts          # Vite configuration
├── tailwind.config.js      # Tailwind configuration
└── package.json
```

## 🎨 Styling

This project uses Tailwind CSS for styling. The configuration is in `tailwind.config.js`.

## 🔑 API Keys

### OpenAI
- Get your API key from: https://platform.openai.com/api-keys
- Supported models: GPT-4o, GPT-4 Turbo, GPT-3.5 Turbo

### Google Gemini
- Get your API key from: https://makersuite.google.com/app/apikey
- Supported models: Gemini 1.5 Pro, Gemini 1.5 Flash, Gemini 1.0 Pro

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

## 📄 License

MIT License - feel free to use and modify as needed.
