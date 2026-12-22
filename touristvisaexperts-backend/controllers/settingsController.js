const Settings = require('../models/Settings');
const Document = require('../models/Document');
const AuditLog = require('../models/AuditLog');
const { getPrices, invalidatePrices, sanitizePrices, sanitizeCoupons } = require('../utils/pricing');
const { getDefaultDocumentConfig, sanitizeDocumentConfig } = require('../utils/documentConfig');
const { getInvoiceConfig, sanitizeInvoiceConfig } = require('../utils/gstInvoice');

// GET /api/settings/public — no auth, returns Calendly URL + admin WhatsApp
exports.getPublicSettings = async (req, res) => {
  try {
    const docs = await Settings.find({ key: { $in: ['calendlyUrl', 'adminWhatsApp'] } });
    const map = {};
    docs.forEach(d => { map[d.key] = d.value; });
    res.json({
      success: true,
      data: {
        calendlyUrl:    map.calendlyUrl    || '',
        adminWhatsApp:  map.adminWhatsApp  || '',
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/settings/pricing — public. The prices the website shows AND the payment server charges
// (₹, incl. 18% GST). Admins edit them in the portal: Admin → Pricing → Prices.
exports.getPricing = async (req, res) => {
  try {
    res.json({ success: true, data: await getPrices() });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Could not load prices.' });
  }
};

const DEFAULT_CASHBACK = {
  enabled: true,
  India:  { amount: 2500, symbol: '₹' },
  UK:     { amount: 50,   symbol: '£' },
  USA:    { amount: 60,   symbol: '$' },
  Europe: { amount: 50,   symbol: '£' },
  Other:  { amount: 2500, symbol: '₹' },
  // Re-application (visa rejected before): paid back per person only if the new visa is approved
  rejectedPerPerson: 5000,
  steps: [
    'Share a Video Testimonial – Tell us about your experience!',
    "Send a Photo with Your Visa Copy – Email us, and we'll feature it on our website & social media.",
    'Post on your Social Media & WhatsApp Status – Spread the word about your journey!',
    'Leave a Review – Share your feedback on our website & social media.',
  ],
  footerText: "Once you complete these steps, we'll credit your reward!",
};

// GET /api/settings/cashback — public, returns cashback config
exports.getCashback = async (req, res) => {
  try {
    const doc = await Settings.findOne({ key: 'cashback' });
    const cashback = doc ? JSON.parse(doc.value) : DEFAULT_CASHBACK;
    res.json({ success: true, data: cashback });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/settings/coupons — ADMIN ONLY. Coupon codes must never be public:
// anyone could read a 99%-off code and use it.
exports.getCoupons = async (req, res) => {
  try {
    const doc = await Settings.findOne({ key: 'coupons' });
    let list = [];
    try { list = sanitizeCoupons(JSON.parse(doc?.value || '[]')); } catch { list = []; }
    res.json({ success: true, data: list });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Could not load coupons.' });
  }
};

// GET /api/settings — admin only, returns all settings
exports.getSettings = async (req, res) => {
  try {
    const docs = await Settings.find();
    const map = {};
    docs.forEach(d => { map[d.key] = d.value; });
    if (!map.invoiceConfig) {
      map.invoiceConfig = JSON.stringify(await getInvoiceConfig());
    }
    res.json({ success: true, data: map });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/settings — admin only, upserts known keys (values are validated before saving)
const SETTING_KEYS = ['calendlyUrl', 'adminWhatsApp', 'prices', 'pricing', 'cashback', 'coupons', 'invoiceConfig'];
exports.updateSettings = async (req, res) => {
  try {
    const updates = req.body || {};
    const unknown = Object.keys(updates).filter(k => !SETTING_KEYS.includes(k));
    if (unknown.length) return res.status(400).json({ success: false, message: `Unknown setting: ${unknown.join(', ')}` });

    const clean = {};
    for (const [key, raw] of Object.entries(updates)) {
      if (key === 'coupons' || key === 'prices' || key === 'cashback' || key === 'pricing' || key === 'invoiceConfig') {
        let parsed;
        try { parsed = typeof raw === 'string' ? JSON.parse(raw) : raw; } catch {
          return res.status(400).json({ success: false, message: `Invalid ${key} data.` });
        }
        if (key === 'coupons') parsed = sanitizeCoupons(parsed);
        if (key === 'prices') parsed = sanitizePrices(parsed);
        if (key === 'invoiceConfig') parsed = sanitizeInvoiceConfig(parsed);
        if (key === 'cashback' && (typeof parsed !== 'object' || parsed === null)) {
          return res.status(400).json({ success: false, message: 'Invalid cashback data.' });
        }
        clean[key] = JSON.stringify(parsed);
      } else {
        clean[key] = String(raw ?? '').trim().slice(0, 500);
      }
    }
    if (clean.calendlyUrl && !/^https:\/\//i.test(clean.calendlyUrl)) {
      return res.status(400).json({ success: false, message: 'Calendly link must start with https://' });
    }

    await Promise.all(Object.entries(clean).map(([key, value]) =>
      Settings.findOneAndUpdate({ key }, { key, value }, { upsert: true, new: true })
    ));
    if (clean.prices) invalidatePrices();
    res.json({ success: true, message: 'Settings saved.' });
  } catch (err) {
    console.error('updateSettings error:', err.message);
    res.status(500).json({ success: false, message: 'Could not save settings.' });
  }
};

const DEFAULT_TOP_DESTINATIONS = [
  { id: 'schengen',  country: 'Schengen',  tagline: 'Travel across 29 European countries with one visa.',   flag: '🇪🇺', popular: false, image: '' },
  { id: 'uk',        country: 'UK',        tagline: 'Discover rich history and world-class education.',      flag: '🇬🇧', popular: false, image: '' },
  { id: 'france',    country: 'France',    tagline: 'Art, cuisine and the Eiffel Tower await.',              flag: '🇫🇷', popular: false, image: '' },
  { id: 'usa',       country: 'USA',       tagline: 'Explore iconic cities and endless opportunities.',      flag: '🇺🇸', popular: true,  image: '' },
  { id: 'australia', country: 'Australia', tagline: 'Enjoy beautiful beaches and a high quality of life.',   flag: '🇦🇺', popular: false, image: '' },
  { id: 'canada',    country: 'Canada',    tagline: 'Experience stunning nature and vibrant cities.',        flag: '🇨🇦', popular: false, image: '' },
  { id: 'singapore', country: 'Singapore', tagline: 'A perfect blend of culture, innovation and lifestyle.', flag: '🇸🇬', popular: false, image: '' },
];

function sanitizeDestinations(list) {
  if (!Array.isArray(list)) return DEFAULT_TOP_DESTINATIONS;
  return list
    .filter((item) => item && typeof item.country === 'string' && item.country.trim())
    .slice(0, 24)
    .map((item, idx) => ({
      id: String(item.id || `dest-${idx}-${Date.now()}`).trim().slice(0, 60),
      country: String(item.country).trim().slice(0, 80),
      tagline: String(item.tagline || '').trim().slice(0, 220),
      flag: String(item.flag || '🌍').trim().slice(0, 12),
      popular: Boolean(item.popular),
      image: typeof item.image === 'string' ? item.image.trim().slice(0, 500000) : '',
    }));
}

// GET /api/settings/destinations — public
exports.getDestinations = async (req, res) => {
  try {
    const doc = await Settings.findOne({ key: 'topDestinations' });
    let data = DEFAULT_TOP_DESTINATIONS;
    if (doc?.value) {
      try {
        const parsed = JSON.parse(doc.value);
        if (Array.isArray(parsed)) data = parsed;
      } catch { /* use defaults */ }
    }
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Could not load destinations.' });
  }
};

// PUT /api/settings/destinations — admin only
exports.updateDestinations = async (req, res) => {
  try {
    const items = sanitizeDestinations(req.body?.destinations);
    await Settings.findOneAndUpdate(
      { key: 'topDestinations' },
      { key: 'topDestinations', value: JSON.stringify(items) },
      { upsert: true, new: true }
    );
    res.json({ success: true, data: items });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Could not save destinations.' });
  }
};

// GET /api/settings/document-requirements — authenticated (client, team, manager, admin)
exports.getDocumentRequirements = async (req, res) => {
  try {
    const doc = await Settings.findOne({ key: 'documentRequirements' });
    let data = getDefaultDocumentConfig();
    if (doc?.value) {
      try {
        data = sanitizeDocumentConfig(JSON.parse(doc.value));
      } catch { /* use defaults */ }
    }
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Could not load document requirements.' });
  }
};

// GET /api/settings/document-requirements/usage — admin only
exports.getDocumentRequirementsUsage = async (req, res) => {
  try {
    const rows = await Document.aggregate([
      { $match: { isPurged: { $ne: true } } },
      { $group: { _id: { sectionId: '$sectionId', visaType: '$visaType' }, count: { $sum: 1 } } },
    ]);
    const usage = {};
    for (const r of rows) {
      const sec = r._id?.sectionId || 'legacy';
      const vt = r._id?.visaType || 'all';
      usage[`${vt}:${sec}`] = (usage[`${vt}:${sec}`] || 0) + r.count;
    }
    res.json({ success: true, data: usage });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Could not check document usage.' });
  }
};

// PUT /api/settings/document-requirements — admin only
exports.updateDocumentRequirements = async (req, res) => {
  try {
    const isReset = Boolean(req.body?.reset);
    const config = isReset ? getDefaultDocumentConfig() : sanitizeDocumentConfig(req.body);
    config.updatedAt = new Date().toISOString();
    config.updatedBy = req.user?.name || req.user?.email || 'Admin';

    await Settings.findOneAndUpdate(
      { key: 'documentRequirements' },
      { key: 'documentRequirements', value: JSON.stringify(config) },
      { upsert: true, new: true }
    );

    await AuditLog.create({
      action: isReset ? 'RESET_DOCUMENT_REQUIREMENTS' : 'UPDATE_DOCUMENT_REQUIREMENTS',
      entity: 'Settings',
      performedBy: req.user._id,
      details: { updatedBy: config.updatedBy },
    }).catch(() => {});

    res.json({ success: true, data: config });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Could not save document requirements.' });
  }
};
