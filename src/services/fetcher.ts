export interface FetchResult {
  html: string;
  sourceGateway: string;
  effectiveUrl: string;
}

export type FetchProgressCallback = (message: string) => void;

/**
 * Normalizes input URL to ensure valid protocol
 */
export function normalizeUrl(rawUrl: string): string {
  let url = rawUrl.trim();
  if (!url) return '';
  if (!/^https?:\/\//i.test(url)) {
    url = `https://${url}`;
  }
  return url;
}

/**
 * Validates whether string is a plausible web URL
 */
export function isValidUrl(urlString: string): boolean {
  try {
    const url = new URL(normalizeUrl(urlString));
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Fetches HTML using direct backend gateway with fallbacks to public zero-registration CORS proxies
 */
export async function fetchUrlHtml(
  targetUrl: string,
  onProgress?: FetchProgressCallback
): Promise<FetchResult> {
  const normalizedUrl = normalizeUrl(targetUrl);
  if (!isValidUrl(normalizedUrl)) {
    throw new Error('Please enter a valid web URL (e.g., https://en.wikipedia.org/wiki/Voyager_1)');
  }

  const encodedUrl = encodeURIComponent(normalizedUrl);

  const gateways = [
    {
      name: 'Hexaro Direct Gateway',
      url: `/api/proxy?url=${encodedUrl}`,
      timeoutMs: 12000,
    },
    {
      name: 'AllOrigins Public Gateway',
      url: `https://api.allorigins.win/raw?url=${encodedUrl}`,
      timeoutMs: 8000,
    },
    {
      name: 'AllOrigins JSON Fallback',
      url: `https://api.allorigins.win/get?url=${encodedUrl}`,
      timeoutMs: 8000,
    },
    {
      name: 'CodeTabs Public Proxy',
      url: `https://api.codetabs.com/v1/proxy?quest=${encodedUrl}`,
      timeoutMs: 8000,
    },
  ];

  let lastError: Error | null = null;

  for (let i = 0; i < gateways.length; i++) {
    const gateway = gateways[i];
    onProgress?.(`Fetching via ${gateway.name}...`);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), gateway.timeoutMs);

    try {
      const response = await fetch(gateway.url, {
        signal: controller.signal,
        headers: {
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        },
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status} (${response.statusText})`);
      }

      const text = await response.text();

      if (!text || text.trim().length < 120) {
        throw new Error('Retrieved content was too short or empty');
      }

      // Check if gateway returned a JSON wrapper (like allorigins /get)
      let finalHtml = text;
      if (text.trim().startsWith('{') && text.includes('"contents":')) {
        try {
          const parsedJson = JSON.parse(text);
          if (parsedJson.contents) {
            finalHtml = parsedJson.contents;
          }
        } catch {
          // not JSON, keep as is
        }
      }

      // Check if the gateway returned an error message in text
      if (finalHtml.includes('{"error":"A valid API key is required') || finalHtml.includes('error code: 522')) {
        throw new Error('Gateway reported a temporary connection error');
      }

      return {
        html: finalHtml,
        sourceGateway: gateway.name,
        effectiveUrl: normalizedUrl,
      };
    } catch (err: any) {
      clearTimeout(timeoutId);
      const isAbort = err?.name === 'AbortError';
      const msg = isAbort ? `${gateway.name} timed out` : err?.message || 'Network error';
      console.warn(`Gateway attempt ${i + 1} (${gateway.name}) failed:`, msg);
      lastError = new Error(msg);
      // Proceed to next fallback gateway
    }
  }

  throw new Error(
    `Unable to retrieve URL (${lastError?.message || 'connection failed'}). The website might block automated crawlers or require a login. You can paste the page HTML into the "Manual HTML" tab, or try one of the tested sites below!`
  );
}
