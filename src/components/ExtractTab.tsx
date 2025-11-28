/// <reference types="chrome" />
import { useState } from 'react';
import { MarkdownConverter } from '../utils/markdown-converter';
import type {
  StatusMessage,
  ExtractResponse,
  DownloadResponse,
  DownloadRequest,
} from '../types';

function ExtractTab() {
  const [markdown, setMarkdown] = useState<string>('');
  const [isExtracting, setIsExtracting] = useState(false);
  const [status, setStatus] = useState<StatusMessage | null>(null);

  const handleExtract = async () => {
    setIsExtracting(true);
    setStatus({ type: 'info', message: 'Extracting content from page...' });

    try {
      // Query for active tab
      const tabs = await chrome.tabs.query({
        active: true,
        currentWindow: true,
      });

      if (!tabs || tabs.length === 0) {
        throw new Error('No active tab found');
      }

      const tab = tabs[0];

      if (!tab.id) {
        throw new Error('Tab ID is missing');
      }

      if (!tab.url) {
        throw new Error('Tab URL is missing');
      }

      // Check for restricted URLs
      if (
        tab.url.startsWith('chrome://') ||
        tab.url.startsWith('chrome-extension://') ||
        tab.url.startsWith('edge://') ||
        tab.url.startsWith('about:')
      ) {
        throw new Error(
          'Cannot extract content from Chrome internal pages. Please navigate to a regular website.'
        );
      }

      // Try to inject content script if needed
      try {
        await chrome.scripting.executeScript({
          target: { tabId: tab.id },
          files: ['content/content.js'],
        });
      } catch (injectError) {
        // Content script might already be injected, continue anyway
        console.log('Content script injection:', injectError);
      }

      // Send message to content script with timeout
      const response = await new Promise<ExtractResponse>((resolve, reject) => {
        const timeout = setTimeout(() => {
          reject(new Error('Request timeout: Content script did not respond'));
        }, 10000); // 10 second timeout

        chrome.tabs.sendMessage(
          tab.id!,
          { action: 'extractMarkdown' },
          (response: ExtractResponse | undefined) => {
            clearTimeout(timeout);

            if (chrome.runtime.lastError) {
              reject(new Error(chrome.runtime.lastError.message));
              return;
            }

            if (!response) {
              reject(new Error('No response from content script'));
              return;
            }

            if (!response.success) {
              reject(new Error(response.error || 'Failed to extract content'));
              return;
            }

            if (!response.html) {
              reject(new Error('No HTML content received'));
              return;
            }

            resolve(response);
          }
        );
      });

      // Convert to markdown
      // At this point, response.html is guaranteed to be defined due to validation above
      const converter = new MarkdownConverter();
      const extractedMarkdown = converter.convert(
        response.html!,
        response.url || tab.url || ''
      );

      if (!extractedMarkdown || extractedMarkdown.trim().length === 0) {
        throw new Error('Extracted markdown is empty');
      }

      setMarkdown(extractedMarkdown);

      // Save to storage for analyze tab
      await chrome.storage.local.set({ extractedMarkdown: extractedMarkdown });

      setStatus({
        type: 'success',
        message: `Successfully extracted ${extractedMarkdown.length} characters`,
      });
    } catch (error) {
      const err =
        error instanceof Error ? error : new Error('Unknown error occurred');
      setStatus({ type: 'error', message: `Error: ${err.message}` });
      console.error('Extraction error:', err);
    } finally {
      setIsExtracting(false);
    }
  };

  const handleSave = async () => {
    if (!markdown || markdown.trim().length === 0) {
      setStatus({
        type: 'error',
        message: 'No markdown to save. Please extract first.',
      });
      return;
    }

    try {
      // Query for active tab to get URL for filename
      const tabs = await chrome.tabs.query({
        active: true,
        currentWindow: true,
      });

      if (!tabs || tabs.length === 0 || !tabs[0].url) {
        // Fallback to generic filename if tab info unavailable
        const filename = `remark-${Date.now()}.md`;
        await downloadMarkdown(markdown, filename);
        return;
      }

      const tab = tabs[0];

      if (tab.url) {
        try {
          const url = new URL(tab.url);
          const domain = url.hostname.replace(/^www\./, '');
          const filename = `remark-${domain}-${Date.now()}.md`;
          await downloadMarkdown(markdown, filename);
        } catch {
          // If URL parsing fails, use generic filename
          const filename = `remark-${Date.now()}.md`;
          await downloadMarkdown(markdown, filename);
        }
      } else {
        // If no URL, use generic filename
        const filename = `remark-${Date.now()}.md`;
        await downloadMarkdown(markdown, filename);
      }
    } catch (error) {
      const err =
        error instanceof Error ? error : new Error('Unknown error occurred');
      setStatus({ type: 'error', message: `Error: ${err.message}` });
      console.error('Save error:', err);
    }
  };

  const downloadMarkdown = async (
    content: string,
    filename: string
  ): Promise<void> => {
    return new Promise<void>((resolve, reject) => {
      const timeout = setTimeout(() => {
        reject(new Error('Download request timeout'));
      }, 10000); // 10 second timeout

      const request: DownloadRequest = {
        action: 'downloadMarkdown',
        content: content,
        filename: filename,
      };

      chrome.runtime.sendMessage(
        request,
        (response: DownloadResponse | undefined) => {
          clearTimeout(timeout);

          if (chrome.runtime.lastError) {
            reject(new Error(chrome.runtime.lastError.message));
            return;
          }

          if (!response) {
            reject(new Error('No response from background script'));
            return;
          }

          if (!response.success) {
            reject(new Error(response.error || 'Failed to save'));
            return;
          }

          setStatus({
            type: 'success',
            message: 'Markdown file saved successfully!',
          });
          resolve();
        }
      );
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3">
        <button
          onClick={handleExtract}
          disabled={isExtracting}
          className="group relative flex items-center justify-center gap-2.5 py-3.5 px-5 bg-gradient-to-r from-primary-500 via-primary-600 to-violet-600 text-white rounded-lg font-semibold text-sm shadow-md shadow-primary-500/25 hover:shadow-lg hover:shadow-primary-500/35 hover:scale-[1.01] active:scale-[0.99] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:hover:shadow-md overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
          {isExtracting ? (
            <>
              <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin relative z-10"></div>
              <span className="relative z-10">Extracting...</span>
            </>
          ) : (
            <>
              <span className="material-symbols-outlined text-lg relative z-10">article</span>
              <span className="relative z-10">Extract as Markdown</span>
            </>
          )}
        </button>
        <button
          onClick={handleSave}
          disabled={!markdown || isExtracting}
          className="flex items-center justify-center gap-2.5 py-3 px-5 bg-white text-gray-700 rounded-lg font-semibold text-sm border border-gray-300 hover:bg-gray-50 hover:border-gray-400 hover:shadow-sm active:scale-[0.98] transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-white disabled:hover:border-gray-300 disabled:hover:shadow-none"
        >
          <span className="material-symbols-outlined text-lg">save</span>
          <span>Save Markdown</span>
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

      {markdown && (
        <div className="mt-6 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest">
              Preview
            </h3>
            <span className="text-xs text-gray-400 font-semibold bg-gray-100 px-2.5 py-1 rounded-md">
              {markdown.length.toLocaleString()} chars
            </span>
          </div>
          <div className="relative group">
            <textarea
              value={markdown}
              readOnly
              className="w-full min-h-[280px] p-4 border border-gray-300 rounded-lg font-mono text-xs bg-gray-50 resize-y focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-400 transition-all text-gray-800 leading-relaxed"
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default ExtractTab;
