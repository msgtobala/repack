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
        message: `✓ Successfully extracted ${extractedMarkdown.length} characters`,
      });
    } catch (error) {
      const err =
        error instanceof Error ? error : new Error('Unknown error occurred');
      setStatus({ type: 'error', message: `✗ Error: ${err.message}` });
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
      setStatus({ type: 'error', message: `✗ Error: ${err.message}` });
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
            message: '✓ Markdown file saved successfully!',
          });
          resolve();
        }
      );
    });
  };

  return (
    <div>
      <div className="flex flex-col gap-3 mb-4">
        <button
          onClick={handleExtract}
          disabled={isExtracting}
          className="flex items-center justify-center gap-2 py-3 px-5 bg-gradient-to-r from-primary-500 to-purple-600 text-white rounded-lg font-medium hover:shadow-lg hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0"
        >
          {isExtracting ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              <span>Extracting...</span>
            </>
          ) : (
            <>
              <span>📄</span>
              <span>Extract as Markdown</span>
            </>
          )}
        </button>
        <button
          onClick={handleSave}
          disabled={!markdown || isExtracting}
          className="flex items-center justify-center gap-2 py-3 px-5 bg-gray-100 text-gray-800 rounded-lg font-medium hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <span>💾</span>
          <span>Save Markdown</span>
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

      {markdown && (
        <div className="mt-4">
          <h3 className="text-sm font-medium mb-2">Preview:</h3>
          <textarea
            value={markdown}
            readOnly
            className="w-full min-h-[200px] p-3 border border-gray-300 rounded-lg font-mono text-xs bg-gray-50 resize-y"
          />
        </div>
      )}
    </div>
  );
}

export default ExtractTab;
