import * as cheerio from 'cheerio';
import { AccessibilityProfile } from './types';

export function applyTransforms(
  html: string,
  profile: AccessibilityProfile,
  aiResults: {
    altTexts: Record<number, string>;
    simplifiedTexts: Record<number, string>;
    summary: string;
  }
): { html: string; transformsApplied: string[] } {
  const $ = cheerio.load(html);
  const transforms: string[] = [];

  // Apply AI-generated alt texts
  if (profile.lowVision || profile.screenReader) {
    $('img').each((i, el) => {
      const existingAlt = $(el).attr('alt');
      if (!existingAlt && aiResults.altTexts[i]) {
        $(el).attr('alt', aiResults.altTexts[i]);
        $(el).attr('role', 'img');
      }
    });
    transforms.push('AI-generated image descriptions');
  }

  // Apply text simplification
  if (profile.cognitiveAccessibility) {
    $('[data-accessifix-block]').each((_, el) => {
      const idx = parseInt($(el).attr('data-accessifix-block') || '', 10);
      if (!isNaN(idx) && aiResults.simplifiedTexts[idx]) {
        const original = $(el).text();
        $(el).attr('data-original-text', original);
        $(el).text(aiResults.simplifiedTexts[idx]);
        $(el).addClass('accessifix-simplified');
      }
    });
    transforms.push('Text simplified to plain language');
  }

  // Low vision enhancements
  if (profile.lowVision) {
    $('body').addClass('accessifix-high-contrast accessifix-large-text');
    $('*').each((_, el) => {
      const style = $(el).attr('style') || '';
      if (style.includes('font-size')) {
        const newStyle = style.replace(
          /font-size:\s*(\d+(?:\.\d+)?)(px|rem|em)/gi,
          (_, size, unit) => `font-size: ${parseFloat(size) * 1.3}${unit}`
        );
        $(el).attr('style', newStyle);
      }
    });
    transforms.push('Enhanced contrast and enlarged text');
  }

  // Dyslexia support
  if (profile.dyslexia) {
    $('body').addClass('accessifix-dyslexic');
    transforms.push('Dyslexia-friendly formatting applied');
  }

  // Motor impairment
  if (profile.motorImpairment) {
    $('body').addClass('accessifix-large-targets');
    $('a, button, [role="button"], input, select, textarea').each((_, el) => {
      const existing = $(el).attr('style') || '';
      $(el).attr('style', `${existing}; min-height: 48px; min-width: 48px; padding: 12px 16px;`);
    });
    transforms.push('Enlarged click targets and improved navigation');
  }

  // Screen reader optimization
  if (profile.screenReader) {
    $('main, [role="main"]').attr('aria-label', 'Main content');
    $('nav, [role="navigation"]').each((_, el) => {
      if (!$(el).attr('aria-label')) {
        $(el).attr('aria-label', 'Navigation');
      }
    });
    $('img').each((_, el) => {
      if (!$(el).attr('alt') && !$(el).attr('role')) {
        $(el).attr('role', 'presentation');
        $(el).attr('aria-hidden', 'true');
      }
    });
    transforms.push('Screen reader structure optimized');
  }

  // Cognitive: add summary banner if available
  if (profile.cognitiveAccessibility && aiResults.summary) {
    const summaryHtml = `
      <div style="background: #ecfdf5; border: 2px solid #10b981; border-radius: 12px; padding: 16px 20px; margin: 16px; font-size: 16px; line-height: 1.6; color: #064e3b;">
        <strong style="display: block; margin-bottom: 8px; font-size: 14px; text-transform: uppercase; letter-spacing: 0.05em; color: #047857;">Page Summary</strong>
        ${aiResults.summary}
      </div>
    `;
    $('body').prepend(summaryHtml);
    transforms.push('AI page summary added');
  }

  // Cognitive: reduce clutter
  if (profile.cognitiveAccessibility) {
    $('body').addClass('accessifix-reduced-clutter');
    transforms.push('Visual clutter reduced');
  }

  return { html: $.html(), transformsApplied: transforms };
}
