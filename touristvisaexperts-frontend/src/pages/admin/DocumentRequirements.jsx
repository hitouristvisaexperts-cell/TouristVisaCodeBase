import { useEffect, useState } from 'react'
import { GraduationCap, Briefcase, Plane, Plus, ArrowUp, ArrowDown, Save, RotateCcw, Eye, X, CheckCircle2, AlertTriangle } from 'lucide-react'
import {
  getDocumentRequirements,
  getDocumentRequirementsUsage,
  updateDocumentRequirements,
} from '../../api/admin'
import { PageSpinner } from '../../components/shared/Spinner'
import { withDefaultVisaConfigs } from '../../lib/documentChecklist'

export default function AdminDocumentRequirements() {
  const [config, setConfig] = useState(null)
  const [usage, setUsage] = useState({})
  const [visaType, setVisaType] = useState('student')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [previewOpen, setPreviewOpen] = useState(false)
  const [banner, setBanner] = useState({ type: '', text: '' })
  const [newDocInputs, setNewDocInputs] = useState({}) // { [sectionId]: { name, description, requirement } }

  const showBanner = (type, text) => {
    setBanner({ type, text })
    setTimeout(() => setBanner((p) => (p.text === text ? { type: '', text: '' } : p)), 4000)
  }

  const load = async () => {
    setLoading(true)
    try {
      const [cfgRes, usageRes] = await Promise.all([
        getDocumentRequirements(),
        getDocumentRequirementsUsage(),
      ])
      setConfig(withDefaultVisaConfigs(cfgRes.data.data))
      setUsage(usageRes.data.data || {})
    } catch {
      showBanner('error', 'Failed to load document requirements configuration.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  if (loading || !config) return <PageSpinner />

  const sections = config[visaType]?.sections || []

  const updateSections = (nextSections) => {
    setConfig((prev) => ({
      ...prev,
      [visaType]: {
        ...prev[visaType],
        sections: nextSections.map((s, idx) => ({ ...s, order: idx + 1 })),
      },
    }))
  }

  const toggleSectionEnabled = (secIdx) => {
    const sec = sections[secIdx]
    const turningOff = sec.enabled !== false
    if (turningOff) {
      const count = (usage[`${visaType}:${sec.id}`] || 0) + (usage[`all:${sec.id}`] || 0)
      const msg = count > 0
        ? `"${sec.name}" has ${count} previously uploaded document(s). Turning it OFF will hide it from the client dashboard while preserving all uploaded files in the database. Continue?`
        : `Turn OFF "${sec.name}" for ${visaType === 'tourist' ? 'Tourist Visa' : visaType === 'student' ? 'Student Visa' : 'Business Visa'}?`
      if (!window.confirm(msg)) return
    }
    const next = [...sections]
    next[secIdx] = { ...sec, enabled: !turningOff }
    updateSections(next)
  }

  const toggleOtherEnabled = (secIdx) => {
    const next = [...sections]
    next[secIdx] = { ...next[secIdx], allowOtherDocument: next[secIdx].allowOtherDocument === false }
    updateSections(next)
  }

  const updateDocField = (secIdx, docIdx, patch) => {
    const next = [...sections]
    const docs = [...(next[secIdx].documents || [])]
    docs[docIdx] = { ...docs[docIdx], ...patch }
    next[secIdx] = { ...next[secIdx], documents: docs }
    updateSections(next)
  }

  const moveDoc = (secIdx, docIdx, dir) => {
    const docs = [...(sections[secIdx].documents || [])]
    const target = docIdx + dir
    if (target < 0 || target >= docs.length) return
      ;[docs[docIdx], docs[target]] = [docs[target], docs[docIdx]]
    const next = [...sections]
    next[secIdx] = { ...next[secIdx], documents: docs.map((d, i) => ({ ...d, order: i + 1 })) }
    updateSections(next)
  }

  const addNewDocument = (secIdx) => {
    const sec = sections[secIdx]
    const draft = newDocInputs[sec.id] || { name: '', description: '', requirement: 'optional', applicantStatus: '' }
    if (!draft.name?.trim()) {
      showBanner('error', 'Please enter a document name before adding.')
      return
    }
    const slug = draft.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '')
    const newId = `${slug || 'custom_req'}_${Date.now().toString().slice(-4)}`
    const docs = [...(sec.documents || [])]
    docs.push({
      id: newId,
      name: draft.name.trim(),
      description: (draft.description || '').trim(),
      requirement: draft.requirement || 'optional',
      enabled: true,
      allowMultiple: false,
      condition: draft.applicantStatus ? { applicantStatus: draft.applicantStatus } : null,
      order: docs.length + 1,
    })
    const next = [...sections]
    next[secIdx] = { ...sec, documents: docs }
    updateSections(next)
    setNewDocInputs((prev) => ({ ...prev, [sec.id]: { name: '', description: '', requirement: 'optional', applicantStatus: '' } }))
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      const r = await updateDocumentRequirements(config)
      setConfig(r.data.data)
      showBanner('success', 'Document requirements saved and published to the client portal.')
    } catch {
      showBanner('error', 'Failed to save document requirements.')
    } finally {
      setSaving(false)
    }
  }

  const handleReset = async () => {
    if (!window.confirm('Reset all Student & Business Visa document requirements to default? Existing uploaded client documents will be preserved.')) return
    setSaving(true)
    try {
      const r = await updateDocumentRequirements({ reset: true })
      setConfig(r.data.data)
      showBanner('success', 'Configuration reset to default.')
    } catch {
      showBanner('error', 'Failed to reset configuration.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-5 pb-12">
      {banner.text && (
        <div
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold ${banner.type === 'error'
            ? 'border-red-200 bg-red-50 text-red-700'
            : 'border-emerald-200 bg-emerald-50 text-emerald-700'
            }`}
        >
          {banner.type === 'error' ? <AlertTriangle className="h-4 w-4" /> : <CheckCircle2 className="h-4 w-4" />}
          <span>{banner.text}</span>
        </div>
      )}

      {/* Top Header & Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900">Document Requirements Management</h2>
          <p className="text-xs text-slate-500">
            Configure sections, mandatory flags, conditional visibility, and Other Document toggles per visa type.
            {config.updatedAt ? ` Last updated ${new Date(config.updatedAt).toLocaleString()} by ${config.updatedBy || 'Admin'}.` : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setPreviewOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            <Eye className="h-3.5 w-3.5" /> Preview Client View
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset to Default
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-blue-700 disabled:opacity-50"
          >
            <Save className="h-3.5 w-3.5" /> {saving ? 'Saving…' : 'Save Changes'}
          </button>
        </div>
      </div>

      {/* Independent Visa Type Tabs */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[
          { key: 'tourist', label: 'Tourist Visa Configuration', sub: 'Travel, itinerary, hotel & supporting docs', Icon: Plane },
          { key: 'student', label: 'Student Visa Configuration', sub: 'Common & academic enrolment documents', Icon: GraduationCap },
          { key: 'business', label: 'Business Visa Configuration', sub: 'Common, employee, self-employed & retired docs', Icon: Briefcase },
        ].map(({ key, label, sub, Icon }) => (
          <button
            key={key}
            type="button"
            onClick={() => setVisaType(key)}
            className={`flex items-center gap-3 rounded-2xl border-2 p-4 text-left transition ${visaType === key
              ? 'border-blue-600 bg-blue-50/60 shadow-sm'
              : 'border-slate-200 bg-white hover:border-blue-300'
              }`}
          >
            <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${visaType === key ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'}`}>
              <Icon className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-extrabold text-slate-900">{label}</p>
              <p className="text-xs text-slate-500">{sub}</p>
            </div>
          </button>
        ))}
      </div>

      {/* Sections */}
      <div className="space-y-4">
        {sections.map((section, secIdx) => {
          const draft = newDocInputs[section.id] || { name: '', description: '', requirement: 'optional', applicantStatus: '' }
          const secOn = section.enabled !== false
          const otherOn = section.allowOtherDocument !== false
          return (
            <div key={section.id} className={`rounded-2xl border bg-white overflow-hidden ${secOn ? 'border-slate-200' : 'border-slate-200 opacity-75'}`}>
              {/* Section Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50 px-5 py-3.5">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-900 text-[11px] font-bold text-white">
                      {secIdx + 1}
                    </span>
                    <h3 className="text-sm font-extrabold text-slate-900">{section.name}</h3>
                    {!secOn && (
                      <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                        HIDDEN
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 pl-8 text-xs text-slate-500">{section.description}</p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => toggleOtherEnabled(secIdx)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-bold ${otherOn
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                      : 'border-slate-200 bg-white text-slate-500'
                      }`}
                  >
                    Other Document: {otherOn ? 'ON' : 'OFF'}
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleSectionEnabled(secIdx)}
                    className={`rounded-lg px-3.5 py-1.5 text-xs font-bold text-white ${secOn ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-slate-500 hover:bg-slate-600'
                      }`}
                  >
                    Section: {secOn ? 'ON' : 'OFF'}
                  </button>
                </div>
              </div>

              {/* Individual Documents Table */}
              <div className="divide-y divide-slate-100 p-4 space-y-2">
                {(section.documents || []).map((doc, docIdx) => (
                  <div key={doc.id} className="grid grid-cols-1 gap-3 pt-2.5 first:pt-0 lg:grid-cols-[1.5fr_2fr_140px_140px_auto] lg:items-center">
                    <input
                      type="text"
                      value={doc.name}
                      onChange={(e) => updateDocField(secIdx, docIdx, { name: e.target.value })}
                      className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-900"
                    />
                    <input
                      type="text"
                      value={doc.description}
                      onChange={(e) => updateDocField(secIdx, docIdx, { description: e.target.value })}
                      placeholder="Short description..."
                      className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-600"
                    />
                    <select
                      value={doc.requirement}
                      onChange={(e) => updateDocField(secIdx, docIdx, { requirement: e.target.value })}
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800"
                    >
                      <option value="mandatory">Mandatory *</option>
                      <option value="conditional">If Applicable</option>
                      <option value="optional">Optional</option>
                    </select>
                    <select
                      value={doc.condition?.applicantStatus || ''}
                      onChange={(e) =>
                        updateDocField(secIdx, docIdx, {
                          condition: e.target.value ? { ...(doc.condition || {}), applicantStatus: e.target.value } : null,
                        })
                      }
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700"
                    >
                      <option value="">All Statuses</option>
                      <option value="employee">Employee Only</option>
                      <option value="self_employed">Self-Employed Only</option>
                      <option value="student">Student Only</option>
                      <option value="retired">Retired Only</option>
                    </select>
                    <div className="flex items-center gap-1.5 justify-end">
                      <button
                        type="button"
                        onClick={() => moveDoc(secIdx, docIdx, -1)}
                        disabled={docIdx === 0}
                        title="Move up"
                        className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveDoc(secIdx, docIdx, 1)}
                        disabled={docIdx === section.documents.length - 1}
                        title="Move down"
                        className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => updateDocField(secIdx, docIdx, { enabled: doc.enabled === false })}
                        className={`rounded-lg px-2.5 py-1.5 text-[11px] font-bold ${doc.enabled !== false
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-slate-200 text-slate-600'
                          }`}
                      >
                        {doc.enabled !== false ? 'Enabled' : 'Disabled'}
                      </button>
                    </div>
                  </div>
                ))}

                {/* Add New Document Requirement Row */}
                <div className="mt-3 pt-3 border-t border-dashed border-slate-200 grid grid-cols-1 gap-2 sm:grid-cols-[1.5fr_2fr_140px_140px_auto] sm:items-center">
                  <input
                    type="text"
                    placeholder="New document name..."
                    value={draft.name}
                    onChange={(e) =>
                      setNewDocInputs((prev) => ({ ...prev, [section.id]: { ...draft, name: e.target.value } }))
                    }
                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Description..."
                    value={draft.description}
                    onChange={(e) =>
                      setNewDocInputs((prev) => ({ ...prev, [section.id]: { ...draft, description: e.target.value } }))
                    }
                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
                  />
                  <select
                    value={draft.requirement}
                    onChange={(e) =>
                      setNewDocInputs((prev) => ({ ...prev, [section.id]: { ...draft, requirement: e.target.value } }))
                    }
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                  >
                    <option value="mandatory">Mandatory *</option>
                    <option value="conditional">If Applicable</option>
                    <option value="optional">Optional</option>
                  </select>
                  <select
                    value={draft.applicantStatus || ''}
                    onChange={(e) =>
                      setNewDocInputs((prev) => ({ ...prev, [section.id]: { ...draft, applicantStatus: e.target.value } }))
                    }
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                  >
                    <option value="">All Statuses</option>
                    <option value="employee">Employee Only</option>
                    <option value="self_employed">Self-Employed Only</option>
                    <option value="retired">Retired Only</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => addNewDocument(secIdx)}
                    className="inline-flex items-center justify-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-blue-600"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add
                  </button>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Preview Client View Modal */}
      {previewOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 p-4 pt-16 sm:pt-20 overflow-y-auto" onClick={() => setPreviewOpen(false)}>
          <div className="max-h-[85vh] w-full max-w-2xl overflow-auto rounded-2xl bg-white p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
              <h3 className="text-base font-extrabold text-slate-900">
                Client View Preview — {visaType === 'tourist' ? 'Tourist Visa' : visaType === 'student' ? 'Student Visa' : 'Business Visa'}
              </h3>
              <button type="button" onClick={() => setPreviewOpen(false)} className="rounded-lg p-1 text-slate-500 hover:bg-slate-100">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-4">
              {sections.filter((s) => s.enabled !== false).map((s, idx) => (
                <div key={s.id} className="rounded-xl border border-slate-200 p-4">
                  <p className="text-sm font-extrabold text-slate-900">
                    {idx + 1}. {s.name}
                  </p>
                  <ul className="mt-2 space-y-1.5 text-xs text-slate-700">
                    {(s.documents || []).filter((d) => d.enabled !== false).map((d) => (
                      <li key={d.id} className="flex items-center justify-between">
                        <span>
                          {d.name}
                          {d.requirement === 'mandatory' && <span className="ml-1 font-bold text-red-500">*</span>}
                        </span>
                        <span className="text-[11px] text-slate-400">
                          {d.requirement === 'mandatory' ? 'Required' : d.requirement === 'optional' ? 'Optional' : 'If applicable'}
                        </span>
                      </li>
                    ))}
                  </ul>
                  {s.allowOtherDocument !== false && (
                    <p className="mt-2 text-[11px] font-semibold text-orange-600">+ Add Other Document enabled</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
