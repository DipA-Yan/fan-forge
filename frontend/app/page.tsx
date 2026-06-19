'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { ArrowRight, Check, TrendingUp, Users, Heart, DollarSign, Star, Bell } from 'lucide-react';
import Footer from '@/components/layout/Footer';

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.08, duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] },
  }),
};

// Rich dashboard mockup data
const DASH_STATS = [
  { label: 'Subscribers', value: '2,847', delta: '+124 this month', color: 'from-purple-500/20 to-purple-500/5', icon: '👥' },
  { label: 'Monthly Revenue', value: '$4,892', delta: '+18% vs last month', color: 'from-pink-500/20 to-pink-500/5', icon: '💰' },
  { label: 'Tips Received', value: '$312', delta: 'From 38 fans', color: 'from-amber-500/20 to-amber-500/5', icon: '⭐' },
  { label: 'Total Posts', value: '124', delta: '6 scheduled', color: 'from-blue-500/20 to-blue-500/5', icon: '📸' },
];

// Static showcase creators for the landing page — using dummy data
const SHOWCASE_CREATORS = [
  { id: 'sc1', username: 'creator_a', bio: 'Professional creator specializing in minimalist design and exclusive digital assets.', profileImage: undefined as string | undefined, bannerImage: undefined as string | undefined, isVerified: true, subscriptionPrice: 5.0, _count: { subscribers: 1240 } },
  { id: 'sc2', username: 'creator_b', bio: 'Content strategist providing weekly insights into the creator economy.', profileImage: undefined as string | undefined, bannerImage: undefined as string | undefined, isVerified: true, subscriptionPrice: 10.0, _count: { subscribers: 890 } },
  { id: 'sc3', username: 'creator_d', bio: 'Expert educator sharing high-level courses and direct mentorship sessions.', profileImage: undefined as string | undefined, bannerImage: undefined as string | undefined, isVerified: false, subscriptionPrice: 15.0, _count: { subscribers: 530 } },
];

const RECENT_SUBS = [
  { name: 'fan_n', avatar: undefined as string | undefined, time: '2m ago', amount: '$9.99' },
  { name: 'fan_l', avatar: undefined as string | undefined, time: '18m ago', amount: '$9.99' },
  { name: 'fan_z', avatar: undefined as string | undefined, time: '1h ago', amount: '$9.99' },
];

const BAR_HEIGHTS = [40, 55, 45, 70, 65, 85, 80, 95, 88, 100, 90, 110];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden">
      {/* ── HERO ─────────────────────────────────── */}
      <section className="relative pt-32 pb-24 px-4 max-w-5xl mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}
          className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-border text-xs font-medium text-muted-foreground mb-8"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
          10,000+ creators earning on FanForge
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.6 }}
          className="text-5xl sm:text-6xl lg:text-7xl font-black tracking-tight leading-[1.05] mb-6"
        >
          Your audience.
          <br />
          <span className="gradient-text">Your income.</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.25, duration: 0.5 }}
          className="text-lg sm:text-xl text-muted-foreground/90 max-w-xl mx-auto mb-10 leading-relaxed font-medium tracking-tight"
        >
          FanForge lets creators monetize through subscriptions, exclusive content and direct fan connections — with zero complexity.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35, duration: 0.5 }}
          className="flex flex-wrap items-center justify-center gap-3"
        >
          {/* "Get started free" → redirects to /signup */}
          <Link
            href="/signup"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-foreground text-background font-semibold text-sm hover:opacity-90 transition-opacity"
          >
            Get started — it&apos;s free <ArrowRight size={16} />
          </Link>
          <Link
            href="/explore"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-border font-semibold text-sm hover:bg-accent transition-colors"
          >
            Browse creators
          </Link>
        </motion.div>

        {/* Social proof avatars — using real dummy DPs */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.5 }}
          className="flex items-center justify-center gap-3 mt-10"
        >
          <div className="flex -space-x-2">
            {SHOWCASE_CREATORS.map((c) => (
              <div key={c.id} className="w-9 h-9 rounded-full border-2 border-background overflow-hidden bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white text-[10px] font-black ring-1 ring-purple-500/20 shadow-lg">
                {c.username.split('_')[1].toUpperCase()}
              </div>
            ))}
          </div>
          <p className="text-sm text-muted-foreground">
            <span className="font-semibold text-foreground">2,400+</span> creators joined last month
          </p>
        </motion.div>
      </section>

      {/* ── RICH DASHBOARD PREVIEW ────────────────────── */}
      <section className="px-4 max-w-5xl mx-auto mb-28">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="relative rounded-2xl border border-border overflow-hidden shadow-2xl shadow-black/20 dark:shadow-black/60"
        >
          {/* Browser chrome */}
          <div className="flex items-center gap-2 px-4 py-3 border-b border-border bg-card">
            <div className="flex gap-1.5">
              <div className="w-3 h-3 rounded-full bg-red-400" />
              <div className="w-3 h-3 rounded-full bg-yellow-400" />
              <div className="w-3 h-3 rounded-full bg-green-400" />
            </div>
            <div className="flex-1 mx-3">
              <div className="max-w-xs mx-auto bg-background border border-border rounded-md px-3 py-1 text-xs text-muted-foreground text-center">
                fanforge.com/dashboard
              </div>
            </div>
          </div>

          {/* Dashboard content */}
          <div className="bg-card p-5 sm:p-7 space-y-5">
            {/* Header row */}
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-black text-base">Creator Dashboard</h3>
                <p className="text-xs text-muted-foreground">Welcome back, @aria_creates ✨</p>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-purple-600 to-pink-500 flex items-center justify-center text-white font-black text-xs shadow-lg shadow-purple-500/20">
                  A
                </div>
                <div className="relative">
                  <Bell size={18} className="text-muted-foreground" />
                  <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-pink-500 text-white text-[9px] rounded-full flex items-center justify-center font-bold">3</span>
                </div>
                <div className="px-3 py-1.5 rounded-lg bg-purple-600 text-white text-xs font-semibold cursor-pointer">+ New Post</div>
              </div>
            </div>

            {/* Stats row */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {DASH_STATS.map((s, i) => (
                <div
                  key={i}
                  className={`rounded-xl p-3 bg-gradient-to-br ${s.color} border border-border cursor-default shadow-sm shadow-black/5 hover:shadow-md transition-shadow`}
                >
                  <div className="text-xl mb-0.5">{s.icon}</div>
                  <div className="text-lg font-black flex items-center">
                    {s.label === 'Monthly Revenue' || s.label === 'Tips Received' ? '$' : ''}
                    {s.label === 'Total Posts' ? (
                      s.value
                    ) : (
                      <CountUp
                        start={Math.floor(parseInt(s.value.replace(/[^0-9]/g, '')) * 0.8)}
                        end={parseInt(s.value.replace(/[^0-9]/g, ''))}
                      />
                    )}
                  </div>
                  <div className="text-[10px] text-muted-foreground truncate">{s.label}</div>
                  <div className="text-[10px] text-green-500 font-medium mt-0.5">{s.delta}</div>
                </div>
              ))}
            </div>

            {/* Chart + Recent Subscribers side by side */}
            <div className="grid sm:grid-cols-5 gap-4">
              {/* Revenue Chart */}
              <div className="sm:col-span-3 rounded-xl border border-border p-4 bg-background">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-1.5">
                    <TrendingUp size={14} className="text-purple-500" />
                    <span className="text-xs font-bold">Revenue — Last 12 months</span>
                  </div>
                  <span className="text-xs text-green-500 font-semibold">↑ 18%</span>
                </div>
                <div className="flex items-end gap-1 h-20">
                  {BAR_HEIGHTS.map((h, i) => (
                    <div
                      key={i}
                      className="flex-1 rounded-t-sm bg-gradient-to-t from-purple-600/80 to-pink-500/60 transition-all"
                      style={{ height: `${h * 0.8}%` }}
                    />
                  ))}
                </div>
                <div className="flex justify-between mt-1 text-[9px] text-muted-foreground">
                  {['Apr', 'Jun', 'Aug', 'Oct', 'Dec', 'Mar'].map((m) => (
                    <span key={m}>{m}</span>
                  ))}
                </div>
              </div>

              {/* Recent Subscribers */}
              <div className="sm:col-span-2 rounded-xl border border-border p-4 bg-background">
                <div className="flex items-center gap-1.5 mb-3">
                  <Users size={14} className="text-purple-500" />
                  <span className="text-xs font-bold">Recent Subscribers</span>
                </div>
                <div className="space-y-2.5">
                  {RECENT_SUBS.map((sub) => (
                    <div key={sub.name} className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full overflow-hidden bg-gradient-to-br from-purple-500/20 to-pink-500/20 border border-border flex items-center justify-center text-purple-500 font-black text-[10px]">
                        {sub.name.split('_')[1].toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold truncate">@{sub.name}</p>
                        <p className="text-[10px] text-muted-foreground">{sub.time}</p>
                      </div>
                      <span className="text-[10px] text-green-500 font-bold">{sub.amount}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-3 pt-3 border-t border-border flex justify-between text-[10px]">
                  <span className="text-muted-foreground">Total this week</span>
                  <span className="font-bold text-foreground">$1,247.30</span>
                </div>
              </div>
            </div>

            {/* Tips & actions row */}
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: 'New tip: $20', meta: 'from @beats_by_leo', icon: <Star size={12} className="text-yellow-500" /> },
                { label: 'Post liked 812×', meta: 'Your Dolomites photo', icon: <Heart size={12} className="text-pink-500" /> },
                { label: 'Top earning post', meta: '$148 this week', icon: <DollarSign size={12} className="text-green-500" /> },
              ].map((item, i) => (
                <div key={i} className="rounded-xl border border-border p-3 bg-background flex items-start gap-2">
                  <div className="w-5 h-5 rounded-full bg-muted flex items-center justify-center flex-shrink-0 mt-0.5">{item.icon}</div>
                  <div>
                    <p className="text-[11px] font-semibold">{item.label}</p>
                    <p className="text-[10px] text-muted-foreground">{item.meta}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </section>

      {/* ── HOW IT WORKS ─────────────────────────── */}
      <section className="py-24 px-4 max-w-5xl mx-auto">
        <motion.div custom={0} variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} className="text-center mb-16">
          <p className="text-xs font-semibold uppercase tracking-widest text-purple-500 mb-3">How it works</p>
          <h2 className="text-4xl font-black tracking-tight">Simple to start. Powerful to scale.</h2>
        </motion.div>
        <div className="grid sm:grid-cols-3 gap-6">
          {[
            { n: '01', title: 'Set your price', desc: 'Choose a monthly subscription fee. No platform fees on setup — just straightforward, honest pricing.' },
            { n: '02', title: 'Share your content', desc: 'Upload posts, videos and exclusive behind-the-scenes. Lock them for subscribers or sell them individually.' },
            { n: '03', title: 'Get paid', desc: 'Stripe deposits go directly to you. Track every dollar in your creator dashboard with beautiful charts.' },
          ].map((step, i) => (
            <motion.div key={i} custom={i} variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}
              className="p-6 rounded-2xl border border-border bg-card hover:border-purple-500/30 transition-colors">
              <span className="text-4xl font-black text-muted-foreground/20 mb-4 block">{step.n}</span>
              <h3 className="font-bold text-lg mb-2">{step.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{step.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── FEATURED CREATORS ────────────────────── */}
      <section className="py-24 px-4 max-w-5xl mx-auto">
        <motion.div custom={0} variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} className="flex items-end justify-between mb-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-purple-500 mb-2">Featured creators</p>
            <h2 className="text-4xl font-black tracking-tight">Discover who&apos;s building<br />communities on FanForge</h2>
          </div>
          <Link href="/explore" className="hidden sm:flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
            View all <ArrowRight size={14} />
          </Link>
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {SHOWCASE_CREATORS.map((creator, i) => (
            <motion.div
              key={creator.id}
              custom={i}
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              whileHover={{ y: -5, scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="group"
            >
              <div className="rounded-2xl border border-border bg-card overflow-hidden transition-all duration-300 hover:border-purple-500/30 hover:shadow-[0_20px_40px_rgba(168,85,247,0.15)]">
                {/* Banner */}
                <div className="relative h-24 overflow-hidden">
                  {creator.bannerImage ? (
                    <Image
                      src={creator.bannerImage}
                      alt=""
                      fill
                      className="object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-purple-900 via-purple-800 to-indigo-900" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                </div>
                <div className="px-4 pb-4 -mt-8 relative z-10">
                  <div className="flex items-end justify-between mb-3">
                    <div className="w-16 h-16 rounded-[20px] overflow-hidden border-4 border-card bg-muted shadow-xl shadow-black/20 ring-1 ring-border transition-transform group-hover:scale-105 group-hover:rotate-2">
                      {creator.profileImage ? (
                        <img src={creator.profileImage} alt={creator.username} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-purple-600 to-pink-500 flex items-center justify-center text-white font-bold text-xl">
                          {creator.username.charAt(0).toUpperCase()}
                        </div>
                      )}
                    </div>
                    <span className="text-xs font-bold text-purple-600 dark:text-purple-400 bg-purple-500/10 border border-purple-500/20 px-2.5 py-1 rounded-lg">
                      ${creator.subscriptionPrice}/mo
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 mb-1">
                    <span className="font-black text-sm group-hover:text-purple-500 transition-colors">@{creator.username}</span>
                    {creator.isVerified && (
                      <svg className="w-3.5 h-3.5 text-purple-500 fill-current" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" />
                      </svg>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed mb-3">{creator.bio}</p>
                  <div className="text-xs text-muted-foreground">
                    <span className="font-semibold text-foreground">{creator._count!.subscribers.toLocaleString()}</span> subscribers
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="text-center mt-8 sm:hidden">
          <Link href="/explore" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground">
            View all creators <ArrowRight size={14} />
          </Link>
        </div>
      </section>


      {/* ── PRICING ──────────────────────────────── */}
      <section className="py-24 px-4 max-w-3xl mx-auto text-center">
        <motion.div custom={0} variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}>
          <p className="text-xs font-semibold uppercase tracking-widest text-purple-500 mb-3">Pricing</p>
          <h2 className="text-4xl font-black tracking-tight mb-4">Free to join. Simple to understand.</h2>
          <p className="text-muted-foreground mb-10 max-w-md mx-auto">FanForge takes a small platform fee on revenue. No monthly fees. No setup costs. You only pay when you earn.</p>
        </motion.div>

        <div className="grid sm:grid-cols-2 gap-6 text-left">
          {[
            {
              label: 'Fan',
              price: 'Free',
              features: ['Follow any creator', 'Subscribe to exclusive content', 'Send tips'],
              cta: 'Sign up free',
              href: '/signup',
              highlighted: false,
            },
            {
              label: 'Creator',
              price: '5% fee on revenue',
              features: ['Everything in Fan', 'Set your subscription price', 'Locked content & paywalls', 'Creator analytics dashboard', 'Stripe payouts'],
              cta: 'Become a creator',
              href: '/signup',
              highlighted: true,
            },
          ].map((plan, i) => (
            <motion.div
              key={i}
              custom={i}
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className={`rounded-2xl p-6 border ${plan.highlighted ? 'border-purple-500 bg-gradient-to-br from-purple-600/5 to-pink-600/5' : 'border-border bg-card'}`}
            >
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-2">{plan.label}</p>
              <p className="text-2xl font-black mb-1">{plan.price}</p>
              <ul className="space-y-2 my-6">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Check size={14} className="text-purple-500 flex-shrink-0" /> {f}
                  </li>
                ))}
              </ul>
              <Link
                href={plan.href}
                className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-all ${plan.highlighted ? 'bg-foreground text-background hover:opacity-90' : 'border border-border hover:bg-accent'}`}
              >
                {plan.cta} {plan.highlighted && <ArrowRight size={14} />}
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── FINAL CTA WITH VIDEO SHOWCASE ────────────────────────────── */}
      <section className="py-24 px-4 bg-gradient-to-b from-transparent to-purple-500/5">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center gap-12 lg:gap-20">
          {/* Left: Text Content */}
          <div className="flex-1 text-center md:text-left">
            <motion.div custom={0} variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}>
              <h2 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight mb-6">
                Ready to build your<br />
                <span className="gradient-text">creator community?</span>
              </h2>
              <p className="text-lg text-muted-foreground mb-10 max-w-xl mx-auto md:mx-0 leading-relaxed font-medium">
                Join thousands of creators who turned their passion into a sustainable income.
                Get started — it&apos;s free and always will be for fans.
              </p>
            </motion.div>
          </div>

          {/* Right: Video Displays */}
          <div className="flex-1 w-full flex flex-wrap justify-center gap-4 lg:gap-6">
            <VideoDisplay src="/images/video-1.mp4" delay={0.2} />
            <VideoDisplay src="/images/video-2.mp4" delay={0.3} />
            <VideoDisplay src="/images/video-3.mp4" delay={0.4} />
            <VideoDisplay src="/images/video-4.mp4" delay={0.5} />
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

function VideoDisplay({ src, delay }: { src: string; delay: number }) {
  const [isOpen, setIsOpen] = React.useState(false);
  const videoRef = React.useRef<HTMLVideoElement>(null);

  return (
    <>
      <motion.div
        initial={{ opacity: 0, scale: 0.8, y: 40 }}
        whileInView={{ opacity: 1, scale: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        whileHover={{ y: -10, rotate: delay > 0.3 ? 2 : -2 }}
        onClick={() => setIsOpen(true)}
        className="relative w-36 sm:w-48 lg:w-56 aspect-[9/16] rounded-3xl overflow-hidden cursor-pointer group shadow-2xl shadow-purple-500/20"
      >
        <video
          autoPlay
          loop
          muted
          playsInline
          className="w-full h-full object-cover grayscale-[0.2] group-hover:grayscale-0 transition-all duration-500 scale-110"
        >
          <source src={src} type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors duration-500" />
        <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/60 to-transparent flex justify-center">
          <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity translate-y-2 group-hover:translate-y-0 duration-300">
            <Star className="fill-current text-white" size={16} />
          </div>
        </div>
      </motion.div>

      {/* Pop-up Video Modal */}
      {isOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 backdrop-blur-xl bg-black/80"
          onClick={() => setIsOpen(false)}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="relative max-w-sm w-full aspect-[9/16] rounded-3xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <video
              ref={videoRef}
              src={src}
              autoPlay
              controls
              className="w-full h-full object-cover"
            />
            <button
              onClick={() => setIsOpen(false)}
              className="absolute top-4 right-4 w-10 h-10 rounded-full bg-black/40 backdrop-blur-md text-white flex items-center justify-center hover:bg-black/60 transition-colors"
            >
              ✕
            </button>
          </motion.div>
        </div>
      )}
    </>
  );
}

function CountUp({ start = 0, end, duration = 3000 }: { start?: number; end: number; duration?: number }) {
  const [count, setCount] = React.useState(start);

  React.useEffect(() => {
    let startTimestamp: number | null = null;
    const step = (timestamp: number) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      setCount(Math.floor(start + progress * (end - start)));
      if (progress < 1) {
        window.requestAnimationFrame(step);
      }
    };
    window.requestAnimationFrame(step);
  }, [start, end, duration]);

  return <>{count.toLocaleString()}</>;
}
