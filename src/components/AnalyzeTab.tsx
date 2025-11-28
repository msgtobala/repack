/// <reference types="chrome" />
import { useState, useEffect, useCallback, useMemo } from 'react';
import { SEOAnalyzer } from '../utils/seo-analyzer';
import SEOResults from './SEOResults';
import type {
  AnalysisResult,
  ProviderType,
  StatusMessage,
  StoredSettings,
} from '../types';

function AnalyzeTab() {
  const [provider, setProvider] = useState<ProviderType>('openai');
  const [model, setModel] = useState('gpt-4o');
  const [apiKey, setApiKey] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [status, setStatus] = useState<StatusMessage | null>(null);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [markdown, setMarkdown] = useState<string>('');

  // Create analyzer instance once (doesn't need to be in state)
  const analyzer = useMemo(() => new SEOAnalyzer(), []);

  const saveSettings = useCallback(
    (prov: ProviderType, mod: string, key: string) => {
      try {
        chrome.storage.local.set({ provider: prov, model: mod, apiKey: key });
      } catch (error) {
        console.error('Failed to save settings:', error);
      }
    },
    []
  );

  // Load saved settings from storage
  useEffect(() => {
    const loadSettings = async () => {
      try {
        const result = (await chrome.storage.local.get([
          'provider',
          'model',
          'apiKey',
          'extractedMarkdown',
        ])) as StoredSettings;

        // Validate and set provider
        if (result.provider && (result.provider === 'openai' || result.provider === 'gemini')) {
          setProvider(result.provider);
        }

        // Validate and set model
        if (result.model && typeof result.model === 'string') {
          const currentProvider = (result.provider as ProviderType) || 'openai';
          const availableModels = analyzer.getModels(currentProvider);
          if (availableModels.includes(result.model)) {
            setModel(result.model);
          }
        }

        // Set API key
        if (result.apiKey && typeof result.apiKey === 'string') {
          setApiKey(result.apiKey);
        }

        // Set markdown
        if (result.extractedMarkdown && typeof result.extractedMarkdown === 'string') {
          setMarkdown(result.extractedMarkdown);
        }
      } catch (error) {
        console.error('Failed to load settings:', error);
      }
    };

    loadSettings();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Only run once on mount

  // Update model when provider changes
  useEffect(() => {
    const models = analyzer.getModels(provider);
    if (models.length > 0 && !models.includes(model)) {
      setModel(models[0]);
      // Save the new model
      saveSettings(provider, models[0], apiKey);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [provider, saveSettings]); // Only depend on provider and saveSettings

  const handleProviderChange = (newProvider: string) => {
    // Validate provider
    if (newProvider !== 'openai' && newProvider !== 'gemini') {
      setStatus({
        type: 'error',
        message: 'Invalid provider selected',
      });
      return;
    }

    const providerType = newProvider as ProviderType;
    setProvider(providerType);
    const models = analyzer.getModels(providerType);
    if (models.length > 0) {
      setModel(models[0]);
      saveSettings(providerType, models[0], apiKey);
    }
  };

  const handleModelChange = (newModel: string) => {
    // Validate model exists for current provider
    const availableModels = analyzer.getModels(provider);
    if (!availableModels.includes(newModel)) {
      setStatus({
        type: 'error',
        message: 'Invalid model selected for this provider',
      });
      return;
    }

    setModel(newModel);
    saveSettings(provider, newModel, apiKey);
  };

  const handleApiKeyChange = (newKey: string) => {
    setApiKey(newKey);
    saveSettings(provider, model, newKey);
  };

  const handleAnalyze = async () => {
    // Validate markdown
    if (!markdown || markdown.trim().length === 0) {
      setStatus({
        type: 'info',
        message: 'Please extract markdown first from the Extract tab.',
      });
      return;
    }

    // Validate API key
    if (!apiKey || !apiKey.trim()) {
      setStatus({
        type: 'error',
        message: 'Please enter your API key.',
      });
      return;
    }

    // Validate model
    const availableModels = analyzer.getModels(provider);
    if (!availableModels.includes(model)) {
      setStatus({
        type: 'error',
        message: 'Invalid model selected. Please select a valid model.',
      });
      return;
    }

    setIsAnalyzing(true);
    setStatus({
      type: 'info',
      message: 'Analyzing SEO with AI... This may take a moment.',
    });
    setAnalysis(null);

    try {
      const result = await analyzer.analyze(markdown, provider, model, apiKey.trim());
      setAnalysis(result);
      setStatus({
        type: 'success',
        message: 'SEO analysis complete!',
      });
    } catch (error) {
      const err = error instanceof Error ? error : new Error('Unknown error occurred');
      setStatus({
        type: 'error',
        message: `Error: ${err.message}`,
      });
      setAnalysis(null);
      console.error('Analysis error:', err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const models = analyzer.getModels(provider);

  return (
    <div className="space-y-6">
      <div className="space-y-5">
        <div className="space-y-2">
          <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest">
            Model Provider
          </label>
          <select
            value={provider}
            onChange={(e) =>
              handleProviderChange(e.target.value as 'openai' | 'gemini')
            }
            className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg text-sm font-semibold text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all hover:border-gray-400 appearance-none cursor-pointer"
          >
            <option value="openai">OpenAI (GPT)</option>
            <option value="gemini">Google Gemini</option>
          </select>
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest">
            Model
          </label>
          <select
            value={model}
            onChange={(e) => handleModelChange(e.target.value)}
            className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg text-sm font-semibold text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all hover:border-gray-400 appearance-none cursor-pointer"
          >
            {models.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest">
            API Key
          </label>
          <input
            type="password"
            value={apiKey}
            onChange={(e) => handleApiKeyChange(e.target.value)}
            placeholder="sk-..."
            className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg text-sm font-mono text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all hover:border-gray-400"
          />
          <p className="text-xs text-gray-400 font-semibold mt-1.5">
            Your API key is stored locally and never shared
          </p>
        </div>

        <button
          onClick={handleAnalyze}
          disabled={!apiKey.trim() || isAnalyzing || !markdown}
          className="w-full group relative flex items-center justify-center gap-2.5 py-3.5 px-5 bg-gradient-to-r from-primary-500 via-primary-600 to-violet-600 text-white rounded-lg font-semibold text-sm shadow-md shadow-primary-500/25 hover:shadow-lg hover:shadow-primary-500/35 hover:scale-[1.01] active:scale-[0.99] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:hover:shadow-md overflow-hidden mt-2"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
          {isAnalyzing ? (
            <>
              <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin relative z-10"></div>
              <span className="relative z-10">Analyzing...</span>
            </>
          ) : (
            <>
              <span className="material-symbols-outlined text-lg relative z-10">search</span>
              <span className="relative z-10">Analyze SEO</span>
            </>
          )}
        </button>
      </div>

      {status && (
        <div
          className={`p-3.5 rounded-lg text-sm font-medium shadow-sm border backdrop-blur-sm ${
            status.type === 'success'
              ? 'bg-emerald-50/90 text-emerald-900 border-emerald-200/80'
              : status.type === 'error'
              ? 'bg-rose-50/90 text-rose-900 border-rose-200/80'
              : 'bg-blue-50/90 text-blue-900 border-blue-200/80'
          }`}
        >
          <div className="flex items-start gap-2.5">
            <span className="material-symbols-outlined text-lg mt-0.5 flex-shrink-0">
              {status.type === 'success' ? 'check_circle' : status.type === 'error' ? 'error' : 'info'}
            </span>
            <span className="leading-relaxed">{status.message}</span>
          </div>
        </div>
      )}

      {analysis && <SEOResults analysis={analysis} />}
    </div>
  );
}

export default AnalyzeTab;
