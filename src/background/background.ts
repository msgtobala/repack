/// <reference types="chrome" />

// Background service worker
chrome.runtime.onInstalled.addListener(() => {
  console.log('Re:Mark extension installed');
});

// Handle download requests
chrome.runtime.onMessage.addListener((request: any, _sender: chrome.runtime.MessageSender, sendResponse: (response?: any) => void) => {
  if (request.action === 'downloadMarkdown') {
    // Use async/await pattern for better error handling
    (async () => {
      try {
        const filename = request.filename || `remark-${Date.now()}.md`;
        
        // Use data URL instead of Blob URL (service workers don't support URL.createObjectURL)
        // Encode the content as a data URI
        const content = request.content || '';
        const dataUrl = 'data:text/markdown;charset=utf-8,' + encodeURIComponent(content);
        
        await new Promise<void>((resolve, reject) => {
          chrome.downloads.download({
            url: dataUrl,
            filename: filename,
            saveAs: true
          }, (downloadId) => {
            if (chrome.runtime.lastError) {
              reject(new Error(chrome.runtime.lastError.message));
            } else if (downloadId) {
              resolve();
            } else {
              reject(new Error('Download failed: no download ID returned'));
            }
          });
        });
        
        sendResponse({ success: true });
      } catch (error) {
        const err = error as Error;
        sendResponse({ success: false, error: err.message });
      }
    })();
    
    return true; // Keep channel open for async response
  }
  return false;
});

