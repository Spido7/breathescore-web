'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { motion } from 'framer-motion';
import { Satellite, TrendingUp, Crosshair, ArrowRight, Activity, ExternalLink, ChevronRight, Wind } from 'lucide-react';

const DataOrb3D = dynamic(() => import('@/components/DataOrb3D'), { ssr: false });

/* ─── Ticker data ─────────────────────────────────────────────────────────── */
const TICKER_ITEMS = [
  { label: 'NO₂ μmol/m²', value: '87.34', coords: '19.0821°N 72.8416°E' },
  { label: 'NO₂ μmol/m²', value: '102.18', coords: '19.0753°N 72.8553°E' },
  { label: 'NO₂ μmol/m²', value: '64.92', coords: '19.0912°N 72.8301°E' },
  { label: 'NO₂ μmol/m²', value: '129.47', coords: '19.0677°N 72.8612°E' },
  { label: 'NO₂ μmol/m²', value: '55.03', coords: '19.0988°N 72.8204°E' },
  { label: 'NO₂ μmol/m²', value: '143.81', coords: '19.0601°N 72.8701°E' },
  { label: 'NO₂ μmol/m²', value: '78.66', coords: '19.1034°N 72.8155°E' },
  { label: 'NO₂ μmol/m²', value: '98.22', coords: '19.0845°N 72.8488°E' },
];

/* ─── Feature cards data ─────────────────────────────────────────────────── */
const FEATURES = [
  {
    icon: Satellite,
    title: 'Orbital Precision',
    tag: 'Sentinel-5P',
    desc: 'Daily tropospheric NO₂ column measurements from ESA\'s TROPOMI instrument at 7×5.5 km nadir resolution, fused with building-level footprints.',
    stat: '7km',
    statLabel: 'Spatial Resolution',
  },
  {
    icon: TrendingUp,
    title: 'Algorithmic Valuation',
    tag: 'Regression Engine',
    desc: 'Multi-variate OLS regression correlates long-term NO₂ exposure with ₹/sqft price variance — isolating air quality as an independent price driver.',
    stat: '−12.4%',
    statLabel: 'Avg. Price Delta / AQI tier',
  },
  {
    icon: Crosshair,
    title: 'Micro-Targeting',
    tag: '1km Index',
    desc: 'Building footprints spatially joined to a 1km hexagonal grid, enabling block-level exposure scoring and hyper-local valuation deltas.',
    stat: '1km²',
    statLabel: 'Index Cell Size',
  },
];

/* ─── Animation variants ─────────────────────────────────────────────────── */
const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: (i: number) => ({ opacity: 1, y: 0, transition: { duration: 0.6, delay: i * 0.12, ease: [0.16, 1, 0.3, 1] as const } }),
};

/* ─── Nav ─────────────────────────────────────────────────────────────────── */
function Nav() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', fn, { passive: true });
    return () => window.removeEventListener('scroll', fn);
  }, []);

  return (
    <header
      className="fixed top-0 inset-x-0 z-50 transition-all duration-300"
      style={{
        background: scrolled ? 'rgba(5,5,5,0.85)' : 'rgba(5,5,5,0.4)',
        backdropFilter: 'blur(20px)',
        borderBottom: scrolled ? '1px solid rgba(255,255,255,0.06)' : '1px solid transparent',
      }}
    >
      <nav className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 group" aria-label="BreatheScore home">
          <span
            className="flex items-center justify-center w-8 h-8 rounded-lg"
            style={{ background: '#00ffcc18', border: '1px solid #00ffcc33' }}
          >
            <Wind className="w-4 h-4" style={{ color: '#00ffcc' }} />
          </span>
          <span className="text-white font-bold text-lg tracking-tight" style={{ fontFamily: 'Outfit, sans-serif' }}>
            Breathe<span style={{ color: '#00ffcc' }}>Score</span>
          </span>
        </Link>

        {/* Links */}
        <div className="hidden md:flex items-center gap-8">
          {['Features', 'Methodology', 'API Docs'].map((l) => (
            <a key={l} href="#" className="text-sm text-slate-400 hover:text-white transition-colors font-medium">{l}</a>
          ))}
        </div>

        {/* CTA */}
        <Link
          href="/map"
          id="nav-launch-cta"
          className="hidden md:flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-black transition-all hover:scale-105 active:scale-95"
          style={{ background: 'linear-gradient(135deg, #00ffcc, #00d4aa)', boxShadow: '0 0 20px #00ffcc33' }}
        >
          Launch Platform
          <ChevronRight className="w-3.5 h-3.5" />
        </Link>
      </nav>
    </header>
  );
}

/* ─── Hero ────────────────────────────────────────────────────────────────── */
function Hero() {
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 768px)');
    setIsMobile(mq.matches);
    const fn = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    mq.addEventListener('change', fn);
    return () => mq.removeEventListener('change', fn);
  }, []);

  return (
    <section className="relative min-h-screen flex items-center pt-16 overflow-hidden">
      {/* Background radial glow */}
      <div className="absolute inset-0 pointer-events-none" style={{
        background: 'radial-gradient(ellipse 80% 60% at 70% 50%, #00ffcc08 0%, transparent 70%), radial-gradient(ellipse 50% 50% at 20% 50%, #00aaff06 0%, transparent 60%)',
      }} />
      {/* Grid texture */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.025]"
        style={{ backgroundImage: 'linear-gradient(#00ffcc 1px, transparent 1px), linear-gradient(90deg, #00ffcc 1px, transparent 1px)', backgroundSize: '48px 48px' }} />

      <div className="max-w-7xl mx-auto px-6 w-full grid md:grid-cols-2 gap-12 items-center py-20">
        {/* Left */}
        <div className="relative z-10">
          {/* Badge */}
          <motion.div variants={fadeUp} custom={0} initial="hidden" animate="show"
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold mb-8"
            style={{ background: '#00ffcc0f', border: '1px solid #00ffcc22', color: '#00ffcc' }}>
            <span className="bs-status-dot" style={{ width: 6, height: 6 }} />
            Live Sentinel-5P Feed · Mumbai Metro Region
          </motion.div>

          {/* Headline */}
          <motion.h1 variants={fadeUp} custom={1} initial="hidden" animate="show"
            className="text-5xl md:text-6xl font-black leading-[1.05] tracking-tight text-white mb-6"
            style={{ fontFamily: 'Outfit, sans-serif' }}>
            Spatial Telemetry<br />
            for{' '}
            <span style={{ background: 'linear-gradient(90deg,#00ffcc,#00aaff)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              Real Estate
            </span>
            <br />Valuation
          </motion.h1>

          {/* Sub */}
          <motion.p variants={fadeUp} custom={2} initial="hidden" animate="show"
            className="text-slate-400 text-lg leading-relaxed mb-10 max-w-lg">
            BreatheScore ingests ESA Sentinel-5P tropospheric NO₂ orbital passes and fuses them with building-level footprints to model air quality's quantifiable impact on ₹/sqft valuations.
          </motion.p>

          {/* CTAs */}
          <motion.div variants={fadeUp} custom={3} initial="hidden" animate="show" className="flex flex-wrap gap-4">
            <Link
              href="/map"
              id="hero-explore-cta"
              className="flex items-center gap-2.5 px-6 py-3.5 rounded-xl text-sm font-bold text-black transition-all hover:scale-105 active:scale-95"
              style={{ background: 'linear-gradient(135deg,#00ffcc,#00d4aa)', boxShadow: '0 0 32px #00ffcc44' }}>
              Explore Live Data
              <ArrowRight className="w-4 h-4" />
            </Link>
            <button
              id="hero-methodology-btn"
              className="flex items-center gap-2 px-6 py-3.5 rounded-xl text-sm font-semibold text-slate-300 hover:text-white transition-all"
              style={{ border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.04)' }}>
              View Methodology
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
          </motion.div>

          {/* Stats row */}
          <motion.div variants={fadeUp} custom={4} initial="hidden" animate="show"
            className="flex gap-8 mt-12 pt-8" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
            {[['48h', 'Revisit Cadence'], ['12k+', 'Buildings Indexed'], ['99.1%', 'Data Uptime']].map(([v, l]) => (
              <div key={l}>
                <div className="text-2xl font-black text-white" style={{ fontFamily: 'Outfit, sans-serif', color: '#00ffcc' }}>{v}</div>
                <div className="text-xs text-slate-500 mt-0.5">{l}</div>
              </div>
            ))}
          </motion.div>
        </div>

        {/* Right — 3D Canvas */}
        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="relative h-[480px] md:h-[560px]">
          {/* Glow behind canvas */}
          <div className="absolute inset-0 rounded-3xl pointer-events-none"
            style={{ background: 'radial-gradient(ellipse at center, #00ffcc12 0%, transparent 70%)' }} />
          <div className="w-full h-full" style={{ borderRadius: 24, overflow: 'hidden' }}>
            <DataOrb3D isMobile={isMobile} />
          </div>
          {/* HUD overlays */}
          <div className="absolute top-5 left-5 px-3 py-2 rounded-lg text-xs font-mono"
            style={{ background: 'rgba(0,255,204,0.08)', border: '1px solid #00ffcc22', color: '#00ffcc' }}>
            <Activity className="inline w-3 h-3 mr-1.5" />SENTINEL-5P · LIVE
          </div>
          <div className="absolute bottom-5 right-5 px-3 py-2 rounded-lg text-xs font-mono text-slate-400"
            style={{ background: 'rgba(5,5,5,0.7)', border: '1px solid rgba(255,255,255,0.08)' }}>
            19.0821°N · 72.8416°E
          </div>
        </motion.div>
      </div>
    </section>
  );
}

/* ─── Feature Cards ───────────────────────────────────────────────────────── */
function Features() {
  return (
    <section id="features" className="py-28 relative">
      <div className="absolute inset-0 pointer-events-none"
        style={{ background: 'radial-gradient(ellipse 70% 50% at 50% 0%, #00ffcc06 0%, transparent 60%)' }} />
      <div className="max-w-7xl mx-auto px-6">
        {/* Header */}
        <motion.div className="text-center mb-16"
          initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }} transition={{ duration: 0.6 }}>
          <p className="text-xs font-bold uppercase tracking-[0.2em] mb-4" style={{ color: '#00ffcc' }}>Why BreatheScore</p>
          <h2 className="text-4xl md:text-5xl font-black text-white" style={{ fontFamily: 'Outfit, sans-serif' }}>
            Telemetry-grade<br />spatial intelligence
          </h2>
        </motion.div>

        {/* Cards grid */}
        <div className="grid md:grid-cols-3 gap-6">
          {FEATURES.map((f, i) => (
            <motion.div
              key={f.title}
              custom={i} variants={fadeUp} initial="hidden" whileInView="show"
              viewport={{ once: true }}
              whileHover={{ y: -6, rotateX: 2, rotateY: -2 }}
              className="bs-glass bs-card-accent rounded-2xl p-7 cursor-default"
              style={{ transformStyle: 'preserve-3d', boxShadow: '0 0 0 1px rgba(0,255,204,0.06), 0 20px 60px rgba(0,0,0,0.4)' }}>
              {/* Icon */}
              <div className="flex items-center justify-between mb-6">
                <div className="p-2.5 rounded-xl" style={{ background: '#00ffcc0f', border: '1px solid #00ffcc22' }}>
                  <f.icon className="w-5 h-5" style={{ color: '#00ffcc' }} />
                </div>
                <span className="text-xs font-mono px-2 py-1 rounded-md text-slate-500"
                  style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)' }}>
                  {f.tag}
                </span>
              </div>
              <h3 className="text-xl font-bold text-white mb-3" style={{ fontFamily: 'Outfit, sans-serif' }}>{f.title}</h3>
              <p className="text-slate-400 text-sm leading-relaxed mb-6">{f.desc}</p>
              {/* Stat */}
              <div className="pt-5" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                <div className="text-3xl font-black" style={{ fontFamily: 'Outfit, sans-serif', color: '#00ffcc' }}>{f.stat}</div>
                <div className="text-xs text-slate-500 mt-1">{f.statLabel}</div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── Telemetry Ticker Banner ─────────────────────────────────────────────── */
function TelemetryBanner() {
  const doubled = [...TICKER_ITEMS, ...TICKER_ITEMS]; // duplicate for seamless loop

  return (
    <section className="py-24">
      <div className="max-w-7xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }} transition={{ duration: 0.7 }}
          className="relative rounded-3xl overflow-hidden bs-scanline"
          style={{
            background: 'rgba(0,255,204,0.025)',
            border: '1px solid rgba(0,255,204,0.12)',
            boxShadow: '0 0 80px #00ffcc0a, inset 0 0 60px rgba(0,0,0,0.4)',
          }}>

          {/* Top bar */}
          <div className="flex items-center justify-between px-8 py-5"
            style={{ borderBottom: '1px solid rgba(0,255,204,0.1)' }}>
            <div className="flex items-center gap-3">
              <span className="bs-status-dot" />
              <span className="text-xs font-mono font-bold" style={{ color: '#00ffcc' }}>
                BREATHESCORE · LIVE TELEMETRY STREAM
              </span>
            </div>
            <span className="text-xs font-mono text-slate-500">ORBIT 31,204 · T+00:14:22</span>
          </div>

          {/* Scrolling ticker */}
          <div className="overflow-hidden py-6" style={{ maskImage: 'linear-gradient(90deg, transparent 0%, black 8%, black 92%, transparent 100%)' }}>
            <div className="bs-ticker-track">
              {doubled.map((item, i) => (
                <div key={i} className="flex items-center gap-3 px-8 shrink-0">
                  <div className="text-center">
                    <div className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">{item.label}</div>
                    <div className="text-xl font-black font-mono" style={{ color: '#00ffcc' }}>{item.value}</div>
                    <div className="text-[10px] font-mono text-slate-500">{item.coords}</div>
                  </div>
                  <div className="w-px h-12 mx-4" style={{ background: 'rgba(0,255,204,0.15)' }} />
                </div>
              ))}
            </div>
          </div>

          {/* CTA */}
          <div className="px-8 py-7 flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
            style={{ borderTop: '1px solid rgba(0,255,204,0.08)' }}>
            <div>
              <p className="text-white font-bold text-lg mb-1" style={{ fontFamily: 'Outfit, sans-serif' }}>
                Real data. Real buildings. Real impact.
              </p>
              <p className="text-sm text-slate-400">
                Explore the interactive dashboard to inspect per-building NO₂ exposure and price modelling.
              </p>
            </div>
            <Link
              href="/map"
              id="banner-dashboard-cta"
              className="flex items-center gap-2.5 px-6 py-3.5 rounded-xl text-sm font-bold text-black shrink-0 transition-all hover:scale-105 active:scale-95"
              style={{ background: 'linear-gradient(135deg,#00ffcc,#00d4aa)', boxShadow: '0 0 24px #00ffcc44' }}>
              Open Live Dashboard
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

/* ─── Footer ─────────────────────────────────────────────────────────────── */
function Footer() {
  return (
    <footer className="border-t py-12" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Wind className="w-4 h-4" style={{ color: '#00ffcc' }} />
              <span className="font-bold text-white" style={{ fontFamily: 'Outfit, sans-serif' }}>
                Breathe<span style={{ color: '#00ffcc' }}>Score</span>
              </span>
            </div>
            <p className="text-xs text-slate-600 max-w-xs">
              Satellite-derived air quality intelligence for urban real estate valuation.
            </p>
          </div>

          {/* Links */}
          <div className="flex flex-wrap gap-6">
            {[['API Docs', '#'], ['Methodology', '#'], ['Status', '#'], ['Contact', '#']].map(([label, href]) => (
              <a key={label} href={href} className="text-xs text-slate-500 hover:text-slate-300 transition-colors">{label}</a>
            ))}
          </div>

          {/* Status + copyright */}
          <div className="flex flex-col items-start md:items-end gap-2">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span className="bs-status-dot" style={{ width: 6, height: 6 }} />
              All systems operational
            </div>
            <p className="text-xs text-slate-600">© 2026 BreatheScore. All rights reserved.</p>
          </div>
        </div>
      </div>
    </footer>
  );
}

/* ─── Page ────────────────────────────────────────────────────────────────── */
export default function LandingPage() {
  return (
    <div style={{ background: '#050505', minHeight: '100vh' }}>
      <Nav />
      <Hero />
      <Features />
      <TelemetryBanner />
      <Footer />
    </div>
  );
}