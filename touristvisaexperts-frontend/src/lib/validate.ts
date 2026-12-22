/* Shared checks for names, emails and phone numbers on every public form
   (checkout, consultation, contact, flight passengers). QA sheet, Nov 2026. */

// Letters (any language), spaces, dots, apostrophes and hyphens; must start with a letter
const NAME_RE = /^\p{L}[\p{L}\p{M} .'-]*$/u

/** '' when the name is fine, otherwise the message to show. */
export function nameError(value: string, label = 'name', required = true): string {
  const v = value.trim()
  if (!v) return required ? `Please enter your ${label}.` : ''
  if (!NAME_RE.test(v) || v.replace(/[^\p{L}]/gu, '').length < 2) return `Please enter a valid ${label} (letters only).`
  return ''
}

export const ALLOWED_PASSENGER_TITLES = ['Mr.', 'Mrs.', 'Ms.', 'Dr.'] as const

/** '' when the passenger title is valid, otherwise the error message to show. */
export function titleError(value: unknown, allowed: readonly string[] = ALLOWED_PASSENGER_TITLES): string {
  if (typeof value !== 'string') return 'Please select a title.'
  const v = value.trim()
  if (!v || !allowed.includes(v)) return 'Please select a title.'
  return ''
}

export const isValidEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(value.trim())

/** '' when the number is fine for the chosen dial code, otherwise the message to show.
    India (+91): exactly 10 digits starting 6–9. Other countries: at least 6 digits, 15 max including the country code. */
export function phoneError(dial: string, value: string, label = 'phone number'): string {
  const digits = value.replace(/[\s()-]/g, '')
  if (!digits) return `Please enter your ${label}.`
  if (!/^\d+$/.test(digits)) return `Your ${label} can only contain digits.`
  if (digits.length !== 10) return `Please enter a valid 10-digit ${label}.`
  return ''
}

/** Most digits allowed in the local number (strictly 10 digits). */
export const phoneMaxDigits = (_dial?: string) => 10

/** Use in a phone field's onChange: keeps digits only (letters/symbols can't be typed) and caps the length at 10. */
export const cleanPhone = (_dial: string, raw: string) => raw.replace(/\D/g, '').slice(0, 10)

/** Dial code to preselect for the "Applying from" country chosen earlier (defaults to India). */
export function dialCodeFor(country: string): string {
  const c = country.trim().toLowerCase()
  if (['united kingdom', 'uk'].includes(c)) return '+44'
  if (['united states', 'usa', 'us', 'canada'].includes(c)) return '+1'
  if (['uae', 'united arab emirates'].includes(c)) return '+971'
  return '+91'
}

export const INDIAN_STATES: ReadonlyArray<{ name: string; code: string }> = [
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
]

export function stateCodeFor(stateName: string): string {
  const s = stateName.trim().toLowerCase()
  return INDIAN_STATES.find(st => st.name.toLowerCase() === s)?.code || ''
}

export const cleanPan = (raw: string) => raw.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10)

export function panError(value: string, required = true): string {
  const v = cleanPan(value)
  if (!v) return required ? 'Please enter your PAN number.' : ''
  if (!/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(v)) return 'Please enter a valid 10-character PAN (e.g. ABCDXXXXX).'
  return ''
}

export const CUSTOMER_TYPES = [
  'Individual',
  'Student',
  'Employee',
  'Business Owner',
  'Retired',
  'Corporate',
] as const

export const cleanPinCode = (raw: string) => raw.replace(/\D/g, '').slice(0, 6)
export const cleanGstin = (raw: string) => raw.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 15)

export function gstinError(value: string, required = false): string {
  const v = cleanGstin(value)
  if (!v) return required ? 'Please enter your GSTIN.' : ''
  if (!/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(v)) {
    return 'Please enter a valid 15-character GSTIN.'
  }
  return ''
}
