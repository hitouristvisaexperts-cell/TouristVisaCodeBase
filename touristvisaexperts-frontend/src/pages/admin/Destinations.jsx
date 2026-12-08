import { useState, useEffect } from 'react'
import { getTopDestinations, updateTopDestinations } from '../../api/admin'
import { PageSpinner } from '../../components/shared/Spinner'
import Modal from '../../components/shared/Modal'
import EmptyState from '../../components/shared/EmptyState'
import usaImg from '../../assets/dest-usa.jpg'
import ukImg from '../../assets/dest-uk.jpg'
import canadaImg from '../../assets/dest-canada.jpg'
import australiaImg from '../../assets/dest-australia.jpg'
import schengenImg from '../../assets/dest-schengen.jpg'
import franceImg from '../../assets/dest-france.jpg'
import singaporeImg from '../../assets/dest-singapore.jpg'

const FALLBACK_IMAGES = {
  Schengen: schengenImg,
  UK: ukImg,
  France: franceImg,
  USA: usaImg,
  Australia: australiaImg,
  Canada: canadaImg,
  Singapore: singaporeImg,
}

const EMPTY_FORM = { id: '', country: '', flag: '🌍', tagline: '', image: '', popular: false }

export default function AdminDestinations() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [editingIndex, setEditingIndex] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [error, setError] = useState('')
  const [toast, setToast] = useState('')

  const showToast = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(''), 3000)
  }

  const load = () => {
    getTopDestinations()
      .then((res) => setItems(res.data?.data || []))
      .catch(() => setError('Failed to load destination cards'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const openAdd = () => {
    setEditingIndex(null)
    setForm({ ...EMPTY_FORM, id: `dest-${Date.now()}` })
    setError('')
    setModalOpen(true)
  }

  const openEdit = (item, idx) => {
    setEditingIndex(idx)
    setForm({
      id: item.id || `dest-${idx}`,
      country: item.country || '',
      flag: item.flag || '🌍',
      tagline: item.tagline || '',
      image: item.image || '',
      popular: Boolean(item.popular),
    })
    setError('')
    setModalOpen(true)
  }

  const persist = async (nextItems, message) => {
    setSaving(true)
    setError('')
    try {
      const res = await updateTopDestinations(nextItems)
      setItems(res.data?.data || nextItems)
      showToast(message)
      return true
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save destination cards')
      return false
    } finally {
      setSaving(false)
    }
  }

  const handleSave = async (e) => {
    e.preventDefault()
    if (!form.country.trim()) {
      setError('Country name is required')
      return
    }
    const clean = {
      id: form.id || `dest-${Date.now()}`,
      country: form.country.trim(),
      flag: form.flag.trim() || '🌍',
      tagline: form.tagline.trim(),
      image: form.image.trim(),
      popular: Boolean(form.popular),
    }
    const next = editingIndex === null
      ? [...items, clean]
      : items.map((it, i) => (i === editingIndex ? clean : it))
    const ok = await persist(next, editingIndex === null ? 'Destination card added.' : 'Destination card updated.')
    if (ok) setModalOpen(false)
  }

  const handleDelete = async (idx) => {
    const target = items[idx]
    if (!window.confirm(`Delete "${target?.country}" card from Explore Top Destinations?`)) return
    const next = items.filter((_, i) => i !== idx)
    await persist(next, 'Destination card deleted.')
  }

  const handleImageFile = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 350 * 1024) {
      setError('Please choose an image under 350 KB (or paste an image URL).')
      return
    }
    const reader = new FileReader()
    reader.onload = () => setForm((f) => ({ ...f, image: String(reader.result || '') }))
    reader.readAsDataURL(file)
  }

  if (loading) return <PageSpinner />

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 className="page-title">Top Destinations</h1>
          <p className="page-subtitle">Manage the &ldquo;Explore Top Destinations&rdquo; cards shown on the homepage ({items.length} cards)</p>
        </div>
        <button className="btn-primary" onClick={openAdd} disabled={saving}>
          + Add Destination
        </button>
      </div>

      {toast && (
        <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', color: '#16a34a', padding: '10px 14px', borderRadius: 10, fontSize: 13, fontWeight: 600 }}>
          {toast}
        </div>
      )}
      {error && !modalOpen && (
        <div style={{ background: '#fff1f2', border: '1px solid #fecdd3', color: '#e11d48', padding: '10px 14px', borderRadius: 10, fontSize: 13, fontWeight: 600 }}>
          {error}
        </div>
      )}

      {items.length === 0 ? (
        <EmptyState icon="🌍" title="No destination cards" description="Click Add Destination to create your first destination card." />
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 16 }}>
          {items.map((it, idx) => {
            const previewSrc = it.image || FALLBACK_IMAGES[it.country] || schengenImg
            return (
              <div
                key={it.id || `${it.country}-${idx}`}
                style={{
                  background: '#fff',
                  borderRadius: 16,
                  border: it.popular ? '1.5px solid #fb923c' : '1px solid #e2e8f0',
                  overflow: 'hidden',
                  boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                <div style={{ position: 'relative', height: 140, background: '#f1f5f9' }}>
                  <img src={previewSrc} alt={it.country} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  {it.popular && (
                    <span style={{
                      position: 'absolute', top: 10, left: 10,
                      background: '#f97316', color: '#fff',
                      fontSize: 11, fontWeight: 700, padding: '3px 9px', borderRadius: 8,
                    }}>
                      Popular
                    </span>
                  )}
                  <span style={{
                    position: 'absolute', bottom: -16, left: '50%', transform: 'translateX(-50%)',
                    width: 38, height: 38, borderRadius: '50%',
                    background: '#fff', border: '2px solid #fff', boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20,
                  }}>
                    {it.flag || '🌍'}
                  </span>
                </div>

                <div style={{ padding: '24px 16px 16px', textAlign: 'center', flex: 1, display: 'flex', flexDirection: 'column' }}>
                  <div style={{ fontWeight: 800, fontSize: 16, color: '#0f172a' }}>{it.country}</div>
                  <p style={{ fontSize: 12.5, color: '#64748b', marginTop: 6, lineHeight: 1.5, flex: 1 }}>
                    {it.tagline || 'No tagline'}
                  </p>
                  <div style={{ display: 'flex', gap: 8, marginTop: 14, paddingTop: 12, borderTop: '1px solid #f1f5f9' }}>
                    <button
                      type="button"
                      className="btn-secondary"
                      style={{ flex: 1, fontSize: 12.5, padding: '7px 10px' }}
                      onClick={() => openEdit(it, idx)}
                      disabled={saving}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      style={{
                        flex: 1, fontSize: 12.5, fontWeight: 600, padding: '7px 10px', borderRadius: 8, cursor: 'pointer',
                        border: '1px solid #fecaca', background: '#fff1f2', color: '#dc2626',
                      }}
                      onClick={() => handleDelete(idx)}
                      disabled={saving}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editingIndex === null ? 'Add Destination Card' : 'Edit Destination Card'}>
        {error && (
          <div style={{ background: '#fff1f2', border: '1px solid #fecdd3', borderRadius: 10, padding: '10px 14px', color: '#e11d48', fontSize: 13, marginBottom: 14 }}>
            {error}
          </div>
        )}
        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 90px', gap: 10 }}>
            <div>
              <label className="label">Country Name *</label>
              <input
                className="input"
                required
                value={form.country}
                onChange={(e) => setForm((f) => ({ ...f, country: e.target.value }))}
                placeholder="e.g. UK, France, Japan"
              />
            </div>
            <div>
              <label className="label">Flag Emoji</label>
              <input
                className="input"
                value={form.flag}
                onChange={(e) => setForm((f) => ({ ...f, flag: e.target.value }))}
                placeholder="🌍"
              />
            </div>
          </div>

          <div>
            <label className="label">Tagline</label>
            <textarea
              className="input"
              rows={2}
              value={form.tagline}
              onChange={(e) => setForm((f) => ({ ...f, tagline: e.target.value }))}
              placeholder="Short description shown on the card"
            />
          </div>

          <div>
            <label className="label">Card Image URL (leave empty for default)</label>
            <input
              className="input"
              value={form.image}
              onChange={(e) => setForm((f) => ({ ...f, image: e.target.value }))}
              placeholder="https://... or upload below"
            />
            <input type="file" accept="image/*" onChange={handleImageFile} style={{ marginTop: 8, fontSize: 12 }} />
          </div>

          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, fontWeight: 600, color: '#334155', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={form.popular}
              onChange={(e) => setForm((f) => ({ ...f, popular: e.target.checked }))}
            />
            Show &ldquo;Popular&rdquo; badge on this card
          </label>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, paddingTop: 4 }}>
            <button type="button" className="btn-secondary" onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? 'Saving...' : editingIndex === null ? 'Add Card' : 'Save Changes'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
