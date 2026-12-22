const LEGACY_TYPE_ALIASES = {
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
};

function makeDoc(id, name, description, requirement, order, extra = {}) {
  return {
    id,
    name,
    description,
    requirement, // 'mandatory' | 'optional' | 'conditional'
    enabled: true,
    allowMultiple: Boolean(extra.allowMultiple),
    condition: extra.condition || null,
    order,
  };
}

function buildDefaultVisaConfig(visaType) {
  const isStudent = visaType === 'student';
  const isTourist = visaType === 'tourist';

  const employmentDocs = isStudent
    ? [
      makeDoc(
        'school_university_letter',
        'School / University / College Letter',
        'Official enrolment, bonafide or admission letter from your educational institution.',
        'mandatory',
        1
      ),
      makeDoc(
        'student_leave_approval',
        'Leave Approval / Holiday Confirmation',
        'Approved academic leave or term holiday confirmation letter (if applicable).',
        'conditional',
        2,
        { condition: { note: 'If applicable during academic term' } }
      ),
      makeDoc(
        'pension_documents',
        'Pension Documents',
        'Pension statement or retirement order (only if applicant is retired).',
        'conditional',
        3,
        { condition: { applicantStatus: 'retired' } }
      ),
    ]
    : [
        makeDoc(
          'employment_letter',
          'Employment Letter',
          'Official letter on company letterhead stating designation, joining date and salary.',
          'mandatory',
          1,
          { condition: { applicantStatus: 'employee' } }
        ),
        makeDoc(
          'employer_noc',
          'Employer NOC / Leave Approval Letter',
          'No Objection Certificate and approved leave dates from your employer (if applicable).',
          'conditional',
          2,
          { condition: { applicantStatus: 'employee' } }
        ),
        makeDoc(
          'payslips',
          'Payslips – Last 3 Months',
          'Salary slips for the last 3 consecutive months.',
          'mandatory',
          3,
          { condition: { applicantStatus: 'employee' } }
        ),
        makeDoc(
          'business_registration',
          'Business Registration Certificate',
          'Certificate of incorporation, GST registration, or trade licence.',
          'mandatory',
          4,
          { condition: { applicantStatus: 'self_employed' } }
        ),
        makeDoc(
          'business_bank_statements',
          'Business Bank Statements – Last 3 Months',
          'Current account statements for the last 3 months showing business transactions.',
          'mandatory',
          5,
          { condition: { applicantStatus: 'self_employed' } }
        ),
        makeDoc(
          'business_tax_returns',
          'Business Tax Returns',
          'Latest business income tax returns / computation (if applicable).',
          'conditional',
          6,
          { condition: { applicantStatus: 'self_employed' } }
        ),
        makeDoc(
          'accountant_letter',
          "Accountant's Letter",
          'Chartered Accountant / CPA financial confirmation letter (if required).',
          'conditional',
          7,
          { condition: { applicantStatus: 'self_employed' } }
        ),
        ...(isTourist
          ? [
              makeDoc(
                'school_university_letter',
                'School / University / College Letter',
                'Official enrolment or bonafide letter from your educational institution.',
                'mandatory',
                8,
                { condition: { applicantStatus: 'student' } }
              ),
              makeDoc(
                'student_leave_approval',
                'Leave Approval / Holiday Confirmation',
                'Approved academic leave or holiday confirmation letter (if applicable).',
                'conditional',
                9,
                { condition: { applicantStatus: 'student' } }
              ),
            ]
          : []),
        makeDoc(
          'pension_documents',
          'Pension Documents',
          'Pension payment order or monthly pension bank credits (if retired).',
          'conditional',
          isTourist ? 10 : 8,
          { condition: { applicantStatus: 'retired' } }
        ),
      ];

  return {
    visaType,
    sections: [
      {
        id: 'passport_identity',
        name: 'Passport & Identity Documents',
        description: 'Core identity and travel history documents for the applicant.',
        enabled: true,
        allowOtherDocument: true,
        order: 1,
        documents: [
          makeDoc('passport', 'Passport', 'Original passport bio-data page and all stamped/observation pages (6+ months validity).', 'mandatory', 1),
          makeDoc('passport_photo', 'Passport-size Photograph', 'Recent colour passport-size photograph on a plain white background.', 'mandatory', 2),
          makeDoc('pan_card', 'PAN Card', 'Clear copy of your PAN (Permanent Account Number) card.', 'mandatory', 3),
          makeDoc('previous_visa_stamps', 'Previous Visas and Travel Stamps', 'Copies of previous visas and entry/exit stamps showing travel history (if applicable).', 'conditional', 4),
          makeDoc('residence_permit', 'Residence Permit / eVisa / Share Code', 'Valid residence permit, BRP, eVisa, or UKVI Share Code (if residing outside home country).', 'conditional', 5),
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
          makeDoc('bank_statement', 'Bank Statements – Last 3 Months', 'Personal bank statements for the last 3 months showing consistent balance and transactions.', 'mandatory', 1),
          makeDoc('credit_card_statements', 'Credit Card Statements', 'Recent credit card statements showing available credit limit (optional).', 'optional', 2),
          makeDoc('itr', 'Income Tax Returns (ITR)', 'Latest 2–3 years Income Tax Return acknowledgements (if applicable).', 'conditional', 3),
          makeDoc('savings_fd', 'Savings / Fixed Deposit Statements', 'Fixed deposit receipts, savings certificates, or mutual fund statements (optional).', 'optional', 4),
          makeDoc('other_financial', 'Other Financial Supporting Documents', 'Any additional proof of income or liquid funds (optional).', 'optional', 5, { allowMultiple: true }),
        ],
      },
      {
        id: 'employment_education',
        name: 'Employment & Education Documents',
        description: isStudent
          ? 'Academic enrolment and leave documents for student applicants.'
          : 'Employment, business ownership, or retirement documents based on your status.',
        enabled: true,
        allowOtherDocument: true,
        order: 3,
        documents: employmentDocs,
      },
      {
        id: 'family',
        name: 'Family Documents',
        description: 'Relationship and parental consent documents where applicable to your circumstances.',
        enabled: true,
        allowOtherDocument: true,
        order: 4,
        documents: [
          makeDoc('marriage_certificate', 'Marriage Certificate', 'Official marriage certificate (if married or travelling with spouse).', 'conditional', 1, { condition: { maritalStatus: 'married' } }),
          makeDoc('birth_certificate', 'Birth Certificate', 'Applicant birth certificate (if under 18 or required for family relationship proof).', 'conditional', 2, { condition: { isMinorOrParentalConsent: true } }),
          makeDoc('parental_consent_letter', 'Parental Consent Letter', 'Signed parental/guardian consent letter (if applicant is under 18 / requires consent).', 'conditional', 3, { condition: { isMinorOrParentalConsent: true } }),
          makeDoc('parent_guardian_id', 'Parent / Guardian Identity Documents', 'Passport or government ID of parent/guardian (if under 18 / parental consent applies).', 'conditional', 4, { condition: { isMinorOrParentalConsent: true } }),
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
          makeDoc('sponsorship_letter', 'Signed Sponsorship Letter', 'Signed letter from your sponsor confirming financial support for your trip.', 'mandatory', 1, { condition: { isSponsored: true } }),
          makeDoc('sponsor_passport_id', "Sponsor's Passport / ID", 'Valid passport or government photo ID of the financial sponsor.', 'mandatory', 2, { condition: { isSponsored: true } }),
          makeDoc('sponsor_residence_permit', "Sponsor's Residence Permit", "Sponsor's residence permit or visa copy (if applicable).", 'conditional', 3, { condition: { isSponsored: true } }),
          makeDoc('sponsor_bank_statements', "Sponsor's Bank Statements", "Sponsor's personal bank statements for the last 3 months.", 'mandatory', 4, { condition: { isSponsored: true } }),
          makeDoc('sponsor_employment_letter', "Sponsor's Employment Letter", "Sponsor's employment or business proof letter (if applicable).", 'conditional', 5, { condition: { isSponsored: true } }),
          makeDoc('sponsor_payslips', "Sponsor's Payslips", "Sponsor's last 3 months payslips (if applicable).", 'conditional', 6, { condition: { isSponsored: true } }),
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
          makeDoc('visa_refusal_letter', 'Visa Refusal Letter', 'Official embassy refusal letter explaining previous visa refusal grounds.', 'mandatory', 1, { condition: { hasPriorRefusal: true } }),
          makeDoc('previous_visa_application_docs', 'Previous Visa Application Documents', 'Copies of your previous application form or submitted pack (if available).', 'conditional', 2, { condition: { hasPriorRefusal: true }, allowMultiple: true }),
        ],
      },
      {
        id: 'additional_supporting',
        name: 'Additional Supporting Documents',
        description: 'Optional property, rental, or additional supporting evidence.',
        enabled: true,
        allowOtherDocument: true,
        order: 7,
        documents: [
          ...(isTourist
            ? [
                makeDoc('flight_reservation', 'Flight Reservation / Itinerary', 'Round-trip flight reservation or travel itinerary for your trip (if applicable).', 'conditional', 1),
                makeDoc('hotel_booking', 'Hotel / Accommodation Proof', 'Confirmed hotel bookings or host invitation for your stay (if applicable).', 'conditional', 2),
                makeDoc('travel_insurance', 'Travel Insurance', 'Travel medical insurance covering your full trip duration (if applicable).', 'conditional', 3),
              ]
            : []),
          makeDoc('property_ownership', 'Property Ownership Documents', 'Title deeds, property tax receipts, or ownership proof (optional).', 'optional', isTourist ? 4 : 1),
          makeDoc('rental_income', 'Rental Income Documents', 'Lease agreements and rental income statements (optional).', 'optional', isTourist ? 5 : 2),
          makeDoc('other_supporting', 'Other Supporting Documents', 'Any other relevant supporting documents (optional, multiple allowed).', 'optional', isTourist ? 6 : 3, { allowMultiple: true }),
        ],
      },
    ],
  };
}

function getDefaultDocumentConfig() {
  return {
    tourist: buildDefaultVisaConfig('tourist'),
    student: buildDefaultVisaConfig('student'),
    business: buildDefaultVisaConfig('business'),
    updatedAt: null,
    updatedBy: null,
  };
}

function sanitizeDocumentConfig(raw) {
  const defaults = getDefaultDocumentConfig();
  if (!raw || typeof raw !== 'object') return defaults;
  const out = {
    tourist: defaults.tourist,
    student: defaults.student,
    business: defaults.business,
    updatedAt: raw.updatedAt || null,
    updatedBy: raw.updatedBy || null,
  };

  for (const vt of ['tourist', 'student', 'business']) {
    const incoming = raw[vt];
    if (!incoming || !Array.isArray(incoming.sections)) continue;
    const sections = incoming.sections
      .filter((s) => s && typeof s.id === 'string' && typeof s.name === 'string')
      .map((s, idx) => ({
        id: s.id.trim(),
        name: s.name.trim(),
        description: typeof s.description === 'string' ? s.description.trim() : '',
        enabled: s.enabled !== false,
        allowOtherDocument: s.allowOtherDocument !== false,
        order: Number.isFinite(Number(s.order)) ? Number(s.order) : idx + 1,
        documents: Array.isArray(s.documents)
          ? s.documents
            .filter((d) => d && typeof d.id === 'string' && typeof d.name === 'string')
            .map((d, dIdx) => ({
              id: d.id.trim(),
              name: d.name.trim(),
              description: typeof d.description === 'string' ? d.description.trim() : '',
              requirement: ['mandatory', 'optional', 'conditional'].includes(d.requirement)
                ? d.requirement
                : 'optional',
              enabled: d.enabled !== false,
              allowMultiple: Boolean(d.allowMultiple),
              condition: d.condition && typeof d.condition === 'object' ? d.condition : null,
              order: Number.isFinite(Number(d.order)) ? Number(d.order) : dIdx + 1,
            }))
            .sort((a, b) => a.order - b.order)
          : [],
      }))
      .sort((a, b) => a.order - b.order);
    if (sections.length > 0) {
      const idSec = sections.find((s) => s.id === 'passport_identity');
      if (idSec && !idSec.documents.some((d) => d.id === 'pan_card')) {
        idSec.documents.splice(2, 0, makeDoc('pan_card', 'PAN Card', 'Clear copy of your PAN (Permanent Account Number) card.', 'mandatory', 3));
        idSec.documents.forEach((d, i) => { d.order = i + 1; });
      }
      out[vt] = { visaType: vt, sections };
    }
  }
  return out;
}

function isDocumentConditionMet(doc, sectionId, visaType, profile = {}) {
  const cond = doc.condition || {};
  if (sectionId === 'sponsorship' || cond.isSponsored === true) {
    if (profile.isSponsored !== true) return false;
  }
  if (sectionId === 'visa_refusal' || cond.hasPriorRefusal === true) {
    if (profile.hasPriorRefusal !== true) return false;
  }
  if (cond.applicantStatus) {
    if (visaType === 'student') {
      if (profile.applicantStatus !== cond.applicantStatus) return false;
    } else if (profile.applicantStatus !== cond.applicantStatus) {
      return false;
    }
  }
  if (cond.maritalStatus && profile.maritalStatus !== cond.maritalStatus) {
    return false;
  }
  if (cond.isMinorOrParentalConsent === true && profile.isMinorOrParentalConsent !== true) {
    return false;
  }
  return true;
}

function isSectionVisible(section, visaType, profile = {}) {
  if (!section || section.enabled === false) return false;
  if (section.id === 'sponsorship') return profile.isSponsored === true;
  if (section.id === 'visa_refusal') return profile.hasPriorRefusal === true;
  return true;
}

function docMatchesItem(doc, docItemId) {
  if (!doc || doc.generatedByTeam || doc.isPurged) return false;
  if (doc.documentType && doc.documentType === docItemId) return true;
  if (doc.category && doc.category === docItemId) return true;
  const aliases = LEGACY_TYPE_ALIASES[docItemId];
  return Array.isArray(aliases) && aliases.includes(doc.category);
}

function computeDocumentProgress(config, visaType, profile = {}, docs = [], familyMember = '') {
  const effectiveVisaType = ['tourist', 'student', 'business'].includes(visaType) ? visaType : '';
  if (!effectiveVisaType || !config?.[effectiveVisaType]) {
    return {
      visaType: effectiveVisaType,
      mandatoryTotal: 0,
      mandatoryUploaded: 0,
      mandatoryApproved: 0,
      uploadPercent: 0,
      verificationPercent: 0,
      missingMandatory: [],
    };
  }

  const memberDocs = (docs || []).filter(
    (d) => !d.generatedByTeam && !d.isPurged && (d.familyMember || '') === (familyMember || '')
  );

  let mandatoryTotal = 0;
  let mandatoryUploaded = 0;
  let mandatoryApproved = 0;
  const missingMandatory = [];

  for (const section of config[effectiveVisaType].sections || []) {
    if (!isSectionVisible(section, effectiveVisaType, profile)) continue;
    for (const item of section.documents || []) {
      if (item.enabled === false) continue;
      if (!isDocumentConditionMet(item, section.id, effectiveVisaType, profile)) continue;
      if (item.requirement !== 'mandatory') continue;

      mandatoryTotal += 1;
      const matching = memberDocs.filter((d) => docMatchesItem(d, item.id));
      if (matching.length > 0) {
        mandatoryUploaded += 1;
        if (matching.some((d) => d.verificationStatus === 'approved')) {
          mandatoryApproved += 1;
        }
      } else {
        missingMandatory.push({
          sectionId: section.id,
          sectionName: section.name,
          documentId: item.id,
          documentName: item.name,
        });
      }
    }
  }

  const uploadPercent = mandatoryTotal === 0 ? 100 : Math.round((mandatoryUploaded / mandatoryTotal) * 100);
  const verificationPercent = mandatoryTotal === 0 ? 100 : Math.round((mandatoryApproved / mandatoryTotal) * 100);

  return {
    visaType: effectiveVisaType,
    mandatoryTotal,
    mandatoryUploaded,
    mandatoryApproved,
    uploadPercent,
    verificationPercent,
    missingMandatory,
  };
}

module.exports = {
  LEGACY_TYPE_ALIASES,
  getDefaultDocumentConfig,
  sanitizeDocumentConfig,
  isDocumentConditionMet,
  isSectionVisible,
  docMatchesItem,
  computeDocumentProgress,
};
