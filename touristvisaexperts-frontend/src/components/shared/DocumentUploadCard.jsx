import { useRef, useState } from 'react'
import { Upload, Eye, Download, RefreshCw, Trash2, AlertTriangle, FileText } from 'lucide-react'
import { DOC_STATUS_META, resolveItemStatus } from '../../lib/documentChecklist'

const ACCEPTED_EXT = '.pdf,.jpg,.jpeg,.png'
const ACCEPTED_MIME = ['application/pdf', 'image/jpeg', 'image/png']
const MAX_BYTES = 5 * 1024 * 1024

function fmtDate(d) {
  if (!d) return ''
  return new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

function fmtSize(b) {
  if (!b) return ''
  if (b < 1024) return `${b} B`
  if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`
  return `${(b / (1024 * 1024)).toFixed(1)} MB`
}

export default function DocumentUploadCard({
  item,
  uploadedDocs = [],
  onUploadFile,
  onPreviewDoc,
  onDownloadDoc,
  onDeleteDoc,
  uploading = false,
  uploadProgress = 0,
  downloadingId = null,
  deletingId = null,
  disabled = false,
}) {
  const inputRef = useRef(null)
  const [dragActive, setDragActive] = useState(false)
  const [replaceTargetId, setReplaceTargetId] = useState(null)
  const [localError, setLocalError] = useState('')

  const { status, rejectionReason } = resolveItemStatus(uploadedDocs)
  const statusMeta = DOC_STATUS_META[status] || DOC_STATUS_META.not_uploaded
  const isMandatory = item.requirement === 'mandatory'
  const isOptional = item.requirement === 'optional'

  const validateAndDispatch = (file, targetReplaceId = null) => {
    setLocalError('')
    if (!file) return
    if (!ACCEPTED_MIME.includes(file.type)) {
      setLocalError('Unsupported format. Please upload PDF, JPG, JPEG, or PNG.')
      return
    }
    if (file.size > MAX_BYTES) {
      setLocalError('File exceeds 5 MB maximum limit.')
      return
    }
    onUploadFile(file, targetReplaceId)
    setReplaceTargetId(null)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragActive(false)
    if (disabled || uploading) return
    const f = e.dataTransfer?.files?.[0]
    if (f) validateAndDispatch(f, replaceTargetId)
  }

  const showDropzone = uploadedDocs.length === 0 || item.allowMultiple || replaceTargetId !== null

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:border-slate-300">
      {/* Header row */}
      <div className="flex flex-wrap items-start justify-between gap-2 mb-2">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h4 className="text-sm font-bold text-slate-900">
              {item.name}
              {isMandatory && <span className="ml-1 text-red-500" title="Mandatory">*</span>}
            </h4>
            {isOptional && (
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-500">
                Optional
              </span>
            )}
            {item.requirement === 'conditional' && (
              <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-indigo-600">
                If Applicable
              </span>
            )}
          </div>
          {item.description && (
            <p className="mt-1 text-xs leading-relaxed text-slate-500">{item.description}</p>
          )}
        </div>

        <span
          className="inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-[11px] font-bold"
          style={{
            background: statusMeta.bg,
            color: statusMeta.text,
            border: `1px solid ${statusMeta.border}`,
          }}
        >
          {statusMeta.label}
        </span>
      </div>

      {/* Rejection reason banner */}
      {rejectionReason && (status === 'rejected' || status === 'reupload_required') && (
        <div className="mb-3 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-500" />
          <div>
            <span className="font-bold">Admin Note: </span>
            {rejectionReason}
          </div>
        </div>
      )}

      {/* Uploaded file list */}
      {uploadedDocs.length > 0 && (
        <div className="mb-3 space-y-2">
          {uploadedDocs.map((doc) => {
            const docMeta = DOC_STATUS_META[doc.verificationStatus || 'uploaded'] || DOC_STATUS_META.uploaded
            return (
              <div
                key={doc._id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2.5"
              >
                <div className="flex min-w-0 flex-1 items-center gap-2.5">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white border border-slate-200 text-slate-600">
                    <FileText className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-bold text-slate-800">{doc.originalName}</p>
                    <p className="text-[11px] text-slate-400">
                      {fmtDate(doc.createdAt)} {doc.fileSize ? `· ${fmtSize(doc.fileSize)}` : ''}
                      {' · '}
                      <span style={{ color: docMeta.text, fontWeight: 700 }}>{docMeta.label}</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onPreviewDoc(doc)}
                    title="Preview"
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    <Eye className="h-3.5 w-3.5" /> Preview
                  </button>
                  <button
                    type="button"
                    onClick={() => onDownloadDoc(doc)}
                    disabled={downloadingId === doc._id}
                    title="Download"
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50"
                  >
                    <Download className="h-3.5 w-3.5" />
                    {downloadingId === doc._id ? '…' : 'Download'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setReplaceTargetId(doc._id)
                      setTimeout(() => inputRef.current?.click(), 50)
                    }}
                    disabled={uploading}
                    title="Replace"
                    className="inline-flex items-center gap-1 rounded-lg border border-orange-200 bg-orange-50 px-2.5 py-1.5 text-[11px] font-semibold text-orange-600 hover:bg-orange-100 disabled:opacity-50"
                  >
                    <RefreshCw className="h-3.5 w-3.5" /> Replace
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteDoc(doc._id)}
                    disabled={deletingId === doc._id}
                    title="Delete"
                    className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-[11px] font-semibold text-red-600 hover:bg-red-100 disabled:opacity-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Hidden file input (used by dropzone and Replace button) */}
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED_EXT}
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0]
          e.target.value = ''
          if (f) validateAndDispatch(f, replaceTargetId)
        }}
      />

      {/* Upload dropzone */}
      {showDropzone && (
        <div
          onDragOver={(e) => {
            e.preventDefault()
            if (!disabled && !uploading) setDragActive(true)
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={handleDrop}
          className={`rounded-xl border-2 border-dashed p-4 text-center transition-colors ${
            disabled
              ? 'cursor-not-allowed border-slate-200 bg-slate-50 opacity-60'
              : dragActive
              ? 'border-orange-500 bg-orange-50/70'
              : 'border-slate-200 bg-slate-50/50 hover:border-orange-300'
          }`}
        >
          {uploading ? (
            <div className="space-y-2 py-1">
              <p className="text-xs font-bold text-orange-600">Uploading… {uploadProgress}%</p>
              <div className="mx-auto h-1.5 w-full max-w-xs overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-orange-500 transition-all duration-200"
                  style={{ width: `${Math.max(10, uploadProgress)}%` }}
                />
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-between gap-2 sm:flex-row sm:text-left">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white border border-slate-200 text-orange-500">
                  <Upload className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-700">
                    {replaceTargetId ? 'Select replacement file' : 'Drag & drop your file here'}
                  </p>
                  <p className="text-[11px] text-slate-400">PDF, JPG, JPEG, PNG — Max 5 MB</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {replaceTargetId && (
                  <button
                    type="button"
                    onClick={() => setReplaceTargetId(null)}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                  >
                    Cancel
                  </button>
                )}
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => {
                    setReplaceTargetId(null)
                    inputRef.current?.click()
                  }}
                  className="rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Browse Files
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {localError && <p className="mt-2 text-xs font-semibold text-red-600">{localError}</p>}
    </div>
  )
}
