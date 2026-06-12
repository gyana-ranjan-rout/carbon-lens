'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';

/* ═══════════════════════════════════════════
   Landing page – full-screen light-theme overlay
   that visually replaces the app-shell layout.
   ═══════════════════════════════════════════ */

/* ─── Navbar ─── */
function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handler, { passive: true });
    return () => window.removeEventListener('scroll', handler);
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled ? 'bg-white/80 backdrop-blur-xl shadow-sm' : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5" aria-label="CarbonLens home">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
            <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
              <path d="M17 8C8 10 5.9 16.17 3.82 21.34l1.89.66.95-2.3c.48.17.98.3 1.34.3C19 20 22 3 22 3c-1 2-8 2.25-13 3.25S2 11.5 2 13.5s1.75 3.75 1.75 3.75C7 8 17 8 17 8z"/>
            </svg>
          </div>
          <span className="font-display font-bold text-xl text-gray-900">CarbonLens</span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-8" aria-label="Main navigation">
          {['Features', 'How It Works', 'Impact', 'About'].map(item => (
            <a
              key={item}
              href={`#${item.toLowerCase().replace(/\s+/g, '-')}`}
              className="text-sm font-medium text-gray-600 hover:text-emerald-700 transition-colors"
            >
              {item}
            </a>
          ))}
        </nav>

        {/* CTA buttons */}
        <div className="hidden md:flex items-center gap-3">
          <Link
            href="/calculator"
            className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors px-4 py-2"
          >
            Log In
          </Link>
          <Link
            href="/log"
            className="text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 px-5 py-2.5 rounded-full transition-all hover:shadow-lg hover:shadow-emerald-200"
          >
            Get Started Free
          </Link>
        </div>

        {/* Mobile menu button */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="md:hidden p-2 text-gray-600"
          aria-label="Toggle menu"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={mobileOpen ? 'M6 18L18 6M6 6l12 12' : 'M4 6h16M4 12h16M4 18h16'} />
          </svg>
        </button>
      </div>

      {/* Mobile dropdown */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 px-6 py-4 space-y-3 animate-fade-in">
          {['Features', 'How It Works', 'Impact', 'About'].map(item => (
            <a
              key={item}
              href={`#${item.toLowerCase().replace(/\s+/g, '-')}`}
              className="block text-sm font-medium text-gray-600 py-2"
              onClick={() => setMobileOpen(false)}
            >
              {item}
            </a>
          ))}
          <Link
            href="/log"
            className="block text-center text-sm font-semibold text-white bg-emerald-600 px-5 py-2.5 rounded-full mt-3"
            onClick={() => setMobileOpen(false)}
          >
            Get Started Free
          </Link>
        </div>
      )}
    </header>
  );
}

/* ─── Animated counter ─── */
function AnimCounter({ target, suffix = '' }: { target: number; suffix?: string }) {
  const [count, setCount] = useState(0);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setStarted(true); },
      { threshold: 0.5 }
    );
    const el = document.getElementById(`counter-${target}`);
    if (el) observer.observe(el);
    return () => observer.disconnect();
  }, [target]);

  useEffect(() => {
    if (!started) return;
    const duration = 1500;
    const steps = 40;
    let step = 0;
    const timer = setInterval(() => {
      step++;
      const progress = 1 - Math.pow(1 - step / steps, 3);
      setCount(Math.round(progress * target));
      if (step >= steps) clearInterval(timer);
    }, duration / steps);
    return () => clearInterval(timer);
  }, [started, target]);

  return <span id={`counter-${target}`}>{count}{suffix}</span>;
}

/* ─── Feature Card ─── */
function FeatureCard({ icon, title, description, color, delay }: {
  icon: React.ReactNode; title: string; description: string; color: string; delay: number;
}) {
  return (
    <div
      className="group relative bg-white rounded-2xl border border-gray-100 p-6 hover:border-emerald-200 hover:shadow-lg hover:shadow-emerald-50 transition-all duration-300"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className={`w-12 h-12 rounded-xl ${color} flex items-center justify-center mb-4`}>
        {icon}
      </div>
      <h3 className="font-display text-lg font-semibold text-gray-900 mb-2">{title}</h3>
      <p className="text-sm text-gray-500 leading-relaxed">{description}</p>
      <div className="mt-4 flex items-center gap-1 text-emerald-600 text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity">
        <span>Learn more</span>
        <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </div>
    </div>
  );
}

/* ─── Step Card ─── */
function StepCard({ number, icon, title, description }: {
  number: string; icon: React.ReactNode; title: string; description: string;
}) {
  return (
    <div className="text-center group">
      <div className="relative inline-block mb-4">
        <div className="w-16 h-16 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-2xl group-hover:bg-emerald-100 group-hover:scale-110 transition-all duration-300">
          {icon}
        </div>
        <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-emerald-600 text-white text-xs font-bold flex items-center justify-center">
          {number}
        </span>
      </div>
      <h3 className="font-display text-base font-semibold text-gray-900 mb-2">{title}</h3>
      <p className="text-sm text-gray-500 leading-relaxed max-w-xs mx-auto">{description}</p>
    </div>
  );
}

/* ─── Testimonial Card ─── */
function TestimonialCard({ quote, name, role, avatar, featured }: {
  quote: string; name: string; role: string; avatar: string; featured?: boolean;
}) {
  return (
    <div
      className={`rounded-2xl p-6 transition-all duration-300 ${
        featured
          ? 'bg-emerald-700 text-white shadow-xl shadow-emerald-200 scale-[1.02]'
          : 'bg-white border border-gray-100 hover:shadow-md'
      }`}
    >
      <div className="flex mb-3 gap-1">
        {[1,2,3,4,5].map(i => (
          <svg key={i} className={`w-4 h-4 ${featured ? 'text-emerald-300' : 'text-amber-400'}`} fill="currentColor" viewBox="0 0 20 20">
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        ))}
      </div>
      <p className={`text-sm leading-relaxed mb-4 ${featured ? 'text-emerald-50' : 'text-gray-600'}`}>
        &ldquo;{quote}&rdquo;
      </p>
      <div className="flex items-center gap-3">
        <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold ${
          featured ? 'bg-emerald-600 text-emerald-100' : 'bg-emerald-100 text-emerald-700'
        }`}>
          {avatar}
        </div>
        <div>
          <p className={`text-sm font-semibold ${featured ? 'text-white' : 'text-gray-900'}`}>{name}</p>
          <p className={`text-xs ${featured ? 'text-emerald-200' : 'text-gray-400'}`}>{role}</p>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════
   Main Landing Page
   ═══════════════════════════════════════════ */
export default function LandingPage() {
  return (
    <div
      id="landing-scroll"
      className="min-h-screen bg-white text-gray-900 scroll-smooth"
    >
      {/* ─── NAVBAR ─── */}
      <Navbar />

      {/* ─── HERO SECTION ─── */}
      <section className="relative max-w-7xl mx-auto px-6 pt-12 pb-20 md:pt-20 md:pb-28" aria-label="Hero">
        <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-16">
          {/* Left content */}
          <div className="flex-1 text-center lg:text-left">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium mb-6">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              Sustainability made simple
            </div>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 leading-[1.1] mb-6">
              The definitive platform for{' '}
              <span className="italic bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
                Net Zero
              </span>{' '}
              goals.
            </h1>
            <p className="text-lg text-gray-500 max-w-lg mx-auto lg:mx-0 mb-8 leading-relaxed">
              Measure, track, and reduce your carbon footprint with actionable
              insights and beautiful, intuitive experiences.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center lg:justify-start">
              <Link
                href="/log"
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-emerald-600 text-white font-semibold text-sm hover:bg-emerald-700 hover:shadow-lg hover:shadow-emerald-200 transition-all duration-300"
              >
                Start Tracking Carbon
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" /></svg>
              </Link>
              <Link
                href="/calculator"
                className="inline-flex items-center justify-center px-7 py-3.5 rounded-full border border-gray-200 text-gray-700 font-semibold text-sm hover:border-gray-300 hover:bg-gray-50 transition-all duration-300"
              >
                Reduce & Offset
              </Link>
            </div>
          </div>

          {/* Right image */}
          <div className="flex-1 relative w-full max-w-lg lg:max-w-none">
            <div className="relative rounded-3xl overflow-hidden shadow-2xl shadow-emerald-100/50 border border-gray-100">
              <Image
                src="/hero-seedling.png"
                alt="Young seedling growing from soil, symbolizing environmental growth and sustainability"
                width={600}
                height={450}
                className="w-full h-auto object-cover"
                preload={true}
              />
            </div>
            {/* Stats overlay card */}
            <div className="absolute -bottom-6 -left-4 sm:left-6 bg-white rounded-2xl shadow-xl border border-gray-100 p-4 flex items-center gap-3 animate-float">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center">
                <svg className="w-5 h-5 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
              </div>
              <div>
                <p className="text-xs text-gray-400">CO₂ reduced</p>
                <p className="font-display text-lg font-bold text-gray-900">12.4t <span className="text-emerald-500 text-xs font-normal">↓ 23%</span></p>
              </div>
            </div>
            {/* Badge overlay */}
            <div className="absolute -top-3 -right-3 sm:right-8 bg-white rounded-xl shadow-lg border border-gray-100 px-3 py-2 flex items-center gap-2">
              <svg className="w-5 h-5 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8C8 10 5.9 16.17 3.82 21.34l1.89.66.95-2.3c.48.17.98.3 1.34.3C19 20 22 3 22 3c-1 2-8 2.25-13 3.25S2 11.5 2 13.5s1.75 3.75 1.75 3.75C7 8 17 8 17 8z" /></svg>
              <span className="text-xs font-semibold text-gray-700">Net Zero</span>
            </div>
          </div>
        </div>

        {/* Trust logos / stats bar */}
        <div className="mt-20 pt-10 border-t border-gray-100">
          <p className="text-center text-xs text-gray-400 uppercase tracking-wider mb-8 font-medium">
            Trusted by eco-conscious individuals worldwide
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { value: 15000, suffix: '+', label: 'Active Users' },
              { value: 240, suffix: 't', label: 'CO₂ Reduced' },
              { value: 50, suffix: '+', label: 'Eco Challenges' },
              { value: 98, suffix: '%', label: 'Satisfaction' },
            ].map(stat => (
              <div key={stat.label}>
                <p className="font-display text-3xl font-bold text-gray-900">
                  <AnimCounter target={stat.value} suffix={stat.suffix} />
                </p>
                <p className="text-sm text-gray-400 mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── FEATURES ─── */}
      <section id="features" className="py-20 bg-gray-50/60" aria-label="Features">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-14">
            <span className="text-xs font-semibold text-emerald-600 uppercase tracking-wider">Features</span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-gray-900 mt-3 mb-4">
              Built for impact, designed for humans.
            </h2>
            <p className="text-gray-500 text-base max-w-2xl mx-auto">
              We&apos;ve combined deep environmental science with world-class design to help you on your Net Zero path.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <FeatureCard
              icon={<svg className="w-6 h-6 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>}
              title="Precision Analytics"
              description="Real-time emissions tracking with 10+ data points and interactive charts for complete visibility."
              color="bg-emerald-50"
              delay={0}
            />
            <FeatureCard
              icon={<svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>}
              title="Goal Setting"
              description="Set your path to Net Zero with customizable milestones and eco-friendly spending targets."
              color="bg-blue-50"
              delay={100}
            />
            <FeatureCard
              icon={<svg className="w-6 h-6 text-violet-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>}
              title="Seamless Sync"
              description="Connect your daily activities to automatically track and categorize your carbon output."
              color="bg-violet-50"
              delay={200}
            />
            <FeatureCard
              icon={<svg className="w-6 h-6 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" /></svg>}
              title="Community Impact"
              description="Join eco-challenges, earn badges, and see how your collective impact changes the world."
              color="bg-amber-50"
              delay={300}
            />
          </div>
        </div>
      </section>

      {/* ─── HOW IT WORKS ─── */}
      <section id="how-it-works" className="py-20 bg-white" aria-label="How it works">
        <div className="max-w-5xl mx-auto px-6">
          <div className="text-center mb-14">
            <span className="text-xs font-semibold text-emerald-600 uppercase tracking-wider">The Process</span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-gray-900 mt-3 mb-4">
              Three simple steps to transformation.
            </h2>
          </div>

          <div className="grid sm:grid-cols-3 gap-10">
            <StepCard
              number="1"
              icon={<svg className="w-7 h-7 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" /></svg>}
              title="Log Activities"
              description="Simply record your daily activities like commuting, meals, purchases. Takes just seconds."
            />
            <StepCard
              number="2"
              icon={<svg className="w-7 h-7 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>}
              title="Gain Clarity"
              description="See real-time breakdowns, trend analytics, and personalized insights into your footprint."
            />
            <StepCard
              number="3"
              icon={<svg className="w-7 h-7 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
              title="Reduce & Offset"
              description="Follow personalized recommendations, take on eco challenges, and offset your remaining carbon."
            />
          </div>

          {/* Connector lines (decorative, desktop only) */}
          <div className="hidden sm:flex items-center justify-center mt-[-180px] mb-[120px] px-20" aria-hidden="true">
            <div className="flex-1 border-t-2 border-dashed border-emerald-200" />
            <div className="flex-1 border-t-2 border-dashed border-emerald-200" />
          </div>
        </div>
      </section>

      {/* ─── TESTIMONIALS ─── */}
      <section id="impact" className="py-20 bg-gray-50/60" aria-label="Testimonials">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col lg:flex-row items-start gap-12">
            <div className="lg:max-w-sm flex-shrink-0">
              <span className="text-xs font-semibold text-emerald-600 uppercase tracking-wider">Testimonials</span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-gray-900 mt-3 mb-4 leading-tight">
                Loved by people who care about the future.
              </h2>
              <p className="text-gray-500 text-sm leading-relaxed">
                Thousands of individuals are already making a measurable difference with CarbonLens.
              </p>
              <div className="flex items-center gap-1 mt-6">
                {[1,2,3,4,5].map(i => (
                  <div key={i} className={`w-2.5 h-2.5 rounded-full transition-all ${i === 2 ? 'bg-emerald-600 w-6' : 'bg-gray-300'}`} />
                ))}
              </div>
            </div>

            <div className="grid sm:grid-cols-3 gap-5 flex-1">
              <TestimonialCard
                quote="It's simple yet powerful. I now understand my daily emissions and have reduced my footprint by 30% in 3 months."
                name="Samantha Miles"
                role="Product Designer"
                avatar="SM"
              />
              <TestimonialCard
                quote="The insights section is incredible. It reveals patterns I never noticed and gives actionable suggestions."
                name="David Chen"
                role="Software Engineer"
                avatar="DC"
                featured
              />
              <TestimonialCard
                quote="The community challenges make sustainability fun. I've gone from skeptical to advocating for eco changes."
                name="Maya Kapoor"
                role="Marketing Lead"
                avatar="MK"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ─── CTA SECTION ─── */}
      <section className="py-20" aria-label="Call to action">
        <div className="max-w-5xl mx-auto px-6">
          <div className="relative rounded-3xl bg-gradient-to-br from-emerald-800 via-emerald-700 to-teal-700 text-white p-10 sm:p-14 text-center overflow-hidden">
            {/* Decorative circles */}
            <div className="absolute top-0 right-0 w-64 h-64 rounded-full bg-emerald-600/30 blur-3xl -translate-y-1/2 translate-x-1/3" aria-hidden="true" />
            <div className="absolute bottom-0 left-0 w-48 h-48 rounded-full bg-teal-400/20 blur-2xl translate-y-1/2 -translate-x-1/4" aria-hidden="true" />

            <div className="relative z-10">
              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold mb-4 leading-tight">
                Take control of your<br className="hidden sm:block" /> environmental legacy.
              </h2>
              <p className="text-emerald-200 text-base max-w-xl mx-auto mb-8 leading-relaxed">
                Join 15,000+ eco-conscious people already tracking their carbon footprint. Your journey to a sustainable future starts here.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Link
                  href="/log"
                  className="inline-flex items-center justify-center px-8 py-3.5 rounded-full bg-white text-emerald-800 font-semibold text-sm hover:bg-emerald-50 hover:shadow-xl transition-all duration-300"
                >
                  Get Started Free
                </Link>
                <Link
                  href="/calculator"
                  className="inline-flex items-center justify-center px-8 py-3.5 rounded-full border border-white/30 text-white font-semibold text-sm hover:bg-white/10 transition-all duration-300"
                >
                  View Calculator
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── FOOTER ─── */}
      <footer className="bg-gray-900 text-white pt-16 pb-8" aria-label="Footer">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
            {/* Brand */}
            <div>
              <div className="flex items-center gap-2.5 mb-4">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
                  <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M17 8C8 10 5.9 16.17 3.82 21.34l1.89.66.95-2.3c.48.17.98.3 1.34.3C19 20 22 3 22 3c-1 2-8 2.25-13 3.25S2 11.5 2 13.5s1.75 3.75 1.75 3.75C7 8 17 8 17 8z"/>
                  </svg>
                </div>
                <span className="font-display font-bold text-lg">CarbonLens</span>
              </div>
              <p className="text-gray-400 text-sm leading-relaxed max-w-xs">
                Empowering individuals to track, reduce, and offset their carbon footprint for a sustainable future.
              </p>
            </div>

            {/* Product */}
            <div>
              <h4 className="font-semibold text-sm mb-4 text-gray-200">Product</h4>
              <ul className="space-y-2.5">
                {['Features', 'Calculator', 'Insights', 'Challenges'].map(item => (
                  <li key={item}>
                    <Link href={`/${item.toLowerCase()}`} className="text-sm text-gray-400 hover:text-white transition-colors">
                      {item}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Company */}
            <div>
              <h4 className="font-semibold text-sm mb-4 text-gray-200">Company</h4>
              <ul className="space-y-2.5">
                {['About', 'Blog', 'Careers', 'Contact'].map(item => (
                  <li key={item}>
                    <a href="#" className="text-sm text-gray-400 hover:text-white transition-colors">{item}</a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Legal */}
            <div>
              <h4 className="font-semibold text-sm mb-4 text-gray-200">Privacy & Terms</h4>
              <ul className="space-y-2.5">
                {['Privacy Policy', 'Terms of Service', 'Cookie Policy', 'Security'].map(item => (
                  <li key={item}>
                    <a href="#" className="text-sm text-gray-400 hover:text-white transition-colors">{item}</a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-800 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-xs text-gray-500">© 2025 CarbonLens. All rights reserved.</p>
            <div className="flex items-center gap-4">
              {/* Social icons */}
              {['twitter', 'github', 'linkedin'].map(social => (
                <a key={social} href="#" className="w-8 h-8 rounded-full bg-gray-800 flex items-center justify-center text-gray-400 hover:text-white hover:bg-gray-700 transition-all" aria-label={social}>
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                    {social === 'twitter' && <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z" />}
                    {social === 'github' && <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" />}
                    {social === 'linkedin' && <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />}
                  </svg>
                </a>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
