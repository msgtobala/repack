/// <reference types="chrome" />

// Content script - runs in the context of web pages
// This script is injected into web pages to extract content

// Listen for messages from popup
chrome.runtime.onMessage.addListener((request: any, _sender: chrome.runtime.MessageSender, sendResponse: (response?: any) => void) => {
  if (request.action === 'extractMarkdown') {
    let hasResponded = false;
    
    const sendResponseOnce = (response: any) => {
      if (!hasResponded) {
        hasResponded = true;
        sendResponse(response);
      }
    };

    try {
      // Scroll to load lazy content
      const scrollHeight = document.documentElement.scrollHeight;
      const viewportHeight = window.innerHeight;
      let currentScroll = 0;
      let scrollInterval: number | null = null;
      let timeoutId: number | null = null;
      
      scrollInterval = setInterval(() => {
        window.scrollTo(0, currentScroll);
        currentScroll += viewportHeight;
        
        if (currentScroll >= scrollHeight) {
          if (scrollInterval) clearInterval(scrollInterval);
          if (timeoutId) clearTimeout(timeoutId);
          
          // Wait a bit for lazy content to load
          setTimeout(() => {
            const finalHtml = document.documentElement.outerHTML;
            sendResponseOnce({ success: true, html: finalHtml, url: window.location.href });
          }, 1000);
        }
      }, 100);
      
      // Fallback timeout - ensure we always respond
      timeoutId = setTimeout(() => {
        if (scrollInterval) clearInterval(scrollInterval);
        const finalHtml = document.documentElement.outerHTML;
        sendResponseOnce({ success: true, html: finalHtml, url: window.location.href });
      }, 5000);
      
      return true; // Keep channel open for async response
    } catch (error) {
      const err = error as Error;
      sendResponseOnce({ success: false, error: err.message });
      return false;
    }
  }
  
  return false;
});

