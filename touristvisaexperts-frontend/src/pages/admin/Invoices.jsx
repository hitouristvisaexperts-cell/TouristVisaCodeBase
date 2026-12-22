import { useEffect, useState } from 'react'
import { getAdminInvoices } from '../../api/admin'
import { INDIAN_STATES } from '../../lib/validate'
import { downloadInvoicePdf } from '../../lib/receiptPdf'
import InvoicePreviewModal from '../../components/shared/InvoicePreviewModal'

function fmtRs(paise) {
  const num = Math.round(Number(paise || 0)) / 100
  return `₹${num.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

export default function AdminInvoices() {
  const [invoices, setInvoices] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [stateFilter, setStateFilter] = useState('')
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [selected, setSelected] = useState(null)

  const load = async () => {
    setLoading(true)
    try {
      const params = {}
      if (search.trim()) params.search = search.trim()
      if (stateFilter) params.state = stateFilter
      if (fromDate) params.fromDate = fromDate
      if (toDate) params.toDate = toDate
      const res = await getAdminInvoices(params)
      setInvoices(res.data?.data || [])
    } catch {
      setInvoices([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [stateFilter, fromDate, toDate])

  return (
    <div>
      <div style={{ marginBottom: 20 }}>
        <h1 style={{ fontSize: 22, fontWeight: 800, color: '#0f172a', margin: 0 }}>GST Invoices</h1>
        <p style={{ margin: '6px 0 0', color: '#64748b', fontSize: 14 }}>
          Search customer tax invoices by invoice number, state, or payment date.
        </p>
      </div>

      {/* Filters */}
      <form
        onSubmit={(e) => { e.preventDefault(); load() }}
        style={{
          display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12,
          background: '#fff', padding: 16, borderRadius: 14, border: '1px solid #e2e8f0', marginBottom: 18,
        }}
      >
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search invoice #, name, email, PAN"
          style={{ padding: '9px 12px', borderRadius: 9, border: '1px solid #cbd5e1', fontSize: 13 }}
        />
        <select
          value={stateFilter}
          onChange={(e) => setStateFilter(e.target.value)}
          style={{ padding: '9px 12px', borderRadius: 9, border: '1px solid #cbd5e1', fontSize: 13, background: '#fff' }}
        >
          <option value="">All States</option>
          {INDIAN_STATES.map((s) => (
            <option key={s.code} value={s.name}>{s.name} ({s.code})</option>
          ))}
        </select>
        <input
          type="date"
          value={fromDate}
          onChange={(e) => setFromDate(e.target.value)}
          title="From Date"
          style={{ padding: '9px 12px', borderRadius: 9, border: '1px solid #cbd5e1', fontSize: 13 }}
        />
        <input
          type="date"
          value={toDate}
          onChange={(e) => setToDate(e.target.value)}
          title="To Date"
          style={{ padding: '9px 12px', borderRadius: 9, border: '1px solid #cbd5e1', fontSize: 13 }}
        />
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            type="submit"
            style={{
              flex: 1, padding: '9px 14px', borderRadius: 9, border: 'none',
              background: '#2563eb', color: '#fff', fontWeight: 700, fontSize: 13, cursor: 'pointer',
            }}
          >
            Search
          </button>
          <button
            type="button"
            onClick={() => { setSearch(''); setStateFilter(''); setFromDate(''); setToDate('') }}
            style={{
              padding: '9px 12px', borderRadius: 9, border: '1px solid #cbd5e1',
              background: '#fff', color: '#475569', fontWeight: 700, fontSize: 13, cursor: 'pointer',
            }}
          >
            Reset
          </button>
        </div>
      </form>

      {/* Table */}
      <div style={{ background: '#fff', borderRadius: 16, border: '1px solid #e2e8f0', overflowX: 'auto' }}>
        {loading ? (
          <div style={{ padding: 40, textAlign: 'center', color: '#64748b' }}>Loading invoices...</div>
        ) : invoices.length === 0 ? (
          <div style={{ padding: 40, textAlign: 'center', color: '#64748b' }}>No matching invoices found.</div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', textAlign: 'left', color: '#475569', fontSize: 12 }}>
                <th style={{ padding: '12px 14px' }}>Invoice No.</th>
                <th style={{ padding: '12px 14px' }}>Date</th>
                <th style={{ padding: '12px 14px' }}>Customer</th>
                <th style={{ padding: '12px 14px' }}>State</th>
                <th style={{ padding: '12px 14px' }}>Tax Type</th>
                <th style={{ padding: '12px 14px', textAlign: 'right' }}>Taxable</th>
                <th style={{ padding: '12px 14px', textAlign: 'right' }}>GST</th>
                <th style={{ padding: '12px 14px', textAlign: 'right' }}>Total</th>
                <th style={{ padding: '12px 14px', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((inv) => (
                <tr key={inv._id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '12px 14px', fontWeight: 700, color: '#0f172a' }}>{inv.invoiceNumber}</td>
                  <td style={{ padding: '12px 14px', color: '#475569', whiteSpace: 'nowrap' }}>
                    {new Date(inv.invoiceDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                  </td>
                  <td style={{ padding: '12px 14px' }}>
                    <div style={{ fontWeight: 700, color: '#0f172a' }}>{inv.customer?.name}</div>
                    <div style={{ fontSize: 11.5, color: '#64748b' }}>
                      {inv.customer?.email}{inv.customer?.pan ? ` · PAN: ${inv.customer.pan}` : ''}
                    </div>
                  </td>
                  <td style={{ padding: '12px 14px', color: '#334155' }}>
                    {inv.placeOfSupply?.state} ({inv.placeOfSupply?.stateCode})
                  </td>
                  <td style={{ padding: '12px 14px', color: '#334155', fontWeight: 600 }}>
                    {inv.placeOfSupply?.isIntraState ? 'CGST 9% + SGST 9%' : 'IGST 18%'}
                  </td>
                  <td style={{ padding: '12px 14px', textAlign: 'right' }}>{fmtRs(inv.taxablePaise)}</td>
                  <td style={{ padding: '12px 14px', textAlign: 'right' }}>{fmtRs(inv.totalGstPaise)}</td>
                  <td style={{ padding: '12px 14px', textAlign: 'right', fontWeight: 800, color: '#0f172a' }}>
                    {fmtRs(inv.totalPaise)}
                  </td>
                  <td style={{ padding: '12px 14px', textAlign: 'right', whiteSpace: 'nowrap' }}>
                    <button
                      type="button"
                      onClick={() => setSelected(inv)}
                      style={{
                        padding: '6px 10px', borderRadius: 7, border: '1px solid #cbd5e1',
                        background: '#fff', color: '#0f172a', fontWeight: 700, fontSize: 12, cursor: 'pointer', marginRight: 6,
                      }}
                    >
                      View
                    </button>
                    <button
                      type="button"
                      onClick={() => downloadInvoicePdf(inv)}
                      style={{
                        padding: '6px 10px', borderRadius: 7, border: 'none',
                        background: '#2563eb', color: '#fff', fontWeight: 700, fontSize: 12, cursor: 'pointer',
                      }}
                    >
                      PDF
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <InvoicePreviewModal invoice={selected} onClose={() => setSelected(null)} />
    </div>
  )
}
