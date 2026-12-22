export const LEGACY_TYPE_ALIASES: Record<string, string[]> = {
  passport: ['passport'],
  previous_visa_stamps: ['previous_visa_stamps'],
  bank_statement: ['bank_statement'],
  employment_letter: ['employment'],
  sponsorship_letter: ['sponsor_documents'],
  property_ownership: ['property_funds'],
  savings_fd: ['property_funds'],
  flight_reservation: ['flight_ticket'],
  hotel_booking: ['hotel_booking'],
  travel_insurance: ['travel_insurance'],
  other_supporting: ['other'],
}

export type DocumentStatus =
  | 'not_uploaded'
  | 'uploaded'
  | 'under_review'
  | 'approved'
  | 'rejected'
  | 'reupload_required'

export const DOC_STATUS_META: Record<
  DocumentStatus,
  { label: string; bg: string; text: string; border: string }
> = {
  not_uploaded: {
    label: 'Not Uploaded',
    bg: '#f8fafc',
    text: '#64748b',
    border: '#e2e8f0',
  },
  uploaded: {
    label: 'Uploaded',
    bg: '#eff6ff',
    text: '#2563eb',
    border: '#bfdbfe',
  },
  under_review: {
    label: 'Under Review',
    bg: '#fef3c7',
    text: '#b45309',
    border: '#fde68a',
  },
  approved: {
    label: 'Approved',
    bg: '#dcfce7',
    text: '#15803d',
    border: '#bbf7d0',
  },
  rejected: {
    label: 'Rejected',
    bg: '#fee2e2',
    text: '#b91c1c',
    border: '#fecaca',
  },
  reupload_required: {
    label: 'Re-upload Required',
    bg: '#ffedd5',
    text: '#c2410c',
    border: '#fed7aa',
  },
}

export interface DocumentItemConfig {
  id: string
  name: string
  description: string
  requirement: 'mandatory' | 'optional' | 'conditional'
  enabled: boolean
  allowMultiple?: boolean
  condition?: {
    applicantStatus?: string
    maritalStatus?: string
    isMinorOrParentalConsent?: boolean
    isSponsored?: boolean
    hasPriorRefusal?: boolean
    note?: string
  } | null
  order: number
}

export interface DocumentSectionConfig {
  id: string
  name: string
  description: string
  enabled: boolean
  allowOtherDocument: boolean
  order: number
  documents: DocumentItemConfig[]
}

export interface ClientDocProfile {
  applicantStatus?: string
  maritalStatus?: string
  isMinorOrParentalConsent?: boolean
  isSponsored?: boolean | null
  hasPriorRefusal?: boolean | null
}

export function isSectionVisible(
  section: DocumentSectionConfig,
  _visaType: string,
  profile: ClientDocProfile = {}
): boolean {
  if (!section || section.enabled === false) return false
  if (section.id === 'sponsorship') return profile.isSponsored === true
  if (section.id === 'visa_refusal') return profile.hasPriorRefusal === true
  return true
}

export function isDocumentConditionMet(
  doc: DocumentItemConfig,
  sectionId: string,
  visaType: string,
  profile: ClientDocProfile = {}
): boolean {
  if (doc.enabled === false) return false
  const cond = doc.condition || {}
  if (sectionId === 'sponsorship' || cond.isSponsored === true) {
    if (profile.isSponsored !== true) return false
  }
  if (sectionId === 'visa_refusal' || cond.hasPriorRefusal === true) {
    if (profile.hasPriorRefusal !== true) return false
  }
  if (cond.applicantStatus) {
    if (visaType === 'student') {
      if (profile.applicantStatus !== cond.applicantStatus) return false
    } else if (profile.applicantStatus !== cond.applicantStatus) {
      return false
    }
  }
  if (cond.maritalStatus && profile.maritalStatus !== cond.maritalStatus) {
    return false
  }
  if (cond.isMinorOrParentalConsent === true && profile.isMinorOrParentalConsent !== true) {
    return false
  }
  return true
}

export function docMatchesItem(doc: any, docItemId: string): boolean {
  if (!doc || doc.generatedByTeam || doc.isPurged) return false
  if (doc.documentType && doc.documentType === docItemId) return true
  if (doc.category && doc.category === docItemId) return true
  const aliases = LEGACY_TYPE_ALIASES[docItemId]
  return Array.isArray(aliases) && aliases.includes(doc.category)
}

export const DEFAULT_TOURIST_SECTIONS: DocumentSectionConfig[] = [
  {
    id: 'passport_identity',
    name: 'Passport & Identity Documents',
    description: 'Core identity and travel history documents for the applicant.',
    enabled: true,
    allowOtherDocument: true,
    order: 1,
    documents: [
      { id: 'passport', name: 'Passport', description: 'Original passport bio-data page and all stamped/observation pages (6+ months validity).', requirement: 'mandatory', enabled: true, condition: null, order: 1 },
      { id: 'passport_photo', name: 'Passport-size Photograph', description: 'Recent colour passport-size photograph on a plain white background.', requirement: 'mandatory', enabled: true, condition: null, order: 2 },
      { id: 'pan_card', name: 'PAN Card', description: 'Clear copy of your PAN (Permanent Account Number) card.', requirement: 'mandatory', enabled: true, condition: null, order: 3 },
      { id: 'previous_visa_stamps', name: 'Previous Visas and Travel Stamps', description: 'Copies of previous visas and entry/exit stamps showing travel history (if applicable).', requirement: 'conditional', enabled: true, condition: null, order: 4 },
      { id: 'residence_permit', name: 'Residence Permit / eVisa / Share Code', description: 'Valid residence permit, BRP, eVisa, or UKVI Share Code (if residing outside home country).', requirement: 'conditional', enabled: true, condition: null, order: 5 },
    ],
  },
  {
    id: 'financial',
    name: 'Financial Documents',
    description: 'Proof of personal funds and financial stability.',
    enabled: true,
    allowOtherDocument: true,
    order: 2,
    documents: [
      { id: 'bank_statement', name: 'Bank Statements – Last 3 Months', description: 'Personal bank statements for the last 3 months showing consistent balance and transactions.', requirement: 'mandatory', enabled: true, condition: null, order: 1 },
      { id: 'credit_card_statements', name: 'Credit Card Statements', description: 'Recent credit card statements showing available credit limit (optional).', requirement: 'optional', enabled: true, condition: null, order: 2 },
      { id: 'itr', name: 'Income Tax Returns (ITR)', description: 'Latest 2–3 years Income Tax Return acknowledgements (if applicable).', requirement: 'conditional', enabled: true, condition: null, order: 3 },
      { id: 'savings_fd', name: 'Savings / Fixed Deposit Statements', description: 'Fixed deposit receipts, savings certificates, or mutual fund statements (optional).', requirement: 'optional', enabled: true, condition: null, order: 4 },
      { id: 'other_financial', name: 'Other Financial Supporting Documents', description: 'Any additional proof of income or liquid funds (optional).', requirement: 'optional', enabled: true, allowMultiple: true, condition: null, order: 5 },
    ],
  },
  {
    id: 'employment_education',
    name: 'Employment & Education Documents',
    description: 'Employment, business ownership, student, or retirement documents based on your status.',
    enabled: true,
    allowOtherDocument: true,
    order: 3,
    documents: [
      { id: 'employment_letter', name: 'Employment Letter', description: 'Official letter on company letterhead stating designation, joining date and salary.', requirement: 'mandatory', enabled: true, condition: { applicantStatus: 'employee' }, order: 1 },
      { id: 'employer_noc', name: 'Employer NOC / Leave Approval Letter', description: 'No Objection Certificate and approved leave dates from your employer (if applicable).', requirement: 'conditional', enabled: true, condition: { applicantStatus: 'employee' }, order: 2 },
      { id: 'payslips', name: 'Payslips – Last 3 Months', description: 'Salary slips for the last 3 consecutive months.', requirement: 'mandatory', enabled: true, condition: { applicantStatus: 'employee' }, order: 3 },
      { id: 'business_registration', name: 'Business Registration Certificate', description: 'Certificate of incorporation, GST registration, or trade licence.', requirement: 'mandatory', enabled: true, condition: { applicantStatus: 'self_employed' }, order: 4 },
      { id: 'business_bank_statements', name: 'Business Bank Statements – Last 3 Months', description: 'Current account statements for the last 3 months showing business transactions.', requirement: 'mandatory', enabled: true, condition: { applicantStatus: 'self_employed' }, order: 5 },
      { id: 'business_tax_returns', name: 'Business Tax Returns', description: 'Latest business income tax returns / computation (if applicable).', requirement: 'conditional', enabled: true, condition: { applicantStatus: 'self_employed' }, order: 6 },
      { id: 'accountant_letter', name: "Accountant's Letter", description: 'Chartered Accountant / CPA financial confirmation letter (if required).', requirement: 'conditional', enabled: true, condition: { applicantStatus: 'self_employed' }, order: 7 },
      { id: 'school_university_letter', name: 'School / University / College Letter', description: 'Official enrolment or bonafide letter from your educational institution.', requirement: 'mandatory', enabled: true, condition: { applicantStatus: 'student' }, order: 8 },
      { id: 'student_leave_approval', name: 'Leave Approval / Holiday Confirmation', description: 'Approved academic leave or holiday confirmation letter (if applicable).', requirement: 'conditional', enabled: true, condition: { applicantStatus: 'student' }, order: 9 },
      { id: 'pension_documents', name: 'Pension Documents', description: 'Pension payment order or monthly pension bank credits (if retired).', requirement: 'conditional', enabled: true, condition: { applicantStatus: 'retired' }, order: 10 },
    ],
  },
  {
    id: 'family',
    name: 'Family Documents',
    description: 'Relationship and parental consent documents where applicable to your circumstances.',
    enabled: true,
    allowOtherDocument: true,
    order: 4,
    documents: [
      { id: 'marriage_certificate', name: 'Marriage Certificate', description: 'Official marriage certificate (if married or travelling with spouse).', requirement: 'conditional', enabled: true, condition: { maritalStatus: 'married' }, order: 1 },
      { id: 'birth_certificate', name: 'Birth Certificate', description: 'Applicant birth certificate (if under 18 or required for family relationship proof).', requirement: 'conditional', enabled: true, condition: { isMinorOrParentalConsent: true }, order: 2 },
      { id: 'parental_consent_letter', name: 'Parental Consent Letter', description: 'Signed parental/guardian consent letter (if applicant is under 18 / requires consent).', requirement: 'conditional', enabled: true, condition: { isMinorOrParentalConsent: true }, order: 3 },
      { id: 'parent_guardian_id', name: 'Parent / Guardian Identity Documents', description: 'Passport or government ID of parent/guardian (if under 18 / parental consent applies).', requirement: 'conditional', enabled: true, condition: { isMinorOrParentalConsent: true }, order: 4 },
    ],
  },
  {
    id: 'sponsorship',
    name: 'Sponsorship Documents',
    description: 'Required when another person is financially sponsoring your trip.',
    enabled: true,
    allowOtherDocument: true,
    order: 5,
    documents: [
      { id: 'sponsorship_letter', name: 'Signed Sponsorship Letter', description: 'Signed letter from your sponsor confirming financial support for your trip.', requirement: 'mandatory', enabled: true, condition: { isSponsored: true }, order: 1 },
      { id: 'sponsor_passport_id', name: "Sponsor's Passport / ID", description: 'Valid passport or government photo ID of the financial sponsor.', requirement: 'mandatory', enabled: true, condition: { isSponsored: true }, order: 2 },
      { id: 'sponsor_residence_permit', name: "Sponsor's Residence Permit", description: "Sponsor's residence permit or visa copy (if applicable).", requirement: 'conditional', enabled: true, condition: { isSponsored: true }, order: 3 },
      { id: 'sponsor_bank_statements', name: "Sponsor's Bank Statements", description: "Sponsor's personal bank statements for the last 3 months.", requirement: 'mandatory', enabled: true, condition: { isSponsored: true }, order: 4 },
      { id: 'sponsor_employment_letter', name: "Sponsor's Employment Letter", description: "Sponsor's employment or business proof letter (if applicable).", requirement: 'conditional', enabled: true, condition: { isSponsored: true }, order: 5 },
      { id: 'sponsor_payslips', name: "Sponsor's Payslips", description: "Sponsor's last 3 months payslips (if applicable).", requirement: 'conditional', enabled: true, condition: { isSponsored: true }, order: 6 },
    ],
  },
  {
    id: 'visa_refusal',
    name: 'Previous Visa Refusal Documents',
    description: 'Prior refusal letters and supporting records if you have ever been refused a visa.',
    enabled: true,
    allowOtherDocument: true,
    order: 6,
    documents: [
      { id: 'visa_refusal_letter', name: 'Visa Refusal Letter', description: 'Official embassy refusal letter explaining previous visa refusal grounds.', requirement: 'mandatory', enabled: true, condition: { hasPriorRefusal: true }, order: 1 },
      { id: 'previous_visa_application_docs', name: 'Previous Visa Application Documents', description: 'Copies of your previous application form or submitted pack (if available).', requirement: 'conditional', enabled: true, condition: { hasPriorRefusal: true }, allowMultiple: true, order: 2 },
    ],
  },
  {
    id: 'additional_supporting',
    name: 'Additional Supporting Documents',
    description: 'Optional travel, property, rental, or additional supporting evidence.',
    enabled: true,
    allowOtherDocument: true,
    order: 7,
    documents: [
      { id: 'flight_reservation', name: 'Flight Reservation / Itinerary', description: 'Round-trip flight reservation or travel itinerary for your trip (if applicable).', requirement: 'conditional', enabled: true, condition: null, order: 1 },
      { id: 'hotel_booking', name: 'Hotel / Accommodation Proof', description: 'Confirmed hotel bookings or host invitation for your stay (if applicable).', requirement: 'conditional', enabled: true, condition: null, order: 2 },
      { id: 'travel_insurance', name: 'Travel Insurance', description: 'Travel medical insurance covering your full trip duration (if applicable).', requirement: 'conditional', enabled: true, condition: null, order: 3 },
      { id: 'property_ownership', name: 'Property Ownership Documents', description: 'Title deeds, property tax receipts, or ownership proof (optional).', requirement: 'optional', enabled: true, condition: null, order: 4 },
      { id: 'rental_income', name: 'Rental Income Documents', description: 'Lease agreements and rental income statements (optional).', requirement: 'optional', enabled: true, condition: null, order: 5 },
      { id: 'other_supporting', name: 'Other Supporting Documents', description: 'Any other relevant supporting documents (optional, multiple allowed).', requirement: 'optional', enabled: true, allowMultiple: true, condition: null, order: 6 },
    ],
  },
]

export function withDefaultVisaConfigs(config: any): any {
  const base = config && typeof config === 'object' ? { ...config } : {}
  if (!base.tourist?.sections?.length) {
    base.tourist = { visaType: 'tourist', sections: DEFAULT_TOURIST_SECTIONS }
  }
  return base
}

export function getVisibleSections(
  config: any,
  visaType: string,
  profile: ClientDocProfile = {}
): DocumentSectionConfig[] {
  const resolved = withDefaultVisaConfigs(config)
  if (!visaType || !resolved?.[visaType]?.sections) return []
  return [...resolved[visaType].sections]
    .sort((a, b) => (a.order || 0) - (b.order || 0))
    .filter((s) => isSectionVisible(s, visaType, profile))
    .map((s) => ({
      ...s,
      documents: [...(s.documents || [])]
        .sort((a, b) => (a.order || 0) - (b.order || 0))
        .filter((d) => isDocumentConditionMet(d, s.id, visaType, profile)),
    }))
}

export function computeDocumentProgress(
  config: any,
  visaType: string,
  profile: ClientDocProfile = {},
  docs: any[] = [],
  familyMember = ''
) {
  const resolved = withDefaultVisaConfigs(config)
  if (!visaType || !resolved?.[visaType]) {
    return {
      visaType: visaType || '',
      mandatoryTotal: 0,
      mandatoryUploaded: 0,
      mandatoryApproved: 0,
      uploadPercent: 0,
      verificationPercent: 0,
      missingMandatory: [] as { sectionId: string; sectionName: string; documentId: string; documentName: string }[],
    }
  }

  const memberDocs = docs.filter(
    (d) => !d.generatedByTeam && !d.isPurged && (d.familyMember || '') === (familyMember || '')
  )

  const sections = getVisibleSections(config, visaType, profile)
  let mandatoryTotal = 0
  let mandatoryUploaded = 0
  let mandatoryApproved = 0
  const missingMandatory: { sectionId: string; sectionName: string; documentId: string; documentName: string }[] = []

  for (const section of sections) {
    for (const item of section.documents) {
      if (item.requirement !== 'mandatory') continue
      mandatoryTotal += 1
      const matching = memberDocs.filter((d) => docMatchesItem(d, item.id))
      if (matching.length > 0) {
        mandatoryUploaded += 1
        if (matching.some((d) => d.verificationStatus === 'approved')) {
          mandatoryApproved += 1
        }
      } else {
        missingMandatory.push({
          sectionId: section.id,
          sectionName: section.name,
          documentId: item.id,
          documentName: item.name,
        })
      }
    }
  }

  return {
    visaType,
    mandatoryTotal,
    mandatoryUploaded,
    mandatoryApproved,
    uploadPercent: mandatoryTotal === 0 ? 100 : Math.round((mandatoryUploaded / mandatoryTotal) * 100),
    verificationPercent: mandatoryTotal === 0 ? 100 : Math.round((mandatoryApproved / mandatoryTotal) * 100),
    missingMandatory,
  }
}

export function resolveItemStatus(uploadedDocs: any[]): {
  status: DocumentStatus
  rejectionReason: string
} {
  if (!uploadedDocs || uploadedDocs.length === 0) {
    return { status: 'not_uploaded', rejectionReason: '' }
  }
  const latest = uploadedDocs[0]
  const status = (latest.verificationStatus || 'uploaded') as DocumentStatus
  return {
    status,
    rejectionReason: latest.rejectionReason || '',
  }
}
