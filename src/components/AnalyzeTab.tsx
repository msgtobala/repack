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
        message: '✓ SEO analysis complete!',
      });
    } catch (error) {
      const err = error instanceof Error ? error : new Error('Unknown error occurred');
      setStatus({
        type: 'error',
        message: `✗ Error: ${err.message}`,
      });
      setAnalysis(null);
      console.error('Analysis error:', err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const models = analyzer.getModels(provider);

  return (
    <div>
      <div className="space-y-4 mb-4">
        <div>
          <label className="block text-sm font-medium mb-1.5 text-gray-700">
            Model Provider:
          </label>
          <select
            value={provider}
            onChange={(e) =>
              handleProviderChange(e.target.value as 'openai' | 'gemini')
            }
            className="w-full p-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-primary-500"
          >
            <option value="openai">OpenAI (GPT)</option>
            <option value="gemini">Google Gemini</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1.5 text-gray-700">
            Model:
          </label>
          <select
            value={model}
            onChange={(e) => handleModelChange(e.target.value)}
            className="w-full p-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-primary-500"
          >
            {models.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1.5 text-gray-700">
            API Key:
          </label>
          <input
            type="password"
            value={apiKey}
            onChange={(e) => handleApiKeyChange(e.target.value)}
            placeholder="Enter your API key"
            className="w-full p-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-primary-500"
          />
          <small className="block mt-1 text-xs text-gray-500">
            Your API key is stored locally and never shared
          </small>
        </div>

        <button
          onClick={handleAnalyze}
          disabled={!apiKey.trim() || isAnalyzing || !markdown}
          className="w-full flex items-center justify-center gap-2 py-3 px-5 bg-gradient-to-r from-primary-500 to-purple-600 text-white rounded-lg font-medium hover:shadow-lg hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0"
        >
          {isAnalyzing ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              <span>Analyzing...</span>
            </>
          ) : (
            <>
              <span>🔍</span>
              <span>Analyze SEO</span>
            </>
          )}
        </button>
      </div>

      {status && (
        <div
          className={`p-3 rounded-lg text-sm mb-4 ${
            status.type === 'success'
              ? 'bg-green-50 text-green-800 border border-green-200'
              : status.type === 'error'
              ? 'bg-red-50 text-red-800 border border-red-200'
              : 'bg-blue-50 text-blue-800 border border-blue-200'
          }`}
        >
          {status.message}
        </div>
      )}

      {analysis && <SEOResults analysis={analysis} />}
    </div>
  );
}

export default AnalyzeTab;
