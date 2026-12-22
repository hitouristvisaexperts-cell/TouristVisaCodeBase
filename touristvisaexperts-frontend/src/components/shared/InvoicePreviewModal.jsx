import { downloadInvoicePdf } from '../../lib/receiptPdf'

function fmtNum(paise) {
  const num = Math.round(Number(paise || 0)) / 100
  return num.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

export default function InvoicePreviewModal({ invoice, onClose }) {
  if (!invoice) return null

  const sup = invoice.supplier || {}
  const cust = invoice.customer || {}
  const pos = invoice.placeOfSupply || {}
  const isIntra = typeof pos.isIntraState === 'boolean'
    ? pos.isIntraState
    : (pos.state || cust.state || '').toLowerCase() === 'andhra pradesh'
  const dateStr = invoice.invoiceDate
    ? new Date(invoice.invoiceDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
    : '—'

  return (
    <div
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}
      style={{
        position: 'fixed', inset: 0, zIndex: 1000, background: 'rgba(10,22,40,0.6)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16,
      }}
    >
      <div style={{
        width: '100%', maxWidth: 760, maxHeight: '92vh', overflowY: 'auto',
        background: '#fff', borderRadius: 16, boxShadow: '0 24px 64px rgba(0,0,0,0.35)',
        fontFamily: "'Plus Jakarta Sans', sans-serif", padding: '32px 36px',
      }}>
        {/* Clean White Header */}
        <div style={{ borderBottom: '1px solid #e2e8f0', paddingBottom: 14, marginBottom: 16 }}>
          <div style={{ fontSize: 26, fontWeight: 800, color: '#13294b', letterSpacing: '-0.02em' }}>
            {sup.tradeName || 'Tourist Visa Experts'}
          </div>
          <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>
            {invoice.isSample ? 'TAX INVOICE (SAMPLE)' : 'TAX INVOICE'}
          </div>
        </div>

        {/* Invoice No, Place of Supply & Date */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 18, fontSize: 13 }}>
          <div>
            <div><strong>Invoice No :</strong> {invoice.invoiceNumber}</div>
            <div style={{ marginTop: 3 }}>
              Place of supply: {pos.state || cust.state} ({pos.stateCode || cust.stateCode || '—'})
            </div>
          </div>
          <div style={{ fontWeight: 700 }}>Date: {dateStr}</div>
        </div>

        {/* Supplier & Customer Table */}
        <div style={{ borderBottom: '1px solid #e2e8f0', marginBottom: 22 }}>
          <div style={{
            background: '#13294b', color: '#fff', display: 'grid', gridTemplateColumns: '1fr 1fr',
            padding: '10px 14px', fontSize: 12, fontWeight: 800, letterSpacing: '0.03em',
          }}>
            <div>SUPPLIER INFORMATION</div>
            <div>CUSTOMER INFORMATION</div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, padding: '14px', fontSize: 12.5, lineHeight: 1.65, color: '#1e293b' }}>
            <div>
              <div>{sup.companyName || 'Namaste Travel Amigo Private Limited'}</div>
              <div>Trade Name: {sup.tradeName || 'Tourist Visa Experts'}</div>
              <div>{sup.address}</div>
              <div>GSTIN: {sup.gstin}</div>
              <div>State: {sup.state} ({sup.stateCode})</div>
            </div>
            <div>
              <div>Name: {cust.name}</div>
              <div>Customer type: {cust.customerType || 'Individual'}</div>
              <div>Billing address: {[cust.billingAddress, cust.city, pos.state || cust.state, cust.pinCode].filter(Boolean).join(', ') || '—'}</div>
              <div>PAN: {cust.pan || '—'}{cust.gstin ? ` | GSTIN: ${cust.gstin}` : ''}</div>
              <div>State: {pos.state || cust.state} ({pos.stateCode || cust.stateCode || '—'})</div>
            </div>
          </div>
        </div>

        {/* Service Table */}
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13, marginBottom: 22 }}>
          <thead>
            <tr style={{ background: '#13294b', color: '#fff', textAlign: 'left' }}>
              <th style={{ padding: '10px 14px' }}>Description</th>
              <th style={{ padding: '10px 14px' }}>SAC</th>
              <th style={{ padding: '10px 14px' }}>Qty</th>
              <th style={{ padding: '10px 14px', textAlign: 'right' }}>Rate (INR)</th>
              <th style={{ padding: '10px 14px', textAlign: 'right' }}>Amount (INR)</th>
            </tr>
          </thead>
          <tbody>
            <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
              <td style={{ padding: '12px 14px', color: '#1e293b' }}>{invoice.serviceDescription}</td>
              <td style={{ padding: '12px 14px' }}>{invoice.sacCode || '998559'}</td>
              <td style={{ padding: '12px 14px' }}>1</td>
              <td style={{ padding: '12px 14px', textAlign: 'right' }}>{fmtNum(invoice.taxablePaise)}</td>
              <td style={{ padding: '12px 14px', textAlign: 'right' }}>{fmtNum(invoice.taxablePaise)}</td>
            </tr>
          </tbody>
        </table>

        {/* Tax Summary Table */}
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13, marginBottom: 16 }}>
          <thead>
            <tr style={{ background: '#13294b', color: '#fff', textAlign: 'left' }}>
              <th style={{ padding: '10px 14px' }}>Tax summary</th>
              <th style={{ padding: '10px 14px', textAlign: 'right' }}>Amount (INR)</th>
            </tr>
          </thead>
          <tbody>
            <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
              <td style={{ padding: '10px 14px' }}>Taxable value</td>
              <td style={{ padding: '10px 14px', textAlign: 'right' }}>{fmtNum(invoice.taxablePaise)}</td>
            </tr>
            {isIntra ? (
              <>
                <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                  <td style={{ padding: '10px 14px' }}>CGST ({invoice.cgstRate ?? 9}%)</td>
                  <td style={{ padding: '10px 14px', textAlign: 'right' }}>{fmtNum(invoice.cgstPaise)}</td>
                </tr>
                <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                  <td style={{ padding: '10px 14px' }}>SGST ({invoice.sgstRate ?? 9}%)</td>
                  <td style={{ padding: '10px 14px', textAlign: 'right' }}>{fmtNum(invoice.sgstPaise)}</td>
                </tr>
                <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                  <td style={{ padding: '10px 14px' }}>Total GST ({invoice.gstRate ?? 18}%)</td>
                  <td style={{ padding: '10px 14px', textAlign: 'right' }}>{fmtNum(invoice.totalGstPaise)}</td>
                </tr>
              </>
            ) : (
              <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                <td style={{ padding: '10px 14px' }}>IGST ({invoice.igstRate ?? 18}%)</td>
                <td style={{ padding: '10px 14px', textAlign: 'right' }}>{fmtNum(invoice.igstPaise)}</td>
              </tr>
            )}
            <tr style={{ background: '#f1f5f9', borderBottom: '1px solid #cbd5e1', fontWeight: 800 }}>
              <td style={{ padding: '11px 14px' }}>Total invoice value</td>
              <td style={{ padding: '11px 14px', textAlign: 'right' }}>{fmtNum(invoice.totalPaise)}</td>
            </tr>
          </tbody>
        </table>

        {/* Amount in Words & Payment Info */}
        <div style={{ fontSize: 12.5, lineHeight: 1.7, color: '#1e293b', marginBottom: 16 }}>
          {invoice.amountInWords && (
            <div><strong>Amount in words:</strong> {invoice.amountInWords}</div>
          )}
          <div>
            <strong>Payment mode:</strong> {invoice.paymentMethod || 'Razorpay'} &nbsp;&nbsp;
            <strong>Payment status:</strong> {String(invoice.paymentStatus || 'paid').toUpperCase()}
          </div>
        </div>

        <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: 14, marginBottom: 20, fontSize: 11.5, lineHeight: 1.6, color: '#64748b', textAlign: 'center' }}>
          <p style={{ margin: '0 0 10px' }}>
            This sample invoice is for demonstration purposes and applies to all customer categories, including individuals, students, employees, business owners, and corporate clients.
          </p>
          <p style={{ margin: 0 }}>
            GST is calculated at 18% based on the latest CA clarification. SAC code 998559, applicable tax treatment, PAN, customer GSTIN, and TCS requirements are subject to confirmation by the CA. Actual invoices will be generated based on the customer&apos;s billing details, selected services, place of supply, and applicable tax regulations.
          </p>
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
          <button
            type="button"
            onClick={onClose}
            style={{
              padding: '10px 18px', borderRadius: 10, border: '1px solid #cbd5e1',
              background: '#fff', color: '#334155', fontWeight: 700, fontSize: 13, cursor: 'pointer',
            }}
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => downloadInvoicePdf(invoice)}
            style={{
              padding: '10px 20px', borderRadius: 10, border: 'none',
              background: '#13294b', color: '#fff', fontWeight: 800, fontSize: 13, cursor: 'pointer',
            }}
          >
            Download Invoice PDF
          </button>
        </div>
      </div>
    </div>
  )
}
