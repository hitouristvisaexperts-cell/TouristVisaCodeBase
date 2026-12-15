import { getArticleSlug } from './articleSlug'
import type { ArticleData } from '../context/NavigationContext'

export interface SeoMeta {
  title: string
  description: string
  url?: string
  canonicalUrl?: string
  ogType?: string
  ogImage?: string
  jsonLd?: Record<string, unknown> | null
  noindex?: boolean
}

const SITE_ORIGIN = 'https://touristvisaexperts.com'
const DEFAULT_OG_IMAGE = `${SITE_ORIGIN}/hero-share.jpg`
const LOGO_URL = `${SITE_ORIGIN}/logo.png`

/** Canonical paths for all indexable static public routes (private/404 routes intentionally omitted). */
const CANONICAL_PATH: Record<string, string> = {
  home: '/',
  'about-us': '/about',
  'visa-assistance': '/visa-assistance',
  consultation: '/consultation',
  'flight-reservation': '/flight-reservation',
  'rejected-visa': '/rejected-visa',
  resources: '/blog',
  'contact-us': '/contact',
  documents: '/documents',
  'refund-guarantee': '/refund-guarantee',
  terms: '/terms',
  'refund-policy': '/refund-policy',
  privacy: '/privacy',
  disclaimer: '/disclaimer',
  consent: '/consent',
  'data-retention': '/data-retention',
}

/** Static public route metadata (50-60 char titles, 140-160 char descriptions where practical). */
const STATIC_SEO: Record<string, SeoMeta> = {
  home: {
    title: 'Tourist Visa Experts | Tourist Visa Assistance for Indians',
    description:
      'Get professional tourist visa assistance, documentation guidance and dedicated travel support for international destinations with Tourist Visa Experts.',
  },
  'about-us': {
    title: 'About Tourist Visa Experts | Professional Visa Assistance',
    description:
      'Learn about Tourist Visa Experts and our professional visa application guidance, documentation assistance and dedicated customer support services.',
  },
  'visa-assistance': {
    title: 'Visa Assistance Services | Tourist Visa Experts',
    description:
      'Get structured tourist visa application assistance, personalised document checklists and dedicated specialist support for Indian travellers.',
  },
  consultation: {
    title: 'Book a Visa Consultation | Tourist Visa Experts',
    description:
      'Book a professional visa consultation for personalized application guidance, documentation assistance and travel-related support.',
  },
  'flight-reservation': {
    title: 'Flight Reservation for Visa Applications | Tourist Visa Experts',
    description:
      'Get flight reservation assistance with verifiable booking details for your visa application and travel documentation requirements.',
  },
  'rejected-visa': {
    title: 'Visa Rejected? Re-Application Support | Tourist Visa Experts',
    description:
      'Get refusal letter review, profile assessment and structured tourist visa re-application assistance for Indian travellers after a visa refusal.',
  },
  resources: {
    title: 'Visa Guides, Travel Tips & Updates | Tourist Visa Experts',
    description:
      'Explore tourist visa guides, destination information, documentation requirements and helpful international travel tips for Indian travellers.',
  },
  'contact-us': {
    title: 'Contact Tourist Visa Experts | Visa Application Support',
    description:
      'Contact Tourist Visa Experts for tourist visa assistance, documentation enquiries, consultation bookings and application support.',
  },
  documents: {
    title: 'Tourist Visa Document Checklist | Tourist Visa Experts',
    description:
      'Review our tourist visa document checklist covering passports, bank statements, travel itineraries, accommodation details and supporting letters.',
  },
  'refund-guarantee': {
    title: 'Refund Guarantee Plan Details | Tourist Visa Experts',
    description:
      'Learn about our Guarantee Re-application plan terms, eligibility criteria and covered service-fee refund conditions for Indian visa applicants.',
  },
  terms: {
    title: 'Terms & Conditions | Tourist Visa Experts',
    description:
      'Read the Terms and Conditions governing tourist visa assistance, document review, flight reservations and consultation services at Tourist Visa Experts.',
  },
  'refund-policy': {
    title: 'Refund & Cancellation Policy | Tourist Visa Experts',
    description:
      'Review the Refund and Cancellation Policy for Tourist Visa Experts visa assistance, consultation bookings and flight reservation services.',
  },
  privacy: {
    title: 'Privacy Policy | Tourist Visa Experts',
    description:
      'Learn how Tourist Visa Experts collects, processes, stores and safeguards your personal information and travel documents.',
  },
  disclaimer: {
    title: 'Disclaimer | Tourist Visa Experts',
    description:
      'Read the Tourist Visa Experts disclaimer: we are an independent visa assistance provider, not an embassy, consulate or government authority.',
  },
  consent: {
    title: 'Client Consent & Authorisation | Tourist Visa Experts',
    description:
      'Review client consent and authorisation terms for Tourist Visa Experts visa application assistance and document handling.',
  },
  'data-retention': {
    title: 'Data Retention Policy | Tourist Visa Experts',
    description:
      'Understand how long Tourist Visa Experts retains client application records, supporting documents and personal data, and your privacy rights.',
  },
  'client-portal': {
    title: 'Client Portal Login | Tourist Visa Experts',
    description:
      'Sign in to the Tourist Visa Experts Client Portal to upload documents, track your visa application progress and connect with your specialist.',
    noindex: true,
  },
  checkout: {
    title: 'Service Checkout | Tourist Visa Experts',
    description:
      'Complete your Tourist Visa Experts service booking securely with transparent base pricing and GST breakdown.',
    noindex: true,
  },
  'not-found': {
    title: 'Page Not Found | Tourist Visa Experts',
    description:
      'The requested page could not be found. Return to Tourist Visa Experts to explore tourist visa assistance and travel support services.',
    noindex: true,
  },
}

/** Country-specific descriptions for all 39 supported visa destinations. */
const VISA_DESCRIPTIONS: Record<string, string> = {
  USA: 'Get expert assistance with USA tourist visa applications, required documents, interview preparation and visa application guidance for Indian travellers.',
  Canada: 'Get professional guidance for Canada tourist visa applications, documentation requirements and visitor visa assistance for Indian travellers.',
  Australia: 'Explore Australia tourist visa requirements, documentation and application assistance for Indian travellers with Tourist Visa Experts.',
  Schengen: 'Get expert Schengen tourist visa application assistance, documentation guidance and travel visa support for European destinations.',
  UK: 'Get dedicated UK Standard Visitor visa assistance, document checklist guidance and application support for Indian travellers.',
  UAE: 'Get assistance with UAE tourist visa applications, document checklists and travel itinerary support for Indian travellers visiting Dubai and Abu Dhabi.',
  Turkey: 'Explore Turkey tourist visa requirements, supporting document checklists and application assistance for Indian travellers.',
  'New Zealand': 'Get New Zealand visitor visa guidance, financial document checklists and application assistance for Indian travellers.',
  Japan: 'Get Japan tourist visa assistance, itinerary documentation guidance and application support tailored for Indian travellers.',
  Germany: 'Get Germany Schengen tourist visa guidance, document checklists, travel itinerary support and application assistance for Indian travellers.',
  France: 'Explore France Schengen tourist visa requirements, document review and application assistance for Indian travellers.',
  Italy: 'Get Italy Schengen tourist visa application assistance, document preparation and travel support for Indian travellers.',
  Spain: 'Get Spain Schengen tourist visa guidance, supporting document checklists and application assistance for Indian travellers.',
  Netherlands: 'Explore Netherlands Schengen tourist visa requirements, document checklists and application assistance for Indian travellers.',
  Singapore: 'Get Singapore tourist visa guidance, Form 14A preparation and supporting document checklists for Indian travellers.',
  Austria: 'Get Austria Schengen tourist visa assistance, document checklists and travel documentation guidance for Indian travellers.',
  Belgium: 'Explore Belgium Schengen tourist visa requirements, supporting documents and application assistance for Indian travellers.',
  Bulgaria: 'Get Bulgaria Schengen tourist visa guidance, document preparation and travel documentation assistance for Indian travellers.',
  Croatia: 'Explore Croatia Schengen tourist visa requirements, document checklists and application support for Indian travellers.',
  'Czech Republic': 'Get Czech Republic Schengen tourist visa assistance, document review and application guidance for Indian travellers.',
  Denmark: 'Explore Denmark Schengen tourist visa requirements, document checklists and application assistance for Indian travellers.',
  Estonia: 'Get Estonia Schengen tourist visa guidance, supporting document preparation and application support for Indian travellers.',
  Finland: 'Explore Finland Schengen tourist visa requirements, document checklists and application assistance for Indian travellers.',
  Greece: 'Get Greece Schengen tourist visa application assistance, itinerary documentation and checklist guidance for Indian travellers.',
  Hungary: 'Explore Hungary Schengen tourist visa requirements, document checklists and application support for Indian travellers.',
  Iceland: 'Get Iceland Schengen tourist visa guidance, travel documentation checklists and application assistance for Indian travellers.',
  Latvia: 'Explore Latvia Schengen tourist visa requirements, document preparation and application support for Indian travellers.',
  Liechtenstein: 'Get Liechtenstein Schengen tourist visa guidance, document checklists and application assistance for Indian travellers.',
  Lithuania: 'Explore Lithuania Schengen tourist visa requirements, supporting documents and application support for Indian travellers.',
  Luxembourg: 'Get Luxembourg Schengen tourist visa assistance, document review and application guidance for Indian travellers.',
  Malta: 'Explore Malta Schengen tourist visa requirements, document checklists and application support for Indian travellers.',
  Norway: 'Get Norway Schengen tourist visa guidance, travel documentation checklists and application assistance for Indian travellers.',
  Poland: 'Explore Poland Schengen tourist visa requirements, document preparation and application support for Indian travellers.',
  Portugal: 'Get Portugal Schengen tourist visa assistance, document checklists and application guidance for Indian travellers.',
  Romania: 'Explore Romania Schengen tourist visa requirements, supporting documents and application support for Indian travellers.',
  Slovakia: 'Get Slovakia Schengen tourist visa guidance, document checklists and application assistance for Indian travellers.',
  Slovenia: 'Explore Slovenia Schengen tourist visa requirements, document preparation and application support for Indian travellers.',
  Sweden: 'Get Sweden Schengen tourist visa assistance, document checklists and application guidance for Indian travellers.',
  Switzerland: 'Explore Switzerland Schengen tourist visa requirements, document review and application support for Indian travellers.',
}

export function getVisaSeoMeta(country: string): SeoMeta {
  const title = `${country} Tourist Visa for Indians | Tourist Visa Experts`
  const description =
    VISA_DESCRIPTIONS[country] ||
    `Get ${country} tourist visa guidance, document checklists and dedicated application assistance for Indian travellers with Tourist Visa Experts.`
  const canonicalPath = `/visa/${country.replace(/\s+/g, '')}touristvisa`
  const canonicalUrl = `${SITE_ORIGIN}${canonicalPath}`
  return {
    title,
    description,
    url: canonicalUrl,
    canonicalUrl,
  }
}

function toAbsoluteUrl(img?: string): string {
  if (!img) return DEFAULT_OG_IMAGE
  if (/^https?:\/\//i.test(img)) return img
  return `${SITE_ORIGIN}${img.startsWith('/') ? '' : '/'}${img}`
}

function toIsoDate(raw?: string): string | undefined {
  if (!raw) return undefined
  const ms = Date.parse(raw)
  return Number.isNaN(ms) ? undefined : new Date(ms).toISOString()
}

function stripHtml(html?: string): string {
  return String(html || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
}

export function getRouteSeoMeta(
  activePage: string,
  pathname: string,
  visaCountry?: string | null,
  article?: ArticleData | null,
  checkoutCountry?: string | null,
  articleSlug?: string | null,
): SeoMeta {
  const cleanPath = pathname || '/'
  if (activePage === 'visa-details' && visaCountry) {
    return getVisaSeoMeta(visaCountry)
  }
  if (activePage === 'article' && article?.title) {
    const slug = articleSlug || getArticleSlug(article)
    const canonicalUrl = `${SITE_ORIGIN}/blog/${slug}`
    const title = `${article.title} | Tourist Visa Experts`
    const description =
      (article.excerpt && article.excerpt.trim()) ||
      stripHtml(article.content).slice(0, 155) ||
      STATIC_SEO.resources.description
    const ogImage = toAbsoluteUrl(article.imageUrl)
    const datePublished = toIsoDate(article.createdAt || article.date)
    const dateModified = toIsoDate(article.updatedAt || article.createdAt || article.date)

    const jsonLd: Record<string, unknown> = {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: article.title,
      description,
      image: ogImage,
      author: {
        '@type': 'Organization',
        name: 'Tourist Visa Experts',
      },
      publisher: {
        '@type': 'Organization',
        name: 'Tourist Visa Experts',
        logo: {
          '@type': 'ImageObject',
          url: LOGO_URL,
        },
      },
      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': canonicalUrl,
      },
    }
    if (datePublished) jsonLd.datePublished = datePublished
    if (dateModified) jsonLd.dateModified = dateModified

    return {
      title,
      description,
      url: canonicalUrl,
      canonicalUrl,
      ogType: 'article',
      ogImage,
      jsonLd,
    }
  }
  if (activePage === 'checkout' && checkoutCountry) {
    return {
      title: `${checkoutCountry} Visa Checkout | Tourist Visa Experts`,
      description: STATIC_SEO.checkout.description,
      url: `${SITE_ORIGIN}${cleanPath}`,
      noindex: true,
    }
  }
  const base = STATIC_SEO[activePage] || STATIC_SEO.home
  const canonicalPath = CANONICAL_PATH[activePage]
  const canonicalUrl = canonicalPath ? `${SITE_ORIGIN}${canonicalPath}` : undefined
  return {
    ...base,
    url: canonicalUrl || `${SITE_ORIGIN}${cleanPath}`,
    canonicalUrl,
  }
}
