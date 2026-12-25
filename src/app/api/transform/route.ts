import { AccessibilityProfile } from '@/lib/types';

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

async function gemini(systemPrompt: string, userPrompt: string, opts?: { json?: boolean; maxTokens?: number }) {
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${GEMINI_API_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
        systemInstruction: { parts: [{ text: systemPrompt }] },
        generationConfig: {
          maxOutputTokens: opts?.maxTokens ?? 1000,
          temperature: 0.3,
          ...(opts?.json ? { responseMimeType: 'application/json' } : {}),
        },
      }),
    }
  );
  const data = await res.json();
  return data.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
}

export async function POST(request: Request) {
  try {
    const { profile, images, textBlocks, html } = await request.json() as {
      profile: AccessibilityProfile;
      images: { src: string; existingAlt: string; index: number }[];
      textBlocks: { selector: string; text: string; index: number }[];
      html: string;
    };

    const results: {
      altTexts: Record<number, string>;
      simplifiedTexts: Record<number, string>;
      summary: string;
    } = {
      altTexts: {},
      simplifiedTexts: {},
      summary: '',
    };

    if (!GEMINI_API_KEY) {
      for (const img of images) {
        if (!img.existingAlt) {
          const filename = img.src.split('/').pop()?.split('?')[0] || 'image';
          results.altTexts[img.index] = `Image: ${filename.replace(/[-_]/g, ' ').replace(/\.\w+$/, '')}`;
        }
      }
      for (const block of textBlocks) {
        if (profile.cognitiveAccessibility) {
          const sentences = block.text.split(/[.!?]+/).filter(s => s.trim().length > 0);
          results.simplifiedTexts[block.index] = sentences.slice(0, 3).join('. ').trim() + '.';
        }
      }
      if (profile.cognitiveAccessibility) {
        const plainText = html
          .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
          .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
          .replace(/<[^>]*>/g, ' ')
          .replace(/\s+/g, ' ')
          .trim();
        results.summary = plainText.slice(0, 300).trim() + '...';
      }
      return Response.json(results);
    }

    const tasks: Promise<void>[] = [];

    if (images.length > 0 && (profile.lowVision || profile.screenReader)) {
      const imgBatch = images.filter(img => !img.existingAlt).slice(0, 10);
      if (imgBatch.length > 0) {
        tasks.push(
          (async () => {
            try {
              const content = await gemini(
                'You generate concise, descriptive alt text for images. Describe what is visually present, be specific but brief (under 125 characters). Return a JSON object with key "alts" containing an array of strings, one per image URL provided.',
                `Generate alt text for these images:\n${imgBatch.map((img, i) => `${i + 1}. ${img.src}`).join('\n')}`,
                { json: true }
              );
              const parsed = JSON.parse(content);
              const alts: string[] = parsed.alts || parsed.descriptions || Object.values(parsed);
              imgBatch.forEach((img, i) => {
                if (alts[i]) results.altTexts[img.index] = String(alts[i]);
              });
            } catch {
              imgBatch.forEach(img => {
                const filename = img.src.split('/').pop()?.split('?')[0] || 'image';
                results.altTexts[img.index] = `Image: ${filename.replace(/[-_]/g, ' ').replace(/\.\w+$/, '')}`;
              });
            }
          })()
        );
      }
    }

    if (profile.cognitiveAccessibility && textBlocks.length > 0) {
      const blocksToSimplify = textBlocks.slice(0, 15);
      tasks.push(
        (async () => {
          try {
            const content = await gemini(
              'Simplify the following text blocks to plain language (8th grade reading level). Keep the core meaning. Remove jargon. Use short sentences. Return a JSON object with keys as block indices and values as simplified text.',
              blocksToSimplify.map(b => `Block ${b.index}: ${b.text.slice(0, 500)}`).join('\n\n'),
              { json: true, maxTokens: 2000 }
            );
            const parsed = JSON.parse(content);
            for (const [key, value] of Object.entries(parsed)) {
              const idx = parseInt(key.replace(/\D/g, ''), 10);
              if (!isNaN(idx) && typeof value === 'string') {
                results.simplifiedTexts[idx] = value;
              }
            }
          } catch {
            for (const block of blocksToSimplify) {
              const sentences = block.text.split(/[.!?]+/).filter(s => s.trim().length > 0);
              results.simplifiedTexts[block.index] = sentences.slice(0, 3).join('. ').trim() + '.';
            }
          }
        })()
      );
    }

    if (profile.cognitiveAccessibility) {
      tasks.push(
        (async () => {
          try {
            const plainText = html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
            const text = await gemini(
              'Summarize this webpage content in 2-3 simple sentences. Use plain language. Focus on the main topic and key information.',
              plainText.slice(0, 3000),
              { maxTokens: 200 }
            );
            results.summary = text;
          } catch {
            const plainText = html
              .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
              .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
              .replace(/<[^>]*>/g, ' ')
              .replace(/\s+/g, ' ')
              .trim();
            results.summary = plainText.slice(0, 300).trim() + '...';
          }
        })()
      );
    }

    await Promise.all(tasks);

    return Response.json(results);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return Response.json({ error: `Transform failed: ${message}` }, { status: 500 });
  }
}
