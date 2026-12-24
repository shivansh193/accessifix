import { applyTransforms } from '@/lib/transforms';
import { AccessibilityProfile } from '@/lib/types';

export async function POST(request: Request) {
  try {
    const { html, profile, aiResults } = await request.json() as {
      html: string;
      profile: AccessibilityProfile;
      aiResults: {
        altTexts: Record<number, string>;
        simplifiedTexts: Record<number, string>;
        summary: string;
      };
    };

    const result = applyTransforms(html, profile, aiResults);
    return Response.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return Response.json({ error: `Apply transforms failed: ${message}` }, { status: 500 });
  }
}
