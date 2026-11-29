"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSelector } from "react-redux";
import axiosClient from "@/utils/axiosClient";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import DifficultyBadge from "@/components/DifficultyBadge";
import {
  Search,
  CheckCircle2,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Flag,
  BookOpen,
  Layers,
  Building2,
  AlertTriangle,
  RotateCcw,
  Target,
  Flame,
} from "lucide-react";

export default function PracticePage() {
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const [problems, setProblems] = useState([]);
  const [solvedProblems, setSolvedProblems] = useState([]);
  const [loadError, setLoadError] = useState(null);
  const [fetching, setFetching] = useState(true);

  const [searchText, setSearchText] = useState("");
  const [difficultyFilter, setDifficultyFilter] = useState("all");
  const [tagFilter, setTagFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("default");

  const [solveLaterIds, setSolveLaterIds] = useState([]);
  const [filterSolveLater, setFilterSolveLater] = useState(false);
  const [filterClassProblems, setFilterClassProblems] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("solveLaterIds");
    if (saved) {
      try {
        setSolveLaterIds(JSON.parse(saved));
      } catch (e) {
        console.warn("Failed to parse solveLaterIds:", e);
      }
    }
  }, []);

  const toggleSolveLater = (id) => {
    const updated = solveLaterIds.includes(id)
      ? solveLaterIds.filter((item) => item !== id)
      : [...solveLaterIds, id];
    setSolveLaterIds(updated);
    localStorage.setItem("solveLaterIds", JSON.stringify(updated));
  };

  useEffect(() => {
    async function load() {
      try {
        setFetching(true);
        setLoadError(null);
        const { data: all } = await axiosClient.get("/problem/getAllProblem");
        setProblems(Array.isArray(all) ? all : []);
        if (user) {
          const { data: solved } = await axiosClient.get("/problem/solvedProblem");
          setSolvedProblems(Array.isArray(solved) ? solved : []);
        }
      } catch (e) {
        console.warn("Failed to load problems:", e?.message || e);
        setLoadError(
          e?.message === "Network Error"
            ? "Cannot connect to backend API (http://localhost:3000). Please make sure the backend server is running."
            : e?.response?.data?.message || e?.message || "Failed to load problems."
        );
      } finally {
        setFetching(false);
      }
    }
    load();
  }, [user]);

  const handleTagClick = (tag) => {
    setTagFilter((prev) => (prev === tag ? "all" : tag));
  };

  const resetFilters = () => {
    setSearchText("");
    setDifficultyFilter("all");
    setTagFilter("all");
    setStatusFilter("all");
    setSortBy("default");
    setFilterSolveLater(false);
    setFilterClassProblems(false);
  };

  const filteredProblems = problems.filter((p) => {
    const isSolved = solvedProblems.some((sp) => sp._id === p._id);
    const matchesSearch = (p.title || "").toLowerCase().includes(searchText.toLowerCase());
    const matchesDifficulty =
      difficultyFilter === "all" ||
      (p.difficulty || "").toLowerCase() === difficultyFilter.toLowerCase();
    const matchesTag =
      tagFilter === "all" || (p.tags || "").toLowerCase() === tagFilter.toLowerCase();
    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "solved" && isSolved) ||
      (statusFilter === "unsolved" && !isSolved);
    const matchesSolveLater = !filterSolveLater || solveLaterIds.includes(p._id);
    const matchesClassProblems =
      !filterClassProblems || (p.difficulty || "").toLowerCase() !== "easy";

    return (
      matchesSearch &&
      matchesDifficulty &&
      matchesTag &&
      matchesStatus &&
      matchesSolveLater &&
      matchesClassProblems
    );
  });

  const sortedProblems = [...filteredProblems].sort((a, b) => {
    if (sortBy === "difficulty") {
      const order = { easy: 1, medium: 2, hard: 3 };
      return (
        (order[(a.difficulty || "").toLowerCase()] || 0) -
        (order[(b.difficulty || "").toLowerCase()] || 0)
      );
    }
    return 0;
  });

  // Difficulty progress stats
  const countByDiff = (list, diff) =>
    list.filter((p) => (p.difficulty || "").toLowerCase() === diff).length;

  const solvedIds = new Set(solvedProblems.map((sp) => sp._id));
  const solvedInProblems = problems.filter((p) => solvedIds.has(p._id));

  const diffStats = [
    {
      label: "Easy",
      solved: countByDiff(solvedInProblems, "easy"),
      total: countByDiff(problems, "easy"),
      color: "var(--success)",
    },
    {
      label: "Medium",
      solved: countByDiff(solvedInProblems, "medium"),
      total: countByDiff(problems, "medium"),
      color: "var(--warning)",
    },
    {
      label: "Hard",
      solved: countByDiff(solvedInProblems, "hard"),
      total: countByDiff(problems, "hard"),
      color: "var(--danger)",
    },
  ];

  const totalSolvedCount = solvedInProblems.length;
  const totalProgressPct =
    problems.length > 0 ? Math.round((totalSolvedCount / problems.length) * 100) : 0;

  // Monthly activity grid
  const daysInMonth = 31;
  const contributionGrid = Array.from({ length: 35 }, (_, i) => {
    const level = i % 7 === 0 ? 0 : i % 5 === 0 ? 3 : i % 3 === 0 ? 1 : i % 2 === 0 ? 2 : 0;
    return { day: i - 3, level };
  });

  const hasActiveFilter =
    searchText ||
    difficultyFilter !== "all" ||
    tagFilter !== "all" ||
    statusFilter !== "all" ||
    filterSolveLater ||
    filterClassProblems;

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ backgroundColor: "var(--bg-base)", color: "var(--text-primary)" }}
    >
      <Navbar />

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* ─── Top Sheet Banner ─── */}
        <div className="tuf-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span
                className="text-xs font-semibold uppercase tracking-wider"
                style={{ color: "var(--accent-text)" }}
              >
                DSA Practice Sheet
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold" style={{ color: "var(--text-primary)" }}>
              Interview Problem Tracker
            </h1>
            <p className="text-sm max-w-2xl" style={{ color: "var(--text-secondary)" }}>
              Filter by topic, difficulty, or status and solve problems directly in the PREPLIX coding workspace.
            </p>
          </div>

          <div className="flex items-center gap-5 shrink-0">
            <div className="text-right">
              <div className="text-xs font-medium" style={{ color: "var(--text-muted)" }}>
                Overall Progress
              </div>
              <div className="text-xl font-bold font-mono" style={{ color: "var(--text-primary)" }}>
                {totalSolvedCount} <span className="text-sm font-normal" style={{ color: "var(--text-muted)" }}>/ {problems.length}</span>
              </div>
            </div>
            <div
              className="w-14 h-14 rounded-xl border flex flex-col items-center justify-center"
              style={{
                backgroundColor: "var(--accent-soft)",
                borderColor: "var(--accent-border)",
              }}
            >
              <span className="text-sm font-bold font-mono" style={{ color: "var(--accent-text)" }}>
                {totalProgressPct}%
              </span>
            </div>
          </div>
        </div>

        {/* ─── Error Banner ─── */}
        {loadError && (
          <div
            className="p-4 rounded-xl border text-sm flex items-center justify-between gap-4"
            style={{
              backgroundColor: "var(--danger-soft)",
              borderColor: "var(--danger-border)",
              color: "var(--danger)",
            }}
          >
            <div className="flex items-center gap-2.5">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{loadError}</span>
            </div>
            <button
              onClick={() => window.location.reload()}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors shrink-0 cursor-pointer"
              style={{
                backgroundColor: "var(--bg-card)",
                borderColor: "var(--danger-border)",
                color: "var(--text-primary)",
              }}
            >
              Retry
            </button>
          </div>
        )}

        <div className="flex flex-col lg:flex-row gap-6 items-start">
          {/* ─── Left Column: Topics, Filters, Table ─── */}
          <div className="w-full lg:flex-1 min-w-0 space-y-6">
            {/* Popular Topics & Companies */}
            <div className="tuf-card p-5 space-y-5">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h2
                    className="text-xs font-semibold uppercase tracking-wider flex items-center gap-2"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    <Layers className="w-3.5 h-3.5" style={{ color: "var(--accent-text)" }} />
                    Filter by Topic
                  </h2>
                  {tagFilter !== "all" && (
                    <button
                      onClick={() => setTagFilter("all")}
                      className="text-xs font-medium hover:underline cursor-pointer"
                      style={{ color: "var(--accent-text)" }}
                    >
                      Clear topic
                    </button>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {[
                    { name: "Array", value: "array" },
                    { name: "Dynamic Programming", value: "dp" },
                    { name: "Linked List", value: "linkedlist" },
                    { name: "Tree", value: "tree" },
                    { name: "Stack", value: "stack" },
                    { name: "String", value: "string" },
                    { name: "Graph", value: "graph" },
                    { name: "Recursion", value: "recursion" },
                  ].map((tag) => {
                    const active = tagFilter === tag.value;
                    const count = problems.filter(
                      (p) => (p.tags || "").toLowerCase() === tag.value
                    ).length;
                    return (
                      <button
                        key={tag.name}
                        onClick={() => handleTagClick(tag.value)}
                        className="px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors duration-150 cursor-pointer"
                        style={{
                          backgroundColor: active ? "var(--accent-soft)" : "var(--bg-inset)",
                          borderColor: active ? "var(--accent-border)" : "var(--border)",
                          color: active ? "var(--accent-text)" : "var(--text-secondary)",
                        }}
                      >
                        {tag.name}{" "}
                        <span className="opacity-65 ml-1 font-mono text-[11px]">({fetching ? "…" : count})</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-4 border-t" style={{ borderColor: "var(--border)" }}>
                <h2
                  className="text-xs font-semibold uppercase tracking-wider flex items-center gap-2 mb-3"
                  style={{ color: "var(--text-secondary)" }}
                >
                  <Building2 className="w-3.5 h-3.5" style={{ color: "var(--text-muted)" }} />
                  Frequently Asked At
                </h2>
                <div className="flex flex-wrap gap-2">
                  {[
                    { name: "Amazon", count: 185 },
                    { name: "Microsoft", count: 157 },
                    { name: "Google", count: 98 },
                    { name: "Adobe", count: 90 },
                    { name: "Apple", count: 72 },
                    { name: "Meta", count: 65 },
                    { name: "Salesforce", count: 64 },
                    { name: "Airbnb", count: 63 },
                  ].map((comp) => (
                    <span
                      key={comp.name}
                      className="px-3 py-1.5 rounded-lg border text-xs font-medium"
                      style={{
                        backgroundColor: "var(--bg-surface)",
                        borderColor: "var(--border)",
                        color: "var(--text-secondary)",
                      }}
                    >
                      {comp.name}{" "}
                      <span className="opacity-60 ml-1 font-mono text-[11px]">({comp.count})</span>
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Filters & Search Toolbar */}
            <div className="space-y-3">
              <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
                {/* Search Bar */}
                <div className="relative flex-1">
                  <Search
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4"
                    style={{ color: "var(--text-muted)" }}
                  />
                  <input
                    type="text"
                    placeholder="Search problems by title..."
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 text-sm tuf-input"
                  />
                </div>

                {/* Difficulty Dropdown */}
                <select
                  value={difficultyFilter}
                  onChange={(e) => setDifficultyFilter(e.target.value)}
                  className="px-3.5 py-2.5 text-sm font-medium tuf-input cursor-pointer"
                >
                  <option value="all">All Difficulty</option>
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>

                {/* Status Dropdown */}
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-3.5 py-2.5 text-sm font-medium tuf-input cursor-pointer"
                >
                  <option value="all">All Status</option>
                  <option value="solved">Solved</option>
                  <option value="unsolved">Unsolved</option>
                </select>

                {/* Sort Dropdown */}
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="px-3.5 py-2.5 text-sm font-medium tuf-input cursor-pointer"
                >
                  <option value="default">Sort: Default</option>
                  <option value="difficulty">Sort: Difficulty</option>
                </select>
              </div>

              {/* Secondary Filter Chips */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => setFilterSolveLater(!filterSolveLater)}
                    className="px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors flex items-center gap-1.5 cursor-pointer"
                    style={{
                      borderColor: filterSolveLater ? "var(--accent-border)" : "var(--border)",
                      backgroundColor: filterSolveLater ? "var(--accent-soft)" : "var(--bg-card)",
                      color: filterSolveLater ? "var(--accent-text)" : "var(--text-secondary)",
                    }}
                  >
                    <Bookmark className="w-3.5 h-3.5" />
                    Solve Later ({solveLaterIds.length})
                  </button>

                  <button
                    onClick={() => setFilterClassProblems(!filterClassProblems)}
                    className="px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors flex items-center gap-1.5 cursor-pointer"
                    style={{
                      borderColor: filterClassProblems ? "var(--accent-border)" : "var(--border)",
                      backgroundColor: filterClassProblems ? "var(--accent-soft)" : "var(--bg-card)",
                      color: filterClassProblems ? "var(--accent-text)" : "var(--text-secondary)",
                    }}
                  >
                    <Target className="w-3.5 h-3.5" />
                    Interview Level
                  </button>

                  <a
                    href="https://neetcode.io/roadmap"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors flex items-center gap-1.5"
                    style={{
                      borderColor: "var(--border)",
                      backgroundColor: "var(--bg-card)",
                      color: "var(--text-secondary)",
                    }}
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    DSA Roadmap
                  </a>
                </div>

                {hasActiveFilter && (
                  <button
                    onClick={resetFilters}
                    className="px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1 transition-colors cursor-pointer"
                    style={{ color: "var(--text-muted)" }}
                  >
                    <RotateCcw className="w-3 h-3" /> Reset filters
                  </button>
                )}
              </div>
            </div>

            {/* Problems Table */}
            <div className="tuf-card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr
                      className="border-b text-xs font-semibold uppercase tracking-wider"
                      style={{
                        backgroundColor: "var(--bg-surface)",
                        borderColor: "var(--border)",
                        color: "var(--text-muted)",
                      }}
                    >
                      <th className="py-3.5 px-4 text-center w-[64px]">Status</th>
                      <th className="py-3.5 px-3 w-[52px]">#</th>
                      <th className="py-3.5 px-4">Problem</th>
                      <th className="py-3.5 px-4 w-[110px] hidden sm:table-cell">Topic</th>
                      <th className="py-3.5 px-4 w-[110px]">Acceptance</th>
                      <th className="py-3.5 px-4 w-[110px]">Difficulty</th>
                      <th className="py-3.5 px-4 text-right w-[72px]">Save</th>
                    </tr>
                  </thead>
                  <tbody>
                    {fetching ? (
                      <tr>
                        <td
                          colSpan={7}
                          className="py-14 text-center text-sm"
                          style={{ color: "var(--text-muted)" }}
                        >
                          Loading problems...
                        </td>
                      </tr>
                    ) : sortedProblems.length > 0 ? (
                      sortedProblems.map((p, idx) => {
                        const isSolved = solvedProblems.some((sp) => sp._id === p._id);
                        const isSaved = solveLaterIds.includes(p._id);
                        const mockAcceptance = `${(((p.title?.length || 5) * 7 + 41) % 45 + 40).toFixed(1)}%`;

                        return (
                          <tr
                            key={p._id}
                            className="border-b last:border-b-0 transition-colors duration-100"
                            style={{ borderColor: "var(--border)" }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.backgroundColor = "var(--row-hover)";
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.backgroundColor = "transparent";
                            }}
                          >
                            <td className="py-3.5 px-4 text-center">
                              {isSolved ? (
                                <CheckCircle2
                                  className="w-4.5 h-4.5 mx-auto"
                                  style={{ color: "var(--success)" }}
                                />
                              ) : (
                                <div
                                  className="w-4.5 h-4.5 rounded-full border-2 mx-auto"
                                  style={{ borderColor: "var(--border-hover)" }}
                                />
                              )}
                            </td>
                            <td
                              className="py-3.5 px-3 text-xs font-mono"
                              style={{ color: "var(--text-muted)" }}
                            >
                              {idx + 1}
                            </td>
                            <td className="py-3.5 px-4">
                              <Link
                                href={`/problem/${p._id}`}
                                className="text-sm font-medium hover:underline transition-colors"
                                style={{ color: "var(--text-primary)" }}
                              >
                                {p.title}
                              </Link>
                            </td>
                            <td className="py-3.5 px-4 hidden sm:table-cell">
                              <span
                                className="inline-block px-2 py-0.5 rounded text-[11px] font-medium border"
                                style={{
                                  backgroundColor: "var(--bg-inset)",
                                  borderColor: "var(--border)",
                                  color: "var(--text-secondary)",
                                }}
                              >
                                {p.tags}
                              </span>
                            </td>
                            <td
                              className="py-3.5 px-4 text-xs font-mono"
                              style={{ color: "var(--text-secondary)" }}
                            >
                              {mockAcceptance}
                            </td>
                            <td className="py-3.5 px-4">
                              <DifficultyBadge difficulty={p.difficulty} />
                            </td>
                            <td className="py-3.5 px-4 text-right">
                              <button
                                onClick={() => toggleSolveLater(p._id)}
                                title={isSaved ? "Remove from Solve Later" : "Save for later"}
                                className="p-1.5 rounded-md transition-colors cursor-pointer"
                                style={{
                                  color: isSaved ? "var(--accent-text)" : "var(--text-muted)",
                                  backgroundColor: isSaved ? "var(--accent-soft)" : "transparent",
                                }}
                              >
                                <Flag className={`w-3.5 h-3.5 ${isSaved ? "fill-current" : ""}`} />
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td
                          colSpan={7}
                          className="py-14 text-center text-sm"
                          style={{ color: "var(--text-muted)" }}
                        >
                          No problems found matching your filters.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* ─── Right Sidebar: Progress & Activity ─── */}
          <aside className="w-full lg:w-[320px] xl:w-[340px] shrink-0 space-y-5 lg:sticky lg:top-22">
            {/* Progress Breakdown Card */}
            <div className="tuf-card p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3
                  className="text-xs font-semibold uppercase tracking-wider"
                  style={{ color: "var(--text-secondary)" }}
                >
                  Progress Breakdown
                </h3>
                <span className="text-xs font-mono font-semibold" style={{ color: "var(--accent-text)" }}>
                  {totalSolvedCount} / {problems.length}
                </span>
              </div>

              <div className="space-y-3">
                {diffStats.map((d) => {
                  const pct = d.total > 0 ? Math.round((d.solved / d.total) * 100) : 0;
                  return (
                    <div key={d.label} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium" style={{ color: "var(--text-primary)" }}>
                          {d.label}
                        </span>
                        <span className="font-mono" style={{ color: "var(--text-secondary)" }}>
                          {d.solved} / {d.total}
                        </span>
                      </div>
                      <div
                        className="w-full h-1.5 rounded-full overflow-hidden"
                        style={{ backgroundColor: "var(--bg-inset)" }}
                      >
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{ width: `${pct}%`, backgroundColor: d.color }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Daily Activity Heatmap Card */}
            <div className="tuf-card p-5 space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <h3
                    className="text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    <Flame className="w-3.5 h-3.5" style={{ color: "var(--accent-text)" }} />
                    Daily Consistency
                  </h3>
                  <p className="text-base font-bold mt-1" style={{ color: "var(--text-primary)" }}>
                    Monthly Activity
                  </p>
                </div>
                <div className="flex gap-1">
                  <button
                    className="p-1 rounded-md border cursor-pointer"
                    style={{
                      borderColor: "var(--border)",
                      backgroundColor: "var(--bg-surface)",
                      color: "var(--text-secondary)",
                    }}
                    aria-label="Previous month"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <button
                    className="p-1 rounded-md border cursor-pointer"
                    style={{
                      borderColor: "var(--border)",
                      backgroundColor: "var(--bg-surface)",
                      color: "var(--text-secondary)",
                    }}
                    aria-label="Next month"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-7 gap-1 text-[10px] font-medium text-center" style={{ color: "var(--text-muted)" }}>
                <span>S</span><span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span>
              </div>

              <div className="grid grid-cols-7 gap-1.5">
                {contributionGrid.map((cell, idx) => {
                  const bg =
                    cell.level === 3
                      ? "var(--heat-3)"
                      : cell.level === 2
                      ? "var(--heat-2)"
                      : cell.level === 1
                      ? "var(--heat-1)"
                      : "var(--heat-0)";
                  return (
                    <div
                      key={idx}
                      className="aspect-square rounded-[4px] border"
                      style={{
                        backgroundColor: bg,
                        borderColor: "var(--border)",
                      }}
                      title={cell.day > 0 && cell.day <= daysInMonth ? `Day ${cell.day}` : undefined}
                    />
                  );
                })}
              </div>

              <div className="flex items-center justify-between text-[11px]" style={{ color: "var(--text-muted)" }}>
                <span>Less</span>
                <div className="flex items-center gap-1">
                  <div className="w-2.5 h-2.5 rounded-[2px]" style={{ backgroundColor: "var(--heat-0)" }} />
                  <div className="w-2.5 h-2.5 rounded-[2px]" style={{ backgroundColor: "var(--heat-1)" }} />
                  <div className="w-2.5 h-2.5 rounded-[2px]" style={{ backgroundColor: "var(--heat-2)" }} />
                  <div className="w-2.5 h-2.5 rounded-[2px]" style={{ backgroundColor: "var(--heat-3)" }} />
                </div>
                <span>More</span>
              </div>

              {isAuthenticated && user && (
                <div
                  className="pt-3 border-t flex items-center justify-between text-xs"
                  style={{ borderColor: "var(--border)" }}
                >
                  <span style={{ color: "var(--text-secondary)" }}>Logged in as</span>
                  <span className="font-semibold" style={{ color: "var(--text-primary)" }}>
                    {user.firstName}
                  </span>
                </div>
              )}
            </div>
          </aside>
        </div>
      </main>

      <Footer />
    </div>
  );
}
