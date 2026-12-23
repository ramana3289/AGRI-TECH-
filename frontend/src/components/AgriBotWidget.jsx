import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bot,
  X,
  Send,
  Sparkles,
  Languages,
  AlertTriangle,
  Loader2,
  Mic,
  MicOff,
  ArrowUpRight,
  RotateCcw,
} from 'lucide-react';
import { agriAPI } from '../services/api';

const QUICK_PROMPTS = {
  en: [
    'How to grow paddy & manage zinc deficiency?',
    'Show available farmland in Punjab',
    'Best mango & tomato deals today?',
    'Fertilizer & drip irrigation tips',
  ],
  te: [
    'వరి సాగు మరియు జింక్ లోపం నివారణ ఎలా?',
    'టమాటా ఆకుముడతకు జాగ్రత్తలు ఏమిటి?',
    'ఖరీఫ్ మరియు రబీ పంట కాలాలు ఏవి?',
    'డ్రిప్ సేద్యం వల్ల లాభాలు ఏమిటి?',
  ],
};

const MODE_LABELS = {
  'vercel-ai-gateway': 'Vercel AI Gateway',
  'vercel-ai-google': 'Vercel AI • Gemini',
  'vercel-ai-groq': 'Vercel AI • Groq',
  'vercel-ai-openai': 'Vercel AI • OpenAI',
  'vercel-ai-smart-engine': 'Vercel AI • Smart Catalog',
};

const WELCOME_MSG = {
  role: 'bot',
  text: 'Namaste! I am AgriBot powered by Vercel AI. Ask me about any crop (paddy, wheat, tomato, chilli, mango, turmeric), fertilizers, pests, live AgriTech prices/deals, or farmland leases.',
  mode: 'vercel-ai-smart-engine',
  suggestions: [],
  disclaimer:
    'General educational guidance only — confirm chemical treatments with a local Krishi Vigyan Kendra (KVK) agronomist.',
};

export default function AgriBotWidget() {
  const navigate = useNavigate();
  const scrollRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [language, setLanguage] = useState('en');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [messages, setMessages] = useState([WELCOME_MSG]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open]);

  const sendMessage = async (textOverride) => {
    const query = (textOverride ?? input).trim();
    if (!query || loading) return;

    const historyPayload = messages
      .slice(-6)
      .map((m) => ({ role: m.role, text: m.text }));

    setMessages((prev) => [
      ...prev,
      { role: 'user', text: query },
      {
        role: 'bot',
        text: '',
        mode: 'vercel-ai-smart-engine',
        suggestions: [],
        disclaimer: '',
        streaming: true,
      },
    ]);
    if (!textOverride) setInput('');

    try {
      setLoading(true);
      await agriAPI.streamChat({
        message: query,
        language,
        history: historyPayload,
        onMeta: (meta) => {
          setMessages((prev) => {
            const copy = [...prev];
            const last = copy[copy.length - 1];
            if (last?.role === 'bot') {
              copy[copy.length - 1] = {
                ...last,
                mode: meta.mode || last.mode,
                suggestions: meta.suggestions || [],
                disclaimer: meta.disclaimer || '',
              };
            }
            return copy;
          });
        },
        onDelta: (chunk) => {
          setMessages((prev) => {
            const copy = [...prev];
            const last = copy[copy.length - 1];
            if (last?.role === 'bot') {
              copy[copy.length - 1] = {
                ...last,
                text: `${last.text}${chunk}`,
              };
            }
            return copy;
          });
        },
      });
    } catch {
      setMessages((prev) => {
        const copy = [...prev];
        const last = copy[copy.length - 1];
        if (last?.role === 'bot' && !last.text) {
          copy[copy.length - 1] = {
            ...last,
            text:
              language === 'te'
                ? 'క్షమించండి, ప్రస్తుతం AgriBot సేవలో అంతరాయం ఉంది. దయచేసి కొద్దిసేపటి తర్వాత ప్రయత్నించండి.'
                : 'Sorry, AgriBot could not reach the server right now. Please try again shortly.',
          };
        }
        return copy;
      });
    } finally {
      setMessages((prev) => {
        const copy = [...prev];
        const last = copy[copy.length - 1];
        if (last?.role === 'bot') {
          copy[copy.length - 1] = { ...last, streaming: false };
        }
        return copy;
      });
      setLoading(false);
    }
  };

  const handleVoice = () => {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec || listening) return;

    const rec = new SpeechRec();
    rec.lang = language === 'te' ? 'te-IN' : 'en-IN';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    setListening(true);
    rec.onresult = (e) => {
      const spoken = e.results?.[0]?.[0]?.transcript || '';
      if (spoken) sendMessage(spoken);
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    rec.start();
  };

  const speechSupported =
    typeof window !== 'undefined' &&
    Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);

  return (
    <div className="fixed bottom-4 right-4 z-50 sm:bottom-5 sm:right-5">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex items-center gap-2.5 rounded-full bg-forest-800 px-4 py-3 text-sm font-bold text-white shadow-elevated transition-transform hover:scale-105 hover:bg-forest-900 active:scale-95"
          aria-label="Open AgriBot Smart Farming Assistant"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-fresh text-forest-950">
            <Bot className="h-4 w-4" />
          </span>
          <span>AgriBot AI</span>
        </button>
      ) : (
        <div className="fixed inset-x-2 bottom-2 top-16 sm:inset-auto sm:bottom-5 sm:right-5 flex sm:h-[560px] max-h-[88dvh] sm:w-[410px] flex-col overflow-hidden rounded-2xl border border-forest-900/15 bg-white shadow-elevated animate-fade-in">
          {/* Header */}
          <div className="flex items-center justify-between bg-forest-900 px-4 py-3 text-white shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-fresh text-forest-950">
                <Bot className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold leading-tight truncate">AgriBot</p>
                <p className="text-[11px] text-forest-200 truncate">Vercel AI • Crop, Price &amp; Lease</p>
              </div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => setMessages([WELCOME_MSG])}
                className="rounded-lg p-2 text-forest-200 hover:bg-white/15 hover:text-white"
                title="Reset chat"
                aria-label="Reset conversation"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setLanguage((l) => (l === 'en' ? 'te' : 'en'))}
                className="inline-flex items-center gap-1 rounded-lg bg-white/15 px-2.5 py-1.5 text-[11px] font-bold hover:bg-white/25"
                title="Switch English / Telugu"
              >
                <Languages className="h-3.5 w-3.5" />
                {language === 'en' ? 'EN / తెలుగు' : 'తెలుగు / EN'}
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg p-2 text-forest-200 hover:bg-white/15 hover:text-white"
                aria-label="Close AgriBot"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto bg-cream/60 p-3.5">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-[13px] leading-relaxed shadow-sm ${
                    m.role === 'user'
                      ? 'bg-forest-800 text-white rounded-br-sm'
                      : 'bg-white text-ink border border-forest-900/10 rounded-bl-sm'
                  }`}
                >
                  {m.role === 'bot' && (
                    <span className="mb-1 inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-forest-700">
                      <Sparkles className="h-3 w-3" />
                      {MODE_LABELS[m.mode] || 'Vercel AI • AgriBot'}
                    </span>
                  )}

                  {m.role === 'bot' && m.streaming && !m.text ? (
                    <span className="flex items-center gap-2 text-xs text-gray-500">
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-forest-700" />
                      Thinking...
                    </span>
                  ) : (
                    <p className="whitespace-pre-line">
                      {m.text}
                      {m.streaming && (
                        <span className="ml-0.5 inline-block h-3.5 w-1.5 animate-pulse bg-forest-700 align-middle" />
                      )}
                    </p>
                  )}

                  {/* Live clickable catalog matches */}
                  {!m.streaming && m.suggestions?.length > 0 && (
                    <div className="mt-2.5 space-y-1.5 border-t border-gray-100 pt-2">
                      {m.suggestions.map((s, sIdx) => (
                        <button
                          key={sIdx}
                          type="button"
                          onClick={() => {
                            setOpen(false);
                            navigate(s.path);
                          }}
                          className="flex w-full items-center justify-between gap-2 rounded-xl border border-forest-200 bg-forest-50/70 px-2.5 py-2 text-left transition-colors hover:bg-forest-100"
                        >
                          <div className="min-w-0">
                            <p className="truncate font-bold text-forest-900 text-xs">{s.title}</p>
                            <p className="truncate text-[10px] text-gray-600">{s.subtitle}</p>
                          </div>
                          <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-forest-800" />
                        </button>
                      ))}
                    </div>
                  )}

                  {!m.streaming && m.disclaimer && (
                    <p className="mt-2 flex items-start gap-1 border-t border-gray-100 pt-1.5 text-[10px] text-amber-700">
                      <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0" />
                      <span>{m.disclaimer}</span>
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Quick prompts */}
          <div className="flex gap-1.5 overflow-x-auto border-t border-gray-100 bg-white px-3 py-2 shrink-0">
            {QUICK_PROMPTS[language].map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => sendMessage(prompt)}
                className="shrink-0 rounded-full border border-forest-200 bg-forest-50 px-3 py-1.5 text-[11px] font-medium text-forest-800 hover:bg-forest-100"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="flex items-center gap-2 border-t border-gray-100 bg-white p-2.5 shrink-0"
          >
            {speechSupported && (
              <button
                type="button"
                onClick={handleVoice}
                className={`rounded-xl border p-2.5 transition-colors ${
                  listening
                    ? 'border-red-300 bg-red-50 text-red-600 animate-pulse'
                    : 'border-gray-200 text-gray-600 hover:bg-forest-50 hover:text-forest-800'
                }`}
                aria-label="Voice input"
                title={listening ? 'Listening...' : 'Speak question'}
              >
                {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
              </button>
            )}
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                language === 'te' ? 'పంట లేదా ధర గురించి అడగండి...' : 'Ask about crops, prices, or land...'
              }
              className="input-field py-2.5 text-sm sm:text-xs"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="btn-primary px-3.5 py-2.5"
              aria-label="Send message"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
