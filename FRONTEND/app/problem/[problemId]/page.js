"use client";

import { useState, useEffect, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Editor from "@monaco-editor/react";
import axiosClient from "@/utils/axiosClient";
import SubmissionHistory from "@/components/SubmissionHistory";
import ChatAi from "@/components/ChatAi";
import BrandLogo from "@/components/BrandLogo";
import DifficultyBadge from "@/components/DifficultyBadge";
import { useTheme } from "@/components/ThemeProvider";
import { useDispatch, useSelector } from "react-redux";
import { logoutUser } from "@/authSlice";
import {
  FileText,
  Code,
  CheckCircle2,
  Play,
  Terminal,
  ChevronDown,
  ChevronUp,
  ArrowLeft,
  RotateCcw,
  Copy,
  Settings,
  Maximize2,
  Sparkles,
  FlaskConical,
  MessageSquare,
  StickyNote,
  RefreshCw,
  Check,
  LogOut,
  Moon,
  Sun,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Clock,
  Shield,
} from "lucide-react";

const langMap = { cpp: "C++", java: "Java", javascript: "JavaScript" };

export default function ProblemPage() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { problemId } = useParams();
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const { theme, toggleTheme } = useTheme();

  // States
  const [problem, setProblem] = useState(null);
  const [loadError, setLoadError] = useState(null);
  const [selectedLanguage, setSelectedLanguage] = useState("javascript");
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [runResult, setRunResult] = useState(null);
  const [submitResult, setSubmitResult] = useState(null);
  const [problemsList, setProblemsList] = useState([]);
  const [copied, setCopied] = useState(false);

  // Editor Settings
  const [editorFontSize, setEditorFontSize] = useState(14);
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

  // Resizable split-pane state
  const [editorHeightPercent, setEditorHeightPercent] = useState(60);
  const isDraggingRef = useRef(false);
  const rightPanelRef = useRef(null);

  // Fetch problem details
  useEffect(() => {
    const fetchProblem = async () => {
      setLoading(true);
      setLoadError(null);
      try {
        const { data } = await axiosClient.get(`/problem/getProblemById/${problemId}`);
        setProblem(data);

        const initial =
          data.startCode?.find(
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
      const initial =
        problem.startCode?.find(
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
      router.push(`/problem/${problemsList[currentIndex - 1]._id}`);
    } else {
      alert("This is the first problem.");
    }
  };

  const handleNextProblem = () => {
    if (problemsList.length === 0) return;
    const currentIndex = problemsList.findIndex((p) => p._id === problemId);
    if (currentIndex !== -1 && currentIndex < problemsList.length - 1) {
      router.push(`/problem/${problemsList[currentIndex + 1]._id}`);
    } else {
      alert("This is the last problem.");
    }
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch((err) => {
        console.warn("Fullscreen error:", err?.message || err);
      });
    } else if (document.exitFullscreen) {
      document.exitFullscreen();
    }
  };

  const handleLogout = () => {
    dispatch(logoutUser());
    setDropdownOpen(false);
  };

  const handleRun = async () => {
    setLoading(true);
    setRunResult(null);
    setSubmitResult(null);
    setActiveLeftTab("result");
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
    setRunResult(null);
    setActiveLeftTab("result");
    try {
      const { data } = await axiosClient.post(`/submittion/submit/${problemId}`, {
        code,
        language: selectedLanguage,
      });
      setSubmitResult(data);
    } catch (e) {
      setSubmitResult({ accepted: false, errorMessage: e.message });
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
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
      const initial =
        problem.startCode?.find(
          (s) => s.language.toLowerCase() === langMap[selectedLanguage].toLowerCase()
        )?.initialCode || "";
      setCode(initial);
    }
  };

  // Resizable split-pane drag handlers
  const handleDragStart = (e) => {
    e.preventDefault();
    isDraggingRef.current = true;
    document.body.style.cursor = "row-resize";
    document.body.style.userSelect = "none";

    const onMouseMove = (moveEvent) => {
      if (!isDraggingRef.current || !rightPanelRef.current) return;
      const rect = rightPanelRef.current.getBoundingClientRect();
      const offsetY = moveEvent.clientY - rect.top;
      const pct = (offsetY / rect.height) * 100;
      setEditorHeightPercent(Math.min(85, Math.max(20, pct)));
    };

    const onMouseUp = () => {
      isDraggingRef.current = false;
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseup", onMouseUp);
    };

    document.addEventListener("mousemove", onMouseMove);
    document.addEventListener("mouseup", onMouseUp);
  };

  const cap = (str) => {
    if (!str) return "";
    return str.charAt(0).toUpperCase() + str.slice(1);
  };

  if (!problem) {
    if (loadError) {
      return (
        <div
          className="flex flex-col items-center justify-center h-screen gap-4 px-6 text-center"
          style={{ backgroundColor: "var(--bg-base)", color: "var(--text-primary)" }}
        >
          <AlertTriangle className="w-9 h-9" style={{ color: "var(--danger)" }} />
          <div>
            <p className="text-base font-semibold" style={{ color: "var(--text-primary)" }}>
              Unable to Load Problem
            </p>
            <p className="text-xs mt-1 max-w-md" style={{ color: "var(--text-secondary)" }}>
              {loadError}
            </p>
          </div>
          <div className="flex items-center gap-3 mt-2">
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 text-xs btn-primary cursor-pointer"
            >
              Retry
            </button>
            <Link href="/practice" className="px-4 py-2 text-xs btn-ghost">
              Back to Practice
            </Link>
          </div>
        </div>
      );
    }

    return (
      <div
        className="flex flex-col items-center justify-center h-screen gap-3"
        style={{ backgroundColor: "var(--bg-base)", color: "var(--text-primary)" }}
      >
        <RefreshCw className="w-7 h-7 animate-spin" style={{ color: "var(--accent)" }} />
        <div className="text-center">
          <p className="text-sm font-semibold">Loading Workspace</p>
          <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
            Preparing editor and test cases...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen lg:h-screen flex flex-col lg:overflow-hidden"
      style={{ backgroundColor: "var(--bg-base)", color: "var(--text-primary)" }}
    >
      {/* ─── Workspace Top Header ─── */}
      <header
        className="h-14 border-b flex items-center justify-between px-3 sm:px-4 shrink-0 z-40"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border)",
        }}
      >
        {/* Left: Brand & Problem Navigation */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          <BrandLogo href="/practice" size="sm" />

          <div className="hidden sm:block h-4 w-px" style={{ backgroundColor: "var(--border)" }} />

          <Link
            href="/practice"
            className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors"
            style={{ color: "var(--text-secondary)" }}
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Problem List
          </Link>

          <div className="flex items-center gap-1">
            <button
              onClick={handlePrevProblem}
              className="p-1.5 rounded-md border transition-colors cursor-pointer"
              style={{
                borderColor: "var(--border)",
                backgroundColor: "var(--bg-card)",
                color: "var(--text-secondary)",
              }}
              title="Previous Problem"
              aria-label="Previous Problem"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={handleNextProblem}
              className="p-1.5 rounded-md border transition-colors cursor-pointer"
              style={{
                borderColor: "var(--border)",
                backgroundColor: "var(--bg-card)",
                color: "var(--text-secondary)",
              }}
              title="Next Problem"
              aria-label="Next Problem"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Center: Run & Submit */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleRun}
            disabled={loading}
            title="Run Code (Ctrl + ')"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs btn-ghost cursor-pointer"
          >
            {loading ? (
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Play className="w-3.5 h-3.5" style={{ color: "var(--text-secondary)" }} />
            )}
            Run
          </button>

          <button
            onClick={handleSubmitCode}
            disabled={loading}
            title="Submit Code (Ctrl + Enter)"
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-semibold text-white transition-opacity cursor-pointer disabled:opacity-50"
            style={{ backgroundColor: "var(--success)" }}
          >
            <Check className="w-3.5 h-3.5 stroke-[2.5]" />
            Submit
          </button>
        </div>

        {/* Right: AI Assistant, Theme Toggle, Profile */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowAiChat(!showAiChat)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer"
            style={{
              backgroundColor: showAiChat ? "var(--accent-soft)" : "var(--bg-card)",
              borderColor: showAiChat ? "var(--accent-border)" : "var(--border)",
              color: showAiChat ? "var(--accent-text)" : "var(--text-secondary)",
            }}
            title="Toggle PREPLIX AI Assistant"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span className="hidden md:inline">AI Help</span>
          </button>

          <button
            onClick={toggleTheme}
            className="p-1.5 rounded-lg border transition-colors cursor-pointer"
            style={{
              backgroundColor: "var(--bg-card)",
              borderColor: "var(--border)",
              color: "var(--text-secondary)",
            }}
            title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
            aria-label="Toggle theme"
          >
            {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <div className="h-4 w-px" style={{ backgroundColor: "var(--border)" }} />

          {isAuthenticated && user ? (
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold uppercase text-white cursor-pointer"
                style={{ backgroundColor: "var(--accent)" }}
                aria-label="User menu"
              >
                {user.firstName ? user.firstName[0] : "U"}
              </button>
              {dropdownOpen && (
                <div
                  className="absolute right-0 mt-2 w-52 rounded-xl border p-1.5 z-50 text-left animate-fade-up"
                  style={{
                    backgroundColor: "var(--bg-card)",
                    borderColor: "var(--border)",
                    boxShadow: "var(--shadow-md)",
                  }}
                >
                  <div className="px-3 py-2 border-b mb-1" style={{ borderColor: "var(--border)" }}>
                    <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                      Signed in as
                    </p>
                    <p className="text-xs font-semibold truncate mt-0.5" style={{ color: "var(--text-primary)" }}>
                      {user.emailId}
                    </p>
                  </div>
                  {user.role === "admin" && (
                    <Link
                      href="/admin"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium"
                      style={{ color: "var(--text-primary)" }}
                    >
                      <Shield className="w-3.5 h-3.5" style={{ color: "var(--accent-text)" }} />
                      Admin Panel
                    </Link>
                  )}
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-3 py-2 rounded-lg text-xs flex items-center gap-2 font-medium cursor-pointer"
                    style={{ color: "var(--danger)" }}
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link href="/signup" className="px-3.5 py-1.5 text-xs btn-primary">
              Get Started
            </Link>
          )}
        </div>
      </header>

      {/* ─── Dual Workspace Split Panel ─── */}
      <div className="flex-1 flex flex-col lg:flex-row lg:overflow-hidden">
        {/* Left Side: Problem Description & Tabs */}
        <div
          className={`flex flex-col lg:border-r overflow-hidden transition-all duration-200 ${
            showAiChat ? "w-full lg:w-[36%]" : "w-full lg:w-[48%]"
          }`}
          style={{ borderColor: "var(--border)", backgroundColor: "var(--bg-surface)" }}
        >
          {/* Tabs Bar */}
          <div
            className="flex items-center px-3 border-b overflow-x-auto shrink-0"
            style={{ borderColor: "var(--border)", backgroundColor: "var(--bg-card)" }}
          >
            {[
              { id: "description", icon: FileText, label: "Description" },
              { id: "result", icon: FlaskConical, label: "Test Result" },
              { id: "solutions", icon: Code, label: "Solutions" },
              { id: "submittion", icon: Clock, label: "Submissions" },
              { id: "discussion", icon: MessageSquare, label: "Discussion" },
              { id: "notes", icon: StickyNote, label: "Notes" },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeLeftTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveLeftTab(tab.id)}
                  className={`px-3 py-3 text-xs font-medium flex items-center gap-1.5 whitespace-nowrap transition-colors relative cursor-pointer ${
                    isActive ? "tab-active" : ""
                  }`}
                  style={{ color: isActive ? "var(--text-primary)" : "var(--text-muted)" }}
                >
                  <Icon
                    className="w-3.5 h-3.5"
                    style={isActive ? { color: "var(--accent-text)" } : undefined}
                  />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Left Panel Scrollable Body */}
          <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
            {/* Description Tab */}
            {activeLeftTab === "description" && (
              <article className="space-y-6">
                {/* Title & Difficulty */}
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <h1
                      className="text-xl font-bold leading-snug"
                      style={{ color: "var(--text-primary)" }}
                    >
                      {problem.title}
                    </h1>
                    <DifficultyBadge difficulty={problem.difficulty} />
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <span
                      className="px-2.5 py-0.5 rounded-md text-xs font-medium border"
                      style={{
                        backgroundColor: "var(--bg-inset)",
                        borderColor: "var(--border)",
                        color: "var(--text-secondary)",
                      }}
                    >
                      {problem.tags}
                    </span>
                  </div>
                </div>

                {/* Problem Statement */}
                <div
                  className="text-sm leading-7 whitespace-pre-line"
                  style={{ color: "var(--text-secondary)" }}
                >
                  {problem.description}
                </div>

                {/* Examples */}
                <div className="space-y-3">
                  <h3
                    className="text-xs font-semibold uppercase tracking-wider"
                    style={{ color: "var(--text-muted)" }}
                  >
                    Examples
                  </h3>
                  <div className="space-y-3">
                    {problem.visibleTestCases?.map((ex, i) => (
                      <div
                        key={i}
                        className="rounded-xl p-4 space-y-2 font-mono text-xs border border-l-2"
                        style={{
                          backgroundColor: "var(--bg-inset)",
                          borderColor: "var(--border)",
                          borderLeftColor: "var(--accent)",
                        }}
                      >
                        <div
                          className="font-sans text-xs font-semibold"
                          style={{ color: "var(--text-primary)" }}
                        >
                          Example {i + 1}
                        </div>
                        <div className="space-y-1.5" style={{ color: "var(--text-secondary)" }}>
                          <p>
                            <span className="font-semibold" style={{ color: "var(--text-primary)" }}>
                              Input:{" "}
                            </span>
                            {ex.input}
                          </p>
                          <p>
                            <span className="font-semibold" style={{ color: "var(--text-primary)" }}>
                              Output:{" "}
                            </span>
                            {ex.output}
                          </p>
                          {ex.explanation && (
                            <p className="font-sans pt-1" style={{ color: "var(--text-muted)" }}>
                              <span className="font-semibold" style={{ color: "var(--text-secondary)" }}>
                                Explanation:{" "}
                              </span>
                              {ex.explanation}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Constraints */}
                <div className="space-y-2">
                  <h3
                    className="text-xs font-semibold uppercase tracking-wider"
                    style={{ color: "var(--text-muted)" }}
                  >
                    Constraints
                  </h3>
                  <div
                    className="rounded-xl p-4 font-mono text-xs space-y-1.5 border"
                    style={{
                      backgroundColor: "var(--bg-inset)",
                      borderColor: "var(--border)",
                      color: "var(--text-secondary)",
                    }}
                  >
                    <p>• Follow input format shown in examples</p>
                    <p>• Aim for optimal time and space complexity</p>
                  </div>
                </div>

                {/* Collapsible Accordions */}
                <div className="pt-2 border-t" style={{ borderColor: "var(--border)" }}>
                  {[
                    { id: "topics", title: "Topics", content: problem.tags },
                    { id: "companies", title: "Companies", content: "Amazon, Google, Microsoft, Meta" },
                    {
                      id: "hint1",
                      title: "Hint 1",
                      content: "Break the problem down on a small example and look for invariants.",
                    },
                    {
                      id: "hint2",
                      title: "Hint 2",
                      content: "Consider whether sorting, hashing, or two pointers reduces redundant work.",
                    },
                  ].map((acc) => {
                    const isOpen = accordions[acc.id];
                    return (
                      <div key={acc.id} className="border-b" style={{ borderColor: "var(--border)" }}>
                        <button
                          onClick={() =>
                            setAccordions((prev) => ({ ...prev, [acc.id]: !prev[acc.id] }))
                          }
                          className="w-full py-3.5 flex items-center justify-between text-xs font-semibold transition-colors cursor-pointer"
                          style={{ color: "var(--text-primary)" }}
                        >
                          <span>{acc.title}</span>
                          {isOpen ? (
                            <ChevronUp className="w-4 h-4" style={{ color: "var(--text-muted)" }} />
                          ) : (
                            <ChevronDown className="w-4 h-4" style={{ color: "var(--text-muted)" }} />
                          )}
                        </button>
                        {isOpen && (
                          <p
                            className="pb-3.5 text-xs leading-relaxed"
                            style={{ color: "var(--text-secondary)" }}
                          >
                            {acc.content}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </article>
            )}

            {/* Test Result / Runs View */}
            {activeLeftTab === "result" && (
              <div className="space-y-5">
                <h3
                  className="text-sm font-semibold flex items-center gap-2"
                  style={{ color: "var(--text-primary)" }}
                >
                  <FlaskConical className="w-4 h-4" style={{ color: "var(--accent-text)" }} />
                  Execution Results
                </h3>

                {loading ? (
                  <div
                    className="tuf-card p-8 flex flex-col items-center justify-center gap-2.5"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    <RefreshCw className="w-5 h-5 animate-spin" style={{ color: "var(--accent)" }} />
                    <span className="text-xs font-medium">Running against test cases...</span>
                  </div>
                ) : submitResult ? (
                  <div
                    className="p-5 rounded-xl border space-y-4"
                    style={{
                      backgroundColor: submitResult.accepted
                        ? "var(--success-soft)"
                        : "var(--danger-soft)",
                      borderColor: submitResult.accepted
                        ? "var(--success-border)"
                        : "var(--danger-border)",
                    }}
                  >
                    <div className="flex items-center gap-2.5">
                      {submitResult.accepted ? (
                        <CheckCircle2 className="w-5 h-5" style={{ color: "var(--success)" }} />
                      ) : (
                        <AlertTriangle className="w-5 h-5" style={{ color: "var(--danger)" }} />
                      )}
                      <span
                        className="text-base font-bold"
                        style={{ color: submitResult.accepted ? "var(--success)" : "var(--danger)" }}
                      >
                        {submitResult.accepted
                          ? "Accepted"
                          : cap(submitResult.status || "Wrong Answer")}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {[
                        { label: "Total Cases", val: submitResult.totalTestCases || 0 },
                        { label: "Passed", val: submitResult.passedTestCases || 0 },
                        { label: "Runtime", val: `${submitResult.runtime || 0} ms` },
                        { label: "Memory", val: `${submitResult.memory || 0} KB` },
                      ].map((m) => (
                        <div
                          key={m.label}
                          className="p-3 rounded-lg border"
                          style={{
                            backgroundColor: "var(--bg-card)",
                            borderColor: "var(--border)",
                          }}
                        >
                          <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                            {m.label}
                          </p>
                          <p
                            className="text-sm font-bold font-mono mt-0.5"
                            style={{ color: "var(--text-primary)" }}
                          >
                            {m.val}
                          </p>
                        </div>
                      ))}
                    </div>

                    {submitResult.errorMessage && (
                      <div
                        className="p-3.5 rounded-lg border font-mono text-xs overflow-x-auto"
                        style={{
                          backgroundColor: "var(--bg-inset)",
                          borderColor: "var(--danger-border)",
                          color: "var(--danger)",
                        }}
                      >
                        <strong className="block mb-1 font-sans">Details:</strong>
                        <pre className="whitespace-pre-wrap">{submitResult.errorMessage}</pre>
                      </div>
                    )}
                  </div>
                ) : runResult ? (
                  <div
                    className="p-5 rounded-xl border space-y-4"
                    style={{
                      backgroundColor: runResult.success
                        ? "var(--success-soft)"
                        : "var(--danger-soft)",
                      borderColor: runResult.success
                        ? "var(--success-border)"
                        : "var(--danger-border)",
                    }}
                  >
                    <div className="flex items-center gap-2.5">
                      {runResult.success ? (
                        <CheckCircle2 className="w-5 h-5" style={{ color: "var(--success)" }} />
                      ) : (
                        <AlertTriangle className="w-5 h-5" style={{ color: "var(--danger)" }} />
                      )}
                      <span
                        className="text-base font-bold"
                        style={{ color: runResult.success ? "var(--success)" : "var(--danger)" }}
                      >
                        {runResult.success ? "Sample Test Cases Passed" : "Execution Error"}
                      </span>
                    </div>

                    {runResult.error && (
                      <div
                        className="p-3 rounded-lg border text-xs font-mono"
                        style={{
                          backgroundColor: "var(--bg-inset)",
                          borderColor: "var(--danger-border)",
                          color: "var(--danger)",
                        }}
                      >
                        {runResult.error}
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-3">
                      <div
                        className="p-3 rounded-lg border"
                        style={{
                          backgroundColor: "var(--bg-card)",
                          borderColor: "var(--border)",
                        }}
                      >
                        <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                          Runtime
                        </p>
                        <p className="text-sm font-bold font-mono mt-0.5" style={{ color: "var(--text-primary)" }}>
                          {(runResult.runtime || 0).toFixed(2)} s
                        </p>
                      </div>
                      <div
                        className="p-3 rounded-lg border"
                        style={{
                          backgroundColor: "var(--bg-card)",
                          borderColor: "var(--border)",
                        }}
                      >
                        <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                          Memory
                        </p>
                        <p className="text-sm font-bold font-mono mt-0.5" style={{ color: "var(--text-primary)" }}>
                          {runResult.memory || 0} KB
                        </p>
                      </div>
                    </div>

                    {runResult.testCases && (
                      <div className="space-y-3">
                        <p className="text-xs font-semibold" style={{ color: "var(--text-secondary)" }}>
                          Test Case Details
                        </p>
                        {runResult.testCases.map((tc, idx) => {
                          const passed = tc.status?.id === 3;
                          return (
                            <div
                              key={idx}
                              className="p-3.5 rounded-xl border space-y-1.5 text-xs font-mono"
                              style={{
                                backgroundColor: "var(--bg-card)",
                                borderColor: "var(--border)",
                              }}
                            >
                              <div className="flex items-center justify-between">
                                <span className="font-sans font-semibold" style={{ color: "var(--text-primary)" }}>
                                  Test Case {idx + 1}
                                </span>
                                <span
                                  className="font-sans text-[11px] font-semibold"
                                  style={{ color: passed ? "var(--success)" : "var(--danger)" }}
                                >
                                  {tc.status?.description || (passed ? "Accepted" : "Failed")}
                                </span>
                              </div>
                              <p style={{ color: "var(--text-muted)" }}>
                                Output:{" "}
                                <span style={{ color: "var(--text-primary)" }}>
                                  {tc.stdout || "none"}
                                </span>
                              </p>
                              {tc.expected_output !== undefined && (
                                <p style={{ color: "var(--text-muted)" }}>
                                  Expected:{" "}
                                  <span style={{ color: "var(--text-primary)" }}>
                                    {tc.expected_output}
                                  </span>
                                </p>
                              )}
                              {tc.stderr && (
                                <p style={{ color: "var(--danger)" }}>
                                  Stderr: <span className="whitespace-pre-wrap">{tc.stderr}</span>
                                </p>
                              )}
                              {tc.compile_output && (
                                <p style={{ color: "var(--danger)" }}>
                                  Compile Output:{" "}
                                  <span className="whitespace-pre-wrap">{tc.compile_output}</span>
                                </p>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ) : (
                  <div
                    className="tuf-card flex flex-col items-center justify-center py-12 px-4 text-center gap-2"
                    style={{ color: "var(--text-muted)" }}
                  >
                    <Terminal className="w-7 h-7 opacity-60" />
                    <span className="text-xs font-medium">
                      Click Run or Submit to view test execution output here.
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* Reference Solutions */}
            {activeLeftTab === "solutions" && (
              <div className="space-y-4">
                {problem.referenceSolution?.length ? (
                  problem.referenceSolution.map((sol, i) => (
                    <div key={i} className="tuf-card overflow-hidden">
                      <div
                        className="px-4 py-2.5 flex items-center gap-2 border-b"
                        style={{
                          backgroundColor: "var(--bg-surface)",
                          borderColor: "var(--border)",
                        }}
                      >
                        <Code className="w-4 h-4" style={{ color: "var(--accent-text)" }} />
                        <span className="text-xs font-semibold" style={{ color: "var(--text-primary)" }}>
                          {sol.language} Solution
                        </span>
                      </div>
                      <pre
                        className="p-4 overflow-x-auto font-mono text-xs leading-relaxed"
                        style={{
                          backgroundColor: "var(--bg-inset)",
                          color: "var(--text-primary)",
                        }}
                      >
                        <code>{sol.completeCode}</code>
                      </pre>
                    </div>
                  ))
                ) : (
                  <div
                    className="tuf-card p-8 text-center text-xs"
                    style={{ color: "var(--text-muted)" }}
                  >
                    No reference solutions available yet.
                  </div>
                )}
              </div>
            )}

            {/* Submissions */}
            {activeLeftTab === "submittion" && <SubmissionHistory problemId={problemId} />}

            {/* Discussion */}
            {activeLeftTab === "discussion" && (
              <div
                className="tuf-card py-10 px-4 text-center space-y-2"
                style={{ color: "var(--text-muted)" }}
              >
                <MessageSquare className="w-7 h-7 mx-auto opacity-60" />
                <p className="text-xs font-medium">Community discussions will appear here.</p>
              </div>
            )}

            {/* Notes */}
            {activeLeftTab === "notes" && (
              <div
                className="tuf-card py-10 px-4 text-center space-y-2"
                style={{ color: "var(--text-muted)" }}
              >
                <StickyNote className="w-7 h-7 mx-auto opacity-60" />
                <p className="text-xs font-medium">
                  Personal revision notes for this problem will appear here.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Resizable Editor and Test Cases */}
        <div
          ref={rightPanelRef}
          className="flex-1 flex flex-col overflow-hidden min-h-[540px] lg:min-h-0"
          style={{ backgroundColor: "var(--bg-base)" }}
        >
          {/* Top Panel: Code Editor */}
          <div
            className="flex flex-col border-b overflow-hidden"
            style={{
              height: `${editorHeightPercent}%`,
              minHeight: "80px",
              borderColor: "var(--border)",
            }}
          >
            {/* Editor Utilities Bar */}
            <div
              className="h-11 border-b flex items-center justify-between px-3 sm:px-4 shrink-0"
              style={{
                borderColor: "var(--border)",
                backgroundColor: "var(--bg-card)",
              }}
            >
              <div className="flex items-center gap-2.5">
                <div className="relative">
                  <select
                    value={selectedLanguage}
                    onChange={(e) => setSelectedLanguage(e.target.value)}
                    className="px-3 py-1 rounded-md text-xs font-semibold appearance-none pr-7 cursor-pointer tuf-input"
                  >
                    {Object.keys(langMap).map((lang) => (
                      <option key={lang} value={lang}>
                        {langMap[lang]}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    className="w-3.5 h-3.5 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none"
                    style={{ color: "var(--text-muted)" }}
                  />
                </div>

                <span
                  className="text-[11px] font-medium px-2 py-0.5 rounded border"
                  style={{
                    backgroundColor: "var(--bg-inset)",
                    borderColor: "var(--border)",
                    color: "var(--text-muted)",
                  }}
                >
                  Monaco Editor
                </span>
              </div>

              {/* Editor Action Buttons */}
              <div className="flex items-center gap-1">
                <button
                  onClick={copyToClipboard}
                  title={copied ? "Copied!" : "Copy code"}
                  className="p-1.5 rounded-md transition-colors cursor-pointer"
                  style={{ color: copied ? "var(--success)" : "var(--text-muted)" }}
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
                <button
                  onClick={resetCode}
                  title="Reset starter code"
                  className="p-1.5 rounded-md transition-colors cursor-pointer"
                  style={{ color: "var(--text-muted)" }}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setShowSettings(!showSettings)}
                  title="Editor settings"
                  className="p-1.5 rounded-md transition-colors cursor-pointer"
                  style={{
                    color: showSettings ? "var(--accent-text)" : "var(--text-muted)",
                  }}
                >
                  <Settings className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={toggleFullscreen}
                  title="Fullscreen"
                  className="p-1.5 rounded-md transition-colors cursor-pointer"
                  style={{ color: "var(--text-muted)" }}
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Monaco Editor Area */}
            <div className="flex-1 overflow-hidden relative">
              {showSettings && (
                <div
                  ref={settingsRef}
                  className="absolute right-4 top-2 rounded-xl border p-4 z-50 text-left w-56 flex flex-col gap-3 animate-fade-up"
                  style={{
                    backgroundColor: "var(--bg-card)",
                    borderColor: "var(--border)",
                    boxShadow: "var(--shadow-md)",
                  }}
                >
                  <div className="flex flex-col gap-2">
                    <label
                      className="text-[11px] font-semibold uppercase tracking-wider"
                      style={{ color: "var(--text-muted)" }}
                    >
                      Font Size
                    </label>
                    <div className="flex gap-1.5">
                      {[12, 13, 14, 16].map((size) => (
                        <button
                          key={size}
                          onClick={() => setEditorFontSize(size)}
                          className="px-2.5 py-1 text-xs rounded-md border transition-colors font-medium cursor-pointer"
                          style={{
                            borderColor:
                              editorFontSize === size ? "var(--accent-border)" : "var(--border)",
                            backgroundColor:
                              editorFontSize === size ? "var(--accent-soft)" : "var(--bg-inset)",
                            color:
                              editorFontSize === size ? "var(--accent-text)" : "var(--text-secondary)",
                          }}
                        >
                          {size}px
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="h-px" style={{ backgroundColor: "var(--border)" }} />
                  <button
                    onClick={() => setMinimapEnabled(!minimapEnabled)}
                    className="text-xs font-medium flex items-center justify-between cursor-pointer"
                    style={{ color: "var(--text-primary)" }}
                  >
                    <span>Show Minimap</span>
                    <div
                      className="w-8 h-4 rounded-full relative transition-colors"
                      style={{
                        backgroundColor: minimapEnabled ? "var(--accent)" : "var(--border-hover)",
                      }}
                    >
                      <div
                        className="w-3 h-3 rounded-full bg-white absolute top-0.5 transition-all"
                        style={{ left: minimapEnabled ? "18px" : "2px" }}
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
                theme={theme === "dark" ? "vs-dark" : "light"}
                options={{
                  automaticLayout: true,
                  minimap: { enabled: minimapEnabled },
                  fontSize: editorFontSize,
                  lineHeight: 22,
                  fontFamily: "JetBrains Mono, Fira Code, Courier New, monospace",
                  fontLigatures: true,
                  cursorBlinking: "smooth",
                  smoothScrolling: true,
                  scrollbar: { vertical: "visible", horizontal: "visible", verticalScrollbarSize: 6 },
                  padding: { top: 12, bottom: 12 },
                  renderLineHighlight: "gutter",
                }}
              />
            </div>
          </div>

          {/* ─── Resizable Drag Handle ─── */}
          <div
            onMouseDown={handleDragStart}
            className="group flex-shrink-0 flex items-center justify-center cursor-row-resize select-none transition-colors"
            style={{ height: "7px", backgroundColor: "var(--bg-surface)" }}
            title="Drag to resize editor and test cases"
          >
            <div
              className="rounded-full transition-all group-hover:w-16"
              style={{
                width: "36px",
                height: "3px",
                backgroundColor: "var(--border-hover)",
              }}
            />
          </div>

          {/* Bottom Panel: Test Cases */}
          <div
            className="flex-1 flex flex-col overflow-hidden"
            style={{ backgroundColor: "var(--bg-surface)", minHeight: "80px" }}
          >
            <div
              className="h-10 border-b flex items-center justify-between px-4 shrink-0"
              style={{ borderColor: "var(--border)", backgroundColor: "var(--bg-card)" }}
            >
              <span
                className="text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5"
                style={{ color: "var(--text-primary)" }}
              >
                <Terminal className="w-3.5 h-3.5" style={{ color: "var(--accent-text)" }} />
                Test Cases
              </span>
              <span className="text-[11px] font-mono" style={{ color: "var(--text-muted)" }}>
                Ctrl+&apos; Run · Ctrl+Enter Submit
              </span>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {/* Case Tabs */}
              <div className="flex flex-wrap items-center gap-1.5">
                {problem.visibleTestCases?.map((_, idx) => {
                  const active = activeTestCaseTab === idx;
                  return (
                    <button
                      key={idx}
                      onClick={() => setActiveTestCaseTab(idx)}
                      className="px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer"
                      style={{
                        backgroundColor: active ? "var(--accent-soft)" : "var(--bg-card)",
                        color: active ? "var(--accent-text)" : "var(--text-secondary)",
                        borderColor: active ? "var(--accent-border)" : "var(--border)",
                      }}
                    >
                      Case {idx + 1}
                    </button>
                  );
                })}
              </div>

              {/* Active Case Details */}
              {problem.visibleTestCases?.[activeTestCaseTab] && (
                <div className="space-y-3">
                  <div>
                    <label
                      className="block text-[11px] font-semibold uppercase tracking-wider mb-1.5"
                      style={{ color: "var(--text-muted)" }}
                    >
                      Input
                    </label>
                    <div
                      className="p-3 rounded-lg border font-mono text-xs overflow-x-auto"
                      style={{
                        backgroundColor: "var(--bg-inset)",
                        borderColor: "var(--border)",
                        color: "var(--text-primary)",
                      }}
                    >
                      {problem.visibleTestCases[activeTestCaseTab].input}
                    </div>
                  </div>
                  <div>
                    <label
                      className="block text-[11px] font-semibold uppercase tracking-wider mb-1.5"
                      style={{ color: "var(--text-muted)" }}
                    >
                      Expected Output
                    </label>
                    <div
                      className="p-3 rounded-lg border font-mono text-xs overflow-x-auto"
                      style={{
                        backgroundColor: "var(--bg-inset)",
                        borderColor: "var(--border)",
                        color: "var(--text-primary)",
                      }}
                    >
                      {problem.visibleTestCases[activeTestCaseTab].output}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* AI Assistant Side Panel */}
        {showAiChat && (
          <div
            className="w-full lg:w-[30%] h-[420px] lg:h-auto flex flex-col border-t lg:border-t-0 lg:border-l overflow-hidden"
            style={{ borderColor: "var(--border)" }}
          >
            <ChatAi
              problem={problem}
              code={code}
              language={selectedLanguage}
              onClose={() => setShowAiChat(false)}
            />
          </div>
        )}
      </div>
    </div>
  );
}
