const HTML_STRINGS: Record<string, string> = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
  '&#x27;': "'",
  '&apos;': "'",
};

const HTML_REFACTOR = /&(?:amp|lt|gt|quot|#39|#x27|apos);/g;

export type OgMetadata = {
  title?: string;
  description?: string;
  url?: string;
  siteName?: string;
  image?: string;
};

export function decodeHtmlString(html: string): string {
  return html.replace(HTML_REFACTOR, (m) => {
    if (HTML_STRINGS[m]) return HTML_STRINGS[m];
    const hex = m[2] === 'x' || m[2] === 'X';
    const code = parseInt(m.slice(hex ? 3 : 2, -1), hex ? 16 : 10);
    try {
      return String.fromCodePoint(code);
    } catch {
      return m;
    }
  });
}

function parseFavicon(html: string, baseUrl: string): string | undefined {
  const selectors = [
    /<link[^>]+rel=["']apple-touch-icon["'][^>]+href=["']([^"']+)["']/i,
    /<link[^>]+rel=["']icon["'][^>]+type=["']image\/png["'][^>]+href=["']([^"']+)["']/i,
    /<link[^>]+rel=["']icon["'][^>]+href=["']([^"']+)["']/i,
  ];
  for (const re of selectors) {
    const match = html.match(re);
    if (match) {
      const href = match[1];
      if (/^https?:\/\//.test(href)) return href;
      const base = new URL(baseUrl);
      return new URL(href, base).href;
    }
  }
  return undefined;
}

function parseTitle(html: string): string | undefined {
  const match = html.match(/<title[^>]*>([^<]+)<\/title>/i);
  return match ? decodeHtmlString(match[1].trim()) : undefined;
}

export function parseOpenGraph(html: string, sourceUrl?: string): OgMetadata {
  const get = (property: string): string | undefined => {
    const re = new RegExp(
      `<meta[^>]+property=["']og:${property}["'][^>]+content=["']([^"']+)["']`,
      'i',
    );
    const match = html.match(re);
    if (match) return decodeHtmlString(match[1]);
    // Try reversed attribute order (content before property)
    const re2 = new RegExp(
      `<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:${property}["']`,
      'i',
    );
    const match2 = html.match(re2);
    return match2 ? decodeHtmlString(match2[1]) : undefined;
  };
  const title = get('title') ?? parseTitle(html);
  const image = get('image') ?? (sourceUrl ? parseFavicon(html, sourceUrl) : undefined);
  return {
    title,
    description: get('description'),
    image,
    siteName: get('site_name'),
    url: get('url'),
  };
}

export async function handleOgMetadata(url: string): Promise<OgMetadata> {
  return parseOpenGraph(url);
}
