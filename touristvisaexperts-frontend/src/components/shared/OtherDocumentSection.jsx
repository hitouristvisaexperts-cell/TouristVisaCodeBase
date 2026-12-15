import { useRef, useState } from 'react'
import { Plus, Upload, Eye, Download, RefreshCw, Trash2, Edit3, Check, X, AlertTriangle, FileText } from 'lucide-react'
import { DOC_STATUS_META } from '../../lib/documentChecklist'

const ACCEPTED_EXT = '.pdf,.jpg,.jpeg,.png'
const ACCEPTED_MIME = ['application/pdf', 'image/jpeg', 'image/png']
const MAX_BYTES = 5 * 1024 * 1024

function fmtDate(d) {
  if (!d) return ''
  return new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

export default function OtherDocumentSection({
  sectionId,
  otherDocs = [],
  onUploadOther,
  onRenameOther,
  onPreviewDoc,
  onDownloadDoc,
  onDeleteDoc,
  uploadingKey = null,
  uploadProgress = 0,
  downloadingId = null,
  deletingId = null,
}) {
  const [drafts, setDrafts] = useState([]) // [{ id, name, error }]
  const [editingId, setEditingId] = useState(null)
  const [editingName, setEditingName] = useState('')
  const [replaceDocId, setReplaceDocId] = useState(null)
  const replaceInputRef = useRef(null)

  const addDraft = () => {
    setDrafts((prev) => [...prev, { id: `draft_${Date.now()}_${prev.length}`, name: '', error: '' }])
  }

  const updateDraftName = (id, name) => {
    setDrafts((prev) => prev.map((d) => (d.id === id ? { ...d, name, error: '' } : d)))
  }

  const removeDraft = (id) => {
    setDrafts((prev) => prev.filter((d) => d.id !== id))
  }

  const handleDraftFile = async (draft, file) => {
    if (!file) return
    const trimmed = draft.name.trim()
    if (!trimmed) {
      setDrafts((prev) =>
        prev.map((d) => (d.id === draft.id ? { ...d, error: 'Please enter a document name first.' } : d))
      )
      return
    }
    if (!ACCEPTED_MIME.includes(file.type)) {
      setDrafts((prev) =>
        prev.map((d) => (d.id === draft.id ? { ...d, error: 'Only PDF, JPG, JPEG, or PNG allowed.' } : d))
      )
      return
    }
    if (file.size > MAX_BYTES) {
      setDrafts((prev) =>
        prev.map((d) => (d.id === draft.id ? { ...d, error: 'Maximum file size is 5 MB.' } : d))
      )
      return
    }

    const ok = await onUploadOther(file, trimmed, sectionId, draft.id)
    if (ok) removeDraft(draft.id)
  }

  return (
    <div className="mt-4 border-t border-slate-200 pt-4">
      {/* Existing uploaded custom documents for this section */}
      {otherDocs.length > 0 && (
        <div className="mb-3 space-y-2.5">
          {otherDocs.map((doc) => {
            const meta = DOC_STATUS_META[doc.verificationStatus || 'uploaded'] || DOC_STATUS_META.uploaded
            const isEditing = editingId === doc._id
            return (
              <div key={doc._id} className="rounded-xl border border-slate-200 bg-white p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex min-w-0 flex-1 items-center gap-2.5">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                      <FileText className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      {isEditing ? (
                        <div className="flex items-center gap-1.5">
                          <input
                            type="text"
                            value={editingName}
                            onChange={(e) => setEditingName(e.target.value)}
                            className="w-full max-w-xs rounded-lg border border-orange-300 px-2.5 py-1 text-xs font-bold text-slate-900 outline-none"
                          />
                          <button
                            type="button"
                            onClick={async () => {
                              if (!editingName.trim()) return
                              await onRenameOther(doc._id, editingName.trim())
                              setEditingId(null)
                            }}
                            className="rounded-lg bg-emerald-600 p-1 text-white hover:bg-emerald-700"
                          >
                            <Check className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="rounded-lg bg-slate-200 p-1 text-slate-700 hover:bg-slate-300"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5">
                          <p className="truncate text-sm font-bold text-slate-900">
                            {doc.customType || 'Custom Document'}
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(doc._id)
                              setEditingName(doc.customType || '')
                            }}
                            title="Edit document name"
                            className="text-slate-400 hover:text-orange-600"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}
                      <p className="text-[11px] text-slate-400">
                        {doc.originalName} · {fmtDate(doc.createdAt)}
                      </p>
                    </div>
                  </div>

                  <span
                    className="rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                    style={{ background: meta.bg, color: meta.text, border: `1px solid ${meta.border}` }}
                  >
                    {meta.label}
                  </span>
                </div>

                {doc.rejectionReason && (doc.verificationStatus === 'rejected' || doc.verificationStatus === 'reupload_required') && (
                  <div className="mt-2 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-500" />
                    <span>{doc.rejectionReason}</span>
                  </div>
                )}

                <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onPreviewDoc(doc)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    <Eye className="h-3.5 w-3.5" /> Preview
                  </button>
                  <button
                    type="button"
                    onClick={() => onDownloadDoc(doc)}
                    disabled={downloadingId === doc._id}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    <Download className="h-3.5 w-3.5" /> Download
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setReplaceDocId(doc._id)
                      setTimeout(() => replaceInputRef.current?.click(), 50)
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-orange-200 bg-orange-50 px-2.5 py-1 text-[11px] font-semibold text-orange-600 hover:bg-orange-100"
                  >
                    <RefreshCw className="h-3.5 w-3.5" /> Replace
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteDoc(doc._id)}
                    disabled={deletingId === doc._id}
                    className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1 text-[11px] font-semibold text-red-600 hover:bg-red-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Remove
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <input
        ref={replaceInputRef}
        type="file"
        accept={ACCEPTED_EXT}
        className="hidden"
        onChange={async (e) => {
          const f = e.target.files?.[0]
          e.target.value = ''
          if (!f || !replaceDocId) return
          const targetDoc = otherDocs.find((d) => d._id === replaceDocId)
          await onUploadOther(f, targetDoc?.customType || 'Custom Document', sectionId, replaceDocId, replaceDocId)
          setReplaceDocId(null)
        }}
      />

      {/* Draft custom document entries */}
      {drafts.map((draft) => {
        const hasName = draft.name.trim().length > 0
        const isUploading = uploadingKey === draft.id
        return (
          <div key={draft.id} className="mb-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <label className="text-xs font-bold text-slate-800">
                Document Name <span className="text-red-500">*</span>
              </label>
              <button
                type="button"
                onClick={() => removeDraft(draft.id)}
                className="text-xs font-semibold text-slate-400 hover:text-red-600"
              >
                Remove
              </button>
            </div>
            <input
              type="text"
              value={draft.name}
              onChange={(e) => updateDraftName(draft.id, e.target.value)}
              placeholder="e.g. Scholarship Letter, GST Certificate"
              className="mb-3 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-orange-500"
            />
            <label className="mb-1.5 block text-xs font-bold text-slate-800">
              Upload File <span className="text-red-500">*</span>
            </label>
            <label
              className={`flex items-center justify-between gap-3 rounded-xl border-2 border-dashed p-3.5 transition ${
                hasName && !isUploading
                  ? 'cursor-pointer border-orange-300 bg-white hover:border-orange-500'
                  : 'cursor-not-allowed border-slate-200 bg-slate-100 opacity-60'
              }`}
            >
              <input
                type="file"
                accept={ACCEPTED_EXT}
                disabled={!hasName || isUploading}
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0]
                  e.target.value = ''
                  if (f) handleDraftFile(draft, f)
                }}
              />
              <div className="flex items-center gap-2.5">
                <Upload className="h-4 w-4 text-orange-500" />
                <span className="text-xs font-semibold text-slate-700">
                  {isUploading
                    ? `Uploading… ${uploadProgress}%`
                    : hasName
                    ? 'Click to browse PDF, JPG, JPEG, PNG (max 5 MB)'
                    : 'Enter Document Name (*) above to enable upload'}
                </span>
              </div>
              <span className="rounded-lg bg-slate-900 px-3 py-1 text-xs font-bold text-white">
                Browse Files
              </span>
            </label>
            {draft.error && <p className="mt-2 text-xs font-semibold text-red-600">{draft.error}</p>}
          </div>
        )
      })}

      {/* Add Other / Another Document button */}
      <button
        type="button"
        onClick={addDraft}
        className="inline-flex items-center gap-1.5 rounded-xl border border-dashed border-orange-300 bg-orange-50/60 px-3.5 py-2 text-xs font-bold text-orange-600 transition hover:border-orange-500 hover:bg-orange-50"
      >
        <Plus className="h-3.5 w-3.5" />
        {otherDocs.length > 0 || drafts.length > 0 ? 'Add Another Document' : 'Add Other Document'}
      </button>
    </div>
  )
}
