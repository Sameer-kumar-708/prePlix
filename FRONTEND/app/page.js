"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSelector } from "react-redux";
import axiosClient from "@/utils/axiosClient";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import {
  Code2,
  Trophy,
  Zap,
  TrendingUp,
  Calendar,
  Swords,
  ChevronRight,
  Users,
  CheckCircle2,
  BarChart3,
  ArrowRight,
  Terminal,
  Brain,
  Shield,
  Clock,
  Award,
  BookOpen,
  Target,
  Layers,
} from "lucide-react";

const features = [
  {
    icon: Layers,
    title: "Structured DSA Sheets",
    desc: "Step-by-step topic sheets covering Arrays, Linked Lists, Trees, Graphs, and Dynamic Programming.",
  },
  {
    icon: Trophy,
    title: "Company-Wise Questions",
    desc: "Practice high-frequency interview problems asked at top product-based companies and startups.",
  },
  {
    icon: Zap,
    title: "Real-Time Code Execution",
    desc: "Write, test, and submit code in C++, Java, and JavaScript with instant test-case feedback.",
  },
  {
    icon: TrendingUp,
    title: "Progress Tracking",
    desc: "Monitor solved problems by difficulty, bookmark questions for revision, and track daily consistency.",
  },
  {
    icon: Calendar,
    title: "Guided Problem Solving",
    desc: "Clean problem descriptions, structured examples, constraints, and step-by-step editorial solutions.",
  },
  {
    icon: Swords,
    title: "Interview Readiness",
    desc: "Simulate real technical rounds with hidden test cases and runtime/memory benchmarking.",
  },
];

const whyItems = [
  {
    icon: Brain,
    title: "AI-Guided Hints",
    desc: "Stuck on a tricky edge case? Ask PREPLIX AI for targeted hints without spoiling the solution.",
  },
  {
    icon: Shield,
    title: "Distraction-Free Interface",
    desc: "Built for long study sessions with comfortable contrast, clean typography, and dark/light modes.",
  },
  {
    icon: Clock,
    title: "Learn at Your Own Pace",
    desc: "Revisit bookmarked challenges anytime with Solve Later lists and submission history.",
  },
  {
    icon: Award,
    title: "Topic Mastery",
    desc: "Filter problems cleanly by topic, difficulty, and completion status to close skill gaps.",
  },
  {
    icon: BookOpen,
    title: "Detailed Editorials",
    desc: "Verify your intuition against reference implementations across multiple languages.",
  },
  {
    icon: Target,
    title: "Focused Workspace",
    desc: "Resizable split code editor and test-case console keep your workflow fast and comfortable.",
  },
];

export default function LandingPage() {
  const { isAuthenticated } = useSelector((state) => state.auth);

  const [statsData, setStatsData] = useState({
    total: null,
    easy: null,
    medium: null,
    hard: null,
  });

  useEffect(() => {
    axiosClient
      .get("/problem/getAllProblem")
      .then(({ data }) => {
        const all = Array.isArray(data) ? data : [];
        setStatsData({
          total: all.length,
          easy: all.filter((p) => (p.difficulty || "").toLowerCase() === "easy").length,
          medium: all.filter((p) => (p.difficulty || "").toLowerCase() === "medium").length,
          hard: all.filter((p) => (p.difficulty || "").toLowerCase() === "hard").length,
        });
      })
      .catch(() => {});
  }, []);

  const totalDisplay = statsData.total !== null ? `${statsData.total}` : "…";

  const stats = [
    { value: totalDisplay, label: "Curated DSA Problems", icon: Code2 },
    { value: "10K+", label: "Active Learners", icon: Users },
    { value: "20+", label: "Top Tech Companies", icon: Trophy },
    { value: "C++ / Java / JS", label: "Real-Time Compiler", icon: Terminal },
  ];

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ backgroundColor: "var(--bg-base)", color: "var(--text-primary)" }}
    >
      <Navbar />

      {/* ─── Hero Section ─── */}
      <section className="py-16 md:py-24 border-b" style={{ borderColor: "var(--border)" }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Copy */}
          <div className="lg:col-span-7 space-y-6">
            <div
              className="inline-flex items-center gap-2 px-3 py-1 rounded-md text-xs font-semibold border"
              style={{
                backgroundColor: "var(--accent-soft)",
                borderColor: "var(--accent-border)",
                color: "var(--accent-text)",
              }}
            >
              <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: "var(--accent)" }} />
              Structured DSA & Interview Preparation
            </div>

            <h1
              className="text-3xl sm:text-4xl lg:text-5xl font-bold leading-[1.18] tracking-tight"
              style={{ color: "var(--text-primary)" }}
            >
              Master Data Structures &amp; Algorithms with{" "}
              <span style={{ color: "var(--accent-text)" }}>PREPLIX</span>
            </h1>

            <p
              className="text-base sm:text-lg max-w-xl leading-relaxed"
              style={{ color: "var(--text-secondary)" }}
            >
              A clean, distraction-free coding platform designed to take you from fundamentals to
              interview-ready through curated problems, live execution, and consistent tracking.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
              <Link
                href={isAuthenticated ? "/practice" : "/signup"}
                id="hero-cta-primary"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm btn-primary"
              >
                {isAuthenticated ? "Continue Practicing" : "Start Practicing Free"}
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/practice"
                id="hero-cta-secondary"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm btn-ghost"
              >
                <Terminal className="w-4 h-4" style={{ color: "var(--accent-text)" }} />
                Explore Problem Sheet
              </Link>
            </div>

            <div
              className="pt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium"
              style={{ color: "var(--text-muted)" }}
            >
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" style={{ color: "var(--success)" }} />
                C++, Java &amp; JavaScript
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" style={{ color: "var(--success)" }} />
                Real Judge0 Sandbox
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" style={{ color: "var(--success)" }} />
                AI-Assisted Hints
              </span>
            </div>
          </div>

          {/* Right Workspace Preview Card */}
          <div className="lg:col-span-5">
            <div className="tuf-card overflow-hidden">
              <div
                className="px-4 py-3 border-b flex items-center justify-between"
                style={{
                  backgroundColor: "var(--bg-surface)",
                  borderColor: "var(--border)",
                }}
              >
                <div className="flex items-center gap-2">
                  <Code2 className="w-4 h-4" style={{ color: "var(--accent-text)" }} />
                  <span className="text-xs font-semibold" style={{ color: "var(--text-primary)" }}>
                    Two Sum · solution.js
                  </span>
                </div>
                <span
                  className="text-[11px] font-medium px-2 py-0.5 rounded"
                  style={{
                    backgroundColor: "var(--success-soft)",
                    color: "var(--success)",
                  }}
                >
                  Accepted · 42 ms
                </span>
              </div>

              <div
                className="p-5 font-mono text-xs sm:text-[13px] leading-6 overflow-x-auto"
                style={{ backgroundColor: "var(--bg-inset)", color: "var(--text-primary)" }}
              >
                <div>
                  <span style={{ color: "var(--accent-text)" }}>function</span>{" "}
                  <span>twoSum(nums, target)</span> {"{"}
                </div>
                <div className="pl-4">
                  <span style={{ color: "var(--accent-text)" }}>const</span> seen ={" "}
                  <span style={{ color: "var(--accent-text)" }}>new</span> Map();
                </div>
                <div className="pl-4">
                  <span style={{ color: "var(--accent-text)" }}>for</span> (let i = 0; i &lt; nums.length; i++) {"{"}
                </div>
                <div className="pl-8">
                  <span style={{ color: "var(--accent-text)" }}>const</span> need = target - nums[i];
                </div>
                <div className="pl-8">
                  <span style={{ color: "var(--accent-text)" }}>if</span> (seen.has(need)){" "}
                  <span style={{ color: "var(--accent-text)" }}>return</span> [seen.get(need), i];
                </div>
                <div className="pl-8">seen.set(nums[i], i);</div>
                <div className="pl-4">{"}"}</div>
                <div>{"}"}</div>
                <div
                  className="mt-4 pt-3 border-t flex items-center justify-between text-[11px]"
                  style={{ borderColor: "var(--border)", color: "var(--text-muted)" }}
                >
                  <span>Time: O(n) · Space: O(n)</span>
                  <span style={{ color: "var(--success)" }}>3 / 3 test cases passed</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Stats Strip ─── */}
      <section
        className="py-10 border-b"
        style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border)" }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((s) => (
            <div
              key={s.label}
              className="p-5 rounded-xl border flex items-center gap-4"
              style={{
                backgroundColor: "var(--bg-card)",
                borderColor: "var(--border)",
              }}
            >
              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: "var(--accent-soft)",
                  color: "var(--accent-text)",
                }}
              >
                <s.icon className="w-5 h-5" />
              </div>
              <div>
                <div className="text-lg sm:text-xl font-bold heading-font" style={{ color: "var(--text-primary)" }}>
                  {s.value}
                </div>
                <div className="text-xs" style={{ color: "var(--text-secondary)" }}>
                  {s.label}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ─── Core Features ─── */}
      <section className="py-16 md:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mb-12">
            <span
              className="text-xs font-semibold uppercase tracking-wider block mb-2"
              style={{ color: "var(--accent-text)" }}
            >
              Platform Capabilities
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold mb-3" style={{ color: "var(--text-primary)" }}>
              Everything required for structured interview prep
            </h2>
            <p className="text-sm sm:text-base" style={{ color: "var(--text-secondary)" }}>
              No clutter, no guesswork. Follow curated problem sets and build confidence one topic at a time.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((f) => (
              <div key={f.title} className="tuf-card tuf-card-hover p-6 flex flex-col justify-between">
                <div>
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center mb-4 border"
                    style={{
                      backgroundColor: "var(--accent-soft)",
                      borderColor: "var(--accent-border)",
                      color: "var(--accent-text)",
                    }}
                  >
                    <f.icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-semibold mb-2" style={{ color: "var(--text-primary)" }}>
                    {f.title}
                  </h3>
                  <p className="text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                    {f.desc}
                  </p>
                </div>
                <Link
                  href="/practice"
                  className="mt-5 inline-flex items-center gap-1 text-xs font-semibold transition-colors"
                  style={{ color: "var(--accent-text)" }}
                >
                  Open Practice <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Why PREPLIX ─── */}
      <section
        className="py-16 md:py-20 border-y"
        style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border)" }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mb-12">
            <span
              className="text-xs font-semibold uppercase tracking-wider block mb-2"
              style={{ color: "var(--accent-text)" }}
            >
              Why PREPLIX
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold mb-3" style={{ color: "var(--text-primary)" }}>
              Designed for focus and long coding sessions
            </h2>
            <p className="text-sm sm:text-base" style={{ color: "var(--text-secondary)" }}>
              Comfortable contrast, clear hierarchy, and developer-grade tools help you stay consistent every day.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {whyItems.map((item) => (
              <div
                key={item.title}
                className="p-5 rounded-xl border flex gap-4"
                style={{
                  backgroundColor: "var(--bg-card)",
                  borderColor: "var(--border)",
                }}
              >
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: "var(--bg-elevated)",
                    color: "var(--accent-text)",
                  }}
                >
                  <item.icon className="w-4.5 h-4.5" />
                </div>
                <div>
                  <h4 className="text-sm font-semibold mb-1" style={{ color: "var(--text-primary)" }}>
                    {item.title}
                  </h4>
                  <p className="text-xs sm:text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CTA Banner ─── */}
      <section className="py-16 md:py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="tuf-card p-8 sm:p-12 text-center space-y-5">
            <h2 className="text-2xl sm:text-3xl font-bold" style={{ color: "var(--text-primary)" }}>
              Ready to build interview confidence?
            </h2>
            <p className="text-sm sm:text-base max-w-xl mx-auto" style={{ color: "var(--text-secondary)" }}>
              Start solving structured DSA problems today and track your progress across every topic.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
              <Link
                href={isAuthenticated ? "/practice" : "/signup"}
                id="cta-signup-btn"
                className="inline-flex items-center justify-center gap-2 px-7 py-3 text-sm btn-primary"
              >
                {isAuthenticated ? "Go to Practice Hub" : "Create Free Account"}
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/practice"
                id="cta-practice-btn"
                className="inline-flex items-center justify-center gap-2 px-7 py-3 text-sm btn-ghost"
              >
                Browse Problems
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
