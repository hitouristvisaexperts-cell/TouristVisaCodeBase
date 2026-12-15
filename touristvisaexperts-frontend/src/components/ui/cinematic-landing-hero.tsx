"use client";

import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { ShieldCheck, FileText, Plane, Headphones, ArrowRight, CheckCircle2, Landmark } from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { cn } from "@/lib/utils";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const INJECTED_STYLES = `
  .gsap-reveal { visibility: hidden; }

  .film-grain {
    position: absolute; inset: 0; width: 100%; height: 100%;
    pointer-events: none; z-index: 50; opacity: 0.05; mix-blend-mode: overlay;
    background: url('data:image/svg+xml;utf8,<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"><filter id="noiseFilter"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" stitchTiles="stitch"/></filter><rect width="100%" height="100%" filter="url(%23noiseFilter)"/></svg>');
  }

  .bg-grid-theme {
    background-size: 60px 60px;
    background-image:
      linear-gradient(to right, rgba(10,22,40,0.06) 1px, transparent 1px),
      linear-gradient(to bottom, rgba(10,22,40,0.06) 1px, transparent 1px);
    mask-image: radial-gradient(ellipse at center, black 0%, transparent 70%);
    -webkit-mask-image: radial-gradient(ellipse at center, black 0%, transparent 70%);
  }

  /* Hero text effects — dark on light background */
  .text-3d-matte {
    color: #0A1628;
    text-shadow:
      0 10px 30px rgba(10,22,40,0.20),
      0 2px 4px rgba(10,22,40,0.10);
  }

  .text-silver-matte {
    background: linear-gradient(180deg, #0A1628 0%, rgba(10,22,40,0.4) 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    transform: translateZ(0);
    filter:
      drop-shadow(0px 10px 20px rgba(10,22,40,0.15))
      drop-shadow(0px 2px 4px rgba(10,22,40,0.10));
  }

  /* Inside the dark card — white/silver text */
  .text-card-silver-matte {
    background: linear-gradient(180deg, #FFFFFF 0%, #A1A1AA 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    transform: translateZ(0);
    filter:
      drop-shadow(0px 12px 24px rgba(0,0,0,0.8))
      drop-shadow(0px 4px 8px rgba(0,0,0,0.6));
  }

  /* Deep navy card */
  .premium-depth-card {
    background: linear-gradient(145deg, #0f2a6e 0%, #060d1a 100%);
    box-shadow:
      0 40px 100px -20px rgba(0,0,0,0.9),
      0 20px 40px -20px rgba(0,0,0,0.8),
      inset 0 1px 2px rgba(255,255,255,0.2),
      inset 0 -2px 4px rgba(0,0,0,0.8);
    border: 1px solid rgba(255,255,255,0.04);
    position: relative;
  }

  .card-sheen {
    position: absolute; inset: 0; border-radius: inherit; pointer-events: none; z-index: 50;
    background: radial-gradient(800px circle at var(--mouse-x, 50%) var(--mouse-y, 50%), rgba(255,255,255,0.06) 0%, transparent 40%);
    mix-blend-mode: screen; transition: opacity 0.3s ease;
  }

  /* iPhone hardware */
  .iphone-bezel {
    background-color: #111;
    box-shadow:
      inset 0 0 0 2px #52525B,
      inset 0 0 0 7px #000,
      0 40px 80px -15px rgba(0,0,0,0.9),
      0 15px 25px -5px rgba(0,0,0,0.7);
    transform-style: preserve-3d;
  }

  .hardware-btn {
    background: linear-gradient(90deg, #404040 0%, #171717 100%);
    box-shadow:
      -2px 0 5px rgba(0,0,0,0.8),
      inset -1px 0 1px rgba(255,255,255,0.15),
      inset 1px 0 2px rgba(0,0,0,0.8);
    border-left: 1px solid rgba(255,255,255,0.05);
  }

  .screen-glare {
    background: linear-gradient(110deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0) 45%);
  }

  .widget-depth {
    background: linear-gradient(180deg, rgba(255,255,255,0.04) 0%, rgba(255,255,255,0.01) 100%);
    box-shadow:
      0 10px 20px rgba(0,0,0,0.3),
      inset 0 1px 1px rgba(255,255,255,0.05),
      inset 0 -1px 1px rgba(0,0,0,0.5);
    border: 1px solid rgba(255,255,255,0.03);
  }

  .floating-ui-badge {
    background: linear-gradient(135deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.01) 100%);
    backdrop-filter: blur(24px);
    -webkit-backdrop-filter: blur(24px);
    box-shadow:
      0 0 0 1px rgba(255,255,255,0.1),
      0 25px 50px -12px rgba(0,0,0,0.8),
      inset 0 1px 1px rgba(255,255,255,0.2),
      inset 0 -1px 1px rgba(0,0,0,0.5);
  }

  /* Tactile CTA buttons */
  .btn-modern-light, .btn-modern-dark {
    transition: all 0.4s cubic-bezier(0.25, 1, 0.5, 1);
  }
  .btn-modern-light {
    background: linear-gradient(180deg, #FFFFFF 0%, #F1F5F9 100%);
    color: #0F172A;
    box-shadow: 0 0 0 1px rgba(0,0,0,0.05), 0 2px 4px rgba(0,0,0,0.1), 0 12px 24px -4px rgba(0,0,0,0.3), inset 0 1px 1px rgba(255,255,255,1), inset 0 -3px 6px rgba(0,0,0,0.06);
  }
  .btn-modern-light:hover {
    transform: translateY(-3px);
    box-shadow: 0 0 0 1px rgba(0,0,0,0.05), 0 6px 12px -2px rgba(0,0,0,0.15), 0 20px 32px -6px rgba(0,0,0,0.4), inset 0 1px 1px rgba(255,255,255,1), inset 0 -3px 6px rgba(0,0,0,0.06);
  }
  .btn-modern-light:active {
    transform: translateY(1px);
    background: linear-gradient(180deg, #F1F5F9 0%, #E2E8F0 100%);
    box-shadow: 0 0 0 1px rgba(0,0,0,0.1), 0 1px 2px rgba(0,0,0,0.1), inset 0 3px 6px rgba(0,0,0,0.1), inset 0 0 0 1px rgba(0,0,0,0.02);
  }
  .btn-modern-dark {
    background: linear-gradient(180deg, #1D4ED8 0%, #1E3A8A 100%);
    color: #FFFFFF;
    box-shadow: 0 0 0 1px rgba(255,255,255,0.1), 0 2px 4px rgba(0,0,0,0.6), 0 12px 24px -4px rgba(29,78,216,0.5), inset 0 1px 1px rgba(255,255,255,0.15), inset 0 -3px 6px rgba(0,0,0,0.4);
  }
  .btn-modern-dark:hover {
    transform: translateY(-3px);
    background: linear-gradient(180deg, #2563EB 0%, #1D4ED8 100%);
    box-shadow: 0 0 0 1px rgba(255,255,255,0.15), 0 6px 12px -2px rgba(0,0,0,0.4), 0 20px 32px -6px rgba(29,78,216,0.6), inset 0 1px 1px rgba(255,255,255,0.2), inset 0 -3px 6px rgba(0,0,0,0.4);
  }
  .btn-modern-dark:active {
    transform: translateY(1px);
    background: #1E3A8A;
    box-shadow: 0 0 0 1px rgba(255,255,255,0.05), inset 0 3px 8px rgba(0,0,0,0.9), inset 0 0 0 1px rgba(0,0,0,0.5);
  }

  .progress-ring {
    transform: rotate(-90deg);
    transform-origin: center;
    stroke-dasharray: 402;
    stroke-dashoffset: 402;
    stroke-linecap: round;
  }
`;

export interface CinematicHeroProps extends React.HTMLAttributes<HTMLDivElement> {
  brandName?: string;
  tagline1?: string;
  tagline2?: string;
  cardHeading?: string;
  cardDescription?: React.ReactNode;
  metricValue?: number;
  metricLabel?: string;
  ctaHeading?: string;
  ctaDescription?: string;
  onCheckVisa?: () => void;
  onBookConsultation?: () => void;
}

export function CinematicHero({
  brandName = "VisaExpert",
  tagline1 = "Your visa journey,",
  tagline2 = "handled with care.",
  cardHeading = "Visa approvals, redefined.",
  cardDescription = (
    <>
      <span className="text-white font-semibold">Tourist Visa Experts</span>{" "}
      provides end-to-end visa assistance — from document review and flight
      reservations to embassy submission, with a high success rate and a
      commitment to transparency.
    </>
  ),
  metricValue = 2450,
  metricLabel = "Visas Approved",
  ctaHeading = "Ready to travel?",
  ctaDescription = "Join thousands of Indian travelers who've simplified their visa journey with expert guidance from application to approval.",
  onCheckVisa,
  onBookConsultation,
  className,
  ...props
}: CinematicHeroProps) {

  const containerRef = useRef<HTMLDivElement>(null);
  const mainCardRef = useRef<HTMLDivElement>(null);
  const mockupRef = useRef<HTMLDivElement>(null);
  const requestRef = useRef<number>(0);
  const [inView, setInView] = useState(false);
  const [stage, setStage] = useState(0);

  // Trigger animated phone stages when scrolled into view
  useEffect(() => {
    const el = mainCardRef.current;
    if (!el || typeof IntersectionObserver === "undefined") { setInView(true); return; }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
        } else {
          setInView(false);
          setStage(0);
        }
      },
      { threshold: 0.25 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!inView) return;
    const id = window.setInterval(() => {
      setStage((s) => (s + 1) % 4);
    }, 2000);
    return () => window.clearInterval(id);
  }, [inView]);

  // Mouse parallax + card sheen
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (window.scrollY > window.innerHeight * 2) return;
      cancelAnimationFrame(requestRef.current);
      requestRef.current = requestAnimationFrame(() => {
        if (mainCardRef.current && mockupRef.current) {
          const rect = mainCardRef.current.getBoundingClientRect();
          mainCardRef.current.style.setProperty("--mouse-x", `${e.clientX - rect.left}px`);
          mainCardRef.current.style.setProperty("--mouse-y", `${e.clientY - rect.top}px`);
          const xVal = (e.clientX / window.innerWidth - 0.5) * 2;
          const yVal = (e.clientY / window.innerHeight - 0.5) * 2;
          gsap.to(mockupRef.current, {
            rotationY: xVal * 12,
            rotationX: -yVal * 12,
            ease: "power3.out",
            duration: 1.2,
          });
        }
      });
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      cancelAnimationFrame(requestRef.current);
    };
  }, []);

  // Client (Oct 2026): keep the opening and ending text animations, drop the scroll-pinned journey.
  // The phone card is shown in its finished state; nothing is tied to the scroll position.
  // useLayoutEffect so ctx.revert() runs before React removes DOM nodes.
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      // Opening text — plays on page load
      gsap.set(".text-track", { autoAlpha: 0, y: 60, scale: 0.85, filter: "blur(20px)", rotationX: -20 });
      gsap.set(".text-days", { autoAlpha: 1, clipPath: "inset(0 100% 0 0)" });
      gsap.timeline({ delay: 0.3 })
        .to(".text-track", { duration: 1.8, autoAlpha: 1, y: 0, scale: 1, filter: "blur(0px)", rotationX: 0, ease: "expo.out" })
        .to(".text-days", { duration: 1.4, clipPath: "inset(0 0% 0 0)", ease: "power4.inOut" }, "-=1.0");

      // Ending text — plays once when it comes into view (not scrubbed)
      gsap.fromTo(".cta-wrapper",
        { autoAlpha: 0, scale: 0.85, filter: "blur(24px)" },
        {
          autoAlpha: 1, scale: 1, filter: "blur(0px)", duration: 1.6, ease: "expo.out",
          scrollTrigger: { trigger: ".cta-wrapper", start: "top 85%", once: true }
        });
    }, containerRef);

    return () => ctx.revert();
  }, [metricValue]);

  return (
    <div
      ref={containerRef}
      className={cn(
        "relative w-full overflow-hidden bg-background text-foreground font-sans antialiased",
        className
      )}
      style={{ perspective: "1500px" }}
      {...props}
    >
      <style dangerouslySetInnerHTML={{ __html: INJECTED_STYLES }} />

      <div className="film-grain" aria-hidden="true" />

      {/* 1 — Opening text (animates in on load) */}
      <section className="relative flex min-h-[70vh] items-center justify-center pt-24 pb-16">
        <div className="bg-grid-theme absolute inset-0 z-0 pointer-events-none opacity-50" aria-hidden="true" />
        <div className="hero-text-wrapper relative z-10 flex flex-col items-center justify-center text-center w-full px-4">
          <h1 className="text-track gsap-reveal text-3d-matte text-5xl md:text-7xl lg:text-[6rem] font-bold tracking-tight mb-2">
            {tagline1}
          </h1>
          <h1 className="text-days gsap-reveal text-silver-matte text-5xl md:text-7xl lg:text-[6rem] font-extrabold tracking-tighter">
            {tagline2}
          </h1>
        </div>

      </section>

      {/* 2 — The phone card, shown complete (no scroll animation) */}
      <section className="relative z-20" style={{ perspective: "1500px" }}>
        <div
          ref={mainCardRef}
          className="main-card premium-depth-card relative overflow-hidden flex items-center justify-center w-full lg:min-h-[820px]"
        >
          <div className="card-sheen" aria-hidden="true" />

          <div className="relative w-full max-w-7xl mx-auto px-4 lg:px-12 flex flex-col gap-6 lg:grid lg:grid-cols-3 items-center lg:gap-8 z-10 py-14 lg:py-10">

            {/* Brand name — top on mobile, right on desktop */}
            <div className="card-right-text order-1 lg:order-3 flex justify-center lg:justify-end z-20 w-full lg:pl-8">
              <h2 className="text-4xl sm:text-5xl md:text-6xl lg:text-[4rem] xl:text-[4.75rem] font-black uppercase tracking-tighter text-card-silver-matte text-center lg:text-right">
                {brandName}
              </h2>
            </div>

            {/* iPhone mockup — center on mobile, center on desktop */}
            <div className="mockup-scroll-wrapper order-2 lg:order-2 relative w-full h-[380px] lg:h-[600px] flex items-center justify-center z-10" style={{ perspective: "1000px" }}>
              <div className="relative w-full h-full flex items-center justify-center transform scale-[0.65] md:scale-85 lg:scale-100">

                <div
                  ref={mockupRef}
                  className="relative w-[280px] h-[580px] rounded-[3rem] iphone-bezel flex flex-col will-change-transform"
                  style={{ transformStyle: "preserve-3d" }}
                >
                  {/* Hardware buttons */}
                  <div className="absolute top-[120px] -left-[3px] w-[3px] h-[25px] hardware-btn rounded-l-md z-0" aria-hidden="true" />
                  <div className="absolute top-[160px] -left-[3px] w-[3px] h-[45px] hardware-btn rounded-l-md z-0" aria-hidden="true" />
                  <div className="absolute top-[220px] -left-[3px] w-[3px] h-[45px] hardware-btn rounded-l-md z-0" aria-hidden="true" />
                  <div className="absolute top-[170px] -right-[3px] w-[3px] h-[70px] hardware-btn rounded-r-md z-0" style={{ transform: "scaleX(-1)" }} aria-hidden="true" />

                  {/* Screen */}
                  <div className="absolute inset-[7px] bg-[#050914] rounded-[2.5rem] overflow-hidden shadow-[inset_0_0_15px_rgba(0,0,0,1)] text-white z-10">
                    <div className="absolute inset-0 screen-glare z-40 pointer-events-none" aria-hidden="true" />

                    {/* Dynamic Island */}
                    <div className="absolute top-[5px] left-1/2 -translate-x-1/2 w-[100px] h-[28px] bg-black rounded-full z-50 flex items-center justify-end px-3 shadow-[inset_0_-1px_2px_rgba(255,255,255,0.1)]">
                      <div className="w-1.5 h-1.5 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.8)] animate-pulse" />
                    </div>

                    {/* App UI — Visa tracker */}
                    <div className="relative w-full h-full pt-12 px-5 pb-8 flex flex-col">

                      {/* Header */}
                      <div className="phone-widget flex items-center justify-between mb-6 relative">
                        <span className="w-8" />
                        <span className="text-base font-bold tracking-tight text-white drop-shadow-md">Visa Application</span>
                        <div className="w-8 h-8 rounded-full bg-white/5 text-neutral-200 flex items-center justify-center border border-white/10 shadow-lg shadow-black/50">
                          <ArrowRight className="w-3.5 h-3.5" />
                        </div>
                      </div>

                      {/* Progress ring — animated rotating & filling stage ring */}
                      <div className="phone-widget relative w-40 h-40 mx-auto flex items-center justify-center mb-6 drop-shadow-[0_15px_25px_rgba(0,0,0,0.8)]">
                        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 160 160" aria-hidden="true">
                          <circle cx="80" cy="80" r="58" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="10" />
                          <circle
                            cx="80"
                            cy="80"
                            r="58"
                            fill="none"
                            stroke="#F59E0B"
                            strokeWidth="10"
                            strokeDasharray="364"
                            strokeDashoffset={[255, 160, 70, 0][stage]}
                            strokeLinecap="round"
                            className="transition-all duration-700 ease-out"
                            style={{
                              transformOrigin: "80px 80px",
                              animation: stage < 3 ? "spin 2.4s linear infinite" : "none",
                            }}
                          />
                        </svg>
                        <div className="text-center z-10 flex flex-col items-center justify-center transition-all duration-500">
                          {stage === 0 ? (
                            <FileText className="w-10 h-10 text-white/95 transition-transform duration-500 scale-100" strokeWidth={1.7} />
                          ) : stage === 1 ? (
                            <Landmark className="w-10 h-10 text-amber-300 transition-transform duration-500 scale-105" strokeWidth={1.7} />
                          ) : (
                            <ShieldCheck className="w-10 h-10 text-emerald-300 transition-transform duration-500 scale-105" strokeWidth={1.7} />
                          )}
                        </div>
                      </div>

                      {/* Status widgets */}
                      <div className="space-y-2.5">
                        {[
                          { label: "Application Review", doneAt: 1, activeAt: 0, activeLabel: "Pending", barW: "w-1/2" },
                          { label: "Embassy Submission", doneAt: 2, activeAt: 1, activeLabel: "In Progress", barW: "w-2/3" },
                          { label: "Documents Verified", doneAt: 3, activeAt: 2, activeLabel: "In Progress", barW: "w-3/4" },
                        ].map((row) => {
                          const isDone = stage >= row.doneAt;
                          const isActive = stage === row.activeAt;
                          return (
                            <div key={row.label} className="phone-widget widget-depth rounded-2xl px-3 py-2.5 flex items-center transition-all duration-500">
                              <div className={`w-7 h-7 rounded-full flex items-center justify-center mr-2.5 border shrink-0 transition-colors duration-500 ${isDone
                                ? "bg-emerald-500/15 border-emerald-400/30"
                                : isActive
                                  ? "bg-sky-500/15 border-sky-400/40"
                                  : "bg-white/5 border-white/10"
                                }`}>
                                {isDone ? (
                                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                                ) : isActive ? (
                                  <span className="w-3 h-3 rounded-full border-2 border-sky-400 border-t-transparent animate-spin" />
                                ) : (
                                  <span className="w-2.5 h-2.5 rounded-full border border-white/25" />
                                )}
                              </div>
                              <div className="flex-1 min-w-0 mr-2">
                                <span className={`text-[11px] font-semibold block truncate transition-colors duration-300 ${isDone || isActive ? "text-white" : "text-white/50"}`}>
                                  {row.label}
                                </span>
                                {isActive && (
                                  <div className="mt-1 h-1 w-14 rounded-full bg-white/15 overflow-hidden">
                                    <div className={`h-full rounded-full bg-sky-400 transition-all duration-700 ${row.barW}`} />
                                  </div>
                                )}
                              </div>
                              {isDone ? (
                                <>
                                  <span className="text-[9px] text-emerald-400 font-bold uppercase tracking-wide mr-1.5">Done</span>
                                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                                </>
                              ) : isActive ? (
                                <span className="text-[8px] text-sky-400 font-bold uppercase tracking-wide shrink-0">{row.activeLabel}</span>
                              ) : null}
                            </div>
                          );
                        })}
                      </div>

                      <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-[120px] h-[4px] bg-white/20 rounded-full shadow-[0_1px_2px_rgba(0,0,0,0.5)]" />
                    </div>
                  </div>
                </div>

                {/* Floating badge — Visa Application */}
                <div className="floating-badge absolute flex top-6 lg:top-10 left-[-15px] lg:left-[-90px] floating-ui-badge rounded-xl lg:rounded-2xl p-3 lg:p-4 items-center gap-3 lg:gap-4 z-30">
                  <div className="w-8 h-8 lg:w-10 lg:h-10 rounded-full bg-gradient-to-b from-blue-500/20 to-blue-900/10 flex items-center justify-center border border-blue-400/30 shadow-inner">
                    <Plane className="w-4 h-4 lg:w-5 lg:h-5 text-white drop-shadow-lg" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-white text-xs lg:text-sm font-bold tracking-tight">Visa Application!</p>
                    <p className="text-blue-200/70 text-[10px] lg:text-xs font-medium">Start your journey</p>
                  </div>
                </div>

              </div>
            </div>

            {/* Card description — bottom on mobile, left on desktop */}
            <div className="card-left-text order-3 lg:order-1 flex flex-col justify-center text-center lg:text-left z-20 w-full lg:max-w-none px-4 lg:px-0">
              <h3 className="text-white text-2xl md:text-3xl lg:text-4xl font-bold mb-0 lg:mb-5 tracking-tight">
                {cardHeading}
              </h3>
              <p className="hidden md:block text-blue-100/70 text-sm md:text-base lg:text-lg font-normal leading-relaxed mx-auto lg:mx-0 max-w-sm lg:max-w-none">
                {cardDescription}
              </p>
              <div className="mt-6 grid grid-cols-4 gap-3 text-center">
                {[
                  { Icon: ShieldCheck, label: "Expert Guidance" },
                  { Icon: FileText, label: "Document Support" },
                  { Icon: Plane, label: "Travel Planning" },
                  { Icon: Headphones, label: "Dedicated Assistance" },
                ].map(({ Icon, label }) => (
                  <div key={label} className="flex flex-col items-center gap-1.5 text-white/85">
                    <Icon className="w-5 h-5 text-blue-200/90" strokeWidth={1.8} />
                    <span className="text-[11px] font-medium leading-tight text-blue-100/80">{label}</span>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 3 — Ending text (animates in once when reached) */}
      <section className="relative flex items-center justify-center px-4 py-12 md:py-16">
        <div className="cta-wrapper relative z-10 flex flex-col items-center justify-center text-center w-full gsap-reveal">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-muted-foreground mb-4">
            Start your journey
          </p>
          <h2 className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6 tracking-tight text-silver-matte">
            {ctaHeading}
          </h2>
          <p className="text-muted-foreground text-lg md:text-xl mb-12 max-w-xl mx-auto font-light leading-relaxed">
            {ctaDescription}
          </p>
          <div className="flex flex-col sm:flex-row gap-6">
            {/* Check Visa Requirements — only shown when a handler is provided */}
            {onCheckVisa && <button
              onClick={onCheckVisa}
              className="btn-modern-light flex items-center justify-center gap-3 px-8 py-4 rounded-[1.25rem] group focus:outline-none focus:ring-2 focus:ring-orange-400 focus:ring-offset-2"
            >
              <svg className="w-5 h-5 transition-transform group-hover:scale-105" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="12" cy="12" r="10" />
                <line x1="2" y1="12" x2="22" y2="12" />
                <path d="M12 2a15.3 15.3 0 010 20M12 2a15.3 15.3 0 000 20" />
              </svg>
              <div className="text-left">
                <div className="text-[10px] font-bold tracking-wider text-neutral-500 uppercase mb-[-2px]">Find out if you need a</div>
                <div className="text-xl font-bold leading-none tracking-tight">Check Visa</div>
              </div>
            </button>}

            {/* Book Consultation */}
            <Link
              to="/visa-assistance"
              className="btn-modern-dark flex items-center justify-center gap-3 px-8 py-4 rounded-[1.25rem] group focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-background"
            >
              <svg className="w-5 h-5 transition-transform group-hover:scale-105" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
              <div className="text-left">
                <div className="text-[10px] font-bold tracking-wider text-neutral-400 uppercase mb-[-2px]">Start your</div>
                <div className="text-xl font-bold leading-none tracking-tight">Visa Application</div>
              </div>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
