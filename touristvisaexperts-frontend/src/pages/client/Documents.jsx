import { useState, useEffect, useMemo } from 'react'
import { GraduationCap, Briefcase, Plane, ChevronDown, CheckCircle2, AlertCircle, Eye, X, Save, Send } from 'lucide-react'
import {
  getDocuments,
  updateDocumentPreferences,
  uploadDocument,
  updateDocumentMeta,
  submitDocuments,
  confirmDocument,
  downloadDocument,
  deleteDocument,
  raiseEscalation,
} from '../../api/client'
import { useClientCase } from '../../context/ClientCaseContext'
import { PageSpinner } from '../../components/shared/Spinner'
import EmptyState from '../../components/shared/EmptyState'
import DocumentUploadCard from '../../components/shared/DocumentUploadCard'
import OtherDocumentSection from '../../components/shared/OtherDocumentSection'
import {
  getVisibleSections,
  docMatchesItem,
  computeDocumentProgress,
  withDefaultVisaConfigs,
} from '../../lib/documentChecklist'

const ESCALATION_TYPES = [
  { value: 'no_response_from_team', label: 'Team is not responding' },
  { value: 'document_issue', label: 'Issue with my documents' },
  { value: 'delay_in_processing', label: 'Delay in processing' },
  { value: 'other', label: 'Other' },
]

function fmtDate(d) {
  if (!d) return ''
  return new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

export default function ClientDocuments() {
  const { activeCaseId, loading: caseLoading } = useClientCase()
  const [docs, setDocs] = useState([])
  const [familyMembers, setFamilyMembers] = useState([])
  const [documentConfig, setDocumentConfig] = useState(null)
  const [clientProfile, setClientProfile] = useState({
    documentVisaType: '',
    documentProfile: {},
    documentsSubmissionStatus: 'draft',
    documentsSubmittedAt: null,
    additionalRequestedDocs: [],
  })

  const [loading, setLoading] = useState(true)
  const [savingPrefs, setSavingPrefs] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [activeMember, setActiveMember] = useState('')
  const [openSections, setOpenSections] = useState({ passport_identity: true, financial: true, employment_education: true })

  const [uploadingKey, setUploadingKey] = useState(null)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [downloadingId, setDownloadingId] = useState(null)
  const [deletingId, setDeletingId] = useState(null)
  const [confirmingId, setConfirmingId] = useState(null)
  const [preview, setPreview] = useState(null) // { doc, url, isImage }

  const [toastMsg, setToastMsg] = useState({ type: '', text: '' })
  const [showPrivacyDetails, setShowPrivacyDetails] = useState(false)
  const [showEscalate, setShowEscalate] = useState(false)
  const [escalateType, setEscalateType] = useState('document_issue')
  const [escalateMsg, setEscalateMsg] = useState('')
  const [escalating, setEscalating] = useState(false)

  const notify = (type, text) => {
    setToastMsg({ type, text })
    setTimeout(() => setToastMsg((prev) => (prev.text === text ? { type: '', text: '' } : prev)), 4500)
  }

  const load = async () => {
    try {
      const r = await getDocuments(activeCaseId)
      setDocs(r.data.data || [])
      setFamilyMembers(r.data.familyMembers || [])
      if (r.data.documentConfig) setDocumentConfig(r.data.documentConfig)
      if (r.data.clientProfile) setClientProfile(r.data.clientProfile)
    } catch {
      notify('error', 'Could not load documents. Please refresh.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (caseLoading) return
    setLoading(true)
    setActiveMember('')
    load()
  }, [activeCaseId, caseLoading]) // eslint-disable-line react-hooks/exhaustive-deps

  const visaType = clientProfile.documentVisaType || ''
  const profile = clientProfile.documentProfile || {}

  const handleSavePrefs = async (patch) => {
    setSavingPrefs(true)
    try {
      const r = await updateDocumentPreferences(patch, activeCaseId)
      if (r.data?.clientProfile) setClientProfile(r.data.clientProfile)
    } catch (err) {
      notify('error', err.response?.data?.message || 'Failed to save selection')
    } finally {
      setSavingPrefs(false)
    }
  }

  const handleSelectVisaType = (vt) => {
    if (vt === visaType) return
    const nextProfile = { ...profile }
    if (vt === 'student') nextProfile.applicantStatus = 'student'
    else if (vt === 'business' && (nextProfile.applicantStatus === 'student' || !nextProfile.applicantStatus)) nextProfile.applicantStatus = 'employee'
    else if (vt === 'tourist' && !nextProfile.applicantStatus) nextProfile.applicantStatus = 'employee'
    setClientProfile((prev) => ({ ...prev, documentVisaType: vt, documentProfile: nextProfile }))
    setOpenSections((prev) => ({ ...prev, passport_identity: true, financial: true, employment_education: true }))
    handleSavePrefs({ documentVisaType: vt, documentProfile: nextProfile })
  }

  const handleProfileField = (field, val) => {
    const nextProfile = { ...profile, [field]: val }
    setClientProfile((prev) => ({ ...prev, documentProfile: nextProfile }))
    if (field === 'isSponsored' && val === true) {
      setOpenSections((prev) => ({ ...prev, sponsorship: true }))
    }
    if (field === 'hasPriorRefusal' && val === true) {
      setOpenSections((prev) => ({ ...prev, visa_refusal: true }))
    }
    handleSavePrefs({ documentProfile: nextProfile })
  }

  const memberDocs = useMemo(
    () => docs.filter((d) => (d.familyMember || '') === activeMember && !d.isPurged),
    [docs, activeMember]
  )
  const myDocs = useMemo(() => memberDocs.filter((d) => !d.generatedByTeam), [memberDocs])
  const teamDocs = useMemo(() => memberDocs.filter((d) => d.generatedByTeam), [memberDocs])

  const resolvedConfig = useMemo(() => withDefaultVisaConfigs(documentConfig), [documentConfig])

  const visibleSections = useMemo(
    () => getVisibleSections(resolvedConfig, visaType, profile),
    [resolvedConfig, visaType, profile]
  )

  const progress = useMemo(
    () => computeDocumentProgress(resolvedConfig, visaType, profile, docs, activeMember),
    [resolvedConfig, visaType, profile, docs, activeMember]
  )

  // Configured sections (including sponsorship / refusal headers so their Yes/No questions show)
  const allOrderedSections = useMemo(() => {
    if (!visaType || !resolvedConfig?.[visaType]?.sections) return []
    return [...resolvedConfig[visaType].sections]
      .filter((s) => s.enabled !== false)
      .sort((a, b) => (a.order || 0) - (b.order || 0))
  }, [resolvedConfig, visaType])

  // Track which doc IDs are matched inside visible standard items or section Other Documents
  const matchedIds = useMemo(() => {
    const ids = new Set()
    for (const sec of visibleSections) {
      for (const item of sec.documents) {
        myDocs.filter((d) => docMatchesItem(d, item.id)).forEach((d) => ids.add(d._id))
      }
      myDocs.filter((d) => d.isOtherDocument && d.sectionId === sec.id).forEach((d) => ids.add(d._id))
    }
    return ids
  }, [visibleSections, myDocs])

  const unmatchedLegacyDocs = useMemo(
    () => myDocs.filter((d) => !matchedIds.has(d._id)),
    [myDocs, matchedIds]
  )

  const handleUploadItem = async (file, item, sectionId, replaceDocId = null) => {
    setUploadingKey(item.id)
    setUploadProgress(15)
    try {
      await uploadDocument(file, item.id, '', activeMember, activeCaseId, {
        sectionId,
        documentType: item.id,
        visaType,
        applicantStatus: profile.applicantStatus || '',
        isOtherDocument: false,
        replaceDocId,
        onUploadProgress: (evt) => {
          if (evt.total) setUploadProgress(Math.min(95, Math.round((evt.loaded / evt.total) * 100)))
        },
      })
      notify('success', `${item.name} ${replaceDocId ? 'replaced' : 'uploaded'} successfully.`)
      await load()
    } catch (err) {
      notify('error', err.response?.data?.message || 'Upload failed')
    } finally {
      setUploadingKey(null)
      setUploadProgress(0)
    }
  }

  const handleUploadOther = async (file, customName, sectionId, draftKey, replaceDocId = null) => {
    setUploadingKey(draftKey)
    setUploadProgress(15)
    try {
      await uploadDocument(file, 'custom', '', activeMember, activeCaseId, {
        sectionId,
        documentType: 'custom',
        visaType,
        applicantStatus: profile.applicantStatus || '',
        isOtherDocument: true,
        customType: customName,
        replaceDocId,
        onUploadProgress: (evt) => {
          if (evt.total) setUploadProgress(Math.min(95, Math.round((evt.loaded / evt.total) * 100)))
        },
      })
      notify('success', `"${customName}" ${replaceDocId ? 'replaced' : 'uploaded'} successfully.`)
      await load()
      return true
    } catch (err) {
      notify('error', err.response?.data?.message || 'Upload failed')
      return false
    } finally {
      setUploadingKey(null)
      setUploadProgress(0)
    }
  }

  const handleRenameOther = async (docId, newName) => {
    try {
      await updateDocumentMeta(docId, newName, activeCaseId)
      notify('success', 'Document name updated.')
      await load()
    } catch (err) {
      notify('error', err.response?.data?.message || 'Could not update document name')
    }
  }

  const handlePreview = async (doc) => {
    try {
      const r = await downloadDocument(doc._id, activeCaseId)
      const blob = new Blob([r.data], { type: doc.mimeType || 'application/octet-stream' })
      const url = URL.createObjectURL(blob)
      setPreview({
        doc,
        url,
        isImage: (doc.mimeType || '').startsWith('image/'),
      })
    } catch {
      notify('error', 'Could not open preview.')
    }
  }

  const closePreview = () => {
    if (preview?.url) URL.revokeObjectURL(preview.url)
    setPreview(null)
  }

  const handleDownload = async (doc) => {
    setDownloadingId(doc._id)
    try {
      const r = await downloadDocument(doc._id, activeCaseId)
      const url = URL.createObjectURL(new Blob([r.data]))
      const a = document.createElement('a')
      a.href = url
      a.download = doc.originalName
      a.click()
      URL.revokeObjectURL(url)
    } catch {
      notify('error', 'Download failed.')
    } finally {
      setDownloadingId(null)
    }
  }

  const handleDelete = async (docId) => {
    if (!window.confirm('Delete this document?')) return
    setDeletingId(docId)
    try {
      await deleteDocument(docId, activeCaseId)
      notify('success', 'Document deleted.')
      await load()
    } catch (err) {
      notify('error', err.response?.data?.message || 'Delete failed.')
    } finally {
      setDeletingId(null)
    }
  }

  const handleConfirmTeamDoc = async (docId, action) => {
    setConfirmingId(docId)
    try {
      await confirmDocument(docId, action, activeCaseId)
      await load()
    } catch {
      notify('error', 'Could not update review status.')
    } finally {
      setConfirmingId(null)
    }
  }

  const handleSubmitFinal = async () => {
    if (!visaType) {
      notify('error', 'Please select Tourist Visa, Student Visa, or Business Visa first.')
      return
    }
    if (progress.missingMandatory.length > 0) {
      notify(
        'error',
        `Please upload all mandatory documents before submitting (${progress.missingMandatory.length} missing: ${progress.missingMandatory[0].documentName}).`
      )
      setOpenSections((prev) => ({ ...prev, [progress.missingMandatory[0].sectionId]: true }))
      return
    }
    setSubmitting(true)
    try {
      await submitDocuments(activeMember, activeCaseId)
      notify('success', 'Your documents have been submitted for review.')
      await load()
    } catch (err) {
      notify('error', err.response?.data?.message || 'Submission failed.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleEscalate = async (e) => {
    e.preventDefault()
    if (!escalateMsg.trim()) return
    setEscalating(true)
    try {
      await raiseEscalation({ type: escalateType, message: escalateMsg }, activeCaseId)
      setEscalateMsg('')
      setShowEscalate(false)
      notify('success', 'Issue reported. Our admin team has been notified.')
    } catch (err) {
      notify('error', err.response?.data?.message || 'Could not raise issue')
    } finally {
      setEscalating(false)
    }
  }

  if (loading) return <PageSpinner />

  const memberCount = (name) => docs.filter((d) => (d.familyMember || '') === name && !d.isPurged).length

  return (
    <div className="w-full space-y-5 pb-12">
      {/* Toast alert */}
      {toastMsg.text && (
        <div
          className={`flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm font-semibold shadow-sm ${
            toastMsg.type === 'error'
              ? 'border-red-200 bg-red-50 text-red-700'
              : 'border-emerald-200 bg-emerald-50 text-emerald-700'
          }`}
        >
          {toastMsg.type === 'error' ? <AlertCircle className="h-4 w-4 shrink-0" /> : <CheckCircle2 className="h-4 w-4 shrink-0" />}
          <span className="flex-1">{toastMsg.text}</span>
          <button type="button" onClick={() => setToastMsg({ type: '', text: '' })}>
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">Upload Documents</h2>
          <p className="text-xs text-slate-500">Upload and manage your visa documents securely</p>
        </div>
        <button
          type="button"
          onClick={() => setShowEscalate((v) => !v)}
          className={`rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
            showEscalate
              ? 'border-slate-300 bg-slate-100 text-slate-700'
              : 'border-red-200 bg-red-50 text-red-600 hover:bg-red-100'
          }`}
        >
          {showEscalate ? 'Cancel' : 'ⓘ Raise Issue'}
        </button>
      </div>

      {/* DPDP & Encryption Banner */}
      <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50/80 to-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 font-bold">
              🛡️
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-sm font-extrabold text-slate-900">Bank-Grade Encryption &amp; Data Privacy</h3>
                <span className="rounded-full border border-emerald-200 bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                  AES-256 Encrypted
                </span>
                <span className="rounded-full border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-700">
                  DPDP Act 2023 Compliant
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-600">
                Documents are encrypted in transit &amp; at rest, accessed strictly by your assigned team, and purged 30 days after case conclusion.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowPrivacyDetails((v) => !v)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            {showPrivacyDetails ? 'Hide Details' : 'Privacy Details'}
          </button>
        </div>

        <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs text-amber-900">
          <strong>UIDAI Advisory:</strong> Please do <u>NOT</u> upload Aadhaar cards. Upload only valid <strong>Passport</strong>, Voter ID, or Driver&apos;s License.
        </div>

        {showPrivacyDetails && (
          <div className="mt-3 grid grid-cols-1 gap-2.5 border-t border-emerald-100 pt-3 text-xs text-slate-600 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-3">
              <p className="font-bold text-slate-900">Purpose Limitation</p>
              <p className="mt-1">Collected strictly for visa application preparation and embassy submission.</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-3">
              <p className="font-bold text-slate-900">Zero Public Access</p>
              <p className="mt-1">Private bucket storage with authenticated access controls.</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-3">
              <p className="font-bold text-slate-900">Automated 30-Day Purge</p>
              <p className="mt-1">Automatically deleted 30 days after visa decision or closure.</p>
            </div>
          </div>
        )}
      </div>

      {/* Escalation Drawer */}
      {showEscalate && (
        <form onSubmit={handleEscalate} className="rounded-2xl border border-red-200 bg-white p-4 space-y-3">
          <p className="text-sm font-bold text-red-700">Report a Document Issue</p>
          <select
            value={escalateType}
            onChange={(e) => setEscalateType(e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-800"
          >
            {ESCALATION_TYPES.map((t) => (
              <option key={t.value} value={t.value}>{t.label}</option>
            ))}
          </select>
          <textarea
            value={escalateMsg}
            onChange={(e) => setEscalateMsg(e.target.value)}
            rows={3}
            required
            placeholder="Describe what happened..."
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-800"
          />
          <button
            type="submit"
            disabled={escalating || !escalateMsg.trim()}
            className="rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white hover:bg-red-700 disabled:opacity-50"
          >
            {escalating ? 'Submitting…' : 'Submit Escalation'}
          </button>
        </form>
      )}

      {/* Family Member Tabs */}
      {familyMembers.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveMember('')}
            className={`rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
              activeMember === ''
                ? 'border-orange-500 bg-orange-500 text-white'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            You ({memberCount('')})
          </button>
          {familyMembers.map((m, idx) => (
            <button
              type="button"
              key={idx}
              onClick={() => setActiveMember(m.name)}
              className={`rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                activeMember === m.name
                  ? 'border-orange-500 bg-orange-500 text-white'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {m.name} ({memberCount(m.name)})
            </button>
          ))}
        </div>
      )}

      {/* Additional Documents Requested by Admin */}
      {(clientProfile.additionalRequestedDocs || []).length > 0 && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
          <p className="text-xs font-extrabold uppercase tracking-wider text-amber-800">
            Additional Documents Requested by Your Case Officer
          </p>
          <ul className="mt-2 space-y-1 text-xs text-amber-900">
            {clientProfile.additionalRequestedDocs.map((reqDoc) => (
              <li key={reqDoc._id || reqDoc.documentId}>
                • <strong>{reqDoc.label}</strong>
                {reqDoc.note ? ` — ${reqDoc.note}` : ''} (upload under Additional Supporting / Other Document)
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Team Generated Docs for Client Review */}
      {teamDocs.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
          <div className="border-b border-slate-100 bg-slate-50 px-5 py-3.5">
            <h3 className="text-sm font-extrabold text-slate-900">Prepared by Team for Your Review</h3>
            <p className="text-xs text-slate-500">Approve or reject prepared documents. Approved documents can be downloaded.</p>
          </div>
          <div className="divide-y divide-slate-100">
            {teamDocs.map((doc) => {
              const isApproved = doc.clientReviewStatus === 'approved'
              const isRejected = doc.clientReviewStatus === 'rejected'
              const isPending = !doc.clientReviewStatus || doc.clientReviewStatus === 'pending_review'
              return (
                <div key={doc._id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-slate-900">{doc.originalName}</p>
                    <p className="text-xs text-slate-400">
                      {fmtDate(doc.createdAt)} ·{' '}
                      <span className={isApproved ? 'text-emerald-600 font-bold' : isRejected ? 'text-red-600 font-bold' : 'text-amber-600 font-bold'}>
                        {isApproved ? 'Approved' : isRejected ? 'Rejected' : 'Pending Your Review'}
                      </span>
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handlePreview(doc)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <Eye className="h-3.5 w-3.5" /> Preview
                    </button>
                    {isPending && (
                      <>
                        <button
                          type="button"
                          disabled={confirmingId === doc._id}
                          onClick={() => handleConfirmTeamDoc(doc._id, 'rejected')}
                          className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-bold text-red-600 hover:bg-red-100"
                        >
                          Reject
                        </button>
                        <button
                          type="button"
                          disabled={confirmingId === doc._id}
                          onClick={() => handleConfirmTeamDoc(doc._id, 'approved')}
                          className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                        >
                          Approve
                        </button>
                      </>
                    )}
                    {isApproved && (
                      <button
                        type="button"
                        onClick={() => handleDownload(doc)}
                        className="rounded-lg bg-orange-500 px-3 py-1.5 text-xs font-bold text-white hover:bg-orange-600"
                      >
                        Download
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Step 1: Visa Type Selection */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <h3 className="text-base font-extrabold text-slate-900">Select Your Visa Type</h3>
            <p className="text-xs text-slate-500">
              Fields marked with an asterisk (<span className="font-bold text-red-500">*</span>) are mandatory.
            </p>
          </div>
          {savingPrefs && <span className="text-xs font-semibold text-orange-600">Saving…</span>}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <button
            type="button"
            onClick={() => handleSelectVisaType('tourist')}
            className={`flex items-center gap-3.5 rounded-xl border-2 p-4 text-left transition ${
              visaType === 'tourist'
                ? 'border-orange-500 bg-orange-50/70 shadow-sm'
                : 'border-slate-200 bg-white hover:border-orange-300'
            }`}
          >
            <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${visaType === 'tourist' ? 'bg-orange-500 text-white' : 'bg-slate-100 text-slate-600'}`}>
              <Plane className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-extrabold text-slate-900">Tourist Visa</p>
              <p className="text-xs text-slate-500">Travel, itinerary, hotel &amp; supporting documents</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleSelectVisaType('student')}
            className={`flex items-center gap-3.5 rounded-xl border-2 p-4 text-left transition ${
              visaType === 'student'
                ? 'border-orange-500 bg-orange-50/70 shadow-sm'
                : 'border-slate-200 bg-white hover:border-orange-300'
            }`}
          >
            <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${visaType === 'student' ? 'bg-orange-500 text-white' : 'bg-slate-100 text-slate-600'}`}>
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-extrabold text-slate-900">Student Visa</p>
              <p className="text-xs text-slate-500">Common documents &amp; academic enrolment proof</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleSelectVisaType('business')}
            className={`flex items-center gap-3.5 rounded-xl border-2 p-4 text-left transition ${
              visaType === 'business'
                ? 'border-orange-500 bg-orange-50/70 shadow-sm'
                : 'border-slate-200 bg-white hover:border-orange-300'
            }`}
          >
            <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${visaType === 'business' ? 'bg-orange-500 text-white' : 'bg-slate-100 text-slate-600'}`}>
              <Briefcase className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-extrabold text-slate-900">Business Visa</p>
              <p className="text-xs text-slate-500">Common documents &amp; employment / business proof</p>
            </div>
          </button>
        </div>

        {/* Dynamic Completion Progress Bars */}
        {visaType && (
          <div className="mt-4 grid grid-cols-1 gap-4 rounded-xl border border-slate-100 bg-slate-50 p-4 sm:grid-cols-2">
            <div>
              <div className="flex items-center justify-between text-xs font-bold text-slate-700 mb-1.5">
                <span>Document Upload Progress</span>
                <span className="text-orange-600">
                  {progress.mandatoryUploaded}/{progress.mandatoryTotal} Mandatory ({progress.uploadPercent}%)
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-orange-500 transition-all duration-300"
                  style={{ width: `${progress.uploadPercent}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs font-bold text-slate-700 mb-1.5">
                <span>Admin Verification Progress</span>
                <span className="text-emerald-600">
                  {progress.mandatoryApproved}/{progress.mandatoryTotal} Approved ({progress.verificationPercent}%)
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                  style={{ width: `${progress.verificationPercent}%` }}
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Sections */}
      {!visaType ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
          Select <strong>Tourist Visa</strong>, <strong>Student Visa</strong>, or <strong>Business Visa</strong> above to load your personalised document checklist.
        </div>
      ) : (
        <div className="space-y-4">
          {allOrderedSections.map((section, sIdx) => {
            const isOpen = openSections[section.id] !== false
            const visibleSec = visibleSections.find((v) => v.id === section.id)
            const sectionDocs = visibleSec ? visibleSec.documents : []
            const customOtherDocs = myDocs.filter((d) => d.isOtherDocument && d.sectionId === section.id)

            return (
              <div key={section.id} className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenSections((prev) => ({ ...prev, [section.id]: !isOpen }))}
                  className="flex w-full items-center justify-between gap-3 bg-slate-50/70 px-5 py-4 text-left hover:bg-slate-50"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-900 text-[11px] font-bold text-white">
                        {sIdx + 1}
                      </span>
                      <h3 className="text-sm font-extrabold text-slate-900">{section.name}</h3>
                    </div>
                    {section.description && (
                      <p className="mt-1 pl-8 text-xs text-slate-500">{section.description}</p>
                    )}
                  </div>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                  />
                </button>

                {isOpen && (
                  <div className="space-y-3 p-5 border-t border-slate-100">
                    {/* Conditional controls for Section 3: Employment & Education */}
                    {section.id === 'employment_education' && (visaType === 'business' || visaType === 'tourist') && (
                      <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                        <label className="block text-xs font-bold text-slate-800 mb-2">
                          Applicant Employment Status <span className="text-red-500">*</span>
                        </label>
                        <div className="flex flex-wrap gap-2">
                          {[
                            { value: 'employee', label: 'Employee' },
                            { value: 'self_employed', label: 'Business Owner / Self-employed' },
                            ...(visaType === 'tourist' ? [{ value: 'student', label: 'Student' }] : []),
                            { value: 'retired', label: 'Retired' },
                          ].map((opt) => (
                            <button
                              key={opt.value}
                              type="button"
                              onClick={() => handleProfileField('applicantStatus', opt.value)}
                              className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition ${
                                profile.applicantStatus === opt.value
                                  ? 'border-orange-500 bg-orange-500 text-white'
                                  : 'border-slate-200 bg-white text-slate-700 hover:border-orange-300'
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {section.id === 'employment_education' && visaType === 'student' && (
                      <label className="flex items-center gap-2 text-xs font-semibold text-slate-600">
                        <input
                          type="checkbox"
                          checked={profile.applicantStatus === 'retired'}
                          onChange={(e) => handleProfileField('applicantStatus', e.target.checked ? 'retired' : 'student')}
                          className="rounded border-slate-300 text-orange-500"
                        />
                        Applicant is retired (show Pension Documents)
                      </label>
                    )}

                    {/* Conditional controls for Section 4: Family Documents */}
                    {section.id === 'family' && (
                      <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 sm:grid-cols-2">
                        <div>
                          <label className="block text-xs font-bold text-slate-800 mb-1.5">Marital Status</label>
                          <select
                            value={profile.maritalStatus || ''}
                            onChange={(e) => handleProfileField('maritalStatus', e.target.value)}
                            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800"
                          >
                            <option value="">Select marital status</option>
                            <option value="single">Single</option>
                            <option value="married">Married</option>
                            <option value="other">Other</option>
                          </select>
                        </div>
                        <div className="flex items-end pb-1.5">
                          <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                            <input
                              type="checkbox"
                              checked={Boolean(profile.isMinorOrParentalConsent)}
                              onChange={(e) => handleProfileField('isMinorOrParentalConsent', e.target.checked)}
                              className="rounded border-slate-300 text-orange-500"
                            />
                            Applicant is under 18 or requires parental / guardian consent
                          </label>
                        </div>
                      </div>
                    )}

                    {/* Conditional question for Section 5: Sponsorship */}
                    {section.id === 'sponsorship' && (
                      <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                        <p className="text-xs font-bold text-slate-800 mb-2">
                          Is your trip financially sponsored by another person?
                        </p>
                        <div className="flex gap-2">
                          {[
                            { val: true, label: 'Yes' },
                            { val: false, label: 'No' },
                          ].map((opt) => (
                            <button
                              key={String(opt.val)}
                              type="button"
                              onClick={() => handleProfileField('isSponsored', opt.val)}
                              className={`rounded-lg border px-4 py-1.5 text-xs font-bold transition ${
                                profile.isSponsored === opt.val
                                  ? 'border-orange-500 bg-orange-500 text-white'
                                  : 'border-slate-200 bg-white text-slate-700 hover:border-orange-300'
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Conditional question for Section 6: Previous Visa Refusal */}
                    {section.id === 'visa_refusal' && (
                      <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                        <p className="text-xs font-bold text-slate-800 mb-2">
                          Have you previously been refused a visa?
                        </p>
                        <div className="flex gap-2">
                          {[
                            { val: true, label: 'Yes' },
                            { val: false, label: 'No' },
                          ].map((opt) => (
                            <button
                              key={String(opt.val)}
                              type="button"
                              onClick={() => handleProfileField('hasPriorRefusal', opt.val)}
                              className={`rounded-lg border px-4 py-1.5 text-xs font-bold transition ${
                                profile.hasPriorRefusal === opt.val
                                  ? 'border-orange-500 bg-orange-500 text-white'
                                  : 'border-slate-200 bg-white text-slate-700 hover:border-orange-300'
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Document upload cards for this section */}
                    {sectionDocs.length === 0 && (section.id === 'sponsorship' || section.id === 'visa_refusal' || section.id === 'family') ? (
                      <p className="text-xs text-slate-400 italic">
                        No additional documents required based on your current selection.
                      </p>
                    ) : (
                      sectionDocs.map((item) => {
                        const uploaded = myDocs.filter((d) => docMatchesItem(d, item.id) && !d.isOtherDocument)
                        return (
                          <DocumentUploadCard
                            key={item.id}
                            item={item}
                            uploadedDocs={uploaded}
                            onUploadFile={(file, replaceDocId) => handleUploadItem(file, item, section.id, replaceDocId)}
                            onPreviewDoc={handlePreview}
                            onDownloadDoc={handleDownload}
                            onDeleteDoc={handleDelete}
                            uploading={uploadingKey === item.id}
                            uploadProgress={uploadProgress}
                            downloadingId={downloadingId}
                            deletingId={deletingId}
                          />
                        )
                      })
                    )}

                    {/* Dynamic Other Document section (if enabled for this section & section is visible) */}
                    {section.allowOtherDocument !== false &&
                      (section.id !== 'sponsorship' || profile.isSponsored === true) &&
                      (section.id !== 'visa_refusal' || profile.hasPriorRefusal === true) && (
                        <OtherDocumentSection
                          sectionId={section.id}
                          otherDocs={customOtherDocs}
                          onUploadOther={handleUploadOther}
                          onRenameOther={handleRenameOther}
                          onPreviewDoc={handlePreview}
                          onDownloadDoc={handleDownload}
                          onDeleteDoc={handleDelete}
                          uploadingKey={uploadingKey}
                          uploadProgress={uploadProgress}
                          downloadingId={downloadingId}
                          deletingId={deletingId}
                        />
                      )}
                  </div>
                )}
              </div>
            )
          })}

          {/* Preserve any legacy / switched-visa-type uploads that are outside active checklist */}
          {unmatchedLegacyDocs.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <h3 className="text-sm font-extrabold text-slate-900 mb-1">Previously Uploaded Documents</h3>
              <p className="text-xs text-slate-500 mb-3">
                Existing files preserved from earlier uploads or another visa type.
              </p>
              <div className="space-y-2">
                {unmatchedLegacyDocs.map((doc) => (
                  <DocumentUploadCard
                    key={doc._id}
                    item={{
                      id: doc.documentType || doc.category || doc._id,
                      name: doc.customType || doc.originalName,
                      description: `Category: ${doc.category || 'other'}`,
                      requirement: 'optional',
                      allowMultiple: false,
                    }}
                    uploadedDocs={[doc]}
                    onUploadFile={(file, replaceDocId) =>
                      handleUploadItem(file, { id: doc.documentType || doc.category || 'other', name: doc.customType || doc.originalName }, doc.sectionId || 'additional_supporting', replaceDocId)
                    }
                    onPreviewDoc={handlePreview}
                    onDownloadDoc={handleDownload}
                    onDeleteDoc={handleDelete}
                    downloadingId={downloadingId}
                    deletingId={deletingId}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Draft & Submit Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5">
            <div>
              <p className="text-sm font-extrabold text-slate-900">
                Status:{' '}
                <span className={clientProfile.documentsSubmissionStatus === 'submitted' ? 'text-emerald-600' : 'text-amber-600'}>
                  {clientProfile.documentsSubmissionStatus === 'submitted' ? 'Submitted for Review' : 'Draft Saved'}
                </span>
              </p>
              <p className="text-xs text-slate-500">
                {progress.missingMandatory.length === 0
                  ? 'All mandatory documents are uploaded. You can submit your application documents now.'
                  : `${progress.missingMandatory.length} mandatory document(s) remaining before final submission.`}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  handleSavePrefs({ documentVisaType: visaType, documentProfile: profile })
                  notify('success', 'Draft saved. You can return anytime to complete your uploads.')
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                <Save className="h-4 w-4" /> Save Draft
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={handleSubmitFinal}
                className="inline-flex items-center gap-1.5 rounded-xl bg-orange-500 px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-orange-600 disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
                {submitting ? 'Submitting…' : 'Submit Documents'}
              </button>
            </div>
          </div>
        </div>
      )}

      {myDocs.length === 0 && teamDocs.length === 0 && !visaType && (
        <EmptyState
          icon="📂"
          title="No documents uploaded yet"
          subtitle="Select your visa type above to view and upload your required documents."
        />
      )}

      {/* Preview Modal */}
      {preview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          onClick={closePreview}
        >
          <div
            className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
              <p className="truncate text-sm font-bold text-slate-900">
                {preview.doc.customType || preview.doc.originalName}
              </p>
              <button
                type="button"
                onClick={closePreview}
                className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-auto bg-slate-100 p-4 flex items-center justify-center">
              {preview.isImage ? (
                <img src={preview.url} alt={preview.doc.originalName} className="max-h-[75vh] w-auto rounded-lg object-contain" />
              ) : (
                <iframe src={preview.url} title={preview.doc.originalName} className="h-[75vh] w-full rounded-lg border-0 bg-white" />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
