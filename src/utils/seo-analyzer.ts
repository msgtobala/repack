import { GoogleGenerativeAI } from '@google/generative-ai';
import type {
  Provider,
  SEOAnalysis,
  SEOImprovement,
  ProviderType,
  OpenAIErrorResponse,
  OpenAIResponse,
  ParsedAnalysisResponse,
} from '../types';

export class SEOAnalyzer {
  private providers: Record<string, Provider>;

  constructor() {
    this.providers = {
      openai: {
        name: 'OpenAI',
        baseUrl: 'https://api.openai.com/v1/chat/completions',
        models: ['gpt-4o', 'gpt-4-turbo', 'gpt-3.5-turbo'],
      },
      gemini: {
        name: 'Google Gemini',
        baseUrl: 'https://generativelanguage.googleapis.com/v1beta/models',
        models: ['gemini-2.5-flash', 'gemini-2.5-pro'],
      },
    };
  }

  async analyze(
    markdown: string,
    provider: string,
    model: string,
    apiKey: string
  ): Promise<SEOAnalysis> {
    // Validate inputs
    if (!markdown || !markdown.trim()) {
      throw new Error('No markdown content to analyze');
    }

    if (!apiKey || !apiKey.trim()) {
      throw new Error('API key is required');
    }

    if (!model || !model.trim()) {
      throw new Error('Model name is required');
    }

    const providerType = provider as ProviderType;

    if (providerType === 'openai') {
      return await this.analyzeWithOpenAI(markdown, model, apiKey);
    } else if (providerType === 'gemini') {
      return await this.analyzeWithGemini(markdown, model, apiKey);
    } else {
      throw new Error(`Unknown provider: ${provider}`);
    }
  }

  private async analyzeWithOpenAI(
    markdown: string,
    model: string,
    apiKey: string
  ): Promise<SEOAnalysis> {
    const prompt = this.buildSEOPrompt(markdown);

    let response: Response;
    try {
      response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: model,
          messages: [
            {
              role: 'system',
              content:
                'You are an SEO expert. Analyze web content and provide detailed SEO recommendations with before/after examples.',
            },
            {
              role: 'user',
              content: prompt,
            },
          ],
          temperature: 0.7,
          max_tokens: 2000,
        }),
      });
    } catch (error) {
      const err = error instanceof Error ? error : new Error('Network error');
      throw new Error(`Failed to connect to OpenAI API: ${err.message}`);
    }

    if (!response.ok) {
      let errorMessage = 'OpenAI API error';
      try {
        const errorData: OpenAIErrorResponse = await response.json();
        errorMessage =
          errorData.error?.message || errorData.message || errorMessage;
      } catch {
        errorMessage = `HTTP ${response.status}: ${response.statusText}`;
      }
      throw new Error(errorMessage);
    }

    let data: OpenAIResponse;
    try {
      data = await response.json();
    } catch {
      throw new Error('Failed to parse OpenAI API response');
    }

    // Validate response structure
    if (!data.choices || !Array.isArray(data.choices) || data.choices.length === 0) {
      throw new Error('Invalid response from OpenAI API: no choices found');
    }

    const firstChoice = data.choices[0];
    if (!firstChoice.message || !firstChoice.message.content) {
      throw new Error('Invalid response from OpenAI API: no message content');
    }

    const analysisText = firstChoice.message.content;
    if (!analysisText || analysisText.trim().length === 0) {
      throw new Error('Empty response from OpenAI API');
    }

    return this.parseAnalysis(analysisText);
  }

  private async analyzeWithGemini(
    markdown: string,
    model: string,
    apiKey: string
  ): Promise<SEOAnalysis> {
    const systemInstruction =
      'You are an SEO expert. Analyze web content and provide detailed SEO recommendations with before/after examples. Always respond with valid JSON only.';
    const prompt = this.buildSEOPrompt(markdown);

    try {
      // Use the official Google Generative AI SDK
      const genAI = new GoogleGenerativeAI(apiKey);
      const genModel = genAI.getGenerativeModel({ 
        model: model,
        systemInstruction: systemInstruction,
      });

      const result = await genModel.generateContent(prompt);
      const response = await result.response;
      const analysisText = response.text();

      if (!analysisText || analysisText.trim().length === 0) {
        throw new Error('Empty response from Gemini API');
      }

      return this.parseAnalysis(analysisText);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Gemini API error';
      
      // Try alternative model names if the requested one fails
      // Common variations: 2.5 -> 2.0, add/remove -exp, -preview suffixes
      const alternativeModels = [
        model.replace('2.5', '2.0'),
        model.replace('2.0', '2.5'),
        model.replace('-exp', ''),
        model.replace('-exp', '-preview'),
        model.replace('-preview', ''),
        model + '-exp',
        model + '-preview',
      ].filter((m, i, arr) => arr.indexOf(m) === i && m !== model); // Remove duplicates and original

      for (const altModel of alternativeModels) {
        try {
          const genAI = new GoogleGenerativeAI(apiKey);
          const genModel = genAI.getGenerativeModel({ 
            model: altModel,
            systemInstruction: systemInstruction,
          });

          const result = await genModel.generateContent(prompt);
          const response = await result.response;
          const analysisText = response.text();

          if (analysisText && analysisText.trim().length > 0) {
            return this.parseAnalysis(analysisText);
          }
        } catch {
          // Continue to next alternative model
          continue;
        }
      }

      throw new Error(`Gemini API error: ${errorMessage}`);
    }
  }

  private buildSEOPrompt(markdown: string): string {
    return `Analyze the following markdown content for SEO and provide a comprehensive analysis.

Content:
${markdown.substring(0, 8000)}${markdown.length > 8000 ? '\n\n[Content truncated...]' : ''}

Please provide your analysis in the following JSON format:
{
  "score": <number between 0-100>,
  "improvements": [
    {
      "category": "<category name>",
      "issue": "<description of the issue>",
      "recommendation": "<recommendation text>",
      "before": "<example of current state>",
      "after": "<example of improved state>"
    }
  ]
}

Focus on:
1. Title and meta descriptions
2. Heading structure (H1-H6)
3. Content quality and keyword usage
4. Internal and external links
5. Image alt text
6. Content length and structure
7. Readability
8. Mobile-friendliness considerations

IMPORTANT: Return ONLY valid JSON. Do not include any markdown code blocks, explanations, or additional text. Just the raw JSON object.`;
  }

  private parseAnalysis(analysisText: string): SEOAnalysis {
    if (!analysisText || analysisText.trim().length === 0) {
      throw new Error('Analysis text is empty');
    }

    try {
      // Try to extract JSON from the response (handles markdown code blocks)
      const jsonMatch = analysisText.match(/\{[\s\S]*\}/);
      if (jsonMatch && jsonMatch[0]) {
        const parsed: ParsedAnalysisResponse = JSON.parse(jsonMatch[0]);
        return this.validateAndNormalizeAnalysis(parsed);
      }

      // Fallback: try to parse the entire response
      const parsed: ParsedAnalysisResponse = JSON.parse(analysisText);
      return this.validateAndNormalizeAnalysis(parsed);
    } catch (error) {
      // If JSON parsing fails, throw error instead of returning default
      const err = error instanceof Error ? error : new Error('Unknown parsing error');
      console.error('Failed to parse analysis:', err);
      console.error('Analysis text:', analysisText.substring(0, 500));
      throw new Error(`Failed to parse AI response: ${err.message}`);
    }
  }

  private validateAndNormalizeAnalysis(parsed: ParsedAnalysisResponse): SEOAnalysis {
    // Validate and normalize score
    let score = 0;
    if (typeof parsed.score === 'number') {
      score = Math.max(0, Math.min(100, parsed.score)); // Clamp between 0-100
    } else if (typeof parsed.score === 'string') {
      const parsedScore = parseInt(parsed.score, 10);
      if (!isNaN(parsedScore)) {
        score = Math.max(0, Math.min(100, parsedScore));
      }
    }

    // Validate and normalize improvements
    let improvements: SEOImprovement[] = [];
    if (Array.isArray(parsed.improvements)) {
      improvements = parsed.improvements
        .filter((imp): imp is SEOImprovement => {
          return (
            typeof imp === 'object' &&
            imp !== null &&
            typeof imp.category === 'string' &&
            typeof imp.issue === 'string' &&
            typeof imp.recommendation === 'string' &&
            typeof imp.before === 'string' &&
            typeof imp.after === 'string'
          );
        })
        .map((imp) => ({
          category: imp.category || 'General',
          issue: imp.issue || '',
          recommendation: imp.recommendation || '',
          before: imp.before || '',
          after: imp.after || '',
        }));
    }

    return {
      score,
      improvements,
    };
  }

  getProviders(): Record<string, Provider> {
    return this.providers;
  }

  getModels(provider: string): string[] {
    return this.providers[provider]?.models || [];
  }
}

