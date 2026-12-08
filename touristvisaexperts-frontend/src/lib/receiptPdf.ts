import { gstBreakdown } from './pricing'

export interface ReceiptData {
  receiptNo?: string
  customerName: string
  customerEmail: string
  service: string
  details?: string
  totalPaidInr: number
  date?: Date
}

function pdfEscape(text: string): string {
  // Strip non-WinAnsi characters (like emoji or ₹) and escape PDF parens/backslashes
  const safe = String(text || '')
    .replace(/₹/g, 'INR ')
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)')
  return safe
}

function formatPdfInr(n: number): string {
  const num = Math.round(Number(n || 0) * 100) / 100
  return `INR ${num.toLocaleString('en-IN', {
    minimumFractionDigits: Number.isInteger(num) ? 0 : 2,
    maximumFractionDigits: 2,
  })}`
}

/**
 * Generates a spec-compliant PDF 1.4 payment receipt and triggers a browser download.
 */
export function downloadPaymentReceiptPdf(data: ReceiptData): void {
  const dateStr = (data.date || new Date()).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
  const receiptNo = data.receiptNo || `TVE-${Date.now().toString().slice(-8)}`
  const { base, gst, total } = gstBreakdown(data.totalPaidInr)

  const cmds: string[] = []
  const rect = (x: number, y: number, w: number, h: number, r: number, g: number, b: number) => {
    cmds.push(`${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)} rg`)
    cmds.push(`${x} ${y} ${w} ${h} re f`)
  }
  const line = (x1: number, y1: number, x2: number, y2: number, r = 0.88, g = 0.90, b = 0.93) => {
    cmds.push(`${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)} RG 0.8 w ${x1} ${y1} m ${x2} ${y2} l S`)
  }
  const text = (
    str: string,
    x: number,
    y: number,
    size: number,
    bold = false,
    r = 0.06,
    g = 0.09,
    b = 0.16,
  ) => {
    cmds.push(`BT ${bold ? '/F2' : '/F1'} ${size} Tf ${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)} rg 1 0 0 1 ${x} ${y} Tm (${pdfEscape(str)}) Tj ET`)
  }

  // Top navy header banner (#0A1628) + orange accent bar (#F97316)
  rect(0, 732, 595, 110, 0.039, 0.086, 0.157)
  rect(0, 726, 595, 6, 0.976, 0.451, 0.086)
  text('TOURIST VISA EXPERTS', 48, 792, 20, true, 1, 1, 1)
  text('Official Payment Receipt', 48, 768, 11, false, 0.78, 0.83, 0.90)
  text(`Receipt #: ${receiptNo}`, 390, 792, 10, true, 1, 1, 1)
  text(`Date: ${dateStr}`, 390, 772, 10, false, 0.78, 0.83, 0.90)

  // Status badge box
  rect(48, 672, 120, 26, 0.941, 0.992, 0.957)
  text('STATUS: PAID', 66, 681, 10, true, 0.086, 0.639, 0.290)

  // Customer & Service details
  text('BILLED TO', 48, 634, 9, true, 0.45, 0.50, 0.58)
  text(data.customerName || 'Valued Customer', 48, 616, 13, true)
  text(data.customerEmail || '-', 48, 598, 10.5, false, 0.30, 0.35, 0.42)

  line(48, 574, 547, 574)

  text('SERVICE SUMMARY', 48, 548, 9, true, 0.45, 0.50, 0.58)
  text('Service', 48, 524, 10.5, true, 0.35, 0.40, 0.48)
  text(data.service, 180, 524, 11, true)
  if (data.details) {
    text('Details', 48, 502, 10.5, true, 0.35, 0.40, 0.48)
    text(data.details, 180, 502, 10.5, false, 0.25, 0.30, 0.38)
  }

  line(48, 474, 547, 474)

  // Amount breakdown box
  rect(48, 352, 499, 104, 0.973, 0.980, 0.988)
  text('PAYMENT BREAKDOWN', 64, 434, 9, true, 0.45, 0.50, 0.58)
  text('Base Amount', 64, 410, 11, false, 0.25, 0.30, 0.38)
  text(formatPdfInr(base), 430, 410, 11, true)
  text('GST (18%)', 64, 388, 11, false, 0.25, 0.30, 0.38)
  text(formatPdfInr(gst), 430, 388, 11, true)
  line(64, 376, 531, 376, 0.82, 0.85, 0.90)
  text('Total Paid', 64, 358, 12.5, true)
  text(formatPdfInr(total), 430, 358, 12.5, true, 0.976, 0.451, 0.086)

  // Footer note
  text('Thank you for choosing Tourist Visa Experts.', 48, 300, 10.5, true, 0.20, 0.25, 0.33)
  text('This is a computer-generated receipt and does not require a physical signature.', 48, 282, 9.5, false, 0.45, 0.50, 0.58)
  text('Website: https://touristvisaexperts.com', 48, 264, 9.5, false, 0.45, 0.50, 0.58)

  const stream = cmds.join('\n')

  const objects = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> >>\nendobj\n',
    `4 0 obj\n<< /Length ${stream.length} >>\nstream\n${stream}\nendstream\nendobj\n`,
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    '6 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n',
  ]

  let pdf = '%PDF-1.4\n'
  const offsets: number[] = [0]
  for (const obj of objects) {
    offsets.push(pdf.length)
    pdf += obj
  }
  const xrefPos = pdf.length
  pdf += `xref\n0 ${objects.length + 1}\n`
  pdf += '0000000000 65535 f \n'
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF`

  const blob = new Blob([pdf], { type: 'application/pdf' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `TouristVisaExperts-Receipt-${receiptNo}.pdf`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
