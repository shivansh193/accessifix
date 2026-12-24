# AccessiFix

**Your Personal Accessibility Layer for the Internet**

AccessiFix is an AI-powered tool that transforms any webpage to match your accessibility needs. Unlike audit tools built for developers, AccessiFix is built for **consumers** — people who need accessible content every day.

## The Problem

Over 1 billion people worldwide live with some form of disability. Most websites aren't built with accessibility in mind, creating daily barriers for people with visual impairments, dyslexia, motor difficulties, or cognitive disabilities. Existing tools focus on helping developers fix their sites — but users shouldn't have to wait for every website to become accessible.

## How It Works

1. **Set your profile once**: Select your accessibility needs — low vision, color blindness (protanopia/deuteranopia/tritanopia), dyslexia, motor impairment, cognitive accessibility, or screen reader optimization
2. **Paste any URL**: AccessiFix fetches and transforms the page in real-time
3. **Browse accessibly**: View the transformed page, compare with the original, or use reading mode

## AI-Powered Transformations

AccessiFix uses AI substantively — not as a wrapper:

- **Image Descriptions**: AI generates meaningful alt text for every image (not just "image.png")
- **Text Simplification**: AI rewrites complex text to plain language while preserving meaning
- **Page Summaries**: AI creates concise summaries for cognitive accessibility
- **ARIA Labels**: AI generates missing accessibility labels from visual context
- **Smart Detection**: AI identifies which elements are problematic for which disability type

## Accessibility Features by Profile

| Profile | Transformations |
|---------|----------------|
| **Low Vision** | Enhanced contrast, enlarged text (130%), AI-generated image alt text |
| **Color Blindness** | SVG color matrix filters for protanopia, deuteranopia, or tritanopia |
| **Dyslexia** | OpenDyslexic font, increased letter/word spacing, enhanced line height |
| **Motor Impairment** | 48px minimum touch targets, enlarged interactive elements |
| **Cognitive** | AI text simplification, page summaries, reduced visual clutter |
| **Screen Reader** | Semantic structure optimization, ARIA labels, clean reading order |

## View Modes

- **Transformed**: Your accessible version with all transforms applied
- **Original**: The unmodified page for comparison
- **Before/After**: Side-by-side split view
- **Reading**: Stripped-down clean view focused purely on content

## Tech Stack

- **Framework**: Next.js 16 (App Router), TypeScript (strict)
- **Styling**: Tailwind CSS v4, Framer Motion for animations
- **AI**: OpenAI GPT-4o-mini for image descriptions, text simplification, and summaries
- **Page Processing**: Cheerio for server-side HTML parsing and transformation
- **Storage**: localStorage for user profiles
- **Design**: Accessible-first — high contrast, large touch targets, semantic HTML, light/dark mode

## Running Locally

```bash
npm install
npm run dev
```

Set `OPENAI_API_KEY` in `.env.local` for full AI features (works without it using intelligent fallbacks).

## Design Philosophy

AccessiFix practices what it preaches — the app itself is maximally accessible:
- Large text and touch targets throughout
- High contrast with calming teal color palette
- Clear visual hierarchy with generous spacing
- Full keyboard navigation support
- Light and dark mode
- Mobile responsive
- Semantic HTML with proper ARIA attributes

## ForgeHacks December 2026

Built for the **AI for Social Good** track at ForgeHacks December 2026.

**Real-World Impact**: Makes the entire internet more accessible for 1B+ people with disabilities, without requiring website owners to change anything.

## License

MIT
