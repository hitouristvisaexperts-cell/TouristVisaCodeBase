import LegalPageLayout, { type LegalSection } from '../components/legal/LegalPageLayout'

// TODO: replace with real Document Upload, AI & Chatbot Consent policy text once doc 05 is provided
const SECTIONS: LegalSection[] = [
  {
    title: 'Placeholder Notice',
    content: 'The Document Upload, AI & Chatbot Consent policy is being finalised and will be published here once approved.',
  },
]

export default function ConsentPage() {
  return <LegalPageLayout title="Document Upload, AI & Chatbot Consent" sections={SECTIONS} />
}
