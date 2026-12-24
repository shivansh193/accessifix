import * as cheerio from 'cheerio';

export async function POST(request: Request) {
  try {
    const { url } = await request.json();

    if (!url || typeof url !== 'string') {
      return Response.json({ error: 'URL is required' }, { status: 400 });
    }

    let normalizedUrl = url.trim();
    if (!normalizedUrl.startsWith('http://') && !normalizedUrl.startsWith('https://')) {
      normalizedUrl = 'https://' + normalizedUrl;
    }

    try {
      new URL(normalizedUrl);
    } catch {
      return Response.json({ error: 'Invalid URL' }, { status: 400 });
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);

    const response = await fetch(normalizedUrl, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; AccessiFix/1.0; +https://accessifix.vercel.app)',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      },
    });

    clearTimeout(timeout);

    if (!response.ok) {
      return Response.json(
        { error: `Failed to fetch page: ${response.status} ${response.statusText}` },
        { status: 502 }
      );
    }

    const html = await response.text();
    const $ = cheerio.load(html);

    // Remove scripts and potentially harmful elements
    $('script').remove();
    $('noscript').remove();
    $('iframe').remove();
    $('object').remove();
    $('embed').remove();

    // Fix relative URLs for images and links
    const baseUrl = new URL(normalizedUrl);
    $('img').each((_, el) => {
      const src = $(el).attr('src');
      if (src && !src.startsWith('http') && !src.startsWith('data:')) {
        try {
          $(el).attr('src', new URL(src, baseUrl.origin).href);
        } catch {}
      }
    });
    $('link[rel="stylesheet"]').each((_, el) => {
      const href = $(el).attr('href');
      if (href && !href.startsWith('http') && !href.startsWith('data:')) {
        try {
          $(el).attr('href', new URL(href, baseUrl.origin).href);
        } catch {}
      }
    });
    $('a').each((_, el) => {
      const href = $(el).attr('href');
      if (href && !href.startsWith('http') && !href.startsWith('#') && !href.startsWith('mailto:') && !href.startsWith('tel:')) {
        try {
          $(el).attr('href', new URL(href, baseUrl.origin).href);
        } catch {}
      }
      $(el).attr('target', '_blank');
      $(el).attr('rel', 'noopener noreferrer');
    });

    const title = $('title').text() || $('h1').first().text() || normalizedUrl;

    // Extract images for alt text generation
    const images: { src: string; existingAlt: string; index: number }[] = [];
    $('img').each((i, el) => {
      const src = $(el).attr('src') || '';
      const alt = $(el).attr('alt') || '';
      if (src && !src.startsWith('data:')) {
        images.push({ src, existingAlt: alt, index: i });
      }
    });

    // Extract text blocks for simplification
    const textBlocks: { selector: string; text: string; index: number }[] = [];
    let blockIndex = 0;
    $('p, li, td, th, blockquote, figcaption').each((_, el) => {
      const text = $(el).text().trim();
      if (text.length > 100) {
        textBlocks.push({
          selector: `[data-accessifix-block="${blockIndex}"]`,
          text,
          index: blockIndex,
        });
        $(el).attr('data-accessifix-block', String(blockIndex));
        blockIndex++;
      }
    });

    return Response.json({
      html: $.html(),
      title,
      url: normalizedUrl,
      images: images.slice(0, 20),
      textBlocks: textBlocks.slice(0, 30),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    if (message.includes('abort')) {
      return Response.json({ error: 'Request timed out — the page took too long to load' }, { status: 504 });
    }
    return Response.json({ error: `Failed to fetch page: ${message}` }, { status: 500 });
  }
}
