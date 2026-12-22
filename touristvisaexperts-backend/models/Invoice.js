const mongoose = require('mongoose');

const invoiceCounterSchema = new mongoose.Schema({
  _id: { type: String, required: true }, // e.g. "VIS-26-27"
  seq: { type: Number, default: 0 },
});

const InvoiceCounter = mongoose.models.InvoiceCounter || mongoose.model('InvoiceCounter', invoiceCounterSchema);

const invoiceSchema = new mongoose.Schema(
  {
    invoiceNumber: { type: String, required: true, unique: true, index: true },
    financialYear: { type: String, required: true },
    invoiceDate: { type: Date, default: Date.now, index: true },
    isSample: { type: Boolean, default: false },

    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
    client: { type: mongoose.Schema.Types.ObjectId, ref: 'Client' },
    paymentId: { type: String, required: true, unique: true, trim: true },
    orderId: { type: String, trim: true },
    paymentMethod: { type: String, default: 'Razorpay' },
    paymentStatus: { type: String, enum: ['paid', 'pending', 'failed', 'refunded'], default: 'paid' },

    serviceKind: { type: String, enum: ['visa', 'flight', 'consultation', 'add_members'], required: true },
    serviceDescription: { type: String, required: true },
    serviceDetails: { type: String, default: '' },
    sacCode: { type: String, required: true },

    // Immutable supplier snapshot at time of invoice
    supplier: {
      companyName: { type: String, required: true },
      tradeName: { type: String, required: true },
      gstin: { type: String, required: true },
      cin: { type: String, default: '' },
      address: { type: String, required: true },
      state: { type: String, required: true },
      stateCode: { type: String, required: true },
    },

    // Immutable customer billing snapshot
    customer: {
      name: { type: String, required: true },
      email: { type: String, required: true, lowercase: true, trim: true },
      phone: { type: String, default: '' },
      customerType: { type: String, default: 'Individual' },
      billingAddress: { type: String, default: '' },
      city: { type: String, default: '' },
      state: { type: String, required: true },
      stateCode: { type: String, required: true },
      pinCode: { type: String, default: '' },
      pan: { type: String, default: '' },
      gstin: { type: String, default: '' },
    },

    placeOfSupply: {
      state: { type: String, required: true },
      stateCode: { type: String, required: true },
      isIntraState: { type: Boolean, required: true },
    },

    taxMode: { type: String, enum: ['inclusive', 'exclusive'], default: 'inclusive' },
    gstRate: { type: Number, required: true },
    taxablePaise: { type: Number, required: true },
    cgstRate: { type: Number, default: 0 },
    cgstPaise: { type: Number, default: 0 },
    sgstRate: { type: Number, default: 0 },
    sgstPaise: { type: Number, default: 0 },
    igstRate: { type: Number, default: 0 },
    igstPaise: { type: Number, default: 0 },
    totalGstPaise: { type: Number, required: true },
    totalPaise: { type: Number, required: true },
    amountInWords: { type: String, required: true },
  },
  { timestamps: true }
);

invoiceSchema.index({ 'placeOfSupply.state': 1, invoiceDate: -1 });

const Invoice = mongoose.models.Invoice || mongoose.model('Invoice', invoiceSchema);

module.exports = { Invoice, InvoiceCounter };
