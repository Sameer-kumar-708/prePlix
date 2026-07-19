"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, useInView } from "framer-motion";
import { useDispatch, useSelector } from "react-redux";
import { logoutUser } from "@/authSlice";
import {
  Code2, Trophy, Zap, TrendingUp, Calendar, Swords,
  ChevronRight, Star, Users, CheckCircle, BarChart3,
  ArrowRight, Terminal, Brain, Target, Github, Twitter,
  Linkedin, Shield, Clock, Award, BookOpen, LogOut,
} from "lucide-react";

/* ─── Color tokens ─── */
const C = {
  bg: "#050816",
  card: "#111827",
  primary: "#10B981",
  secondary: "#06B6D4",
  accent: "#8B5CF6",
  text: "#F8FAFC",
};

/* ─── Animation variants ─── */
const sectionContainer = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12 } },
};
const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
};
const fadeIn = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.6 } },
};

function SectionReveal({ children, className = "", stagger = false }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  return (
    <motion.div
      ref={ref}
      variants={stagger ? sectionContainer : fadeUp}
      initial="hidden"
      animate={inView ? "visible" : "hidden"}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/* ─── Particle background ─── */
function Particles() {
  const [particles, setParticles] = useState([]);

  useEffect(() => {
    const list = Array.from({ length: 30 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 3 + 1,
      duration: Math.random() * 8 + 6,
      delay: Math.random() * 5,
    }));
    setParticles(list);
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className="absolute rounded-full"
          style={{ left: `${p.x}%`, top: `${p.y}%`, width: p.size, height: p.size, background: `${C.primary}33` }}
          animate={{ y: [-20, 20, -20], opacity: [0.2, 0.6, 0.2] }}
          transition={{ duration: p.duration, delay: p.delay, repeat: Infinity, ease: "easeInOut" }}
        />
      ))}
    </div>
  );
}

/* ─── Navbar ─── */
function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dispatch = useDispatch();
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", fn);
    return () => window.removeEventListener("scroll", fn);
  }, []);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    dispatch(logoutUser());
    setDropdownOpen(false);
  };

  return (
    <motion.nav
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.7, ease: "easeOut" }}
      className="fixed top-0 left-0 right-0 z-50 flex justify-center pt-4 px-4"
    >
      <div
        className="flex items-center gap-6 px-6 py-3 rounded-full border transition-all duration-500 relative"
        style={{
          background: scrolled ? "rgba(5,8,22,0.85)" : "rgba(17,24,39,0.5)",
          backdropFilter: "blur(16px)",
          borderColor: scrolled ? "rgba(248,250,252,0.15)" : "rgba(248,250,252,0.08)",
          boxShadow: scrolled ? "0 25px 50px rgba(0,0,0,0.5)" : "none",
        }}
      >
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group mr-2">
          <span
            className="text-lg font-bold tracking-widest uppercase transition-colors"
            style={{ color: C.text }}
          >
            CODEX
          </span>
        </Link>

        {/* Nav Links */}
        <div className="hidden md:flex items-center gap-1">
          {[
            { label: "Home", href: "/", active: true },
            { label: "Practice", href: "/practice", active: false },
          ].map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-200"
              style={{
                background: item.active ? "rgba(248,250,252,0.12)" : "transparent",
                color: item.active ? C.text : "rgba(248,250,252,0.5)",
              }}
            >
              {item.label}
            </Link>
          ))}
        </div>

        {/* Dropdown or Get Started */}
        {isAuthenticated && user ? (
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium transition-all duration-200 border hover:bg-white/5"
              style={{ borderColor: "rgba(248,250,252,0.1)", color: C.text }}
            >
              <div className="w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold uppercase text-black" style={{ background: C.primary }}>
                {user.firstName ? user.firstName[0] : "U"}
              </div>
              <span className="max-w-[80px] truncate">{user.firstName}</span>
            </button>
            {dropdownOpen && (
              <div
                className="absolute right-0 mt-3 w-48 rounded-xl border p-2 shadow-2xl z-50 text-left"
                style={{
                  background: C.card,
                  borderColor: "rgba(248,250,252,0.1)",
                }}
              >
                <div className="px-3 py-2 border-b mb-1 text-xs" style={{ borderColor: "rgba(248,250,252,0.05)", color: "rgba(248,250,252,0.4)" }}>
                  Email
                  <span className="font-semibold block truncate" style={{ color: C.text }}>{user.emailId}</span>
                </div>
                {user.role === "admin" && (
                  <Link
                    href="/admin"
                    onClick={() => setDropdownOpen(false)}
                    className="block w-full px-3 py-2 rounded-lg text-sm transition-colors hover:bg-white/5 font-medium"
                    style={{ color: C.text }}
                  >
                    Admin Panel
                  </Link>
                )}
                <button
                  onClick={handleLogout}
                  className="w-full text-left px-3 py-2 rounded-lg text-sm transition-colors hover:bg-red-500/10 flex items-center gap-2 font-medium"
                  style={{ color: "#ef4444" }}
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </button>
              </div>
            )}
          </div>
        ) : (
          <Link
            href="/signup"
            className="text-sm font-semibold transition-colors ml-2 hover:text-[#10B981]"
            style={{ color: C.text }}
          >
            Get Started
          </Link>
        )}
      </div>
    </motion.nav>
  );
}

/* ─── Hero ─── */
function Hero() {
  const { isAuthenticated } = useSelector((state) => state.auth);

  return (
    <section
      className="relative min-h-screen flex items-center justify-center overflow-hidden pt-24"
      style={{ background: C.bg }}
    >
      {/* Background glows */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[700px] h-[700px] rounded-full blur-[120px]" style={{ background: `${C.primary}14` }} />
        <div className="absolute top-1/3 left-1/4 w-[400px] h-[400px] rounded-full blur-[100px]" style={{ background: `${C.secondary}10` }} />
        <div className="absolute bottom-1/4 right-1/4 w-[300px] h-[300px] rounded-full blur-[80px]" style={{ background: `${C.accent}10` }} />
        {/* Grid */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(248,250,252,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(248,250,252,0.02)_1px,transparent_1px)] bg-[size:60px_60px]" />
      </div>

      <Particles />

      <motion.div
        className="relative z-10 max-w-5xl mx-auto px-6 text-center"
        variants={sectionContainer}
        initial="hidden"
        animate="visible"
      >

        {/* Headline */}
        <motion.h1
          variants={fadeUp}
          className="text-5xl md:text-7xl lg:text-8xl font-black leading-[1.05] tracking-tight mb-6"
          style={{ color: C.text }}
        >
          Take control of your
          <br />
          Future With{" "}
          <span
            className="bg-clip-text text-transparent"
            style={{ backgroundImage: `linear-gradient(135deg, ${C.primary}, ${C.secondary}, ${C.accent})` }}
          >
            CodeX
          </span>
        </motion.h1>

        {/* Subheading */}
        <motion.p
          variants={fadeUp}
          className="text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed"
          style={{ color: "rgba(248,250,252,0.5)" }}
        >
          The ultimate platform to learn, practice, and master coding interviews.
        </motion.p>

        {/* CTAs */}
        <motion.div
          variants={fadeUp}
          className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16"
        >
          <Link
            href={isAuthenticated ? "/practice" : "/signup"}
            id="hero-cta-primary"
            className="group flex items-center gap-2 px-8 py-4 rounded-2xl font-bold text-base hover:scale-105 transition-all duration-300"
            style={{
              backgroundImage: `linear-gradient(135deg, ${C.primary}, ${C.secondary})`,
              color: C.bg,
              boxShadow: `0 20px 50px ${C.primary}4D`,
            }}
          >
            {isAuthenticated ? "Go to Practice" : "Get Started Free"}
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </Link>
          <Link
            href={isAuthenticated ? "/practice" : "/signup"}
            id="hero-cta-secondary"
            className="flex items-center gap-2 px-8 py-4 rounded-2xl border font-semibold text-base transition-all duration-300 hover:bg-white/10"
            style={{ borderColor: "rgba(248,250,252,0.15)", color: C.text }}
          >
            <Terminal className="w-5 h-5" style={{ color: C.primary }} />
            Browse Problems
          </Link>
        </motion.div>

        {/* Code window mock */}
        <motion.div
          variants={fadeUp}
          className="relative mx-auto max-w-3xl rounded-2xl border overflow-hidden shadow-2xl"
          style={{ borderColor: "rgba(248,250,252,0.08)", background: C.card, boxShadow: `0 25px 60px rgba(0,0,0,0.6)` }}
        >
          {/* Window chrome */}
          <div className="flex items-center gap-2 px-4 py-3 border-b" style={{ background: C.bg, borderColor: "rgba(248,250,252,0.05)" }}>
            <div className="w-3 h-3 rounded-full bg-red-500/80" />
            <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
            <div className="w-3 h-3 rounded-full bg-green-500/80" />
            <span className="ml-3 text-xs font-mono" style={{ color: "rgba(248,250,252,0.35)" }}>solution.js</span>
            <span className="ml-auto text-xs px-2 py-0.5 rounded font-mono" style={{ background: `${C.primary}33`, color: C.primary }}>READY</span>
          </div>
          {/* Code */}
          <div className="p-6 text-left font-mono text-sm leading-7">
            <div><span style={{ color: C.accent }}>const</span> <span style={{ color: C.secondary }}>twoSum</span> <span style={{ color: C.text }}>=  (nums, target) =&gt; {"{"}</span></div>
            <div className="pl-4"><span style={{ color: C.accent }}>const</span> <span style={{ color: C.secondary }}>map</span> <span style={{ color: C.text }}>= </span><span style={{ color: C.accent }}>new</span> <span className="text-yellow-300">Map</span><span style={{ color: C.text }}>();</span></div>
            <div className="pl-4"><span style={{ color: C.accent }}>for</span> <span style={{ color: C.text }}>({'let'} i = 0; i &lt; nums.length; i++) {"{"}</span></div>
            <div className="pl-8"><span style={{ color: C.accent }}>const</span> <span style={{ color: C.secondary }}>comp</span> <span style={{ color: C.text }}>= target - nums[i];</span></div>
            <div className="pl-8"><span style={{ color: C.accent }}>if</span> <span style={{ color: C.text }}>(map.has(comp)) </span><span style={{ color: C.accent }}>return</span> <span style={{ color: C.text }}>[map.get(comp), i];</span></div>
            <div className="pl-8"><span style={{ color: C.secondary }}>map</span><span style={{ color: C.text }}>.set(nums[i], i);</span></div>
            <div className="pl-4"><span style={{ color: C.text }}>{"}"}</span></div>
            <div><span style={{ color: C.text }}>{"}"};</span></div>
            <div className="mt-2 flex items-center gap-2">
              <span style={{ color: "rgba(248,250,252,0.2)" }}>//</span>
              <span style={{ color: "rgba(248,250,252,0.35)" }}>Time: O(n) · Space: O(n)</span>
              <motion.span
                animate={{ opacity: [1, 0, 1] }}
                transition={{ duration: 1, repeat: Infinity }}
                className="inline-block w-2 h-4 ml-1"
                style={{ background: C.primary }}
              />
            </div>
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
}

/* ─── Stats ─── */
const stats = [
  { value: "500+", label: "Coding Problems", icon: Code2 },
  { value: "10K+", label: "Active Users", icon: Users },
  { value: "20+", label: "Companies Covered", icon: Trophy },
  { value: "24/7", label: "Community Support", icon: BarChart3 },
];

function Stats() {
  return (
    <section className="py-20 border-y" style={{ background: C.bg, borderColor: "rgba(248,250,252,0.05)" }}>
      <div className="max-w-6xl mx-auto px-6">
        <SectionReveal stagger className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map((s) => (
            <motion.div
              key={s.label}
              variants={fadeUp}
              className="text-center group"
            >
              <div
                className="inline-flex items-center justify-center w-12 h-12 rounded-xl border mb-4 transition-colors"
                style={{ background: `${C.primary}1A`, borderColor: `${C.primary}33` }}
              >
                <s.icon className="w-5 h-5" style={{ color: C.primary }} />
              </div>
              <div
                className="text-4xl md:text-5xl font-black mb-1 bg-clip-text text-transparent"
                style={{ backgroundImage: `linear-gradient(to bottom, ${C.text}, rgba(248,250,252,0.5))` }}
              >
                {s.value}
              </div>
              <div className="text-sm" style={{ color: "rgba(248,250,252,0.4)" }}>{s.label}</div>
            </motion.div>
          ))}
        </SectionReveal>
      </div>
    </section>
  );
}

/* ─── Features ─── */
const features = [
  {
    icon: Code2,
    title: "Curated Coding Problems",
    desc: "2,500+ hand-picked problems sorted by topic, difficulty, and company. From arrays to system design.",
    color: `linear-gradient(135deg, ${C.primary}, #14B8A6)`,
    glow: `0 10px 40px ${C.primary}33`,
  },
  {
    icon: Trophy,
    title: "Company-wise Questions",
    desc: "Practise problems asked by FAANG, startups, and top tech companies. Filter by company instantly.",
    color: `linear-gradient(135deg, ${C.secondary}, #3B82F6)`,
    glow: `0 10px 40px ${C.secondary}33`,
  },
  {
    icon: Zap,
    title: "Real-Time Code Execution",
    desc: "Run your code instantly in 10+ languages with a Monaco-powered editor and live output panel.",
    color: `linear-gradient(135deg, ${C.accent}, #A78BFA)`,
    glow: `0 10px 40px ${C.accent}33`,
  },
  {
    icon: TrendingUp,
    title: "Progress Tracking",
    desc: "Visual dashboards, heatmaps, and streak counters keep you accountable and motivated every day.",
    color: `linear-gradient(135deg, ${C.primary}, ${C.secondary})`,
    glow: `0 10px 40px ${C.primary}33`,
  },
  {
    icon: Calendar,
    title: "Daily Challenges",
    desc: "A fresh problem every day with community solutions, editorial explanations, and leaderboards.",
    color: `linear-gradient(135deg, ${C.secondary}, ${C.accent})`,
    glow: `0 10px 40px ${C.secondary}33`,
  },
  {
    icon: Swords,
    title: "Contest Mode",
    desc: "Compete in timed contests against thousands of developers. Earn ratings and climb global ranks.",
    color: `linear-gradient(135deg, ${C.accent}, ${C.primary})`,
    glow: `0 10px 40px ${C.accent}33`,
  },
];

function Features() {
  return (
    <section className="py-28" style={{ background: C.bg }}>
      <div className="max-w-7xl mx-auto px-6">
        <SectionReveal stagger>
          <motion.div variants={fadeUp} className="text-center mb-16">
            <span className="inline-block text-xs font-semibold tracking-widest uppercase mb-4" style={{ color: C.primary }}>
              Platform Features
            </span>
            <h2 className="text-4xl md:text-5xl font-black mb-4" style={{ color: C.text }}>
              Everything you need to{" "}
              <span
                className="bg-clip-text text-transparent"
                style={{ backgroundImage: `linear-gradient(135deg, ${C.primary}, ${C.secondary})` }}
              >
                ace interviews
              </span>
            </h2>
            <p className="max-w-xl mx-auto" style={{ color: "rgba(248,250,252,0.45)" }}>
              A complete ecosystem built for developers who are serious about landing their dream job.
            </p>
          </motion.div>
        </SectionReveal>

        <SectionReveal stagger className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f) => (
            <motion.div
              key={f.title}
              variants={fadeUp}
              whileHover={{ y: -6, scale: 1.02 }}
              className="group relative p-6 rounded-2xl border transition-all duration-300"
              style={{
                borderColor: "rgba(248,250,252,0.06)",
                background: `linear-gradient(to bottom, rgba(17,24,39,0.6), transparent)`,
                boxShadow: f.glow,
              }}
            >
              {/* Icon */}
              <div
                className="inline-flex items-center justify-center w-12 h-12 rounded-xl mb-5 shadow-lg"
                style={{ backgroundImage: f.color }}
              >
                <f.icon className="w-6 h-6" style={{ color: C.text }} />
              </div>
              <h3 className="font-bold text-lg mb-2" style={{ color: C.text }}>{f.title}</h3>
              <p className="text-sm leading-relaxed" style={{ color: "rgba(248,250,252,0.45)" }}>{f.desc}</p>
              {/* Hover arrow */}
              <div className="mt-4 flex items-center gap-1 text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity" style={{ color: C.primary }}>
                Learn more <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </motion.div>
          ))}
        </SectionReveal>
      </div>
    </section>
  );
}

/* ─── Why Choose Us ─── */
const whyItems = [
  { icon: Brain, title: "AI-Powered Hints", desc: "Stuck? Get intelligent hints that guide you without giving away the answer." },
  { icon: Shield, title: "No Paywall Bloat", desc: "Core features are free. No tricks, no locked problems for beginners." },
  { icon: Clock, title: "Learn at Your Pace", desc: "Structured roadmaps from beginner to advanced with zero pressure." },
  { icon: Award, title: "Certification Badges", desc: "Earn verifiable badges for completing topic tracks and contests." },
  { icon: BookOpen, title: "Video Editorials", desc: "Every problem comes with a crystal-clear video explanation from experts." },
  { icon: Target, title: "Mock Interviews", desc: "Simulate real interview sessions with timers, feedback, and scoring." },
];

function WhyUs() {
  return (
    <section className="py-28 relative overflow-hidden" style={{ background: C.bg }}>
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] rounded-full blur-[100px]" style={{ background: `${C.secondary}0D` }} />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] rounded-full blur-[80px]" style={{ background: `${C.primary}0D` }} />
      </div>
      <div className="relative max-w-7xl mx-auto px-6">
        <SectionReveal stagger>
          <motion.div variants={fadeUp} className="text-center mb-16">
            <span className="inline-block text-xs font-semibold tracking-widest uppercase mb-4" style={{ color: C.secondary }}>
              Why Codex?
            </span>
            <h2 className="text-4xl md:text-5xl font-black mb-4" style={{ color: C.text }}>
              Built different.{" "}
              <span
                className="bg-clip-text text-transparent"
                style={{ backgroundImage: `linear-gradient(135deg, ${C.secondary}, ${C.accent})` }}
              >
                Built for you.
              </span>
            </h2>
            <p className="max-w-xl mx-auto" style={{ color: "rgba(248,250,252,0.45)" }}>
              We obsess over developer experience so you can focus entirely on what matters — getting better.
            </p>
          </motion.div>
        </SectionReveal>

        <SectionReveal stagger className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {whyItems.map((item) => (
            <motion.div
              key={item.title}
              variants={fadeUp}
              whileHover={{ scale: 1.03 }}
              className="flex gap-4 p-5 rounded-2xl border transition-all duration-300"
              style={{ borderColor: "rgba(248,250,252,0.05)", background: "rgba(17,24,39,0.3)" }}
            >
              <div
                className="flex-shrink-0 w-10 h-10 rounded-lg border flex items-center justify-center"
                style={{
                  background: `linear-gradient(135deg, ${C.secondary}33, ${C.accent}33)`,
                  borderColor: `${C.secondary}33`,
                }}
              >
                <item.icon className="w-5 h-5" style={{ color: C.secondary }} />
              </div>
              <div>
                <h4 className="font-semibold mb-1" style={{ color: C.text }}>{item.title}</h4>
                <p className="text-sm leading-relaxed" style={{ color: "rgba(248,250,252,0.4)" }}>{item.desc}</p>
              </div>
            </motion.div>
          ))}
        </SectionReveal>
      </div>
    </section>
  );
}

/* ─── CTA Banner ─── */
function CTASection() {
  const { isAuthenticated } = useSelector((state) => state.auth);

  return (
    <section className="py-28" style={{ background: C.bg }}>
      <div className="max-w-4xl mx-auto px-6">
        <SectionReveal stagger>
          <motion.div
            variants={fadeUp}
            className="relative rounded-3xl overflow-hidden border p-14 text-center"
            style={{
              borderColor: `${C.primary}33`,
              background: `linear-gradient(135deg, ${C.primary}1A, ${C.bg}, ${C.secondary}14)`,
            }}
          >
            {/* Glow blob */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-32 blur-[60px] rounded-full" style={{ background: `${C.primary}33` }} />
            <div className="relative z-10">
              <motion.div variants={fadeUp}>
                <Star className="w-10 h-10 mx-auto mb-4" style={{ color: C.primary }} />
              </motion.div>
              <motion.h2 variants={fadeUp} className="text-4xl md:text-5xl font-black mb-4" style={{ color: C.text }}>
                Start your journey{" "}
                <span
                  className="bg-clip-text text-transparent"
                  style={{ backgroundImage: `linear-gradient(135deg, ${C.primary}, ${C.secondary})` }}
                >
                  today
                </span>
              </motion.h2>
              <motion.p variants={fadeUp} className="text-lg mb-8 max-w-xl mx-auto" style={{ color: "rgba(248,250,252,0.45)" }}>
                Join thousands of developers who are already levelling up their skills with Codex. It is free to start.
              </motion.p>
              <motion.div variants={fadeUp} className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link
                  href={isAuthenticated ? "/practice" : "/signup"}
                  id="cta-signup-btn"
                  className="group flex items-center justify-center gap-2 px-10 py-4 rounded-2xl font-bold text-base hover:scale-105 transition-all duration-300"
                  style={{
                    backgroundImage: `linear-gradient(135deg, ${C.primary}, ${C.secondary})`,
                    color: C.bg,
                    boxShadow: `0 20px 50px ${C.primary}4D`,
                  }}
                >
                  {isAuthenticated ? "Go to Practice" : "Create Free Account"}
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link
                  href={isAuthenticated ? "/practice" : "/signup"}
                  id="cta-practice-btn"
                  className="flex items-center justify-center gap-2 px-10 py-4 rounded-2xl border font-semibold hover:bg-white/5 transition-all duration-300"
                  style={{ borderColor: "rgba(248,250,252,0.15)", color: C.text }}
                >
                  Browse Problems
                </Link>
              </motion.div>
            </div>
          </motion.div>
        </SectionReveal>
      </div>
    </section>
  );
}

/* ─── Footer ─── */
function Footer() {
  return (
    <footer className="border-t py-12" style={{ background: C.bg, borderColor: "rgba(248,250,252,0.05)" }}>
      <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-2.5">
          <div
            className="w-7 h-7 rounded-lg flex items-center justify-center"
            style={{ backgroundImage: `linear-gradient(135deg, ${C.primary}, ${C.secondary})` }}
          >
            <Code2 className="w-3.5 h-3.5" style={{ color: C.bg }} />
          </div>
          <span className="font-bold" style={{ color: C.text }}>Codex</span>
          <span className="text-sm ml-2" style={{ color: "rgba(248,250,252,0.3)" }}>© 2025. All rights reserved.</span>
        </div>
        <div className="flex items-center gap-6">
          {[
            { icon: Github, href: "#" },
            { icon: Twitter, href: "#" },
            { icon: Linkedin, href: "#" },
          ].map(({ icon: Icon, href }, i) => (
            <a
              key={i}
              href={href}
              className="w-9 h-9 rounded-lg border flex items-center justify-center transition-all duration-200"
              style={{ borderColor: "rgba(248,250,252,0.08)", background: "rgba(248,250,252,0.03)", color: "rgba(248,250,252,0.4)" }}
            >
              <Icon className="w-4 h-4" />
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}

/* ─── Page ─── */
export default function LandingPage() {
  return (
    <div className="min-h-screen" style={{ background: C.bg }}>
      <Navbar />
      <Hero />
      <Stats />
      <Features />
      <WhyUs />
      <CTASection />
      <Footer />
    </div>
  );
}
