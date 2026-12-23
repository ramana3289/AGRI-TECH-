/**
 * AgriBot AI Assistant & Smart Weather Controller powered by Vercel AI SDK (`ai`).
 * Supports:
 *   1. Vercel AI Gateway (AI_GATEWAY_API_KEY)
 *   2. Google Gemini via @ai-sdk/google (GEMINI_API_KEY / GOOGLE_GENERATIVE_AI_API_KEY)
 *   3. Groq via @ai-sdk/groq (GROQ_API_KEY)
 *   4. OpenAI via @ai-sdk/openai (OPENAI_API_KEY)
 * Falls back cleanly to the Built-in Smart AgriBot + Live MongoDB Catalog engine
 * when no external API key is configured.
 */

const { queryLiveCatalogContext, buildSmartLocalReply } = require('../utils/agriBotEngine');

const DISCLAIMER_EN =
  'Note: This guidance is general educational farming information and not a substitute for local soil-lab or licensed agronomist diagnosis.';
const DISCLAIMER_TE =
  'గమనిక: ఇది సాధారణ వ్యవసాయ సమాచారం మాత్రమే. రసాయన మందులు లేదా నిర్దిష్ట తెగులు చికిత్సకు ముందు స్థానిక వ్యవసాయ అధికారి/KVK సలహా తీసుకోండి.';

function buildSystemPrompt(language, catalogContext) {
  const langHint =
    language === 'te' ? 'Respond clearly and naturally in Telugu (తెలుగు).' : 'Respond clearly in English.';
  const dbSection = catalogContext
    ? `\nLive AgriTech Marketplace Matches:\n${catalogContext}\nMention relevant matches concisely if helpful.`
    : '';

  return `You are AgriBot, an expert yet practical Smart Agriculture Assistant on the AgriTech platform in India. Help farmers, buyers, and landowners with crop cultivation, soil preparation, fertilizers, drip irrigation, seasonal planning (Kharif/Rabi/Zaid), general pest/disease care, and AgriTech marketplace questions. Keep answers clear, concise (3–6 sentences or bullet points), and never present pesticide dosages as guaranteed professional prescriptions. ${langHint}${dbSection}`;
}

function buildMessages(prompt, history) {
  const prev = (Array.isArray(history) ? history.slice(-6) : [])
    .filter((m) => m && m.text)
    .map((m) => ({
      role: m.role === 'user' ? 'user' : 'assistant',
      content: String(m.text).slice(0, 600),
    }));
  return [...prev, { role: 'user', content: prompt }];
}

async function resolveVercelModel() {
  const ai = await import('ai');

  if (process.env.AI_GATEWAY_API_KEY && ai.gateway) {
    const modelId = process.env.VERCEL_AI_MODEL || 'google/gemini-2.0-flash';
    return {
      ai,
      model: ai.gateway(modelId),
      mode: 'vercel-ai-gateway',
    };
  }

  const googleKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY;
  if (googleKey) {
    const { createGoogleGenerativeAI } = await import('@ai-sdk/google');
    const google = createGoogleGenerativeAI({ apiKey: googleKey });
    return {
      ai,
      model: google('gemini-2.0-flash'),
      mode: 'vercel-ai-google',
    };
  }

  if (process.env.GROQ_API_KEY) {
    const { createGroq } = await import('@ai-sdk/groq');
    const groq = createGroq({ apiKey: process.env.GROQ_API_KEY });
    return {
      ai,
      model: groq('llama-3.1-8b-instant'),
      mode: 'vercel-ai-groq',
    };
  }

  if (process.env.OPENAI_API_KEY) {
    const { createOpenAI } = await import('@ai-sdk/openai');
    const openai = createOpenAI({ apiKey: process.env.OPENAI_API_KEY });
    return {
      ai,
      model: openai('gpt-4o-mini'),
      mode: 'vercel-ai-openai',
    };
  }

  return null;
}

exports.chatWithAgriBot = async (req, res, next) => {
  try {
    const { message, language = 'en', history = [] } = req.body;
    if (!message || !String(message).trim()) {
      return res.status(400).json({ message: 'Please enter a farming question.' });
    }

    const cleanMessage = String(message).trim();
    const lang = language === 'te' ? 'te' : 'en';
    const liveData = await queryLiveCatalogContext(cleanMessage);
    const systemPrompt = buildSystemPrompt(lang, liveData.contextSummary);

    let reply = null;
    let mode = 'vercel-ai-smart-engine';

    try {
      const resolved = await resolveVercelModel();
      if (resolved) {
        const result = await resolved.ai.generateText({
          model: resolved.model,
          system: systemPrompt,
          messages: buildMessages(cleanMessage, history),
          temperature: 0.45,
          maxOutputTokens: 450,
        });
        if (result?.text?.trim()) {
          reply = result.text.trim();
          mode = resolved.mode;
        }
      }
    } catch {
      reply = null;
    }

    if (!reply) {
      reply = buildSmartLocalReply(cleanMessage, lang, liveData);
      mode = 'vercel-ai-smart-engine';
    }

    res.json({
      reply,
      suggestions: liveData.suggestions,
      disclaimer: lang === 'te' ? DISCLAIMER_TE : DISCLAIMER_EN,
      mode,
      language: lang,
    });
  } catch (err) {
    next(err);
  }
};

exports.streamAgriBot = async (req, res, next) => {
  try {
    const { message, language = 'en', history = [] } = req.body;
    if (!message || !String(message).trim()) {
      return res.status(400).json({ message: 'Please enter a farming question.' });
    }

    const cleanMessage = String(message).trim();
    const lang = language === 'te' ? 'te' : 'en';
    const liveData = await queryLiveCatalogContext(cleanMessage);
    const systemPrompt = buildSystemPrompt(lang, liveData.contextSummary);
    const disclaimer = lang === 'te' ? DISCLAIMER_TE : DISCLAIMER_EN;

    res.setHeader('Content-Type', 'application/x-ndjson; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('X-Accel-Buffering', 'no');

    const writeLine = (obj) => {
      if (!res.writableEnded) res.write(`${JSON.stringify(obj)}\n`);
    };

    let streamedFromProvider = false;

    try {
      const resolved = await resolveVercelModel();
      if (resolved) {
        const result = resolved.ai.streamText({
          model: resolved.model,
          system: systemPrompt,
          messages: buildMessages(cleanMessage, history),
          temperature: 0.45,
          maxOutputTokens: 450,
        });

        writeLine({
          type: 'meta',
          mode: resolved.mode,
          suggestions: liveData.suggestions,
          disclaimer,
          language: lang,
        });

        for await (const chunk of result.textStream) {
          if (chunk) {
            streamedFromProvider = true;
            writeLine({ type: 'delta', text: chunk });
          }
        }
      }
    } catch {
      streamedFromProvider = false;
    }

    if (!streamedFromProvider) {
      writeLine({
        type: 'meta',
        mode: 'vercel-ai-smart-engine',
        suggestions: liveData.suggestions,
        disclaimer,
        language: lang,
      });

      const localText = buildSmartLocalReply(cleanMessage, lang, liveData);
      const words = localText.split(/(\s+)/);
      for (let i = 0; i < words.length; i += 3) {
        const slice = words.slice(i, i + 3).join('');
        writeLine({ type: 'delta', text: slice });
        await new Promise((r) => setTimeout(r, 18));
      }
    }

    writeLine({ type: 'done' });
    res.end();
  } catch (err) {
    if (!res.headersSent) return next(err);
    res.end();
  }
};

const CITY_WEATHER_PROFILES = {
  bengaluru: { temp: 26, humidity: 64, wind: 14, rainProb: 30, condition: 'Partly Cloudy' },
  nashik: { temp: 29, humidity: 52, wind: 16, rainProb: 15, condition: 'Clear & Sunny' },
  hyderabad: { temp: 31, humidity: 48, wind: 12, rainProb: 20, condition: 'Warm Breeze' },
  vijayawada: { temp: 33, humidity: 68, wind: 15, rainProb: 40, condition: 'Humid & Warm' },
  guntur: { temp: 34, humidity: 65, wind: 13, rainProb: 35, condition: 'Sunny Intervals' },
  ludhiana: { temp: 22, humidity: 58, wind: 11, rainProb: 10, condition: 'Crisp & Clear' },
  indore: { temp: 28, humidity: 45, wind: 14, rainProb: 15, condition: 'Pleasant Sky' },
  coimbatore: { temp: 29, humidity: 62, wind: 18, rainProb: 25, condition: 'Breezy & Mild' },
  mysuru: { temp: 27, humidity: 60, wind: 13, rainProb: 25, condition: 'Gentle Sunshine' },
  pune: { temp: 28, humidity: 54, wind: 15, rainProb: 20, condition: 'Clear Skies' },
};

function buildFarmingTips(temp, humidity, rainProb, wind) {
  const tips = [];
  if (rainProb >= 50) {
    tips.push('High rain chance — pause foliar pesticide/fertilizer spraying and clear field drainage channels.');
  } else {
    tips.push('Low rainfall expected — schedule drip or furrow irrigation during early morning or evening hours.');
  }
  if (temp >= 32) {
    tips.push('High daytime warmth — apply organic straw mulch to retain soil moisture and protect young seedlings.');
  } else {
    tips.push('Favorable temperature window for transplanting vegetables and applying basal compost.');
  }
  if (humidity >= 70) {
    tips.push('Elevated humidity — monitor crops closely for early leaf-spot or fungal mildew symptoms.');
  } else if (wind >= 18) {
    tips.push('Moderate wind speed — use wind-shielded spray nozzles if applying neem oil or nutrients.');
  } else {
    tips.push('Ideal calm conditions for harvesting grains, pulses, and sun-drying seeds.');
  }
  return tips;
}

exports.getWeatherInfo = async (req, res, next) => {
  try {
    const city = String(req.query.city || 'Bengaluru').trim();
    const apiKey = process.env.OPENWEATHER_API_KEY;

    if (apiKey) {
      try {
        const curUrl = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(
          city
        )},IN&units=metric&appid=${encodeURIComponent(apiKey)}`;
        const fcUrl = `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(
          city
        )},IN&units=metric&appid=${encodeURIComponent(apiKey)}`;
        const [curRes, fcRes] = await Promise.all([fetch(curUrl), fetch(fcUrl)]);

        if (curRes.ok) {
          const cur = await curRes.json();
          const fc = fcRes.ok ? await fcRes.json() : null;
          const temp = Math.round(cur.main?.temp ?? 28);
          const humidity = cur.main?.humidity ?? 55;
          const wind = Math.round((cur.wind?.speed ?? 3.5) * 3.6);
          const rainProb = Math.round((fc?.list?.[0]?.pop ?? 0.2) * 100);
          const condition = cur.weather?.[0]?.description || 'Clear';

          const forecast = (fc?.list || [])
            .filter((_, idx) => idx % 8 === 0)
            .slice(0, 5)
            .map((entry) => ({
              day: new Date(entry.dt * 1000).toLocaleDateString('en-IN', { weekday: 'short' }),
              temp: Math.round(entry.main?.temp ?? temp),
              rainProb: Math.round((entry.pop ?? 0.15) * 100),
              condition: entry.weather?.[0]?.main || 'Clear',
            }));

          return res.json({
            city: cur.name || city,
            source: 'openweather',
            current: { temp, humidity, wind, rainProb, condition },
            forecast,
            tips: buildFarmingTips(temp, humidity, rainProb, wind),
          });
        }
      } catch {
        // fall through to regional climate fallback
      }
    }

    const key = city.toLowerCase();
    const base = CITY_WEATHER_PROFILES[key] || {
      temp: 29,
      humidity: 56,
      wind: 14,
      rainProb: 20,
      condition: 'Partly Sunny',
    };

    const days = ['Today', 'Tomorrow', 'Day 3', 'Day 4', 'Day 5'];
    const forecast = days.map((_label, idx) => {
      const d = new Date(Date.now() + idx * 86400000);
      return {
        day: idx === 0 ? 'Today' : d.toLocaleDateString('en-IN', { weekday: 'short' }),
        temp: base.temp + ((idx % 3) - 1),
        rainProb: Math.min(85, Math.max(5, base.rainProb + (idx === 2 ? 15 : idx * -3))),
        condition: idx === 2 && base.rainProb >= 30 ? 'Light Showers' : base.condition,
      };
    });

    res.json({
      city,
      source: 'fallback',
      current: base,
      forecast,
      tips: buildFarmingTips(base.temp, base.humidity, base.rainProb, base.wind),
    });
  } catch (err) {
    next(err);
  }
};
