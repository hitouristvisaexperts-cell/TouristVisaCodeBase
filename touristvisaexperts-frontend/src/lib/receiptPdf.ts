import { gstBreakdown } from './pricing'
import { stateCodeFor } from './validate'

export interface BackendInvoice {
  _id?: string
  invoiceNumber: string
  financialYear?: string
  invoiceDate: string | Date
  isSample?: boolean
  paymentId?: string
  orderId?: string
  paymentMethod?: string
  paymentStatus?: string
  serviceKind?: string
  serviceDescription: string
  serviceDetails?: string
  sacCode?: string
  supplier?: {
    companyName: string
    tradeName: string
    gstin: string
    cin?: string
    address: string
    state: string
    stateCode: string
  }
  customer: {
    name: string
    email: string
    phone?: string
    customerType?: string
    billingAddress?: string
    city?: string
    state: string
    stateCode?: string
    pinCode?: string
    pan?: string
    gstin?: string
  }
  placeOfSupply?: {
    state: string
    stateCode: string
    isIntraState: boolean
  }
  gstRate?: number
  taxablePaise: number
  cgstRate?: number
  cgstPaise?: number
  sgstRate?: number
  sgstPaise?: number
  igstRate?: number
  igstPaise?: number
  totalGstPaise: number
  totalPaise: number
  amountInWords?: string
}

export interface ReceiptData {
  receiptNo?: string
  customerName: string
  customerEmail: string
  customerPhone?: string
  customerType?: string
  customerAddress?: string
  customerCity?: string
  customerState?: string
  customerPinCode?: string
  customerPan?: string
  customerGstin?: string
  paymentMethod?: string
  paymentStatus?: string
  service: string
  details?: string
  sacCode?: string
  totalPaidInr: number
  date?: Date
  isSample?: boolean
}

const ONES = [
  '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
  'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen',
  'Seventeen', 'Eighteen', 'Nineteen',
]
const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety']

function twoDigitsToWords(n: number): string {
  if (n < 20) return ONES[n]
  return `${TENS[Math.floor(n / 10)]}${n % 10 ? ` ${ONES[n % 10]}` : ''}`.trim()
}

function integerToIndianWords(num: number): string {
  let n = Math.floor(Math.max(0, num))
  if (n === 0) return 'Zero'
  const parts: string[] = []
  const crore = Math.floor(n / 10000000); n %= 10000000
  const lakh = Math.floor(n / 100000); n %= 100000
  const thousand = Math.floor(n / 1000); n %= 1000
  const hundred = Math.floor(n / 100)
  const rest = n % 100
  if (crore) parts.push(`${integerToIndianWords(crore)} Crore`)
  if (lakh) parts.push(`${twoDigitsToWords(lakh)} Lakh`)
  if (thousand) parts.push(`${twoDigitsToWords(thousand)} Thousand`)
  if (hundred) parts.push(`${ONES[hundred]} Hundred`)
  if (rest) parts.push(twoDigitsToWords(rest))
  return parts.join(' ').trim()
}

export function paiseToWords(paise: number): string {
  const safe = Math.max(0, Math.round(Number(paise || 0)))
  const rupees = Math.floor(safe / 100)
  const remPaise = safe % 100
  const rupeeWords = `Indian Rupees ${integerToIndianWords(rupees)}`
  return remPaise > 0 ? `${rupeeWords} and ${twoDigitsToWords(remPaise)} Paise Only.` : `${rupeeWords} Only.`
}

function pdfEscape(text: string): string {
  return String(text || '')
    .replace(/₹/g, 'INR ')
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)')
}

function formatNumFromPaise(paise: number): string {
  const num = Math.round(Number(paise || 0)) / 100
  return num.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

function approxWidth(str: string, size: number, bold = false): number {
  let w = 0
  for (const ch of str) {
    if ('il.,:\' '.includes(ch)) w += 0.28
    else if ('MWm@'.includes(ch)) w += 0.78
    else if (/[A-Z0-9]/.test(ch)) w += bold ? 0.60 : 0.56
    else w += bold ? 0.54 : 0.50
  }
  return w * size
}

function wrapText(str: string, maxChars: number): string[] {
  const words = String(str || '').trim().split(/\s+/).filter(Boolean)
  const lines: string[] = []
  let curr = ''
  for (const w of words) {
    if (!curr) curr = w
    else if ((curr + ' ' + w).length <= maxChars) curr += ' ' + w
    else { lines.push(curr); curr = w }
  }
  if (curr) lines.push(curr)
  return lines
}

/**
 * Generates an A4 PDF 1.4 Tax Invoice matching the approved Tourist Visa Experts template.
 */
export function downloadInvoicePdf(inv: BackendInvoice): void {
  const dateObj = inv.invoiceDate ? new Date(inv.invoiceDate) : new Date()
  const dateStr = dateObj.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })

  const supplier = inv.supplier || {
    companyName: 'Namaste Travel Amigo Private Limited',
    tradeName: 'Tourist Visa Experts',
    gstin: '37AAKCN5440L1Z1',
    cin: 'U79110AP2025PTC119744',
    address: '5-894, Dongalabavi Street, Santhapet, Chittoor, Andhra Pradesh 517004, India',
    state: 'Andhra Pradesh',
    stateCode: '37',
  }

  const buyerState = inv.placeOfSupply?.state || inv.customer?.state || ''
  const buyerStateCode = inv.placeOfSupply?.stateCode || inv.customer?.stateCode || (buyerState ? stateCodeFor(buyerState) : '')
  const isIntraState = typeof inv.placeOfSupply?.isIntraState === 'boolean'
    ? inv.placeOfSupply.isIntraState
    : buyerState.trim().toLowerCase() === 'andhra pradesh'

  const gstRate = Number.isFinite(Number(inv.gstRate)) ? Number(inv.gstRate) : 18
  const cgstRate = inv.cgstRate ?? (isIntraState ? gstRate / 2 : 0)
  const sgstRate = inv.sgstRate ?? (isIntraState ? gstRate / 2 : 0)
  const igstRate = inv.igstRate ?? (isIntraState ? 0 : gstRate)

  const taxablePaise = Math.round(inv.taxablePaise || 0)
  const totalGstPaise = Math.round(inv.totalGstPaise || 0)
  const cgstPaise = inv.cgstPaise ?? (isIntraState ? Math.floor(totalGstPaise / 2) : 0)
  const sgstPaise = inv.sgstPaise ?? (isIntraState ? totalGstPaise - cgstPaise : 0)
  const igstPaise = inv.igstPaise ?? (isIntraState ? 0 : totalGstPaise)
  const totalPaise = Math.round(inv.totalPaise || taxablePaise + totalGstPaise)
  const amountWords = inv.amountInWords || paiseToWords(totalPaise)

  const cmds: string[] = []
  // Navy #13294b = (0.075, 0.161, 0.294), Slate #64748b = (0.392, 0.455, 0.545), Light fill #f1f5f9 = (0.945, 0.961, 0.976)
  const rect = (x: number, y: number, w: number, h: number, r: number, g: number, b: number) => {
    cmds.push(`${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)} rg`)
    cmds.push(`${x} ${y} ${w} ${h} re f`)
  }
  const line = (x1: number, y1: number, x2: number, y2: number, r = 0.88, g = 0.90, b = 0.93) => {
    cmds.push(`${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)} RG 0.7 w ${x1} ${y1} m ${x2} ${y2} l S`)
  }
  const text = (str: string, x: number, y: number, size: number, bold = false, r = 0.10, g = 0.13, b = 0.19) => {
    cmds.push(`BT ${bold ? '/F2' : '/F1'} ${size} Tf ${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)} rg 1 0 0 1 ${x.toFixed(2)} ${y.toFixed(2)} Tm (${pdfEscape(str)}) Tj ET`)
  }
  const textRight = (str: string, rightX: number, y: number, size: number, bold = false, r = 0.10, g = 0.13, b = 0.19) => {
    const x = rightX - approxWidth(str, size, bold)
    text(str, x, y, size, bold, r, g, b)
  }
  const textCenter = (str: string, centerX: number, y: number, size: number, bold = false, r = 0.10, g = 0.13, b = 0.19) => {
    const x = centerX - approxWidth(str, size, bold) / 2
    text(str, x, y, size, bold, r, g, b)
  }

  // Top Title (Clean white background)
  text(supplier.tradeName || 'Tourist Visa Experts', 48, 775, 22, true, 0.075, 0.161, 0.294)
  text(inv.isSample ? 'TAX INVOICE (SAMPLE)' : 'TAX INVOICE', 48, 758, 9.5, false, 0.392, 0.455, 0.545)
  line(48, 744, 547, 744, 0.88, 0.90, 0.93)

  // Invoice No / Place of supply (left) & Date (right)
  text(`Invoice No : ${inv.invoiceNumber}`, 48, 722, 9.5, true, 0.10, 0.13, 0.19)
  text(
    `Place of supply: ${buyerState ? `${buyerState}${buyerStateCode ? ` (${buyerStateCode})` : ''}` : '-'}`,
    48,
    706,
    9.5,
    false,
    0.10,
    0.13,
    0.19,
  )
  textRight(`Date: ${dateStr}`, 547, 722, 9.5, true, 0.10, 0.13, 0.19)

  // Table 1: SUPPLIER INFORMATION & CUSTOMER INFORMATION
  rect(48, 656, 499, 26, 0.075, 0.161, 0.294)
  text('SUPPLIER INFORMATION', 58, 665, 9.5, true, 1, 1, 1)
  text('CUSTOMER INFORMATION', 308, 665, 9.5, true, 1, 1, 1)

  // Left: Supplier rows
  const supAddrLines = wrapText(supplier.address, 42).slice(0, 2)
  const supLines = [
    supplier.companyName,
    `Trade Name: ${supplier.tradeName}`,
    ...supAddrLines,
    `GSTIN: ${supplier.gstin}`,
    `State: ${supplier.state} (${supplier.stateCode})`,
  ]
  supLines.forEach((ln, i) => text(ln, 58, 636 - i * 14, 9, false, 0.12, 0.16, 0.22))

  // Right: Customer rows
  const custAddrFull = [inv.customer.billingAddress, inv.customer.city, buyerState, inv.customer.pinCode]
    .filter(Boolean)
    .join(', ')
  const custAddrLines = wrapText(`Billing address: ${custAddrFull || '-'}`, 44).slice(0, 2)
  const custLines = [
    `Name: ${inv.customer.name || 'Customer'}`,
    `Customer type: ${inv.customer.customerType || 'Individual'}`,
    ...custAddrLines,
    `PAN: ${inv.customer.pan || '-'}${inv.customer.gstin ? `  |  GSTIN: ${inv.customer.gstin}` : ''}`,
    `State: ${buyerState ? `${buyerState}${buyerStateCode ? ` (${buyerStateCode})` : ''}` : '-'}`,
  ]
  custLines.forEach((ln, i) => text(ln, 308, 636 - i * 14, 9, false, 0.12, 0.16, 0.22))

  const infoBottomY = 636 - Math.max(supLines.length, custLines.length) * 14 - 4
  line(48, infoBottomY, 547, infoBottomY, 0.88, 0.90, 0.93)

  // Table 2: Service Line Item
  const svcHeaderY = infoBottomY - 40
  rect(48, svcHeaderY, 499, 26, 0.075, 0.161, 0.294)
  text('Description', 58, svcHeaderY + 9, 9.5, true, 1, 1, 1)
  text('SAC', 235, svcHeaderY + 9, 9.5, true, 1, 1, 1)
  text('Qty', 305, svcHeaderY + 9, 9.5, true, 1, 1, 1)
  textRight('Rate (INR)', 430, svcHeaderY + 9, 9.5, true, 1, 1, 1)
  textRight('Amount (INR)', 537, svcHeaderY + 9, 9.5, true, 1, 1, 1)

  const svcRowY = svcHeaderY - 22
  const rateAmtStr = formatNumFromPaise(taxablePaise)
  text((inv.serviceDescription || 'Visa assistance service').slice(0, 34), 58, svcRowY, 9, false, 0.12, 0.16, 0.22)
  text(inv.sacCode || '998559', 235, svcRowY, 9, false, 0.12, 0.16, 0.22)
  text('1', 310, svcRowY, 9, false, 0.12, 0.16, 0.22)
  textRight(rateAmtStr, 430, svcRowY, 9, false, 0.12, 0.16, 0.22)
  textRight(rateAmtStr, 537, svcRowY, 9, false, 0.12, 0.16, 0.22)
  line(48, svcRowY - 12, 547, svcRowY - 12, 0.88, 0.90, 0.93)

  // Table 3: Tax Summary
  const taxHeaderY = svcRowY - 56
  rect(48, taxHeaderY, 499, 26, 0.075, 0.161, 0.294)
  text('Tax summary', 58, taxHeaderY + 9, 9.5, true, 1, 1, 1)
  textRight('Amount (INR)', 537, taxHeaderY + 9, 9.5, true, 1, 1, 1)

  const taxRows: Array<{ label: string; amount: string }> = [
    { label: 'Taxable value', amount: formatNumFromPaise(taxablePaise) },
  ]
  if (isIntraState) {
    taxRows.push({ label: `CGST (${cgstRate}%)`, amount: formatNumFromPaise(cgstPaise) })
    taxRows.push({ label: `SGST (${sgstRate}%)`, amount: formatNumFromPaise(sgstPaise) })
    taxRows.push({ label: `Total GST (${gstRate}%)`, amount: formatNumFromPaise(totalGstPaise) })
  } else {
    taxRows.push({ label: `IGST (${igstRate}%)`, amount: formatNumFromPaise(igstPaise) })
  }

  let currY = taxHeaderY - 20
  for (const row of taxRows) {
    text(row.label, 58, currY, 9.5, false, 0.12, 0.16, 0.22)
    textRight(row.amount, 537, currY, 9.5, false, 0.12, 0.16, 0.22)
    line(48, currY - 10, 547, currY - 10, 0.90, 0.92, 0.95)
    currY -= 26
  }

  // Highlighted Total Invoice Value row (#f1f5f9)
  const totalBoxY = currY - 2
  rect(48, totalBoxY, 499, 26, 0.945, 0.961, 0.976)
  text('Total invoice value', 58, totalBoxY + 9, 9.5, true, 0.06, 0.09, 0.16)
  textRight(formatNumFromPaise(totalPaise), 537, totalBoxY + 9, 9.5, true, 0.06, 0.09, 0.16)
  line(48, totalBoxY, 547, totalBoxY, 0.85, 0.88, 0.92)

  // Amount in words & Payment Mode / Status
  const wordsY = totalBoxY - 24
  text('Amount in words:', 48, wordsY, 9, true, 0.10, 0.13, 0.19)
  text(amountWords.slice(0, 72), 130, wordsY, 9, false, 0.12, 0.16, 0.22)

  const payY = wordsY - 16
  text('Payment mode:', 48, payY, 9, true, 0.10, 0.13, 0.19)
  text(inv.paymentMethod || 'Razorpay', 120, payY, 9, false, 0.12, 0.16, 0.22)
  text('Payment status:', 200, payY, 9, true, 0.10, 0.13, 0.19)
  text(String(inv.paymentStatus || 'paid').toUpperCase(), 274, payY, 9, false, 0.12, 0.16, 0.22)

  // Footer
  line(48, payY - 30, 547, payY - 30, 0.88, 0.90, 0.93)
  const para1 = wrapText(
    'This sample invoice is for demonstration purposes and applies to all customer categories, including individuals, students, employees, business owners, and corporate clients.',
    98,
  )
  const para2 = wrapText(
    "GST is calculated at 18% based on the latest CA clarification. SAC code 998559, applicable tax treatment, PAN, customer GSTIN, and TCS requirements are subject to confirmation by the CA. Actual invoices will be generated based on the customer's billing details, selected services, place of supply, and applicable tax regulations.",
    98,
  )
  let footY = payY - 48
  for (const ln of para1) {
    textCenter(ln, 297.5, footY, 8.5, false, 0.392, 0.455, 0.545)
    footY -= 12
  }
  footY -= 8
  for (const ln of para2) {
    textCenter(ln, 297.5, footY, 8.5, false, 0.392, 0.455, 0.545)
    footY -= 12
  }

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
  a.download = `TouristVisaExperts-Invoice-${inv.invoiceNumber}.pdf`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/**
 * Convenience wrapper for client-side fallback when a full BackendInvoice isn't passed.
 */
export function downloadPaymentReceiptPdf(data: ReceiptData): void {
  const { base, gst, total } = gstBreakdown(data.totalPaidInr)
  const taxablePaise = Math.round(base * 100)
  const totalGstPaise = Math.round(gst * 100)
  const totalPaise = Math.round(total * 100)
  const buyerState = (data.customerState || '').trim()
  const buyerStateCode = buyerState ? stateCodeFor(buyerState) : ''
  const isIntraState = buyerState.toLowerCase() === 'andhra pradesh'
  const cgstPaise = isIntraState ? Math.floor(totalGstPaise / 2) : 0
  const sgstPaise = isIntraState ? totalGstPaise - cgstPaise : 0
  const igstPaise = isIntraState ? 0 : totalGstPaise

  downloadInvoicePdf({
    invoiceNumber: data.receiptNo || `VIS-${Date.now().toString().slice(-6)}`,
    invoiceDate: data.date || new Date(),
    isSample: data.isSample,
    paymentMethod: data.paymentMethod || 'Razorpay',
    paymentStatus: data.paymentStatus || 'paid',
    serviceDescription: data.service,
    serviceDetails: data.details,
    sacCode: data.sacCode || '998559',
    customer: {
      name: data.customerName || 'Customer',
      email: data.customerEmail || '',
      phone: data.customerPhone,
      customerType: data.customerType || 'Individual',
      billingAddress: data.customerAddress,
      city: data.customerCity,
      state: buyerState,
      stateCode: buyerStateCode,
      pinCode: data.customerPinCode,
      pan: data.customerPan,
      gstin: data.customerGstin,
    },
    placeOfSupply: {
      state: buyerState,
      stateCode: buyerStateCode,
      isIntraState,
    },
    gstRate: 18,
    taxablePaise,
    cgstRate: isIntraState ? 9 : 0,
    cgstPaise,
    sgstRate: isIntraState ? 9 : 0,
    sgstPaise,
    igstRate: isIntraState ? 0 : 18,
    igstPaise,
    totalGstPaise,
    totalPaise,
    amountInWords: paiseToWords(totalPaise),
  })
}
