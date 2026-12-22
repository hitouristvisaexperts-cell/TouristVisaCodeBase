import { useEffect, useState } from 'react'
import { getMyInvoices } from '../../api/client'
import { downloadInvoicePdf } from '../../lib/receiptPdf'
import InvoicePreviewModal from '../../components/shared/InvoicePreviewModal'

function fmtRs(paise) {
  const num = Math.round(Number(paise || 0)) / 100
  return `₹${num.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

export default function ClientInvoices() {
  const [invoices, setInvoices] = useState([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState(null)

  useEffect(() => {
    getMyInvoices()
      .then((res) => setInvoices(res.data?.data || []))
      .catch(() => setInvoices([]))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div style={{ maxWidth: 960 }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 800, color: '#0f172a', margin: 0 }}>My GST Invoices</h1>
        <p style={{ margin: '6px 0 0', color: '#64748b', fontSize: 14 }}>
          View and download tax invoices for your completed payments.
        </p>
      </div>

      {loading ? (
        <div style={{ padding: 40, textAlign: 'center', color: '#64748b', background: '#fff', borderRadius: 16, border: '1px solid #e2e8f0' }}>
          Loading invoices...
        </div>
      ) : invoices.length === 0 ? (
        <div style={{ padding: 48, textAlign: 'center', color: '#64748b', background: '#fff', borderRadius: 16, border: '1px solid #e2e8f0' }}>
          No GST invoices found for your account yet.
        </div>
      ) : (
        <div style={{ background: '#fff', borderRadius: 16, border: '1px solid #e2e8f0', overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13.5 }}>
            <thead>
              <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', textAlign: 'left', color: '#475569', fontSize: 12 }}>
                <th style={{ padding: '12px 16px' }}>Invoice No.</th>
                <th style={{ padding: '12px 16px' }}>Date</th>
                <th style={{ padding: '12px 16px' }}>Service</th>
                <th style={{ padding: '12px 16px' }}>Place of Supply</th>
                <th style={{ padding: '12px 16px', textAlign: 'right' }}>Total</th>
                <th style={{ padding: '12px 16px', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((inv) => (
                <tr key={inv._id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '14px 16px', fontWeight: 700, color: '#0f172a' }}>{inv.invoiceNumber}</td>
                  <td style={{ padding: '14px 16px', color: '#475569' }}>
                    {new Date(inv.invoiceDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                  </td>
                  <td style={{ padding: '14px 16px', color: '#0f172a' }}>{inv.serviceDescription}</td>
                  <td style={{ padding: '14px 16px', color: '#475569' }}>
                    {inv.placeOfSupply?.state} ({inv.placeOfSupply?.isIntraState ? 'CGST + SGST' : 'IGST'})
                  </td>
                  <td style={{ padding: '14px 16px', textAlign: 'right', fontWeight: 800, color: '#0f172a' }}>
                    {fmtRs(inv.totalPaise)}
                  </td>
                  <td style={{ padding: '14px 16px', textAlign: 'right', whiteSpace: 'nowrap' }}>
                    <button
                      type="button"
                      onClick={() => setSelected(inv)}
                      style={{
                        padding: '6px 12px', borderRadius: 8, border: '1px solid #cbd5e1',
                        background: '#fff', color: '#0f172a', fontWeight: 700, fontSize: 12, cursor: 'pointer', marginRight: 8,
                      }}
                    >
                      View
                    </button>
                    <button
                      type="button"
                      onClick={() => downloadInvoicePdf(inv)}
                      style={{
                        padding: '6px 12px', borderRadius: 8, border: 'none',
                        background: '#8b5cf6', color: '#fff', fontWeight: 700, fontSize: 12, cursor: 'pointer',
                      }}
                    >
                      Download PDF
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <InvoicePreviewModal invoice={selected} onClose={() => setSelected(null)} />
    </div>
  )
}
