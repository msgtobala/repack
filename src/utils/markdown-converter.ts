import TurndownService from 'turndown';

export class MarkdownConverter {
  private turndownService: TurndownService;

  constructor() {
    this.turndownService = new TurndownService({
      headingStyle: 'atx',
      codeBlockStyle: 'fenced',
      bulletListMarker: '-',
      emDelimiter: '*',
      strongDelimiter: '**',
    });

    // Remove unwanted elements using Turndown's remove method
    // Note: 'svg' is not a standard HTML element, so we handle it separately
    this.turndownService.remove(['script', 'style', 'noscript', 'iframe', 'nav', 'header', 'footer']);

    // Configure Turndown to handle specific elements better
    this.turndownService.addRule('strikethrough', {
      filter: (node) => {
        return node.nodeName === 'DEL' || node.nodeName === 'S' || node.nodeName === 'STRIKE';
      },
      replacement: (content) => `~~${content}~~`,
    });
  }

  convert(html: string, url: string = ''): string {
    // Validate input
    if (!html || typeof html !== 'string') {
      throw new Error('Invalid HTML input');
    }

    // Create a temporary DOM to parse HTML
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');

    // Check for parsing errors
    const parserError = doc.querySelector('parsererror');
    if (parserError) {
      console.warn('HTML parsing errors detected, attempting to continue...');
    }

    // Remove unwanted elements from DOM before processing
    // More specific selectors first, then general ones
    const unwantedSelectors = [
      'script',
      'style',
      'noscript',
      'iframe',
      'svg',
      'nav',
      'header',
      'footer',
      'aside',
      '.ad',
      '.advertisement',
      '.ads',
      '[class*="ad-"]',
      '[id*="ad-"]',
      '[class*="sidebar"]',
      '[class*="menu"]:not([class*="content"]):not([class*="main"])',
      '[class*="navigation"]',
      '[class*="cookie"]',
      '[class*="consent"]',
      '[class*="popup"]',
      '[class*="modal"]',
      '[id*="sidebar"]',
      '[id*="menu"]:not([id*="content"]):not([id*="main"])',
      '[id*="navigation"]',
    ];

    unwantedSelectors.forEach((selector) => {
      try {
        const elements = doc.querySelectorAll(selector);
        elements.forEach((el) => el.remove());
      } catch {
        // Ignore invalid selectors
      }
    });

    // Get title - try multiple sources
    let title = doc.querySelector('title')?.textContent?.trim() || '';
    if (!title) {
      title = doc.querySelector('h1')?.textContent?.trim() || '';
    }
    if (!title) {
      title = doc.querySelector('meta[property="og:title"]')?.getAttribute('content')?.trim() || '';
    }

    const date = new Date().toISOString().split('T')[0];

    // Try to find main content - prioritize specific selectors first
    // Order matters: more specific selectors should come first
    let mainContent: Element | null = null;
    const contentSelectors = [
      'main',
      'article',
      '[role="main"]',
      '#content',
      '#main-content',
      '.main-content',
      '.entry-content',
      '.post-content',
      '.article-content',
      '.content-main',
      '.content-wrapper',
      '.post',
      '.article',
      '.content',
      '[class*="content"]:not([class*="sidebar"]):not([class*="menu"]):not([class*="ad"])',
      '[id*="content"]:not([id*="sidebar"]):not([id*="menu"]):not([id*="ad"])',
    ];

    // Minimum content length threshold (reduced from 100 to 50 for better coverage)
    const MIN_CONTENT_LENGTH = 50;

    for (const selector of contentSelectors) {
      try {
        const element = doc.querySelector(selector);
        if (element) {
          const textContent = element.textContent?.trim() || '';
          // Check if element has substantial content and is not likely a navigation/menu
          const isLikelyContent = 
            textContent.length >= MIN_CONTENT_LENGTH &&
            !element.closest('nav') &&
            !element.closest('header') &&
            !element.closest('footer') &&
            !element.closest('aside');

          if (isLikelyContent) {
            mainContent = element;
            break;
          }
        }
      } catch {
        // Continue to next selector
      }
    }

    // Fallback to body if no main content found
    if (!mainContent || !doc.body) {
      mainContent = doc.body || doc.documentElement;
    }

    if (!mainContent) {
      throw new Error('Could not find any content to extract');
    }

    // Convert to markdown
    let markdown = '';

    if (title) {
      markdown += `# ${title}\n\n`;
    }

    if (url) {
      markdown += `**Source:** [${url}](${url})\n`;
    }
    markdown += `**Extracted:** ${date}\n\n`;
    markdown += '---\n\n';

    // Convert main content - pass DOM node directly to Turndown (better than innerHTML)
    try {
      // Clone the node to avoid modifying the original
      const clonedContent = mainContent.cloneNode(true) as HTMLElement;
      
      // Remove any remaining unwanted elements from the clone (more efficient: do it once)
      unwantedSelectors.forEach((selector) => {
        try {
          const elements = clonedContent.querySelectorAll(selector);
          elements.forEach((el) => el.remove());
        } catch {
          // Ignore invalid selectors
        }
      });

      // Use Turndown with the DOM node directly
      // Handle case where clonedContent might not be HTMLElement
      let converted: string;
      // Check if it's a valid node type for Turndown
      const nodeType = clonedContent.nodeType;
      if (nodeType === Node.ELEMENT_NODE || nodeType === Node.DOCUMENT_FRAGMENT_NODE) {
        converted = this.turndownService.turndown(clonedContent as HTMLElement | DocumentFragment);
      } else {
        // Fallback to innerHTML if not a valid element
        const contentHtml = mainContent.innerHTML;
        converted = this.turndownService.turndown(contentHtml);
      }
      
      // Only add if there's actual content
      if (converted && converted.trim().length > 0) {
        markdown += converted;
      } else {
        // Fallback: try with innerHTML if node conversion fails
        const fallbackHtml = mainContent.innerHTML;
        if (fallbackHtml && fallbackHtml.trim().length > 0) {
          const fallbackConverted = this.turndownService.turndown(fallbackHtml);
          if (fallbackConverted && fallbackConverted.trim().length > 0) {
            markdown += fallbackConverted;
          } else {
            throw new Error('Content conversion resulted in empty markdown');
          }
        } else {
          throw new Error('No content found in selected element');
        }
      }
    } catch (error) {
      console.error('Error converting to markdown:', error);
      // Final fallback: try with innerHTML approach
      try {
        const contentHtml = mainContent.innerHTML;
        if (!contentHtml || contentHtml.trim().length === 0) {
          throw new Error('No HTML content available');
        }
        const converted = this.turndownService.turndown(contentHtml);
        if (converted && converted.trim().length > 0) {
          markdown += converted;
        } else {
          throw new Error('Markdown conversion produced empty result');
        }
      } catch (error) {
        console.error('Fallback conversion also failed:', error);
        throw new Error(`Failed to convert HTML to markdown: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    }

    const result = markdown.trim();
    if (!result || result.length === 0) {
      throw new Error('Extracted markdown is empty');
    }

    return result;
  }
}


