"use client";

import { useState, useEffect, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Editor from "@monaco-editor/react";
import axiosClient from "@/utils/axiosClient";
import SubmissionHistory from "@/components/SubmissionHistory";
import ChatAi from "@/components/ChatAi";
import Editorial from "@/components/Editorial";
import { useDispatch, useSelector } from "react-redux";
import { logoutUser } from "@/authSlice";
import { motion, AnimatePresence } from "framer-motion";
import {
  FileText, BookOpen, Code, Code2, CheckCircle, Zap, Play, Terminal, ChevronDown, ChevronUp,
  ArrowLeft, ArrowRight, RotateCcw, Copy, Settings, Maximize2, Sparkles, HelpCircle,
  FlaskConical, MessageSquare, StickyNote, RefreshCw, Check, LogOut, Moon, Sun, AlertTriangle,
  ChevronLeft, ChevronRight
} from "lucide-react";

const langMap = { cpp: "C++", java: "Java", javascript: "JavaScript" };

const C = {
  bg: "#04060F",
  bgSurface: "#0D1120",
  card: "#111827",
  cardHov: "#141d30",
  primary: "#10B981",
  secondary: "#06B6D4",
  accent: "#8B5CF6",
  text: "#F0F4FF",
  muted: "rgba(240,244,255,0.45)",
  border: "rgba(240,244,255,0.07)",
};

export default function ProblemPage() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { problemId } = useParams();
  const { user, isAuthenticated } = useSelector((state) => state.auth);

  // States
  const [problem, setProblem] = useState(null);
  const [loadError, setLoadError] = useState(null);
  const [selectedLanguage, setSelectedLanguage] = useState("javascript");
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [runResult, setRunResult] = useState(null);
  const [submitResult, setSubmitResult] = useState(null);
  const [problemsList, setProblemsList] = useState([]);

  // Editor Settings
  const [editorFontSize, setEditorFontSize] = useState(13);
  const [minimapEnabled, setMinimapEnabled] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showAiChat, setShowAiChat] = useState(false);

  // Tabs
  const [activeLeftTab, setActiveLeftTab] = useState("description");
  const [activeTestCaseTab, setActiveTestCaseTab] = useState(0);

  // Accordions
  const [accordions, setAccordions] = useState({
    topics: false,
    companies: false,
    hint1: false,
    hint2: false,
  });

  // Controls & Navbar Dropdown
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const settingsRef = useRef(null);

  // Editor configuration
  const editorRef = useRef(null);

  // Fetch problem details
  useEffect(() => {
    const fetchProblem = async () => {
      setLoading(true);
      setLoadError(null);
      try {
        const { data } = await axiosClient.get(
          `/problem/getProblemById/${problemId}`
        );
        setProblem(data);

        // Load initial code
        const initial = data.startCode.find(
          (s) => s.language.toLowerCase() === langMap[selectedLanguage].toLowerCase()
        )?.initialCode || "";
        setCode(initial);
      } catch (err) {
        console.warn("Failed to load problem:", err?.message || err);
        setLoadError(
          err?.message === "Network Error"
            ? "Cannot connect to backend API (http://localhost:3000). Please make sure the backend server is running."
            : err?.response?.data?.message || err?.message || "Failed to load problem."
        );
      } finally {
        setLoading(false);
      }
    };
    fetchProblem();
  }, [problemId]);

  // Update code when language changes
  useEffect(() => {
    if (problem) {
      const initial = problem.startCode.find(
        (s) => s.language.toLowerCase() === langMap[selectedLanguage].toLowerCase()
      )?.initialCode || "";
      setCode(initial);
    }
  }, [selectedLanguage, problem]);

  useEffect(() => {
    const fetchAllProblems = async () => {
      try {
        const { data } = await axiosClient.get("/problem/getAllProblem");
        if (Array.isArray(data)) {
          setProblemsList(data);
        }
      } catch (err) {
        console.warn("Failed to load problem list:", err?.message || err);
      }
    };
    fetchAllProblems();
  }, []);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
      if (settingsRef.current && !settingsRef.current.contains(event.target)) {
        setShowSettings(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handlePrevProblem = () => {
    if (problemsList.length === 0) return;
    const currentIndex = problemsList.findIndex((p) => p._id === problemId);
    if (currentIndex > 0) {
      const prevId = problemsList[currentIndex - 1]._id;
      router.push(`/problem/${prevId}`);
    } else {
      alert("This is the first problem.");
    }
  };

  const handleNextProblem = () => {
    if (problemsList.length === 0) return;
    const currentIndex = problemsList.findIndex((p) => p._id === problemId);
    if (currentIndex !== -1 && currentIndex < problemsList.length - 1) {
      const nextId = problemsList[currentIndex + 1]._id;
      router.push(`/problem/${nextId}`);
    } else {
      alert("This is the last problem.");
    }
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch((err) => {
        console.error(`Error attempting to enable fullscreen: ${err.message}`);
      });
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    }
  };

  const handleLogout = () => {
    dispatch(logoutUser());
    setDropdownOpen(false);
  };

  const handleRun = async () => {
    setLoading(true);
    setRunResult(null);
    setActiveLeftTab("result"); // Auto-switch to show compile/run status
    try {
      const { data } = await axiosClient.post(
        `/submittion/run/${problemId}`,
        { code, language: selectedLanguage },
        { timeout: 15000 }
      );
      setRunResult(data);
    } catch (e) {
      setRunResult({ success: false, error: e.message });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitCode = async () => {
    setLoading(true);
    setSubmitResult(null);
    setActiveLeftTab("result"); // Auto-switch to show submission status
    try {
      const { data } = await axiosClient.post(
        `/submittion/submit/${problemId}`,
        { code, language: selectedLanguage }
      );
      setSubmitResult(data);
    } catch (e) {
      setSubmitResult({ accepted: false, error: e.message });
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(code);
    alert("Code copied to clipboard!");
  };

  // Keyboard Shortcuts: Ctrl + ' for Run, Ctrl + Enter for Submit
  const runRef = useRef(handleRun);
  const submitRef = useRef(handleSubmitCode);
  const loadingRef = useRef(loading);

  useEffect(() => {
    runRef.current = handleRun;
    submitRef.current = handleSubmitCode;
    loadingRef.current = loading;
  });

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.ctrlKey) {
        if (e.key === "'" || e.key === '"' || e.code === "Quote") {
          e.preventDefault();
          if (!loadingRef.current) {
            runRef.current();
          }
        } else if (e.key === "Enter") {
          e.preventDefault();
          if (!loadingRef.current) {
            submitRef.current();
          }
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown, true);
    return () => window.removeEventListener("keydown", handleKeyDown, true);
  }, []);

  const resetCode = () => {
    if (problem) {
      const initial = problem.startCode.find(
        (s) => s.language.toLowerCase() === langMap[selectedLanguage].toLowerCase()
      )?.initialCode || "";
      setCode(initial);
    }
  };

  const cap = (str) => {
    if (!str) return "";
    return str.charAt(0).toUpperCase() + str.slice(1);
  };

  const getDifficultyColor = (diff) => {
    switch (diff?.toLowerCase()) {
      case "easy":
        return "rgba(16,185,129,0.15)";
      case "medium":
        return "rgba(245,158,11,0.15)";
      case "hard":
        return "rgba(239,68,68,0.15)";
      default:
        return "rgba(248,250,252,0.1)";
    }
  };

  const getDifficultyTextColor = (diff) => {
    switch (diff?.toLowerCase()) {
      case "easy":
        return "#10B981";
      case "medium":
        return "#F59E0B";
      case "hard":
        return "#EF4444";
      default:
        return C.text;
    }
  };

  if (!problem) {
    if (loadError) {
      return (
        <div className="flex flex-col items-center justify-center h-screen gap-4 px-6 text-center" style={{ background: C.bg, color: C.text }}>
          <AlertTriangle className="w-10 h-10 text-red-400" />
          <div>
            <p className="text-base font-semibold text-red-300">Unable to Load Problem</p>
            <p className="text-xs mt-1 max-w-md" style={{ color: C.muted }}>{loadError}</p>
          </div>
          <div className="flex items-center gap-3 mt-2">
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/30 transition-colors"
            >
              Retry
            </button>
            <Link
              href="/practice"
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-white/5 hover:bg-white/10 border transition-colors"
              style={{ borderColor: C.border, color: C.text }}
            >
              Back to Practice
            </Link>
          </div>
        </div>
      );
    }
    return (
      <div className="flex flex-col items-center justify-center h-screen gap-4" style={{ background: C.bg, color: C.text }}>
        <div className="relative">
          <div className="w-14 h-14 rounded-full border-2 border-transparent animate-spin" style={{ borderTopColor: C.primary, borderRightColor: C.secondary }} />
          <div className="absolute inset-2 rounded-full" style={{ background: `radial-gradient(circle, rgba(16,185,129,0.15), transparent)` }} />
        </div>
        <div className="text-center">
          <p className="text-sm font-semibold" style={{ color: C.text }}>Loading Workspace</p>
          <p className="text-xs mt-1" style={{ color: C.muted }}>Preparing your coding environment…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col overflow-hidden" style={{ background: C.bg, color: C.text }}>

      {/* ─── Workspace Header ─── */}
      <header className="h-14 border-b flex items-center justify-between px-4 z-40" style={{ background: "rgba(7,11,24,0.95)", backdropFilter: "blur(20px)", borderColor: C.border, boxShadow: "0 1px 0 rgba(240,244,255,0.04), 0 4px 24px rgba(0,0,0,0.4)" }}>

        {/* Left Side: Brand and Navigation */}
        <div className="flex items-center gap-3">
          <Link href="/practice" className="flex items-center gap-2 group">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center shadow-lg" style={{ background: `linear-gradient(135deg, ${C.primary}, ${C.secondary})`, boxShadow: `0 0 14px rgba(16,185,129,0.35)` }}>
              <Code2 className="w-4 h-4" style={{ color: "#030712" }} />
            </div>
            <span className="font-bold tracking-widest text-sm uppercase" style={{ fontFamily: "Audiowide", background: `linear-gradient(135deg, ${C.primary}, ${C.secondary})`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>CodeX</span>
          </Link>
          <div className="h-5 w-px" style={{ background: C.border }} />
          <Link href="/practice" className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-all hover:bg-white/5" style={{ color: C.muted }}>
            <ArrowLeft className="w-3.5 h-3.5" /> Problem List
          </Link>
          <div className="flex items-center gap-0.5">
            <button
              onClick={handlePrevProblem}
              className="p-1.5 rounded-lg transition-all hover:bg-white/8 text-gray-500 hover:text-white"
              title="Previous Problem"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={handleNextProblem}
              className="p-1.5 rounded-lg transition-all hover:bg-white/8 text-gray-500 hover:text-white"
              title="Next Problem"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Center: Run & Submit Actions */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleRun}
            disabled={loading}
            title="Run Code (Ctrl + ')"
            className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-semibold transition-all btn-ghost disabled:opacity-40"
          >
            {loading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5 fill-current" />}
            Run
          </button>
          <button
            onClick={handleSubmitCode}
            disabled={loading}
            title="Submit Code (Ctrl + Enter)"
            className="flex items-center gap-1.5 px-5 py-1.5 rounded-lg text-xs font-bold transition-all btn-primary disabled:opacity-40"
          >
            <Check className="w-3.5 h-3.5 stroke-[3]" />
            Submit
          </button>
        </div>

        {/* Right Side: Configuration & Profile Dropdown */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowAiChat(!showAiChat)}
            className={`p-1.5 rounded-lg transition-colors ${showAiChat ? "bg-amber-500/20 text-amber-400" : "hover:bg-white/6 text-amber-400"}`}
            title="Toggle Strike AI Chat"
          >
            <Zap className="w-4 h-4 fill-current" />
          </button>
          <button className="p-1.5 rounded-lg hover:bg-white/6 transition-colors" style={{ color: C.muted }} title="Theme">
            <Sun className="w-4 h-4" />
          </button>
          <button className="px-3 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all" style={{ background: "rgba(16,185,129,0.12)", color: C.primary, border: "1px solid rgba(16,185,129,0.2)" }}>
            <Play className="w-3 h-3 fill-current" /> Start
          </button>
          <button className="px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1 transition-all hover:bg-white/5" style={{ color: C.muted }}>
            🔥 <span>0</span>
          </button>

          <div className="h-5 w-px" style={{ background: C.border }} />

          {/* User Profile */}
          {isAuthenticated && user ? (
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold uppercase text-black ring-2 ring-offset-1 transition-all hover:scale-105"
                style={{ background: `linear-gradient(135deg, ${C.primary}, ${C.secondary})`, ringColor: C.primary, ringOffsetColor: C.bg }}
              >
                {user.firstName ? user.firstName[0] : "U"}
              </button>
              {dropdownOpen && (
                <div
                  className="absolute right-0 mt-3 w-52 rounded-2xl border p-2 shadow-2xl z-50 text-left animate-fade-up"
                  style={{ background: "rgba(13,17,32,0.97)", backdropFilter: "blur(20px)", borderColor: C.border }}
                >
                  <div className="px-3 py-2.5 border-b mb-1 text-xs" style={{ borderColor: C.border, color: C.muted }}>
                    Signed in as
                    <span className="font-semibold block truncate mt-0.5" style={{ color: C.text }}>{user.emailId}</span>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-3 py-2 rounded-xl text-sm transition-colors hover:bg-red-500/10 flex items-center gap-2 font-medium"
                    style={{ color: "#EF4444" }}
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
              className="px-4 py-1.5 rounded-lg text-xs font-semibold transition-all btn-primary"
            >
              Get Started
            </Link>
          )}

        </div>
      </header>

      {/* ─── Dual Workspace Split Panel ─── */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">

        {/* Left Side: Tabs Panel */}
        <div className={`flex flex-col border-r overflow-hidden transition-all duration-300 ${showAiChat ? "w-full lg:w-[35%]" : "w-full lg:w-1/2"}`} style={{ borderColor: C.border, background: "#090D1A" }}>

          {/* Tabs Bar */}
          <div className="flex items-center px-3 border-b" style={{ borderColor: C.border, background: "rgba(4,6,15,0.6)" }}>
            {[
              { id: "result", icon: FlaskConical, label: "Test Result" },
              { id: "description", icon: FileText, label: "Description" },
              { id: "solutions", icon: Code, label: "Solutions" },
              { id: "submittion", icon: HistoryIcon, label: "Submissions" },
              { id: "discussion", icon: MessageSquare, label: "Discussion" },
              { id: "notes", icon: StickyNote, label: "Notes" },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeLeftTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveLeftTab(tab.id)}
                  className={`px-3 py-3 text-xs font-semibold flex items-center gap-1.5 transition-all relative ${isActive ? "tab-active" : ""}`}
                  style={{ color: isActive ? C.text : C.muted }}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Left panel scrollable body */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6" style={{ scrollbarWidth: "thin" }}>

            {/* Description Tab Content */}
            {activeLeftTab === "description" && (
              <article className="space-y-6">

                {/* Title & Badge */}
                <div className="flex items-start justify-between gap-4">
                  <h1 className="text-xl font-bold tracking-tight leading-snug" style={{ color: C.text }}>
                    {problem.title}
                  </h1>
                  <span
                    className="shrink-0 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider"
                    style={{
                      background: getDifficultyColor(problem.difficulty),
                      color: getDifficultyTextColor(problem.difficulty),
                      border: `1px solid ${getDifficultyTextColor(problem.difficulty)}33`,
                    }}
                  >
                    {problem.difficulty}
                  </span>
                </div>

                {/* Tag list */}
                <div className="flex flex-wrap gap-2">
                  <span className="px-2.5 py-1 rounded-full text-xs font-semibold" style={{ background: "rgba(6,182,212,0.1)", color: C.secondary, border: "1px solid rgba(6,182,212,0.2)" }}>
                    {problem.tags}
                  </span>
                </div>

                {/* Problem Description text */}
                <div className="text-sm leading-7" style={{ color: "rgba(240,244,255,0.75)" }}>
                  {problem.description}
                </div>

                {/* Examples */}
                <div className="space-y-3">
                  <h3 className="text-xs font-bold tracking-widest uppercase" style={{ color: C.muted }}>Examples</h3>
                  <div className="space-y-3">
                    {problem.visibleTestCases?.map((ex, i) => (
                      <div
                        key={i}
                        className="rounded-xl p-4 space-y-2.5 font-mono text-xs border-l-2"
                        style={{ background: "rgba(13,17,32,0.7)", border: "1px solid rgba(240,244,255,0.06)", borderLeftColor: C.accent, borderLeftWidth: "2px" }}
                      >
                        <h4 className="font-bold text-xs uppercase tracking-wider" style={{ color: C.accent }}>Example {i + 1}</h4>
                        <div className="space-y-1.5" style={{ color: "rgba(240,244,255,0.7)" }}>
                          <p><span className="font-semibold" style={{ color: C.text }}>Input:</span> {ex.input}</p>
                          <p><span className="font-semibold" style={{ color: C.text }}>Output:</span> {ex.output}</p>
                          {ex.explanation && <p className="italic" style={{ color: C.muted }}><span className="font-semibold not-italic" style={{ color: C.text }}>Explanation:</span> {ex.explanation}</p>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Constraints section */}
                <div className="space-y-2">
                  <h3 className="text-xs font-bold tracking-widest uppercase" style={{ color: C.muted }}>Constraints</h3>
                  <div className="rounded-xl p-4 font-mono text-xs space-y-1.5" style={{ background: "rgba(13,17,32,0.7)", border: "1px solid rgba(240,244,255,0.06)" }}>
                    <p style={{ color: "rgba(240,244,255,0.65)" }}>• 0 ≤ s.length ≤ 5 × 10⁴</p>
                    <p style={{ color: "rgba(240,244,255,0.65)" }}>• s consists of English letters, digits, symbols and spaces</p>
                  </div>
                </div>

                {/* Accordions */}
                <div className="pt-4 border-t" style={{ borderColor: "rgba(248,250,252,0.05)" }}>
                  {[
                    { id: "topics", title: "Topics", content: problem.tags },
                    { id: "companies", title: "Companies", content: "Amazon, Google, Microsoft, Facebook" },
                    { id: "hint1", title: "Hint 1", content: "Use a sliding window approach with two pointers." },
                    { id: "hint2", title: "Hint 2", content: "Store character indexes in a map to skip duplicate ranges." },
                  ].map((acc) => {
                    const isOpen = accordions[acc.id];
                    return (
                      <div key={acc.id} className="border-b" style={{ borderColor: "rgba(248,250,252,0.05)" }}>
                        <button
                          onClick={() => setAccordions((prev) => ({ ...prev, [acc.id]: !prev[acc.id] }))}
                          className="w-full py-4 flex items-center justify-between text-sm font-semibold text-gray-300 hover:text-white transition-colors"
                        >
                          <span>{acc.title}</span>
                          {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                        </button>
                        <AnimatePresence initial={false}>
                          {isOpen && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.2 }}
                              className="overflow-hidden"
                            >
                              <p className="pb-4 text-xs font-medium text-gray-400 leading-relaxed">
                                {acc.content}
                              </p>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                </div>

              </article>
            )}

            {/* Test Result / Runs View */}
            {activeLeftTab === "result" && (
              <div className="space-y-6">
                <h3 className="text-base font-bold flex items-center gap-2" style={{ fontFamily: "Audiowide" }}>
                  <FlaskConical className="w-5 h-5 text-emerald-400" /> Execution Results
                </h3>

                {/* Compilation / Submission Results */}
                {submitResult ? (
                  <div
                    className="p-5 rounded-2xl border space-y-4"
                    style={{
                      background: submitResult.accepted ? "rgba(16,185,129,0.05)" : "rgba(239,68,68,0.05)",
                      borderColor: submitResult.accepted ? `${C.primary}33` : "rgba(239,68,68,0.3)",
                    }}
                  >
                    <div className="flex items-center gap-2">
                      {submitResult.accepted ? (
                        <CheckCircle className="w-6 h-6 text-emerald-400" />
                      ) : (
                        <AlertTriangle className="w-6 h-6 text-red-400" />
                      )}
                      <span className="text-lg font-bold" style={{ color: submitResult.accepted ? "#10B981" : "#EF4444" }}>
                        {submitResult.accepted ? "Accepted!" : cap(submitResult.status || "Wrong Answer")}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-xs font-medium text-gray-400">
                      <div>
                        <p>Total Test Cases:</p>
                        <p className="text-sm font-bold text-white mt-0.5">{submitResult.totalTestCases || 0}</p>
                      </div>
                      <div>
                        <p>Passed Test Cases:</p>
                        <p className="text-sm font-bold text-white mt-0.5">{submitResult.passedTestCases || 0}</p>
                      </div>
                      <div>
                        <p>Runtime:</p>
                        <p className="text-sm font-bold text-white mt-0.5">{submitResult.runtime || 0} ms</p>
                      </div>
                      <div>
                        <p>Memory:</p>
                        <p className="text-sm font-bold text-white mt-0.5">{submitResult.memory || 0} KB</p>
                      </div>
                    </div>

                    {submitResult.errorMessage && (
                      <div className="mt-4 p-4 rounded-xl bg-black/30 border border-red-500/20 font-mono text-xs text-red-300 overflow-x-auto">
                        <strong>Error Message:</strong>
                        <pre className="mt-1 whitespace-pre-wrap">{submitResult.errorMessage}</pre>
                      </div>
                    )}
                  </div>
                ) : runResult ? (
                  <div
                    className="p-5 rounded-2xl border space-y-4"
                    style={{
                      background: runResult.success ? "rgba(16,185,129,0.05)" : "rgba(239,68,68,0.05)",
                      borderColor: runResult.success ? `${C.primary}33` : "rgba(239,68,68,0.3)",
                    }}
                  >
                    <div className="flex items-center gap-2">
                      {runResult.success ? (
                        <CheckCircle className="w-6 h-6 text-emerald-400" />
                      ) : (
                        <AlertTriangle className="w-6 h-6 text-red-400" />
                      )}
                      <span className="text-lg font-bold" style={{ color: runResult.success ? "#10B981" : "#EF4444" }}>
                        {runResult.success ? "All Passed!" : "Execution Error"}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-xs font-medium text-gray-400">
                      <div>
                        <p>Runtime:</p>
                        <p className="text-sm font-bold text-white mt-0.5">{(runResult.runtime || 0).toFixed(2)} s</p>
                      </div>
                      <div>
                        <p>Memory:</p>
                        <p className="text-sm font-bold text-white mt-0.5">{runResult.memory || 0} KB</p>
                      </div>
                    </div>

                    {runResult.testCases && (
                      <div className="space-y-3 mt-4">
                        <p className="text-xs font-semibold text-gray-400">Test Cases Details:</p>
                        {runResult.testCases.map((tc, idx) => (
                          <div key={idx} className="p-3.5 rounded-xl bg-black/20 border border-white/5 space-y-2 text-xs font-mono">
                            <p className="font-bold text-cyan-400">Test Case {idx + 1}:</p>
                            <p className="text-gray-400">Stdout: <span className="text-white">{tc.stdout || "none"}</span></p>
                            {tc.stderr && <p className="text-red-400">Stderr: <span className="text-red-300">{tc.stderr}</span></p>}
                            {tc.compile_output && <p className="text-red-400">Compile Output: <span className="text-red-300 whitespace-pre-wrap">{tc.compile_output}</span></p>}
                            <p className="text-gray-400">Status: <span className={tc.status?.id === 3 ? "text-emerald-400" : "text-red-400"}>{tc.status?.description}</span></p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-12 text-gray-500 font-medium">
                    <Terminal className="w-8 h-8 mb-2 opacity-50" />
                    <span>Run or Submit your solution to see results here.</span>
                  </div>
                )}
              </div>
            )}

            {/* Editorial solutions */}
            {activeLeftTab === "solutions" && (
              <div className="space-y-4">
                {problem.referenceSolution?.length ? (
                  problem.referenceSolution.map((sol, i) => (
                    <div
                      key={i}
                      className="border rounded-xl overflow-hidden shadow-sm"
                      style={{ borderColor: "rgba(248,250,252,0.05)" }}
                    >
                      <div className="bg-gray-800 px-4 py-2.5 flex items-center space-x-2 border-b" style={{ borderColor: "rgba(248,250,252,0.05)" }}>
                        <Code className="w-4 h-4 text-cyan-400" />
                        <span className="text-xs font-bold uppercase">{sol.language} Solution</span>
                      </div>
                      <pre className="p-4 overflow-x-auto bg-black/40 text-white font-mono text-xs">
                        <code>{sol.completeCode}</code>
                      </pre>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-400">No reference solutions yet.</p>
                )}
              </div>
            )}

            {/* Submissions */}
            {activeLeftTab === "submittion" && (
              <SubmissionHistory problemId={problemId} />
            )}

            {/* Discussions */}
            {activeLeftTab === "discussion" && (
              <div className="py-6 text-center text-gray-500 text-sm font-medium">
                <MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-50" />
                Community discussion boards are currently loading.
              </div>
            )}

            {/* Notes */}
            {activeLeftTab === "notes" && (
              <div className="py-6 text-center text-gray-500 text-sm font-medium">
                <StickyNote className="w-8 h-8 mx-auto mb-2 opacity-50" />
                Your private notes for this problem will automatically save here.
              </div>
            )}

          </div>

        </div>

        {/* Right Side: Split Editor and Console */}
        <div className="flex-1 flex flex-col overflow-hidden bg-[#11131E]">

          {/* Top Panel: Editor */}
          <div className="h-[60%] flex flex-col border-b overflow-hidden" style={{ borderColor: C.border }}>

            {/* Editor Utilities Bar */}
            <div className="h-11 border-b flex items-center justify-between px-4" style={{ borderColor: C.border, background: "rgba(4,6,15,0.7)" }}>
              <div className="flex items-center gap-2.5">

                {/* Language Dropdown Selector */}
                <div className="relative">
                  <select
                    value={selectedLanguage}
                    onChange={(e) => setSelectedLanguage(e.target.value)}
                    className="px-3 py-1.5 rounded-lg text-xs font-bold focus:outline-none appearance-none pr-7 cursor-pointer"
                    style={{ background: "rgba(13,17,32,0.9)", border: `1px solid ${C.border}`, color: C.text }}
                  >
                    {Object.keys(langMap).map((lang) => (
                      <option key={lang} value={lang}>{langMap[lang]}</option>
                    ))}
                  </select>
                  <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-[8px]" style={{ color: C.muted }}>▼</div>
                </div>

                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full" style={{ background: "rgba(16,185,129,0.1)", color: C.primary, border: "1px solid rgba(16,185,129,0.2)" }}>
                  Auto-ON
                </span>

              </div>

              {/* Action Icons */}
              <div className="flex items-center gap-1">
                {[
                  { icon: Copy, onClick: copyToClipboard, title: "Copy code" },
                  { icon: RotateCcw, onClick: resetCode, title: "Reset code" },
                  { icon: Settings, onClick: () => setShowSettings(!showSettings), title: "Editor settings" },
                  { icon: Maximize2, onClick: toggleFullscreen, title: "Fullscreen" },
                ].map(({ icon: Icon, onClick, title }) => (
                  <button
                    key={title}
                    onClick={onClick}
                    title={title}
                    className="p-1.5 rounded-lg transition-all hover:bg-white/8"
                    style={{ color: C.muted }}
                  >
                    <Icon className="w-3.5 h-3.5" />
                  </button>
                ))}
              </div>

            </div>

            {/* Monaco Instance */}
            <div className="flex-1 overflow-hidden relative">
              {showSettings && (
                <div
                  ref={settingsRef}
                  className="absolute right-4 top-2 rounded-2xl border p-4 shadow-2xl z-50 text-left w-52 flex flex-col gap-3 animate-fade-up"
                  style={{ background: "rgba(9,13,26,0.97)", backdropFilter: "blur(20px)", borderColor: C.border }}
                >
                  <div className="flex flex-col gap-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest" style={{ color: C.muted }}>Font Size</label>
                    <div className="flex gap-1.5">
                      {[12, 13, 14, 16].map((size) => (
                        <button
                          key={size}
                          onClick={() => setEditorFontSize(size)}
                          className="px-2 py-1 text-xs rounded-lg border transition-all font-semibold"
                          style={{
                            borderColor: editorFontSize === size ? C.primary : C.border,
                            background: editorFontSize === size ? "rgba(16,185,129,0.12)" : "transparent",
                            color: editorFontSize === size ? C.primary : C.muted,
                          }}
                        >
                          {size}px
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="h-[1px] bg-white/5" />
                  <button
                    onClick={() => setMinimapEnabled(!minimapEnabled)}
                    className="text-xs font-semibold flex items-center justify-between text-gray-300 hover:text-white"
                  >
                    <span>Show Minimap</span>
                    <div
                      className="w-8 h-4 rounded-full relative transition-all"
                      style={{
                        background: minimapEnabled ? C.primary : "rgba(248,250,252,0.15)",
                      }}
                    >
                      <div
                        className="w-3.5 h-3.5 rounded-full bg-white absolute top-[1px] transition-all"
                        style={{
                          left: minimapEnabled ? "17px" : "1px",
                        }}
                      />
                    </div>
                  </button>
                </div>
              )}
              <Editor
                className="w-full h-full"
                language={selectedLanguage === "cpp" ? "cpp" : selectedLanguage}
                value={code}
                onChange={(v) => setCode(v || "")}
                theme="vs-dark"
                options={{
                  automaticLayout: true,
                  minimap: { enabled: minimapEnabled },
                  fontSize: editorFontSize,
                  lineHeight: 22,
                  fontFamily: "JetBrains Mono, Fira Code, Courier New, monospace",
                  fontLigatures: true,
                  cursorBlinking: "smooth",
                  smoothScrolling: true,
                  scrollbar: { vertical: "visible", horizontal: "visible", verticalScrollbarSize: 5 },
                  padding: { top: 12, bottom: 12 },
                  renderLineHighlight: "gutter",
                }}
              />
            </div>

          </div>

          <div className="flex-1 flex flex-col overflow-hidden" style={{ background: "#070B18" }}>

            {/* Console Header */}
            <div className="h-10 border-b flex items-center px-4" style={{ borderColor: C.border, background: "rgba(4,6,15,0.6)" }}>
              <span className="text-xs font-bold tracking-widest uppercase flex items-center gap-1.5" style={{ color: C.secondary }}>
                <Terminal className="w-3.5 h-3.5" /> Test Cases
              </span>
            </div>

            {/* Console Body */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">

              {/* Test Case Tab Headers */}
              <div className="flex items-center gap-1.5">
                {problem.visibleTestCases?.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveTestCaseTab(idx)}
                    className="px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all"
                    style={{
                      background: activeTestCaseTab === idx ? "rgba(6,182,212,0.12)" : "rgba(240,244,255,0.03)",
                      color: activeTestCaseTab === idx ? C.secondary : C.muted,
                      border: "1px solid",
                      borderColor: activeTestCaseTab === idx ? "rgba(6,182,212,0.25)" : C.border,
                    }}
                  >
                    Case {idx + 1}
                  </button>
                ))}
              </div>

              {/* Case inputs details */}
              {problem.visibleTestCases?.[activeTestCaseTab] && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-widest mb-1.5" style={{ color: C.muted }}>Input</label>
                    <div
                      className="p-3.5 rounded-xl font-mono text-xs"
                      style={{ background: "rgba(13,17,32,0.8)", border: `1px solid ${C.border}`, color: "rgba(240,244,255,0.75)" }}
                    >
                      {problem.visibleTestCases[activeTestCaseTab].input}
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-widest mb-1.5" style={{ color: C.muted }}>Expected Output</label>
                    <div
                      className="p-3.5 rounded-xl font-mono text-xs"
                      style={{ background: "rgba(13,17,32,0.8)", border: `1px solid ${C.border}`, color: "rgba(240,244,255,0.75)" }}
                    >
                      {problem.visibleTestCases[activeTestCaseTab].output}
                    </div>
                  </div>
                </div>
              )}

            </div>

          </div>

        </div>

        {showAiChat && (
          <div className="w-full lg:w-[30%] flex flex-col border-l overflow-hidden bg-[#090D1A] transition-all duration-300" style={{ borderColor: C.border }}>
            <ChatAi problem={problem} code={code} language={selectedLanguage} onClose={() => setShowAiChat(false)} />
          </div>
        )}

      </div>

    </div>
  );
}

// Simple history fallback icon
function HistoryIcon(props) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M12 8v4l3 3" />
      <path d="M3.05 11a9 9 0 1 1 .5 4m-.5 5v-5h5" />
    </svg>
  );
}
