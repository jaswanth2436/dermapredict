import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { readScanDraft, writeScanDraft } from '../utils/appStorage'
import { Upload, Camera, CheckCircle2, AlertCircle, Sparkles, Image as ImageIcon } from 'lucide-react'

const LOCATIONS = ['Face', 'Scalp', 'Neck', 'Arm', 'Hand', 'Leg', 'Foot', 'Back', 'Chest', 'Other']

export default function NewScan() {
  const [file, setFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [location, setLocation] = useState('Arm')
  const [notes, setNotes] = useState('')
  const nav = useNavigate()

  useEffect(() => {
    const saved = readScanDraft() as { fileName?: string; location?: string; notes?: string } | null
    if (saved) {
      setLocation(saved.location || 'Arm')
      setNotes(saved.notes || '')
    }
  }, [])

  function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0] || null
    setFile(f)
    if (f) {
      setPreviewUrl(URL.createObjectURL(f))
    } else {
      setPreviewUrl(null)
    }
  }

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!file) {
      alert('Please upload or capture a lesion image')
      return
    }

    const scanDraft = {
      id: `scan-${Date.now()}`,
      fileName: file.name,
      location,
      notes,
      createdAt: new Date().toISOString()
    }

    writeScanDraft(scanDraft)
    nav('/app/analysis', { state: { scanDraft, file } })
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <div className="text-xs font-bold uppercase tracking-[0.24em] text-teal-700">AI Lesion Capture</div>
        <h1 className="mt-1 text-3xl font-black tracking-tight text-slate-900">Upload New Skin Scan</h1>
        <p className="text-sm text-slate-500 mt-1">Capture high-resolution lesion photo for computer vision morphological analysis</p>
      </div>

      <form onSubmit={submit} className="space-y-6">
        {/* Drag & Drop Upload Dropzone */}
        <div className="premium-card rounded-[32px] p-6 space-y-4">
          <label className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Upload size={18} className="text-teal-600" /> Lesion Photo Upload
          </label>

          <div className="relative border-2 border-dashed border-slate-300 hover:border-teal-400 bg-slate-50/70 hover:bg-teal-50/20 rounded-[28px] p-6 text-center transition-all flex flex-col items-center justify-center cursor-pointer min-h-[220px]">
            <input
              type="file"
              accept="image/*"
              capture="environment"
              onChange={onFile}
              className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10"
            />

            {previewUrl ? (
              <div className="relative z-20 flex flex-col items-center space-y-3">
                <img src={previewUrl} alt="Scan preview" className="h-44 w-auto rounded-2xl object-contain shadow-md border border-white" />
                <span className="text-xs font-semibold text-teal-700 bg-teal-100/80 px-3 py-1 rounded-full">
                  Image Selected: {file?.name}
                </span>
              </div>
            ) : (
              <div className="space-y-3 flex flex-col items-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-100 text-teal-700 shadow-sm">
                  <Camera size={28} />
                </div>
                <div>
                  <div className="text-sm font-bold text-slate-800">Click or tap to upload photo</div>
                  <div className="text-xs text-slate-500 mt-1">Supports JPG, PNG, WEBP up to 10MB</div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Anatomical Body Location Selector */}
        <div className="premium-card rounded-[32px] p-6 space-y-4">
          <label className="text-sm font-bold text-slate-900 block">Anatomical Body Location</label>

          <div className="flex flex-wrap gap-2">
            {LOCATIONS.map((loc) => (
              <button
                key={loc}
                type="button"
                onClick={() => setLocation(loc)}
                className={`rounded-2xl px-4 py-2 text-xs font-bold transition-all ${
                  location === loc
                    ? 'bg-gradient-to-r from-teal-600 to-cyan-600 text-white shadow-md shadow-teal-500/20 scale-105'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {loc}
              </button>
            ))}
          </div>
        </div>

        {/* Clinical Notes */}
        <div className="premium-card rounded-[32px] p-6 space-y-3">
          <label className="text-sm font-bold text-slate-900 block">Symptom Notes (Optional)</label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Describe symptoms, e.g., itching, scaling, duration, recent sun exposure..."
            className="w-full rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 text-xs text-slate-800 outline-none focus:border-teal-400 min-h-[90px]"
          />
        </div>

        {/* Image Quality Checklist */}
        <div className="rounded-[28px] border border-teal-100 bg-teal-50/60 p-5 text-xs text-teal-900 space-y-2">
          <div className="font-bold text-teal-950 flex items-center gap-2">
            <Sparkles size={16} className="text-teal-600" /> Optimal Photo Guidelines for Near-Perfection AI Accuracy
          </div>
          <div className="grid sm:grid-cols-2 gap-2 pt-1 text-slate-700">
            <div className="flex items-center gap-2">
              <CheckCircle2 size={15} className="text-teal-600 shrink-0" />
              <span>Ensure bright, shadow-free natural lighting</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 size={15} className="text-teal-600 shrink-0" />
              <span>Keep camera steady and lesion centered</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 size={15} className="text-teal-600 shrink-0" />
              <span>Avoid camera flash reflection or filters</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 size={15} className="text-teal-600 shrink-0" />
              <span>Capture perpendicular to skin surface</span>
            </div>
          </div>
        </div>

        {/* Submit Action */}
        <button
          type="submit"
          className="w-full rounded-2xl bg-gradient-to-r from-teal-600 via-cyan-600 to-teal-700 p-4 text-base font-bold text-white shadow-xl shadow-teal-500/25 hover:opacity-95 transition-all flex items-center justify-center gap-2"
        >
          <Sparkles size={20} /> Run AI Lesion Analysis Engine
        </button>
      </form>
    </div>
  )
}
