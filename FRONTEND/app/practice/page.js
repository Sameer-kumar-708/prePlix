"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useDispatch, useSelector } from "react-redux";
import axiosClient from "@/utils/axiosClient";
import { logoutUser } from "@/authSlice";
import { motion } from "framer-motion";
import {
  User, LogOut, Search, Boxes, CheckCircle2, Bookmark,
  ChevronLeft, ChevronRight, Code2, Flag, ArrowUpDown,
  BookOpen, Star, Sparkles, Check, Github, Twitter, Linkedin,
} from "lucide-react";

const C = {
  bg: "#050816",
  card: "#111827",
  primary: "#10B981",
  secondary: "#06B6D4",
  accent: "#8B5CF6",
  text: "#F8FAFC",
};

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" } },
};

export default function PracticePage() {
  const dispatch = useDispatch();
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const [problems, setProblems] = useState([]);
  const [solvedProblems, setSolvedProblems] = useState([]);
  const [loadError, setLoadError] = useState(null);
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
        console.error(e);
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

  // Navbar scrolled state
  const [scrolled, setScrolled] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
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

  // Fetch problems
  useEffect(() => {
    async function load() {
      try {
        setLoadError(null);
        const { data: all } = await axiosClient.get("/problem/getAllProblem");
        setProblems(Array.isArray(all) ? all : []);
        if (user) {
          const { data: solved } = await axiosClient.get(
            "/problem/solvedProblem"
          );
          setSolvedProblems(Array.isArray(solved) ? solved : []);
        }
      } catch (e) {
        console.warn("Failed to load problems:", e?.message || e);
        setLoadError(
          e?.message === "Network Error"
            ? "Cannot connect to backend API (http://localhost:3000). Please make sure the backend server is running."
            : e?.response?.data?.message || e?.message || "Failed to load problems."
        );
      }
    }
    load();
  }, [user]);

  // Handle Tag click
  const handleTagClick = (tag) => {
    setTagFilter((prev) => (prev === tag ? "all" : tag));
  };

  // Filter & Sort logic
  const filteredProblems = problems.filter((p) => {
    const isSolved = solvedProblems.some((sp) => sp._id === p._id);
    const matchesSearch = p.title.toLowerCase().includes(searchText.toLowerCase());
    const matchesDifficulty = difficultyFilter === "all" || p.difficulty.toLowerCase() === difficultyFilter.toLowerCase();
    const matchesTag = tagFilter === "all" || p.tags.toLowerCase() === tagFilter.toLowerCase();
    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "solved" && isSolved) ||
      (statusFilter === "unsolved" && !isSolved);
    const matchesSolveLater = !filterSolveLater || solveLaterIds.includes(p._id);
    const matchesClassProblems = !filterClassProblems || p.difficulty.toLowerCase() !== "easy";

    return matchesSearch && matchesDifficulty && matchesTag && matchesStatus && matchesSolveLater && matchesClassProblems;
  });

  const sortedProblems = [...filteredProblems].sort((a, b) => {
    if (sortBy === "difficulty") {
      const order = { easy: 1, medium: 2, hard: 3 };
      return (order[a.difficulty.toLowerCase()] || 0) - (order[b.difficulty.toLowerCase()] || 0);
    }
    return 0; // Default sorting by order from API
  });

  // Dummy calendar details
  const daysInMonth = 31;
  const contributionGrid = Array.from({ length: 35 }, (_, i) => {
    const level = i % 7 === 0 ? 0 : i % 5 === 0 ? 3 : i % 3 === 0 ? 1 : i % 2 === 0 ? 2 : 0;
    return { day: i - 3, level }; // offset to start grid nicely
  });

  const getDifficultyColor = (diff) => {
    switch (diff.toLowerCase()) {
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

  return (
    <div className="min-h-screen flex flex-col font-sans" style={{ background: C.bg, color: C.text }}>
      
      {/* ─── Navbar ─── */}
      <motion.nav
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.7, ease: "easeOut" }}
        className="fixed top-0 left-0 right-0 z-50 flex justify-center pt-4 px-4"
      >
        <div
          className="flex items-center gap-6 px-6 py-3 rounded-full border transition-all duration-500 relative w-full max-w-5xl"
          style={{
            background: scrolled ? "rgba(5,8,22,0.95)" : "rgba(17,24,39,0.75)",
            backdropFilter: "blur(16px)",
            borderColor: scrolled ? "rgba(248,250,252,0.15)" : "rgba(248,250,252,0.08)",
            boxShadow: scrolled ? "0 25px 50px rgba(0,0,0,0.5)" : "none",
          }}
        >
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group mr-2">
            <span className="text-lg font-bold tracking-widest uppercase transition-colors" style={{ color: C.text }}>
              CODEX
            </span>
          </Link>

          {/* Nav Links */}
          <div className="hidden md:flex items-center gap-1">
            {[
              { label: "Home", href: "/", active: false },
              { label: "Practice", href: "/practice", active: true },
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

          <div className="flex-1" />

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

      {/* ─── Main Content Container ─── */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-6 pt-32 pb-20">
        {loadError && (
          <div className="mb-6 p-4 rounded-xl border border-red-500/30 bg-red-500/10 text-red-300 text-sm flex items-center justify-between gap-4">
            <span>{loadError}</span>
            <button
              onClick={() => window.location.reload()}
              className="px-3 py-1.5 rounded-lg bg-red-500/20 hover:bg-red-500/30 text-xs font-semibold text-red-200 transition-colors shrink-0"
            >
              Retry
            </button>
          </div>
        )}
        <div className="flex flex-col lg:flex-row gap-8">
          
          {/* ─── Left Side (Main Panel) ─── */}
          <div className="flex-1 lg:max-w-[72%]">
            
            {/* Popular Topics Section */}
            <div className="mb-8">
              <h3 className="text-lg font-bold mb-4 flex items-center gap-2" style={{ fontFamily: "Audiowide" }}>
                <Sparkles className="w-5 h-5 text-emerald-400" /> Popular Topics
              </h3>
              <div className="flex flex-wrap gap-2.5">
                {[
                  { name: "Array", count: 173, value: "array" },
                  { name: "Dynamic Programming", count: 102, value: "dp" },
                  { name: "Data Structures", count: 98, value: "linkedlist" },
                  { name: "Tree", count: 90, value: "tree" },
                  { name: "Stack", count: 67, value: "stack" },
                  { name: "String", count: 65, value: "string" },
                  { name: "Graph", count: 53, value: "graph" },
                  { name: "Recursion", count: 52, value: "recursion" },
                ].map((tag) => (
                  <button
                    key={tag.name}
                    onClick={() => handleTagClick(tag.value)}
                    className="px-4 py-2 rounded-xl border text-sm font-medium transition-all duration-200"
                    style={{
                      background: tagFilter === tag.value ? `${C.primary}1A` : "rgba(248,250,252,0.02)",
                      borderColor: tagFilter === tag.value ? C.primary : "rgba(248,250,252,0.08)",
                      color: tagFilter === tag.value ? C.primary : "rgba(248,250,252,0.7)",
                    }}
                  >
                    {tag.name} <span className="text-xs opacity-50 ml-1">({tag.count})</span>
                  </button>
                ))}
                <button
                  className="px-4 py-2 rounded-xl border text-sm font-medium transition-all duration-200"
                  style={{ background: "rgba(248,250,252,0.05)", borderColor: "transparent", color: "rgba(248,250,252,0.5)" }}
                >
                  Show More
                </button>
              </div>
            </div>

            {/* Popular Companies Section */}
            <div className="mb-10">
              <h3 className="text-lg font-bold mb-4 flex items-center gap-2" style={{ fontFamily: "Audiowide" }}>
                <Boxes className="w-5 h-5 text-cyan-400" /> Popular Companies
              </h3>
              <div className="flex flex-wrap gap-2.5">
                {[
                  { name: "Amazon", count: 185 },
                  { name: "Microsoft", count: 157 },
                  { name: "Google", count: 98 },
                  { name: "Adobe", count: 90 },
                  { name: "Apple", count: 72 },
                  { name: "Facebook", count: 65 },
                  { name: "Salesforce", count: 64 },
                  { name: "Airbnb", count: 63 },
                ].map((comp) => (
                  <button
                    key={comp.name}
                    className="px-4 py-2 rounded-xl border text-sm font-medium transition-all duration-200 hover:border-cyan-500/50"
                    style={{
                      background: "rgba(248,250,252,0.02)",
                      borderColor: "rgba(248,250,252,0.08)",
                      color: "rgba(248,250,252,0.7)",
                    }}
                  >
                    {comp.name} <span className="text-xs opacity-50 ml-1">({comp.count})</span>
                  </button>
                ))}
                <button
                  className="px-4 py-2 rounded-xl border text-sm font-medium transition-all duration-200"
                  style={{ background: "rgba(248,250,252,0.05)", borderColor: "transparent", color: "rgba(248,250,252,0.5)" }}
                >
                  Show More
                </button>
              </div>
            </div>

            {/* Filters Toolbar */}
            <div className="flex flex-col md:flex-row items-stretch md:items-center gap-4 mb-6">
              
              {/* Sort By Dropdown */}
              <div className="relative">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="px-4 py-3 rounded-xl border text-sm font-medium bg-[#111827] cursor-pointer focus:outline-none appearance-none pr-10"
                  style={{ borderColor: "rgba(248,250,252,0.08)", color: C.text }}
                >
                  <option value="default">↕ Sort: Default</option>
                  <option value="difficulty">↕ Sort: Difficulty</option>
                </select>
                <div className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none opacity-50">▼</div>
              </div>

              {/* Search Bar */}
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input
                  type="text"
                  placeholder="Search by title or problem number..."
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 rounded-xl border text-sm focus:outline-none transition-all duration-200"
                  style={{
                    background: "rgba(17,24,39,0.5)",
                    borderColor: "rgba(248,250,252,0.08)",
                    color: C.text,
                  }}
                  onFocus={(e) => e.target.style.borderColor = C.primary}
                  onBlur={(e) => e.target.style.borderColor = "rgba(248,250,252,0.08)"}
                />
              </div>

              {/* Status Filter */}
              <div className="relative">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-4 py-3 rounded-xl border text-sm font-medium bg-[#111827] cursor-pointer focus:outline-none appearance-none pr-10"
                  style={{ borderColor: "rgba(248,250,252,0.08)", color: C.text }}
                >
                  <option value="all">All Status</option>
                  <option value="solved">Solved</option>
                  <option value="unsolved">Unsolved</option>
                </select>
                <div className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none opacity-50">▼</div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2">
                <button
                  onClick={() => setFilterSolveLater(!filterSolveLater)}
                  className="px-4 py-3 rounded-xl border text-sm font-semibold transition-all duration-200 flex items-center gap-1.5 hover:bg-white/5"
                  style={{
                    borderColor: filterSolveLater ? C.secondary : "rgba(248,250,252,0.08)",
                    background: filterSolveLater ? `${C.secondary}20` : "transparent"
                  }}
                >
                  <Bookmark className={`w-4 h-4 ${filterSolveLater ? "text-[#06B6D4] fill-[#06B6D4]" : "text-cyan-400"}`} /> Solve Later
                </button>
                <a
                  href="https://neetcode.io/roadmap"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-3 rounded-xl border text-sm font-semibold transition-all duration-200 flex items-center gap-1.5 hover:bg-white/5"
                  style={{ borderColor: "rgba(248,250,252,0.08)" }}
                >
                  <BookOpen className="w-4 h-4 text-violet-400" /> DSA Sheet
                </a>
                <button
                  onClick={() => setFilterClassProblems(!filterClassProblems)}
                  className="px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 flex items-center gap-1.5 hover:scale-105 border"
                  style={{
                    backgroundColor: filterClassProblems ? `${C.primary}20` : C.primary,
                    color: filterClassProblems ? C.primary : "#000000",
                    borderColor: C.primary
                  }}
                >
                  🎓 Class Problems
                </button>
              </div>

            </div>

            {/* Problems Table Card */}
            <div
              className="rounded-2xl border overflow-hidden"
              style={{ background: C.card, borderColor: "rgba(248,250,252,0.08)" }}
            >
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b text-xs font-semibold uppercase tracking-wider text-gray-400" style={{ borderColor: "rgba(248,250,252,0.05)", background: "rgba(0,0,0,0.2)" }}>
                    <th className="py-4 px-6 text-center w-[70px]">Status</th>
                    <th className="py-4 px-3 w-[60px]">#</th>
                    <th className="py-4 px-4">Title</th>
                    <th className="py-4 px-4 w-[120px]">Acceptance</th>
                    <th className="py-4 px-4 w-[120px]">Difficulty</th>
                    <th className="py-4 px-6 text-right w-[80px]">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y text-sm font-medium" style={{ divideColor: "rgba(248,250,252,0.05)" }}>
                  {sortedProblems.length > 0 ? (
                    sortedProblems.map((p, idx) => {
                      const isSolved = solvedProblems.some((sp) => sp._id === p._id);
                      // Stable acceptance rate using String length hash
                      const mockAcceptance = `${((p.title.length * 7 + 41) % 45 + 40).toFixed(1)}%`;
                      const difficultyColor = getDifficultyColor(p.difficulty);

                      return (
                        <tr
                          key={p._id}
                          className="transition-colors hover:bg-white/[0.02]"
                        >
                          <td className="py-4 px-6 text-center">
                            {isSolved ? (
                              <CheckCircle2 className="w-5 h-5 mx-auto text-emerald-400" />
                            ) : (
                              <div className="w-5 h-5 rounded-full border-2 mx-auto border-gray-600 transition-colors hover:border-emerald-500/50" />
                            )}
                          </td>
                          <td className="py-4 px-3 text-gray-500">{idx + 1}</td>
                          <td className="py-4 px-4">
                            <Link
                              href={`/problem/${p._id}`}
                              className="text-base font-semibold hover:text-[#06B6D4] transition-colors"
                              style={{ color: C.text }}
                            >
                              {p.title}
                            </Link>
                          </td>
                          <td className="py-4 px-4 text-gray-400">{mockAcceptance}</td>
                          <td className="py-4 px-4">
                            <span className="text-xs font-bold uppercase tracking-wider" style={{ color: difficultyColor }}>
                              {p.difficulty}
                            </span>
                          </td>
                          <td className="py-4 px-6 text-right">
                            <button
                              onClick={() => toggleSolveLater(p._id)}
                              className="text-gray-500 hover:text-cyan-400 transition-colors"
                            >
                              <Flag
                                className={`w-4 h-4 ml-auto ${
                                  solveLaterIds.includes(p._id)
                                    ? "text-cyan-400 fill-cyan-400"
                                    : "text-gray-500"
                                }`}
                              />
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-gray-500 font-medium">
                        No problems found matching filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

          </div>

          {/* ─── Right Side (Sidebar: Daily Activity) ─── */}
          <div className="w-full lg:w-[28%] flex-shrink-0">
            <div
              className="rounded-2xl border p-6 sticky top-28"
              style={{ background: C.card, borderColor: "rgba(248,250,252,0.08)" }}
            >
              <div className="mb-4">
                <h4 className="text-sm font-semibold tracking-wider uppercase text-gray-400 mb-1">
                  Daily Activity
                </h4>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-black" style={{ color: C.text }}>July 2026</span>
                  <span className="text-xs text-emerald-400 font-bold">10 days active this year</span>
                </div>
              </div>

              {/* Month navigation mock */}
              <div className="flex justify-between items-center mb-4">
                <span className="text-xs text-gray-500">Sun Mon Tue Wed Thu Fri Sat</span>
                <div className="flex gap-1">
                  <button className="p-1 rounded bg-white/5 hover:bg-white/10 text-gray-400">
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button className="p-1 rounded bg-white/5 hover:bg-white/10 text-gray-400">
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Contribution Grid */}
              <div className="grid grid-cols-7 gap-1.5 mb-6">
                {contributionGrid.map((cell, idx) => {
                  let cellBg = "rgba(248,250,252,0.03)";
                  if (cell.level === 1) cellBg = "rgba(16,185,129,0.2)";
                  if (cell.level === 2) cellBg = "rgba(16,185,129,0.5)";
                  if (cell.level === 3) cellBg = "rgba(16,185,129,0.85)";

                  return (
                    <div
                      key={idx}
                      className="aspect-square rounded-sm transition-all duration-300 hover:scale-110"
                      style={{
                        background: cellBg,
                        border: "1px solid rgba(248,250,252,0.02)",
                      }}
                      title={cell.day > 0 && cell.day <= daysInMonth ? `July ${cell.day}` : undefined}
                    />
                  );
                })}
              </div>

              {/* Grid Legend */}
              <div className="flex items-center justify-between text-xs text-gray-500">
                <span>Less</span>
                <div className="flex items-center gap-1">
                  <div className="w-2.5 h-2.5 rounded-sm" style={{ background: "rgba(248,250,252,0.03)" }} />
                  <div className="w-2.5 h-2.5 rounded-sm" style={{ background: "rgba(16,185,129,0.2)" }} />
                  <div className="w-2.5 h-2.5 rounded-sm" style={{ background: "rgba(16,185,129,0.5)" }} />
                  <div className="w-2.5 h-2.5 rounded-sm" style={{ background: "rgba(16,185,129,0.85)" }} />
                </div>
                <span>More</span>
              </div>

              {/* Extra Stats Widget */}
              <div
                className="mt-6 pt-6 border-t"
                style={{ borderColor: "rgba(248,250,252,0.05)" }}
              >
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm text-gray-400">Total Solved</span>
                  <span className="text-base font-bold text-emerald-400">{solvedProblems.length} / {problems.length}</span>
                </div>
                <div className="w-full bg-white/5 rounded-full h-1.5 overflow-hidden">
                  <div
                    className="h-full bg-emerald-500 transition-all duration-500"
                    style={{ width: `${problems.length > 0 ? (solvedProblems.length / problems.length) * 100 : 0}%` }}
                  />
                </div>
              </div>

            </div>
          </div>

        </div>
      </main>

      {/* ─── Footer ─── */}
      <footer className="border-t py-12 mt-auto" style={{ background: C.bg, borderColor: "rgba(248,250,252,0.05)" }}>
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

    </div>
  );
}
