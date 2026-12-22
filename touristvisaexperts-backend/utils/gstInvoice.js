const Settings = require('../models/Settings');

const INDIAN_STATES = [
  { name: 'Andhra Pradesh', code: '37' },
  { name: 'Arunachal Pradesh', code: '12' },
  { name: 'Assam', code: '18' },
  { name: 'Bihar', code: '10' },
  { name: 'Chhattisgarh', code: '22' },
  { name: 'Goa', code: '30' },
  { name: 'Gujarat', code: '24' },
  { name: 'Haryana', code: '06' },
  { name: 'Himachal Pradesh', code: '02' },
  { name: 'Jharkhand', code: '20' },
  { name: 'Karnataka', code: '29' },
  { name: 'Kerala', code: '32' },
  { name: 'Madhya Pradesh', code: '23' },
  { name: 'Maharashtra', code: '27' },
  { name: 'Manipur', code: '14' },
  { name: 'Meghalaya', code: '17' },
  { name: 'Mizoram', code: '15' },
  { name: 'Nagaland', code: '13' },
  { name: 'Odisha', code: '21' },
  { name: 'Punjab', code: '03' },
  { name: 'Rajasthan', code: '08' },
  { name: 'Sikkim', code: '11' },
  { name: 'Tamil Nadu', code: '33' },
  { name: 'Telangana', code: '36' },
  { name: 'Tripura', code: '16' },
  { name: 'Uttar Pradesh', code: '09' },
  { name: 'Uttarakhand', code: '05' },
  { name: 'West Bengal', code: '19' },
  { name: 'Andaman and Nicobar Islands', code: '35' },
  { name: 'Chandigarh', code: '04' },
  { name: 'Dadra and Nagar Haveli and Daman and Diu', code: '26' },
  { name: 'Delhi', code: '07' },
  { name: 'Jammu and Kashmir', code: '01' },
  { name: 'Ladakh', code: '38' },
  { name: 'Lakshadweep', code: '31' },
  { name: 'Puducherry', code: '34' },
  { name: 'Outside India', code: '96' },
];

const DEFAULT_INVOICE_CONFIG = {
  companyName: 'Namaste Travel Amigo Private Limited',
  tradeName: 'Tourist Visa Experts',
  gstin: '37AAKCN5440L1Z1',
  cin: 'U79110AP2025PTC119744',
  address: '5-894, Dongalabavi Street, Santhapet, Chittoor, Andhra Pradesh - 517004, India',
  state: 'Andhra Pradesh',
  stateCode: '37',
  sacCode: '998559',
  gstRate: 18,
  invoicePrefix: 'VIS',
};

function findState(stateInput) {
  const s = String(stateInput || '').trim().toLowerCase();
  if (!s) return null;
  return INDIAN_STATES.find(
    (st) => st.name.toLowerCase() === s || st.code === s
  ) || null;
}

function getFinancialYear(date = new Date()) {
  const d = date instanceof Date ? date : new Date(date);
  const year = d.getFullYear();
  const month = d.getMonth(); // 0 = Jan, 3 = April
  const startYear = month >= 3 ? year : year - 1;
  const endYear = startYear + 1;
  return {
    short: `${String(startYear % 100).padStart(2, '0')}-${String(endYear % 100).padStart(2, '0')}`,
    full: `${startYear}-${String(endYear % 100).padStart(2, '0')}`,
  };
}

/**
 * Integer-paise GST calculator.
 * - Inclusive mode: totalPaise is GST-inclusive; taxablePaise = round(totalPaise * 100 / (100 + gstRate)).
 * - Exclusive mode: taxablePaise is base; totalGstPaise = round(taxablePaise * gstRate / 100).
 * - Andhra Pradesh (37) => CGST 9% + SGST 9% (no IGST).
 * - Other states => IGST 18% (no CGST/SGST).
 */
function calculateGstPaise({
  totalPaise,
  taxablePaise,
  gstRate = 18,
  buyerState,
  supplierState = 'Andhra Pradesh',
  taxMode = 'inclusive',
}) {
  const rate = Number.isFinite(Number(gstRate)) && Number(gstRate) >= 0 ? Number(gstRate) : 18;
  const resolvedBuyer = findState(buyerState);
  const resolvedSupplier = findState(supplierState) || { name: 'Andhra Pradesh', code: '37' };

  const isIntraState = Boolean(
    resolvedBuyer && resolvedBuyer.code === resolvedSupplier.code
  );

  let basePaise = 0;
  let finalPaise = 0;
  let totalGstPaise = 0;

  if (taxMode === 'exclusive') {
    basePaise = Math.max(0, Math.round(Number(taxablePaise || 0)));
    totalGstPaise = Math.round((basePaise * rate) / 100);
    finalPaise = basePaise + totalGstPaise;
  } else {
    finalPaise = Math.max(0, Math.round(Number(totalPaise || 0)));
    basePaise = Math.round((finalPaise * 100) / (100 + rate));
    totalGstPaise = finalPaise - basePaise;
  }

  let cgstRate = 0;
  let sgstRate = 0;
  let igstRate = 0;
  let cgstPaise = 0;
  let sgstPaise = 0;
  let igstPaise = 0;

  if (isIntraState) {
    cgstRate = rate / 2;
    sgstRate = rate / 2;
    cgstPaise = Math.floor(totalGstPaise / 2);
    sgstPaise = totalGstPaise - cgstPaise;
  } else {
    igstRate = rate;
    igstPaise = totalGstPaise;
  }

  return {
    taxMode,
    gstRate: rate,
    isIntraState,
    buyerState: resolvedBuyer ? resolvedBuyer.name : String(buyerState || '').trim(),
    buyerStateCode: resolvedBuyer ? resolvedBuyer.code : '',
    supplierState: resolvedSupplier.name,
    supplierStateCode: resolvedSupplier.code,
    taxablePaise: basePaise,
    cgstRate,
    cgstPaise,
    sgstRate,
    sgstPaise,
    igstRate,
    igstPaise,
    totalGstPaise,
    totalPaise: finalPaise,
  };
}

const ONES = [
  '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
  'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen',
  'Seventeen', 'Eighteen', 'Nineteen',
];
const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

function twoDigitsToWords(n) {
  if (n < 20) return ONES[n];
  return `${TENS[Math.floor(n / 10)]}${n % 10 ? ` ${ONES[n % 10]}` : ''}`.trim();
}

function integerToIndianWords(num) {
  let n = Math.floor(Math.max(0, num));
  if (n === 0) return 'Zero';
  const parts = [];
  const crore = Math.floor(n / 10000000);
  n %= 10000000;
  const lakh = Math.floor(n / 100000);
  n %= 100000;
  const thousand = Math.floor(n / 1000);
  n %= 1000;
  const hundred = Math.floor(n / 100);
  const rest = n % 100;

  if (crore) parts.push(`${integerToIndianWords(crore)} Crore`);
  if (lakh) parts.push(`${twoDigitsToWords(lakh)} Lakh`);
  if (thousand) parts.push(`${twoDigitsToWords(thousand)} Thousand`);
  if (hundred) parts.push(`${ONES[hundred]} Hundred`);
  if (rest) parts.push(twoDigitsToWords(rest));
  return parts.join(' ').trim();
}

function paiseToWords(paise) {
  const safe = Math.max(0, Math.round(Number(paise || 0)));
  const rupees = Math.floor(safe / 100);
  const remPaise = safe % 100;
  const rupeeWords = `Rupees ${integerToIndianWords(rupees)}`;
  if (remPaise > 0) {
    return `${rupeeWords} and ${twoDigitsToWords(remPaise)} Paise Only`;
  }
  return `${rupeeWords} Only`;
}

async function getInvoiceConfig() {
  try {
    const doc = await Settings.findOne({ key: 'invoiceConfig' }).lean();
    if (!doc?.value) return { ...DEFAULT_INVOICE_CONFIG };
    const parsed = JSON.parse(doc.value);
    return {
      ...DEFAULT_INVOICE_CONFIG,
      ...(parsed && typeof parsed === 'object' ? parsed : {}),
    };
  } catch {
    return { ...DEFAULT_INVOICE_CONFIG };
  }
}

function sanitizeInvoiceConfig(raw) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const st = findState(src.state) || { name: DEFAULT_INVOICE_CONFIG.state, code: DEFAULT_INVOICE_CONFIG.stateCode };
  return {
    companyName: String(src.companyName || DEFAULT_INVOICE_CONFIG.companyName).trim().slice(0, 160),
    tradeName: String(src.tradeName || DEFAULT_INVOICE_CONFIG.tradeName).trim().slice(0, 120),
    gstin: String(src.gstin || DEFAULT_INVOICE_CONFIG.gstin).trim().toUpperCase().slice(0, 20),
    cin: String(src.cin || DEFAULT_INVOICE_CONFIG.cin).trim().toUpperCase().slice(0, 30),
    address: String(src.address || DEFAULT_INVOICE_CONFIG.address).trim().slice(0, 300),
    state: st.name,
    stateCode: st.code,
    sacCode: String(src.sacCode || DEFAULT_INVOICE_CONFIG.sacCode).trim().slice(0, 12),
    gstRate: Number.isFinite(Number(src.gstRate)) && Number(src.gstRate) >= 0 && Number(src.gstRate) <= 28
      ? Number(src.gstRate)
      : DEFAULT_INVOICE_CONFIG.gstRate,
    invoicePrefix: String(src.invoicePrefix || DEFAULT_INVOICE_CONFIG.invoicePrefix)
      .trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8) || 'VIS',
  };
}

module.exports = {
  INDIAN_STATES,
  DEFAULT_INVOICE_CONFIG,
  findState,
  getFinancialYear,
  calculateGstPaise,
  paiseToWords,
  getInvoiceConfig,
  sanitizeInvoiceConfig,
};
