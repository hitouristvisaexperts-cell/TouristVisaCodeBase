import { useState, useEffect } from 'react'
import { getSettings, updateSettings } from '../../api/admin'
import { PageSpinner } from '../../components/shared/Spinner'

export default function AdminSettings() {
  const [form, setForm]       = useState({ calendlyUrl: '', adminWhatsApp: '' })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving]   = useState(false)
  const [msg, setMsg]         = useState(null) // { type: 'success'|'error', text }

  useEffect(() => {
    getSettings()
      .then(r => {
        const d = r.data.data || {}
        setForm({
          calendlyUrl:   d.calendlyUrl   || '',
          adminWhatsApp: d.adminWhatsApp || '917667373732',
        })
      })
      .finally(() => setLoading(false))
  }, [])

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    setMsg(null)
    try {
      await updateSettings(form)
      setMsg({ type: 'success', text: 'Settings saved successfully.' })
    } catch {
      setMsg({ type: 'error', text: 'Failed to save settings. Please try again.' })
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <PageSpinner />

  const inputStyle = {
    width: '100%', border: '1px solid #e2e8f0', borderRadius: 10,
    padding: '10px 14px', fontSize: 14, color: '#0f172a',
    outline: 'none', transition: 'border 0.15s',
    boxSizing: 'border-box', background: '#fff',
    fontFamily: 'var(--font-sans)',
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, maxWidth: 640 }}>
      <div>
        <h1 className="page-title">Settings</h1>
        <p className="page-subtitle">Configure booking links and contact details</p>
      </div>

      <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

        {/* Calendly */}
        <div style={{ background: '#fff', borderRadius: 18, border: '1px solid #f1f5f9', padding: 24, boxShadow: '0 1px 4px rgba(0,0,0,0.04)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: '#eff6ff', border: '1px solid #bfdbfe', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 14, color: '#0f172a' }}>Calendly Meeting Link</div>
              <div style={{ fontSize: 12, color: '#64748b', marginTop: 1 }}>Clients will use this to book consultations</div>
            </div>
          </div>

          <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>
            Calendly URL
          </label>
          <input
            style={inputStyle}
            type="url"
            placeholder="https://calendly.com/your-name/visa-consultation"
            value={form.calendlyUrl}
            onChange={e => setForm(f => ({ ...f, calendlyUrl: e.target.value }))}
            onFocus={e => e.target.style.borderColor = '#3b82f6'}
            onBlur={e => e.target.style.borderColor = '#e2e8f0'}
          />
          {form.calendlyUrl && (
            <a
              href={form.calendlyUrl}
              target="_blank"
              rel="noreferrer"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 4, marginTop: 8, fontSize: 12, color: '#3b82f6', textDecoration: 'none', fontWeight: 600 }}
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
              Preview link
            </a>
          )}
        </div>

        {/* Message */}
        {msg && (
          <div style={{
            padding: '12px 16px', borderRadius: 10, fontSize: 13.5, fontWeight: 600,
            background: msg.type === 'success' ? '#f0fdf4' : '#fff1f2',
            color:      msg.type === 'success' ? '#16a34a' : '#e11d48',
            border:     `1px solid ${msg.type === 'success' ? '#bbf7d0' : '#fecdd3'}`,
          }}>
            {msg.text}
          </div>
        )}

        {/* Save */}
        <button
          type="submit"
          disabled={saving}
          style={{
            padding: '12px 28px', borderRadius: 12, border: 'none', cursor: saving ? 'not-allowed' : 'pointer',
            background: saving ? '#94a3b8' : 'linear-gradient(135deg,#3b82f6,#2563eb)',
            color: '#fff', fontWeight: 700, fontSize: 14, letterSpacing: '-0.01em',
            boxShadow: '0 4px 14px rgba(37,99,235,0.35)',
            transition: 'all 0.15s', alignSelf: 'flex-start',
            fontFamily: 'var(--font-sans)',
          }}
        >
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </form>
    </div>
  )
}
