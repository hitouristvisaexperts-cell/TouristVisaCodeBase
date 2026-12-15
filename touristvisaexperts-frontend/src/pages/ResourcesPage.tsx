import { useState, useEffect } from 'react'
import { motion } from 'motion/react'
import { ArrowRight, Sparkles, Clock, Calendar } from 'lucide-react'
import Navbar from '../components/Navbar'
import { Footer } from '../components/site/Footer'
import { useNavigation } from '../context/NavigationContext'
import type { ArticleData } from '../context/NavigationContext'
import { buildSlugMap } from '../lib/articleSlug'

export default function ResourcesPage() {
  const { openConsultation, navigateTo, openArticle } = useNavigation()
  const [articles, setArticles] = useState<ArticleData[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const apiBase = import.meta.env.VITE_API_URL || '/api'
    fetch(`${apiBase}/articles`)
      .then((r) => r.json())
      .then((json) => {
        if (json.success && Array.isArray(json.data)) {
          setArticles(json.data)
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="min-h-screen bg-[#F8F9FB]">
      <Navbar />

      <section className="relative overflow-hidden bg-gradient-to-br from-[#0A1628] via-[#0f2040] to-[#1a3560] px-4 pb-20 pt-28">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute left-1/4 top-0 h-[500px] w-[500px] rounded-full bg-orange-500/10 blur-[120px]" />
          <div className="absolute bottom-0 right-1/4 h-[400px] w-[400px] rounded-full bg-blue-500/10 blur-[100px]" />
        </div>
        <div className="container relative z-10 mx-auto max-w-4xl text-center">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-orange-500/30 bg-orange-500/15 px-4 py-1.5 text-[11px] font-bold uppercase tracking-widest text-orange-400">
            <Sparkles size={12} /> Knowledge Base & Guides
          </motion.div>
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl font-black leading-tight tracking-tight text-white sm:text-5xl">
            Visa Guides &amp; Travel Insights
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 }}
            className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-white/70">
            Comprehensive visa requirements, document checklists, and application advice prepared by our visa consultants.
          </motion.p>
        </div>
      </section>

      {/* Published Guides Grid */}
      <section className="container mx-auto mt-10 max-w-7xl px-4 pb-12">
        {loading ? (
          <div className="py-16 text-center text-sm font-semibold text-slate-400">
            Loading guides…
          </div>
        ) : articles.length === 0 ? (
          <div className="mx-auto max-w-xl rounded-3xl border border-slate-200 bg-white px-6 py-14 text-center shadow-sm mb-12">
            <div className="mx-auto mb-4 inline-flex items-center gap-2 rounded-full border border-orange-200 bg-orange-50 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-orange-600">
              <Sparkles size={13} /> Coming Soon
            </div>
            <h2 className="text-2xl font-black text-[#0A1628]">New Blog Posts Coming Soon</h2>
            <p className="mx-auto mt-2.5 max-w-md text-sm leading-relaxed text-slate-500">
              Our visa consultants are preparing updated travel insights, country checklists, and application guides. Check back shortly.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-12">
            {(() => {
              const slugMap = buildSlugMap(articles)
              return articles.map((article, i) => {
                const slug = slugMap.getSlug(article)
                return (
              <a
                key={article._id || i}
                href={`/blog/${slug}`}
                onClick={(e) => {
                  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                    e.preventDefault()
                    openArticle(article as ArticleData, articles)
                  }
                }}
                className="bg-white rounded-3xl border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.04)] hover:shadow-[0_10px_30px_rgba(0,0,0,0.08)] transition-all duration-300 cursor-pointer flex flex-col group overflow-hidden hover:-translate-y-1 no-underline text-left"
              >
                <div className="h-44 sm:h-48 overflow-hidden relative bg-slate-100">
                  <img
                    src={article.imageUrl}
                    alt={article.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>

                <div className="p-5 flex flex-col flex-1">
                  {/* Category Tag */}
                  <div
                    className="text-xs font-bold uppercase tracking-wider mb-2"
                    style={{ color: i % 2 === 0 ? '#2563eb' : (article.tagColor || '#ea580c') }}
                  >
                    {article.tag || 'VISA GUIDE'}
                  </div>

                  {/* Title */}
                  <h3
                    className="text-lg font-black uppercase tracking-tight mb-2.5 transition-colors line-clamp-2"
                    style={{ color: i % 2 === 0 ? '#ea580c' : '#0A1628' }}
                  >
                    {article.title}
                  </h3>

                  {/* Excerpt */}
                  <p className="text-sm text-slate-500 leading-relaxed line-clamp-3 mb-6 flex-1 font-normal">
                    {article.excerpt}
                  </p>

                  {/* Bottom Meta & Read Action */}
                  <div className="flex items-center justify-between pt-4 mt-auto border-t border-slate-100/90 text-xs">
                    <div className="flex items-center gap-3 sm:gap-4 text-slate-500 font-medium">
                      <span className="flex items-center gap-1.5">
                        <Calendar size={14} className="text-orange-400" />
                        {article.date}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Clock size={14} className="text-orange-400" />
                        {article.readTime}
                      </span>
                    </div>

                    <span className="flex items-center gap-1 font-bold text-sm text-orange-500 group-hover:translate-x-1 transition-transform">
                      Read &rarr;
                    </span>
                  </div>
                </div>
              </a>
                )
              })
            })()}
          </div>
        )}
      </section>

      {/* <section className="container mx-auto mt-4 max-w-5xl px-4 pb-16">
        <div className="flex flex-col items-center gap-3 text-center">
          <p className="text-sm text-slate-500">Need help right now?</p>
          <div className="flex flex-wrap justify-center gap-3">
            <button type="button" onClick={openConsultation}
              className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-6 py-3 text-sm font-bold text-white shadow-[0_8px_24px_rgba(249,115,22,0.3)] transition hover:bg-orange-600">
              Book a consultation <ArrowRight className="h-4 w-4" />
            </button>
            <button type="button" onClick={() => navigateTo('contact')}
              className="rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-bold text-slate-700 transition hover:border-orange-300">
              Contact us
            </button>
          </div>
        </div>
      </section> */}

      <Footer />
    </div>
  )
}
