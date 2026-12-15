const mongoose = require('mongoose');

const documentSchema = new mongoose.Schema(
  {
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Client',
      required: true,
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    originalName: { type: String, required: true, trim: true },
    fileName: { type: String, required: true },
    filePath: { type: String, required: true },
    fileSize: { type: Number },
    mimeType: { type: String },
    category: {
      type: String,
      trim: true,
      default: 'other',
    },
    sectionId: { type: String, trim: true, default: '' },
    documentType: { type: String, trim: true, default: '' },
    visaType: { type: String, enum: ['', 'tourist', 'student', 'business'], default: '' },
    applicantStatus: { type: String, trim: true, default: '' },
    isOtherDocument: { type: Boolean, default: false },
    uploadedByRole: {
      type: String,
      enum: ['admin', 'team', 'client'],
    },
    notes: { type: String, trim: true, maxlength: 500 },

    // Team-generated docs for client review (cover letter, flight ticket, etc.)
    generatedByTeam:    { type: Boolean, default: false },
    clientReviewStatus: { type: String, enum: ['pending_review','approved','rejected'], default: null },
    clientReviewedAt:   { type: Date },

    // Custom category label (when category = 'custom')
    customType: { type: String, trim: true, maxlength: 100 },

    // Family member this doc belongs to (empty = primary applicant)
    familyMember: { type: String, trim: true, default: '' },

    // OCR extracted data (passport fields)
    extractedData: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },

    // Admin / Team verification status for client-uploaded documents
    verificationStatus: {
      type: String,
      enum: ['uploaded', 'under_review', 'approved', 'rejected', 'reupload_required'],
      default: 'uploaded',
    },
    rejectionReason: { type: String, trim: true, maxlength: 500, default: '' },
    verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    verifiedAt: { type: Date, default: null },

    // DPDP Act Statutory Compliance (Data Retention & Erasure)
    isPurged:    { type: Boolean, default: false, index: true },
    purgedAt:    { type: Date },
    purgeReason: { type: String, trim: true },
  },
  { timestamps: true }
);

documentSchema.index({ client: 1, createdAt: -1 });

module.exports = mongoose.model('Document', documentSchema);
