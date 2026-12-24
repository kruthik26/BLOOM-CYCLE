import { Router } from 'express';
import { z } from 'zod';
import { SavedAIDesign } from '../models/index.js';
import { optionalAuth } from '../middleware/auth.js';

export const aiRouter = Router();

const aiDesignSchema = z.object({
  prompt: z.string().min(5).max(1500),
  eventType: z.string(),
  budgetInr: z.number().int().positive(),
  colorTheme: z.string(),
  style: z.string(),
  catalogueDesignIds: z
    .array(z.object({ id: z.string(), name: z.string(), priceMinInr: z.number() }))
    .optional(),
  catalogueProductIds: z
    .array(z.object({ id: z.string(), name: z.string(), priceInr: z.number() }))
    .optional(),
});

function getAiApiKey(): string | undefined {
  return process.env.AI_PROVIDER_API_KEY || process.env.GEMINI_API_KEY;
}

aiRouter.post('/chat', async (req, res) => {
  const schema = z.object({
    message: z.string().min(1).max(800),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please enter a valid question.' });
    return;
  }

  const userMessage = parsed.data.message.trim();
  const apiKey = getAiApiKey();

  if (apiKey) {
    try {
      const systemPrompt = `You are Bloom AI, the helpful customer-support assistant for Bloom Cycle (www.bloomcycle.com).
Bloom Cycle collects discarded flowers from temples, weddings, and events and transforms them into:
- Sustainable products: recycled flower soaps, floral soy candles, charcoal-free agarbatti, dhoop & pooja products, natural floral fragrances, decorative bottles, floral frames, home decor, gift hampers, and festival items.
- Custom foam-free event decorations across 12 categories: Marriage, Reception, Birthday, Haldi, Housewarming, Engagement, Baby Shower, Naming Ceremony, Ganapathi, Temple, Corporate, and Custom events.
Rules:
- Never invent specific order statuses, shipping tracking numbers, unconfigured business phone/address/email, or unverified environmental claims (carbon/water savings).
- Keep answers concise (2-4 sentences) and helpful.
- If the user asks about a specific personal order, refund, or custom contract, recommend using the Contact Us enquiry form.
User question: "${userMessage}"`;

      const geminiRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: systemPrompt }] }],
          }),
        }
      );

      if (geminiRes.ok) {
        const data = (await geminiRes.json()) as {
          candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
        };
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) {
          res.json({ reply: text.trim(), poweredBy: 'AI Provider', escalateToContact: false });
          return;
        }
      }
    } catch {
      // Fall through to deterministic grounded fallback
    }
  }

  // Grounded fallback when AI provider is not configured or unavailable
  const q = userMessage.toLowerCase();
  let reply = '';
  let escalateToContact = false;

  if (q.includes('order') || q.includes('track') || q.includes('refund') || q.includes('cancel')) {
    reply =
      'I cannot look up individual order details in chat. Please check your Account Order History when signed in, or reach out via our Contact Us form so our team can assist you directly.';
    escalateToContact = true;
  } else if (
    q.includes('wedding') ||
    q.includes('marriage') ||
    q.includes('haldi') ||
    q.includes('event') ||
    q.includes('decor') ||
    q.includes('quote')
  ) {
    reply =
      'We offer foam-free, sustainable event decorations across 13 categories (Marriage, Reception, Haldi, Birthday, Temple, Corporate, and more). You can browse designs on the Event Decorations page, try BLOOM AI Design Studio, or request a tailored quote.';
  } else if (
    q.includes('soap') ||
    q.includes('candle') ||
    q.includes('agarbatti') ||
    q.includes('dhoop') ||
    q.includes('product') ||
    q.includes('shop') ||
    q.includes('price')
  ) {
    reply =
      'Our Shop features upcycled floral soaps, soy candles, charcoal-free agarbatti, dhoop, floral frames, and gift hampers crafted from rescued temple and wedding flowers. Visit the Shop page to filter by category, price, and availability.';
  } else if (q.includes('impact') || q.includes('waste') || q.includes('recycle') || q.includes('flower')) {
    reply =
      'Bloom Cycle collects discarded flowers from temples and celebrations, sorts and solar-dries the petals, and transforms them into artisanal products and circular event decor. Our Environmental Impact page tracks only verified, recorded collection and reuse weights.';
  } else {
    reply =
      'I am currently running in offline guide mode. I can help with questions about our recycled-flower products, 13 event decoration categories, and how Bloom Cycle works—or you can send a message via our Contact Us form for personal assistance.';
    escalateToContact = true;
  }

  res.json({ reply, poweredBy: 'Bloom Cycle Guide', escalateToContact });
});

aiRouter.post('/design', optionalAuth, async (req, res, next) => {
  try {
    const parsed = aiDesignSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid AI design request.' });
      return;
    }

    const { prompt, eventType, budgetInr, colorTheme, style, catalogueDesignIds, catalogueProductIds } =
      parsed.data;

    const apiKey = getAiApiKey();
    const tierLabel =
      budgetInr <= 35000 ? 'Intimate' : budgetInr <= 85000 ? 'Signature' : 'Grand Luxury';
    let planSummary = `Illustrative ${tierLabel} ${style.toLowerCase()} ${eventType.toLowerCase()} concept in ${colorTheme} within ₹${budgetInr.toLocaleString('en-IN')}: Combines temple-rescued floral garlands, foam-free reclaimed wood framing, and reusable brass accents—with post-event flower collection for upcycling.`;
    let materials =
      style === 'Minimalist'
        ? [
            `Hand-selected ${colorTheme.toLowerCase()} rescued blooms`,
            'Reclaimed bamboo & raw linen drapes',
            'Upcycled glass bottles & terracotta vessels',
          ]
        : style === 'Luxury'
        ? [
            `Cascading ${colorTheme.toLowerCase()} temple & wedding garlands`,
            'Carved reclaimed teak mandap & jaali panels',
            'Hammered brass urlis & soy floral pillar candles',
          ]
        : [
            `Temple-rescued marigold & jasmine garlands (${colorTheme})`,
            'Foam-free reclaimed wood & bamboo framing',
            'Hammered brass urlis & organic cotton drapes',
          ];
    let arrangements = [
      `${tierLabel} ${style.toLowerCase()} entrance arch with ${colorTheme.toLowerCase()} recycled petals`,
      `Main ${eventType.toLowerCase()} stage backdrop tailored to ${style.toLowerCase()} aesthetic`,
      budgetInr >= 75000
        ? 'Multi-tier floral chandelier, pathway urlis & bespoke guest favor hampers'
        : 'Guest tables with soy floral candles & brass petal bowls',
    ];
    let poweredBy = 'Bloom Cycle Structured Planner';

    if (apiKey) {
      try {
        const systemPrompt = `You are BLOOM AI, the sustainable floral decoration designer for Bloom Cycle.
Return ONLY valid JSON with keys: "planSummary" (string, max 90 words), "materials" (array of 3-4 short strings), "arrangements" (array of 3 short strings).
Customer request: "${prompt}"
Event: ${eventType}, Style: ${style}, Colors: ${colorTheme}, Budget: ₹${budgetInr}.
Matched Bloom Cycle designs: ${JSON.stringify(catalogueDesignIds || [])}.
Matched Bloom Cycle products: ${JSON.stringify(catalogueProductIds || [])}.
Focus strictly on zero-waste, foam-free, recycled-flower decorations. Clearly treat this as an illustrative concept.`;

        const geminiRes = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text: systemPrompt }] }],
              generationConfig: { responseMimeType: 'application/json' },
            }),
          }
        );

        if (geminiRes.ok) {
          const geminiData = (await geminiRes.json()) as {
            candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
          };
          const rawText = geminiData.candidates?.[0]?.content?.parts?.[0]?.text;
          if (rawText) {
            const parsedAi = JSON.parse(rawText);
            if (parsedAi.planSummary) planSummary = parsedAi.planSummary;
            if (Array.isArray(parsedAi.materials)) materials = parsedAi.materials;
            if (Array.isArray(parsedAi.arrangements)) arrangements = parsedAi.arrangements;
            poweredBy = 'Google Gemini AI (Backend)';
          }
        }
      } catch {
        // Fallback to structured planner if Gemini call fails
      }
    }

    try {
      await SavedAIDesign.create({
        userId: req.user?.userId || undefined,
        prompt,
        eventType,
        budgetInr,
        colorTheme,
        style,
        planSummary,
        recommendedProducts: (catalogueProductIds || []).map((p) => p.id),
      });
    } catch {
      // Non-fatal if DB write is unavailable
    }

    res.json({
      planSummary,
      materials,
      arrangements,
      estimatedCostInr: budgetInr,
      poweredBy,
      disclaimer:
        'Illustrative AI-assisted concept. Final physical installations depend on seasonal rescued flower availability and site assessment.',
    });
  } catch (err) {
    next(err);
  }
});

const serverTranslationCache = new Map<string, string>();

const BRAND_TOKENS: Array<[RegExp, string, string]> = [
  [/\bBloom Cycle\b/g, '[[BC_BRAND]]', 'Bloom Cycle'],
  [/\bPetalCraft\b/g, '[[PC_BRAND]]', 'PetalCraft'],
  [/\bBLOOMDONOR10\b/g, '[[COUPON_DONOR]]', 'BLOOMDONOR10'],
  [/\bBLOOM10\b/g, '[[COUPON_10]]', 'BLOOM10'],
  [/\bGREEN15\b/g, '[[COUPON_15]]', 'GREEN15'],
];

function protectBrands(text: string): string {
  let out = text;
  for (const [re, token] of BRAND_TOKENS) {
    out = out.replace(re, token);
  }
  return out;
}

function restoreBrands(text: string): string {
  let out = text;
  for (const [, token, brand] of BRAND_TOKENS) {
    out = out.split(token).join(brand);
  }
  return out;
}

async function translateSinglePhrase(text: string, targetLang: string): Promise<string> {
  const cacheKey = `${targetLang}::${text}`;
  const cached = serverTranslationCache.get(cacheKey);
  if (cached) return cached;

  const protectedText = protectBrands(text);

  // 1. Try Google Translate public endpoint
  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${encodeURIComponent(
      targetLang
    )}&dt=t&q=${encodeURIComponent(protectedText)}`;
    const res = await fetch(url, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      },
    });
    if (res.ok) {
      const data = (await res.json()) as unknown[];
      const segments = Array.isArray(data?.[0]) ? (data[0] as unknown[][]) : [];
      const joined = segments
        .map((seg) => (Array.isArray(seg) && typeof seg[0] === 'string' ? seg[0] : ''))
        .join('');
      const restored = restoreBrands(joined).trim();
      if (restored && restored !== text) {
        if (serverTranslationCache.size > 10000) serverTranslationCache.clear();
        serverTranslationCache.set(cacheKey, restored);
        return restored;
      }
    }
  } catch {
    // Try secondary provider below
  }

  // 2. Fallback to MyMemory free translation API (works reliably from cloud IPs)
  try {
    const mmUrl = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
      protectedText.slice(0, 480)
    )}&langpair=en|${encodeURIComponent(targetLang)}`;
    const mmRes = await fetch(mmUrl);
    if (mmRes.ok) {
      const mmData = (await mmRes.json()) as {
        responseStatus?: number;
        responseData?: { translatedText?: string };
      };
      const rawTranslated = mmData?.responseData?.translatedText || '';
      const restored = restoreBrands(rawTranslated).trim();
      if (
        mmData?.responseStatus === 200 &&
        restored &&
        restored !== text &&
        !restored.toUpperCase().includes('MYMEMORY WARNING')
      ) {
        if (serverTranslationCache.size > 10000) serverTranslationCache.clear();
        serverTranslationCache.set(cacheKey, restored);
        return restored;
      }
    }
  } catch {
    // Return original text if all providers fail
  }

  return text;
}

aiRouter.post('/translate', async (req, res) => {
  const schema = z.object({
    targetLang: z.enum(['kn', 'hi', 'te', 'ta']),
    texts: z.array(z.string().min(1).max(1500)).min(1).max(60),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid translation request.' });
    return;
  }

  const { targetLang, texts } = parsed.data;
  const uniqueTexts = Array.from(new Set(texts.map((t) => t.trim()).filter(Boolean)));
  const translations: Record<string, string> = {};

  const CONCURRENCY = 10;
  for (let i = 0; i < uniqueTexts.length; i += CONCURRENCY) {
    const chunk = uniqueTexts.slice(i, i + CONCURRENCY);
    const results = await Promise.all(
      chunk.map(async (src) => [src, await translateSinglePhrase(src, targetLang)] as const)
    );
    for (const [src, translated] of results) {
      translations[src] = translated;
    }
  }

  res.json({ targetLang, translations });
});
