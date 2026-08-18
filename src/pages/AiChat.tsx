import React, { useState, useRef, useEffect } from 'react'
import { useAgeMode, AgeMode } from '../hooks/useAgeMode'
import { Send, Sparkles, User, Bot, RefreshCw } from 'lucide-react'

type Message = {
  id: number
  role: 'user' | 'ai'
  content: string
  timestamp: string
}

const AGE_QUICK_TOPICS: Record<AgeMode, string[]> = {
  kids: [
    '🦸 What are sunscreen superpowers?',
    '🌿 Why does my eczema itch?',
    '🧴 How does gentle moisturizer work?',
    '🐝 What should I do for bug bites and redness?'
  ],
  teens: [
    '🧼 Best daily routine for acne & breakouts?',
    '☀️ What is the best SPF for oily skin?',
    '💊 Salicylic Acid vs Benzoyl Peroxide?',
    '⚡ How to prevent dark acne scars?'
  ],
  adults: [
    '🔬 What is Vitiligo & Psoriasis?',
    '📊 What does my progression risk score mean?',
    '🧬 Explain the ABCDE melanoma rule',
    '🩺 When should I visit a board-certified dermatologist?'
  ],
  seniors: [
    '🧴 Best soothing moisturizers for fragile dry skin?',
    '🩺 What are age spots vs pre-cancerous actinic keratoses?',
    '🩸 Why does mature skin bruise easily?',
    '📋 How can I share this scan report with my doctor?'
  ]
}

const AI_RESPONSES: Record<string, string> = {
  'vitiligo': 'Vitiligo is a long-term skin condition characterized by patches of skin that lose their pigment. This occurs when melanocytes (pigment-producing cells) are destroyed. It affects 0.5–2% of people worldwide and can appear anywhere on the body. While not painful or contagious, it can impact self-esteem. Treatments include NB-UVB phototherapy, topical corticosteroids, and JAK inhibitors like ruxolitinib.',
  'risk score': 'Your AI risk score (0–100) represents the predicted progression likelihood of your skin condition over the next 30–60 days. A score below 40 is Low risk (stable monitoring), 40–65 is Moderate (closer follow-up recommended), 65–80 is High (see a dermatologist within 2 weeks), and above 80 is Urgent (seek care immediately).',
  'uv': 'UV radiation can worsen many skin conditions. UVA rays penetrate deep into the dermis, causing premature aging and triggering flares in conditions like lupus and polymorphous light eruption. UVB rays are responsible for sunburns and can exacerbate psoriasis (though controlled NB-UVB is also used therapeutically). Always wear SPF 50+ sunscreen and protective clothing.',
  'psoriasis': 'Psoriasis treatments include: (1) Topical therapies — corticosteroids, vitamin D analogues, retinoids. (2) Phototherapy — narrowband UVB, PUVA. (3) Systemic medications — methotrexate, cyclosporine. (4) Biologics — TNF-alpha inhibitors (adalimumab), IL-17 inhibitors (secukinumab), IL-23 inhibitors (risankizumab). Your dermatologist will determine the best approach based on severity and affected area.',
  'eczema': 'For eczema (atopic dermatitis), dermatologists recommend: moisturizers with ceramides (CeraVe, Vanicream, Eucerin) applied within 3 minutes of bathing. Fragrance-free products only. Avoid triggers: wool, harsh soaps, sweat. For flares, low-potency corticosteroids like hydrocortisone 1%. Newer options include dupilumab (Dupixent) biologic for moderate-severe cases.',
  'scan': 'For optimal monitoring, scan every 28–45 days for most conditions. Scan immediately if: the lesion grows rapidly, changes color dramatically, bleeds without trauma, or you develop new symptoms. After starting new treatment, scan at 14-day intervals to measure response. Always scan in consistent lighting (natural daylight) and same angle for accurate trend comparison.',
  'dermatologist': 'See a dermatologist urgently if: a lesion grows more than 2mm in a month, a mole has irregular borders or multiple colors, you see sudden bleeding or ulceration, you have new lumps under the skin, or your AI scan shows High or Urgent risk. For moderate conditions like mild psoriasis or eczema, schedule a routine appointment within 4–6 weeks.',
  'abcde': 'The ABCDE rule is used to identify potentially cancerous skin lesions:\n🅐 Asymmetry — one half doesn\'t match the other\n🅑 Border — irregular, ragged, or notched edges\n🅒 Color — multiple colors or uneven pigmentation\n🅓 Diameter — larger than 6mm (pencil eraser size)\n🅔 Evolution — any change in size, shape, or color\nIf a lesion meets any of these criteria, seek professional evaluation.',
  'sunscreen': 'Sunscreen acts like an invisible protective shield! Mineral sunscreens with Zinc Oxide or Titanium Dioxide sit on top of your skin and bounce away harmful sun rays. Apply generously 15 minutes before heading outdoors, and reapply every 2 hours.',
  'acne': 'For acne and breakouts, dermatologists recommend a gentle foaming cleanser, a 2% Salicylic Acid (BHA) or Benzoyl Peroxide spot treatment, lightweight oil-free moisturizer, and non-comedogenic SPF 50+. Avoid popping pimples to prevent hyperpigmentation and scarring.',
  'bruise': 'Mature skin naturally produces less collagen and subcutaneous fat, making tiny capillary blood vessels closer to the surface and more susceptible to minor bumps. Using gentle ceramide creams and avoiding rough scrubbing helps protect fragile skin barriers.',
  'doctor': 'You can generate a comprehensive PDF summary from the Reports page anytime. Bring it along to your doctor or dermatologist appointment so they can review the AI lesion boundary analysis and 30-day progression curves.',
  'default': 'That\'s a great question about skin health! As an AI assistant, I can provide general dermatological information, help you understand your scan results, and guide you on when to seek professional care. For personalized medical advice, always consult a board-certified dermatologist. Is there a specific condition, symptom, or scan result you\'d like me to explain?',
}

function getAIResponse(input: string): string {
  const lower = input.toLowerCase()
  for (const [key, val] of Object.entries(AI_RESPONSES)) {
    if (key !== 'default' && lower.includes(key)) {
      return val
    }
  }
  return AI_RESPONSES.default
}

function TypingDots() {
  return (
    <div className="flex items-center gap-1.5 px-4 py-3">
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="h-2 w-2 rounded-full"
          style={{
            background: 'var(--teal)',
            animation: `pulse 1.4s ease-in-out ${i * 0.2}s infinite`,
          }}
        />
      ))}
    </div>
  )
}

export default function AiChat() {
  const { ageMode, config: ageConfig } = useAgeMode()
  const activeTopics = AGE_QUICK_TOPICS[ageMode] || AGE_QUICK_TOPICS.adults

  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      role: 'ai',
      content: ageMode === 'kids'
        ? "🌟 Hello Skin Superhero! I'm your DermaPredict buddy. Ask me anything about taking care of your skin, rashes, gentle creams, or sun safety!"
        : ageMode === 'seniors'
        ? "Hello! I am your AI Skin Wellbeing Companion. I'm here to explain your scans in simple terms, provide hydration tips, and help prepare notes for your doctor."
        : "Hello! I'm your AI Skin Advisor powered by DermaPredict. I can help you understand your scan results, explain skin conditions, answer dermatology questions, and guide you on care routines. What would you like to know?",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }
  ])
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, typing])

  async function sendMessage(text: string) {
    if (!text.trim()) return

    const userMsg: Message = {
      id: Date.now(),
      role: 'user',
      content: text.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }

    setMessages((m) => [...m, userMsg])
    setInput('')
    setTyping(true)

    // Simulate AI thinking delay
    await new Promise((r) => setTimeout(r, 900 + Math.random() * 500))

    const response = getAIResponse(text)
    const aiMsg: Message = {
      id: Date.now() + 1,
      role: 'ai',
      content: response,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }

    setTyping(false)
    setMessages((m) => [...m, aiMsg])
  }

  function clearChat() {
    setMessages([
      {
        id: Date.now(),
        role: 'ai',
        content: ageMode === 'kids'
          ? "🌟 Ready for a new skin question, Superhero! What would you like to know?"
          : 'Chat history cleared. How can I help you today?',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      }
    ])
  }

  return (
    <div className="max-w-3xl mx-auto flex flex-col h-[calc(100vh-140px)] md:h-[calc(100vh-100px)] animate-fade-in-up">
      {/* Header */}
      <div className="shrink-0 flex items-center justify-between mb-3">
        <div>
          <div className="text-[10px] font-bold uppercase tracking-[0.28em] mb-1" style={{ color: ageConfig.accentColor }}>
            {ageConfig.label} Mode
          </div>
          <h2 className="text-2xl font-black" style={{ color: 'var(--text-primary)' }}>
            Skin AI Advisor
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <div
            className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-bold"
            style={{ background: ageConfig.badgeBg, border: `1px solid ${ageConfig.accentColor}40`, color: ageConfig.accentColor }}
          >
            <span>{ageConfig.icon}</span>
            <span>AI Active</span>
          </div>
          <button
            onClick={clearChat}
            aria-label="Clear chat history"
            title="Clear Chat"
            className="p-2 rounded-xl transition-all"
            style={{ background: 'var(--bg-subtle)', border: '1px solid var(--glass-border)', color: 'var(--text-muted)' }}
          >
            <RefreshCw size={15} />
          </button>
        </div>
      </div>

      {/* Quick Topics */}
      <div className="shrink-0 mb-3">
        <div className="flex gap-2 overflow-x-auto pb-2" style={{ scrollbarWidth: 'none' }}>
          {activeTopics.map((topic) => (
            <button
              key={topic}
              onClick={() => sendMessage(topic.replace(/^[^\w]*/, ''))}
              className="shrink-0 rounded-xl px-3 py-1.5 text-[11px] font-semibold transition-all whitespace-nowrap"
              style={{
                background: ageConfig.badgeBg,
                border: `1px solid ${ageConfig.accentColor}30`,
                color: ageConfig.accentColor,
              }}
            >
              {topic}
            </button>
          ))}
        </div>
      </div>

      {/* Messages */}
      <div
        className="flex-1 overflow-y-auto space-y-4 pr-1"
        style={{ scrollbarWidth: 'thin' }}
      >
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex items-end gap-3 animate-fade-in-up ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
          >
            {/* Avatar */}
            <div
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-2xl"
              style={msg.role === 'ai'
                ? { background: 'var(--teal-dim)', color: 'var(--teal)', border: '1px solid var(--glass-border-strong)' }
                : { background: 'linear-gradient(135deg, var(--violet), var(--teal))', color: '#fff' }
              }
            >
              {msg.role === 'ai' ? <Bot size={16} /> : <User size={14} />}
            </div>

            {/* Bubble */}
            <div className={`max-w-[82%] space-y-1 ${msg.role === 'user' ? 'items-end' : 'items-start'} flex flex-col`}>
              <div
                className="rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap shadow-sm"
                style={msg.role === 'ai'
                  ? {
                    background: 'var(--bg-card)',
                    border: '1px solid var(--glass-border)',
                    color: 'var(--text-primary)',
                    borderBottomLeftRadius: '6px',
                  }
                  : {
                    background: 'linear-gradient(135deg, var(--violet-dim), var(--teal-dim))',
                    border: '1px solid var(--glass-border-strong)',
                    color: 'var(--text-primary)',
                    borderBottomRightRadius: '6px',
                  }
                }
              >
                {msg.role === 'ai' && (
                  <Sparkles size={13} className="inline mr-1.5 mb-0.5" style={{ color: 'var(--teal)' }} />
                )}
                {msg.content}
              </div>
              <div className="text-[10px] px-1" style={{ color: 'var(--text-muted)' }}>
                {msg.timestamp}
              </div>
            </div>
          </div>
        ))}

        {/* Typing indicator */}
        {typing && (
          <div className="flex items-end gap-3">
            <div
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-2xl"
              style={{ background: 'var(--teal-dim)', color: 'var(--teal)', border: '1px solid var(--glass-border-strong)' }}
            >
              <Bot size={16} />
            </div>
            <div
              className="rounded-2xl shadow-sm"
              style={{ background: 'var(--bg-card)', border: '1px solid var(--glass-border)', borderBottomLeftRadius: '6px' }}
            >
              <TypingDots />
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div
        className="shrink-0 mt-3 rounded-2xl p-2 flex items-end gap-2 shadow-sm"
        style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--glass-border)',
        }}
      >
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault()
              sendMessage(input)
            }
          }}
          placeholder="Ask about your skin, conditions, treatments..."
          rows={1}
          className="flex-1 resize-none bg-transparent px-3 py-2.5 text-sm outline-none"
          style={{ color: 'var(--text-primary)', maxHeight: '120px' }}
        />
        <button
          onClick={() => sendMessage(input)}
          disabled={!input.trim() || typing}
          aria-label="Send message"
          className="shrink-0 h-10 w-10 flex items-center justify-center rounded-xl transition-all"
          style={input.trim() && !typing
            ? { background: 'linear-gradient(135deg, var(--teal), var(--violet))', color: '#fff', boxShadow: '0 0 16px var(--teal-dim)' }
            : { background: 'var(--bg-subtle-hover)', color: 'var(--text-muted)' }
          }
        >
          <Send size={16} />
        </button>
      </div>

      {/* Disclaimer */}
      <div className="shrink-0 mt-2 text-center text-[10px]" style={{ color: 'var(--text-muted)' }}>
        AI responses are for informational purposes only. Not a substitute for professional medical advice.
      </div>
    </div>
  )
}
