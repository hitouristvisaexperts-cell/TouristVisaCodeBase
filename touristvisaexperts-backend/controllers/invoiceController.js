const { Invoice, InvoiceCounter } = require('../models/Invoice');
const {
  findState,
  getFinancialYear,
  calculateGstPaise,
  paiseToWords,
  getInvoiceConfig,
} = require('../utils/gstInvoice');

function sanitizeBilling(raw = {}, fallbackName = '', fallbackEmail = '', fallbackPhone = '') {
  const src = raw && typeof raw === 'object' ? raw : {};
  const resolvedState = findState(src.state || src.billingState);
  return {
    name: String(src.name || fallbackName || 'Customer').trim().slice(0, 120),
    email: String(src.email || fallbackEmail || '').toLowerCase().trim().slice(0, 200),
    phone: String(src.phone || fallbackPhone || '').trim().slice(0, 30),
    customerType: String(src.customerType || 'Individual').trim().slice(0, 60),
    billingAddress: String(src.billingAddress || src.address || '').trim().slice(0, 300),
    city: String(src.city || '').trim().slice(0, 80),
    state: resolvedState ? resolvedState.name : '',
    stateCode: resolvedState ? resolvedState.code : '',
    pinCode: String(src.pinCode || src.pincode || '').replace(/\D/g, '').slice(0, 10),
    pan: String(src.pan || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10),
    gstin: String(src.gstin || src.customerGstin || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 15),
  };
}

/**
 * Generates and persists an immutable GST Invoice for a verified payment.
 * Idempotent per paymentId: calling twice for the same transaction returns the existing invoice.
 */
async function createInvoiceForPayment({
  userId = null,
  clientId = null,
  paymentId,
  orderId = '',
  paymentMethod = 'Razorpay',
  paymentStatus = 'paid',
  serviceKind,
  serviceDescription,
  serviceDetails = '',
  totalPaise,
  taxMode = 'inclusive',
  billing = {},
  fallbackName = '',
  fallbackEmail = '',
  fallbackPhone = '',
  invoiceDate = new Date(),
  isSample = false,
}) {
  if (!paymentId) throw new Error('paymentId is required to generate an invoice.');

  const existing = await Invoice.findOne({ paymentId }).lean();
  if (existing) return existing;

  const config = await getInvoiceConfig();
  const customer = sanitizeBilling(billing, fallbackName, fallbackEmail, fallbackPhone);
  if (!customer.state || !customer.stateCode) {
    throw new Error('A valid billing state is required for GST invoice generation.');
  }

  const gst = calculateGstPaise({
    totalPaise,
    gstRate: config.gstRate,
    buyerState: customer.state,
    supplierState: config.state,
    taxMode,
  });

  const dateObj = invoiceDate instanceof Date ? invoiceDate : new Date(invoiceDate);
  const fy = getFinancialYear(dateObj);
  const counterKey = `${config.invoicePrefix}-${fy.short}`;
  const counter = await InvoiceCounter.findOneAndUpdate(
    { _id: counterKey },
    { $inc: { seq: 1 } },
    { upsert: true, new: true }
  );
  const invoiceNumber = `${counterKey}-${String(counter.seq).padStart(3, '0')}`;

  const doc = await Invoice.create({
    invoiceNumber,
    financialYear: fy.full,
    invoiceDate: dateObj,
    isSample: Boolean(isSample),
    user: userId || undefined,
    client: clientId || undefined,
    paymentId,
    orderId,
    paymentMethod,
    paymentStatus,
    serviceKind,
    serviceDescription,
    serviceDetails,
    sacCode: config.sacCode,
    supplier: {
      companyName: config.companyName,
      tradeName: config.tradeName,
      gstin: config.gstin,
      cin: config.cin,
      address: config.address,
      state: config.state,
      stateCode: config.stateCode,
    },
    customer,
    placeOfSupply: {
      state: gst.buyerState,
      stateCode: gst.buyerStateCode,
      isIntraState: gst.isIntraState,
    },
    taxMode: gst.taxMode,
    gstRate: gst.gstRate,
    taxablePaise: gst.taxablePaise,
    cgstRate: gst.cgstRate,
    cgstPaise: gst.cgstPaise,
    sgstRate: gst.sgstRate,
    sgstPaise: gst.sgstPaise,
    igstRate: gst.igstRate,
    igstPaise: gst.igstPaise,
    totalGstPaise: gst.totalGstPaise,
    totalPaise: gst.totalPaise,
    amountInWords: paiseToWords(gst.totalPaise),
  });

  return doc.toObject();
}

// GET /api/client/invoices
exports.getMyInvoices = async (req, res) => {
  try {
    const invoices = await Invoice.find({ user: req.user._id })
      .sort({ invoiceDate: -1 })
      .lean();
    res.json({ success: true, data: invoices });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Could not load invoices.' });
  }
};

// GET /api/client/invoices/:id
exports.getMyInvoiceById = async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id).lean();
    if (!invoice) {
      return res.status(404).json({ success: false, message: 'Invoice not found.' });
    }
    if (!invoice.user || invoice.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }
    res.json({ success: true, data: invoice });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Could not load invoice.' });
  }
};

// GET /api/admin/invoices
exports.adminListInvoices = async (req, res) => {
  try {
    const { search, state, fromDate, toDate, serviceKind, page = 1, limit = 50 } = req.query;
    const safePage = Math.max(1, parseInt(page, 10) || 1);
    const safeLimit = Math.min(100, Math.max(1, parseInt(limit, 10) || 50));

    const query = {};
    if (state) {
      const resolved = findState(state);
      query['placeOfSupply.state'] = resolved ? resolved.name : String(state).trim();
    }
    if (serviceKind && ['visa', 'flight', 'consultation', 'add_members'].includes(serviceKind)) {
      query.serviceKind = serviceKind;
    }
    if (fromDate || toDate) {
      query.invoiceDate = {};
      if (fromDate) query.invoiceDate.$gte = new Date(fromDate);
      if (toDate) {
        const end = new Date(toDate);
        end.setHours(23, 59, 59, 999);
        query.invoiceDate.$lte = end;
      }
    }
    if (search && String(search).trim()) {
      const rx = new RegExp(String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      query.$or = [
        { invoiceNumber: rx },
        { paymentId: rx },
        { 'customer.name': rx },
        { 'customer.email': rx },
        { 'customer.pan': rx },
      ];
    }

    const [data, total] = await Promise.all([
      Invoice.find(query)
        .sort({ invoiceDate: -1 })
        .skip((safePage - 1) * safeLimit)
        .limit(safeLimit)
        .lean(),
      Invoice.countDocuments(query),
    ]);

    res.json({
      success: true,
      data,
      pagination: { page: safePage, limit: safeLimit, total, pages: Math.ceil(total / safeLimit) },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Could not load invoices.' });
  }
};

// GET /api/admin/invoices/:id
exports.adminGetInvoiceById = async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id).lean();
    if (!invoice) {
      return res.status(404).json({ success: false, message: 'Invoice not found.' });
    }
    res.json({ success: true, data: invoice });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Could not load invoice.' });
  }
};

exports.createInvoiceForPayment = createInvoiceForPayment;
exports.sanitizeBilling = sanitizeBilling;
