import React, { useState } from 'react'
import { useAgeMode } from '../hooks/useAgeMode'
import { BookOpen, ChevronDown, ChevronUp, AlertTriangle, CheckCircle2, Info, Sparkles } from 'lucide-react'

type Condition = {
  id: string
  name: string
  emoji: string
  tagline: string
  color: string
  prevalence: string
  severity: 'Low' | 'Moderate' | 'High' | 'Variable'
  description: string
  signs: string[]
  triggers: string[]
  treatments: string[]
  whenToSeeDoctor: string
  abcdeRisk: number
  ageCategories?: ('kids' | 'teens' | 'adults' | 'seniors')[]
}

const CONDITIONS: Condition[] = [
  {
    id: 'psoriasis',
    name: 'Psoriasis',
    emoji: '🔴',
    tagline: 'Chronic autoimmune skin disorder with scaly plaques',
    color: 'var(--rose)',
    prevalence: '2–3% of the global population',
    severity: 'Moderate',
    description: 'Psoriasis is a chronic autoimmune condition that speeds up the skin cell life cycle, causing cells to build up rapidly on the surface, forming scales and red patches that can be itchy and sometimes painful.',
    signs: ['Thick, red patches covered with silvery scales', 'Dry, cracked skin that may bleed', 'Itching, burning, or soreness', 'Thickened, pitted nails', 'Swollen and stiff joints (psoriatic arthritis)'],
    triggers: ['Stress and anxiety', 'Skin injury (Koebner phenomenon)', 'Infections (especially strep throat)', 'Certain medications (beta-blockers, lithium)', 'Heavy alcohol consumption', 'Smoking'],
    treatments: ['Topical corticosteroids and vitamin D analogues', 'Narrowband UVB phototherapy', 'Systemic: methotrexate, cyclosporine', 'Biologics: adalimumab, secukinumab, risankizumab', 'Daily moisturizing to prevent dryness'],
    whenToSeeDoctor: 'See a dermatologist if plaques cover more than 10% of your body, affect joints, or impact quality of life significantly.',
    abcdeRisk: 20,
    ageCategories: ['adults', 'seniors', 'teens'],
  },
  {
    id: 'vitiligo',
    name: 'Vitiligo',
    emoji: '⬜',
    tagline: 'Loss of skin pigmentation due to melanocyte destruction',
    color: 'var(--teal)',
    prevalence: '0.5–2% of the population',
    severity: 'Low',
    description: 'Vitiligo is a condition where the skin loses its pigment cells (melanocytes), resulting in discolored patches of skin. It can affect any area of the body and is more noticeable in people with darker skin.',
    signs: ['Patchy loss of skin color', 'Early whitening or graying of hair (scalp, eyelashes, eyebrows)', 'Loss of color in mucous membranes', 'Symmetrical white patches on both sides of the body'],
    triggers: ['Autoimmune triggers', 'Sunburn or skin trauma', 'Stress', 'Chemical exposure (certain industrial chemicals)', 'Genetic predisposition'],
    treatments: ['Narrowband UVB (NB-UVB) phototherapy', 'Topical corticosteroids and calcineurin inhibitors', 'JAK inhibitors (ruxolitinib cream — FDA approved)', 'Surgical options (skin grafting) for stable vitiligo', 'Cosmetic camouflage products'],
    whenToSeeDoctor: 'See a dermatologist when patches are expanding rapidly, affecting the face/hands, or causing psychological distress.',
    abcdeRisk: 15,
    ageCategories: ['adults', 'teens', 'kids'],
  },
  {
    id: 'eczema',
    name: 'Atopic Dermatitis (Eczema)',
    emoji: '🌿',
    tagline: 'Inflammatory skin condition causing itchy, inflamed patches',
    color: 'var(--emerald)',
    prevalence: '15–20% of children, 1–3% of adults',
    severity: 'Variable',
    description: 'Atopic dermatitis is a chronic inflammatory skin disease characterized by dry, itchy skin that can lead to rash, scaling, and infections. It often begins in childhood and is associated with asthma and hay fever.',
    signs: ['Dry, sensitive skin', 'Intense itching (worse at night)', 'Red to brownish-gray patches', 'Small, raised bumps that may weep fluid', 'Thickened, cracked, scaly skin', 'Raw, swollen skin from scratching'],
    triggers: ['Dry skin / low humidity', 'Harsh soaps and detergents', 'Sweat and heat', 'Stress', 'Wool or synthetic fabrics', 'Food allergens (milk, eggs, peanuts)', 'Dust mites and pet dander'],
    treatments: ['Ceramide-rich moisturizers (applied immediately after bathing)', 'Topical corticosteroids for flares', 'Topical calcineurin inhibitors (tacrolimus, pimecrolimus)', 'Dupilumab (Dupixent) biologic for moderate-severe cases', 'Antihistamines for itch relief'],
    whenToSeeDoctor: 'See a doctor if the rash is severe or widespread, interfering with sleep, or showing signs of infection (yellow crusting, swelling).',
    abcdeRisk: 10,
    ageCategories: ['kids', 'teens', 'adults', 'seniors'],
  },
  {
    id: 'melanoma',
    name: 'Melanoma',
    emoji: '⚠️',
    tagline: 'Most dangerous form of skin cancer — early detection is critical',
    color: 'var(--rose)',
    prevalence: '1 in 40 lifetime risk (fair-skinned individuals)',
    severity: 'High',
    description: 'Melanoma is the most serious type of skin cancer, developing in the melanocytes. If recognized and treated early, it is nearly always curable, but it can spread to other parts of the body if left untreated.',
    signs: ['Mole that changes in size, shape, or color', 'Lesion with irregular border', 'Multiple shades in one lesion', 'Dark lesion on fingernails or toenails', 'Bleeding or oozing lesion', 'Itching or tenderness around a mole'],
    triggers: ['Excessive UV exposure (sun or tanning beds)', 'Fair skin, light hair, freckles', 'Family or personal history of melanoma', 'Weakened immune system', 'Many moles (50+)'],
    treatments: ['Surgical excision (primary treatment)', 'Sentinel lymph node biopsy', 'Immunotherapy (pembrolizumab, nivolumab)', 'Targeted therapy (BRAF/MEK inhibitors)', 'Radiation and chemotherapy for advanced stages'],
    whenToSeeDoctor: 'See a dermatologist IMMEDIATELY if any mole or lesion meets ABCDE criteria, changes rapidly, or bleeds without trauma.',
    abcdeRisk: 85,
    ageCategories: ['adults', 'seniors'],
  },
  {
    id: 'acne',
    name: 'Acne Vulgaris',
    emoji: '🫧',
    tagline: 'Most common skin condition affecting hair follicles',
    color: 'var(--amber)',
    prevalence: 'Affects 85% of people aged 12–24',
    severity: 'Variable',
    description: 'Acne occurs when hair follicles plug with oil and dead skin cells, causing whiteheads, blackheads, or pimples. It appears mostly on the face, forehead, chest, upper back, and shoulders.',
    signs: ['Whiteheads and blackheads', 'Papules (small red, tender bumps)', 'Pustules (pimples with pus)', 'Nodules (large, painful lumps)', 'Cystic lesions (pus-filled lumps under skin)', 'Post-acne scarring or dark spots'],
    triggers: ['Hormonal changes (puberty, menstrual cycle)', 'Greasy or comedogenic cosmetics', 'Certain medications', 'Diet (high-glycemic foods, dairy — for some)', 'Stress and sweating', 'Not cleansing properly'],
    treatments: ['Topical retinoids (tretinoin, adapalene)', 'Benzoyl peroxide and salicylic acid', 'Topical/oral antibiotics for inflammatory acne', 'Oral isotretinoin (Accutane) for severe cases', 'Hormonal treatments for women (spironolactone, OCPs)', 'Professional chemical peels and light therapy'],
    whenToSeeDoctor: 'See a dermatologist if OTC treatments fail after 3 months, if nodular/cystic acne develops, or if significant scarring appears.',
    abcdeRisk: 5,
    ageCategories: ['teens', 'adults', 'kids'],
  },
  {
    id: 'dermatomyositis',
    name: 'Dermatomyositis',
    emoji: '🟣',
    tagline: 'Rare inflammatory disease affecting muscles and skin',
    color: 'var(--violet)',
    prevalence: '~10 per million people',
    severity: 'High',
    description: 'Dermatomyositis is a rare inflammatory disease characterized by muscle weakness and a distinctive skin rash. It can affect adults and children and may be associated with underlying malignancy in adults.',
    signs: ['Gottron papules (violet/pink bumps on knuckles)', 'Heliotrope rash (purple discoloration around eyes)', 'Shawl sign (rash on shoulders and back)', 'Mechanic\'s hands (rough, cracked fingertips)', 'Proximal muscle weakness', 'Difficulty swallowing'],
    triggers: ['Autoimmune dysregulation', 'Possible viral triggers', 'Associated with internal malignancies', 'UV light exposure can worsen skin manifestations'],
    treatments: ['Systemic corticosteroids (first-line)', 'Steroid-sparing agents: azathioprine, methotrexate', 'IVIG (intravenous immunoglobulin) for refractory cases', 'Rituximab and other biologics', 'Physical therapy for muscle strength', 'Strict sun protection'],
    whenToSeeDoctor: 'Seek URGENT evaluation if you notice Gottron papules, heliotrope rash, or unexplained muscle weakness. This condition requires specialist care.',
    abcdeRisk: 70,
    ageCategories: ['adults', 'seniors', 'kids'],
  },
]

const SEVERITY_COLORS: Record<string, string> = {
  Low: 'var(--emerald)',
  Moderate: 'var(--amber)',
  High: 'var(--rose)',
  Variable: 'var(--violet)',
}

function RiskBar({ value }: { value: number }) {
  const color = value >= 70 ? 'var(--rose)' : value >= 40 ? 'var(--amber)' : 'var(--teal)'
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-[10px]">
        <span style={{ color: 'var(--text-muted)' }}>Malignancy Risk</span>
        <span style={{ color, fontWeight: 700 }}>{value}%</span>
      </div>
      <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--bg-subtle-hover)' }}>
        <div className="h-full rounded-full transition-all duration-700"
          style={{ width: `${value}%`, background: color }} />
      </div>
    </div>
  )
}

export default function Learn() {
  const { ageMode, config: ageConfig } = useAgeMode()
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [expanded, setExpanded] = useState<string | null>(null)
  const [search, setSearch] = useState('')

  const filtered = CONDITIONS.filter((c) => {
    const matchesSearch = !search || c.name.toLowerCase().includes(search.toLowerCase()) || c.tagline.toLowerCase().includes(search.toLowerCase())
    const matchesCategory = selectedCategory === 'all'
      ? true
      : c.ageCategories?.includes(selectedCategory as any)
    return matchesSearch && matchesCategory
  })

  return (
    <div className="max-w-3xl space-y-6 pb-24 md:pb-0 animate-fade-in-up">
      {/* Header */}
      <div>
        <div className="text-[10px] font-bold uppercase tracking-[0.28em] mb-1" style={{ color: ageConfig.accentColor }}>
          Education Hub • {ageConfig.label}
        </div>
        <h2 className="text-3xl font-black" style={{ color: 'var(--text-primary)' }}>
          Skin Conditions Library
        </h2>
        <p className="text-sm mt-1.5" style={{ color: 'var(--text-muted)' }}>
          Evidence-based information tailored for {ageConfig.label.toLowerCase()} monitoring
        </p>
      </div>

      {/* Category Pills & Search */}
      <div className="space-y-3">
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'all', label: 'All Conditions' },
            { id: 'kids', label: '🧒 Kids Focus' },
            { id: 'teens', label: '🧑‍🎤 Teens Focus' },
            { id: 'adults', label: '🩺 Adult Focus' },
            { id: 'seniors', label: '👓 Seniors Focus' },
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className="text-xs font-bold px-3.5 py-1.5 rounded-xl transition-all"
              style={selectedCategory === cat.id ? {
                background: ageConfig.accentColor,
                color: '#060c1a',
                boxShadow: `0 0 14px ${ageConfig.accentColor}40`
              } : {
                background: 'var(--bg-subtle)',
                border: '1px solid var(--glass-border)',
                color: 'var(--text-muted)'
              }}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search conditions, symptoms, treatments..."
          className="input-dark w-full rounded-xl px-4 py-2.5 text-sm"
        />
      </div>

      {/* Conditions */}
      <div className="space-y-3">
        {filtered.map((cond) => {
          const isOpen = expanded === cond.id
          return (
            <div
              key={cond.id}
              className="premium-card rounded-2xl overflow-hidden transition-all duration-300"
              style={{ borderColor: isOpen ? cond.color : undefined }}
            >
              {/* Condition Header */}
              <button
                onClick={() => setExpanded(isOpen ? null : cond.id)}
                className="w-full flex items-center gap-4 p-4 text-left transition-all"
                style={{ background: isOpen ? 'var(--bg-subtle)' : 'transparent' }}
              >
                <div
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-2xl shadow-sm"
                  style={{ background: 'var(--bg-subtle-hover)', border: `1px solid var(--glass-border)` }}
                >
                  {cond.emoji}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-black" style={{ color: isOpen ? cond.color : 'var(--text-primary)' }}>
                      {cond.name}
                    </span>
                    <span
                      className="text-[10px] font-bold rounded-full px-2 py-0.5"
                      style={{
                        background: 'var(--bg-subtle-hover)',
                        border: `1px solid ${SEVERITY_COLORS[cond.severity]}`,
                        color: SEVERITY_COLORS[cond.severity],
                      }}
                    >
                      {cond.severity} Risk
                    </span>
                  </div>
                  <div className="text-[11px] mt-0.5 truncate" style={{ color: 'var(--text-muted)' }}>
                    {cond.tagline}
                  </div>
                </div>
                <div style={{ color: 'var(--text-muted)', flexShrink: 0 }}>
                  {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                </div>
              </button>

              {/* Expanded Content */}
              {isOpen && (
                <div className="px-4 pb-5 space-y-4 border-t" style={{ borderColor: 'var(--glass-border)' }}>
                  <div className="pt-4 text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    {cond.description}
                  </div>

                  <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                    Prevalence: <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{cond.prevalence}</span>
                  </div>

                  <RiskBar value={cond.abcdeRisk} />

                  <div className="grid sm:grid-cols-2 gap-4">
                    {/* Signs */}
                    <div>
                      <div className="text-[11px] font-extrabold uppercase tracking-wider mb-2" style={{ color: cond.color }}>
                        Clinical Signs
                      </div>
                      <div className="space-y-1.5">
                        {cond.signs.map((s, i) => (
                          <div key={i} className="flex items-start gap-2 text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                            <div className="mt-1 h-1.5 w-1.5 rounded-full shrink-0" style={{ background: cond.color }} />
                            {s}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Triggers */}
                    <div>
                      <div className="text-[11px] font-extrabold uppercase tracking-wider mb-2" style={{ color: 'var(--amber)' }}>
                        Known Triggers
                      </div>
                      <div className="space-y-1.5">
                        {cond.triggers.map((t, i) => (
                          <div key={i} className="flex items-start gap-2 text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                            <AlertTriangle size={11} className="shrink-0 mt-0.5" style={{ color: 'var(--amber)' }} />
                            {t}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Treatments */}
                  <div>
                    <div className="text-[11px] font-extrabold uppercase tracking-wider mb-2" style={{ color: 'var(--emerald)' }}>
                      Treatment Options
                    </div>
                    <div className="grid sm:grid-cols-2 gap-1.5">
                      {cond.treatments.map((t, i) => (
                        <div key={i} className="flex items-start gap-2 text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                          <CheckCircle2 size={12} className="shrink-0 mt-0.5" style={{ color: 'var(--emerald)' }} />
                          {t}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* When to see doctor */}
                  <div
                    className="rounded-xl p-3 flex items-start gap-3"
                    style={{ background: 'rgba(255,94,126,0.08)', border: '1px solid rgba(255,94,126,0.2)' }}
                  >
                    <Info size={14} className="shrink-0 mt-0.5" style={{ color: 'var(--rose)' }} />
                    <div className="text-[11px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                      <span className="font-bold" style={{ color: 'var(--rose)' }}>When to see a doctor: </span>
                      {cond.whenToSeeDoctor}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* Disclaimer */}
      <div
        className="rounded-2xl p-4 text-xs leading-relaxed text-center"
        style={{ background: 'var(--bg-subtle)', border: '1px solid var(--glass-border)' }}
      >
        <BookOpen size={14} className="inline mr-1.5 mb-0.5" style={{ color: 'var(--text-muted)' }} />
        <span style={{ color: 'var(--text-muted)' }}>
          This information is for educational purposes only and does not constitute medical advice. Always consult a qualified dermatologist for diagnosis and treatment.
        </span>
      </div>
    </div>
  )
}
