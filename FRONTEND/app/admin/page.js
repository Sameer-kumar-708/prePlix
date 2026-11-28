"use client";

import React, { useState, useEffect } from "react";
import { 
  PlusCircle, Edit3, Trash2, Video, Search, Database, 
  Activity, ShieldAlert, Server, ExternalLink, Code2, 
  Loader2, RefreshCw, Users, CheckCircle, TrendingUp, 
  Clock, Shield, BarChart2, Cpu, HardDrive
} from "lucide-react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import axiosClient from "@/utils/axiosClient";

const C = {
  bg: "#050816",
  card: "rgba(13, 17, 32, 0.7)",
  primary: "#10B981",
  secondary: "#06B6D4",
  accent: "#8B5CF6",
  text: "#F8FAFC",
  border: "rgba(240,244,255,0.06)",
  muted: "rgba(240,244,255,0.45)"
};

export default function Admin() {
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [deletingId, setDeletingId] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  // Stats counters
  const [stats, setStats] = useState({
    total: 0,
    easy: 0,
    medium: 0,
    hard: 0
  });

  // Recent simulated submissions activity
  const [activities, setActivities] = useState([
    { id: 1, user: "AlexCoder", problem: "Two Sum", lang: "JavaScript", status: "Accepted", time: "10s ago", color: "text-emerald-400" },
    { id: 2, user: "ByteQueen", problem: "Reverse Linked List", lang: "C++", status: "Runtime Error", time: "2m ago", color: "text-rose-400" },
    { id: 3, user: "DebugMaster", problem: "Longest Substring", lang: "Java", status: "Accepted", time: "5m ago", color: "text-emerald-400" },
    { id: 4, user: "SyntaxError", problem: "Merge Intervals", lang: "JavaScript", status: "Time Limit Exceeded", time: "8m ago", color: "text-amber-400" },
    { id: 5, user: "StackOverflow", problem: "Graph DFS", lang: "C++", status: "Accepted", time: "15m ago", color: "text-emerald-400" },
  ]);

  // Fetch problems list
  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        const { data } = await axiosClient.get("/problem/getAllProblem");
        const list = Array.isArray(data) ? data : [];
        setProblems(list);

        // Calculate difficulty distribution
        const easy = list.filter(p => p.difficulty?.toLowerCase() === "easy").length;
        const medium = list.filter(p => p.difficulty?.toLowerCase() === "medium").length;
        const hard = list.filter(p => p.difficulty?.toLowerCase() === "hard").length;

        setStats({
          total: list.length,
          easy,
          medium,
          hard
        });
      } catch (err) {
        console.warn("Failed to load problems:", err?.message || err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [refreshKey]);

  // Handle Delete
  const handleDelete = async (id, title) => {
    if (!window.confirm(`Are you sure you want to permanently delete "${title}"?`)) {
      return;
    }
    try {
      setDeletingId(id);
      await axiosClient.delete(`/problem/delete/${id}`);
      setRefreshKey(prev => prev + 1);
    } catch (err) {
      alert("Failed to delete problem: " + (err.response?.data?.error || err.message));
    } finally {
      setDeletingId(null);
    }
  };

  // Filtered problems list
  const filteredProblems = problems.filter(p => {
    const matchesSearch = p.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.tags?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  const adminOptions = [
    {
      id: "create",
      title: "Create Problem",
      desc: "Deploy a new coding challenge with test cases",
      icon: PlusCircle,
      gradient: "from-emerald-500/10 to-teal-500/10",
      border: "rgba(16,185,129,0.2)",
      text: "text-emerald-400",
      hoverGlow: "shadow-emerald-500/10",
      route: "/admin/create",
    },
    {
      id: "update",
      title: "Update Problem",
      desc: "Refine existing problem definitions and templates",
      icon: Edit3,
      gradient: "from-cyan-500/10 to-blue-500/10",
      border: "rgba(6,182,212,0.2)",
      text: "text-cyan-400",
      hoverGlow: "shadow-cyan-500/10",
      route: "/admin/update",
    },
    {
      id: "delete",
      title: "Delete Problem",
      desc: "Permanently retire coding challenges from database",
      icon: Trash2,
      gradient: "from-rose-500/10 to-red-500/10",
      border: "rgba(239,68,68,0.2)",
      text: "text-rose-400",
      hoverGlow: "shadow-rose-500/10",
      route: "/admin/delete",
    },
    {
      id: "video",
      title: "Video Resources",
      desc: "Publish and link premium tutorials for users",
      icon: Video,
      gradient: "from-violet-500/10 to-fuchsia-500/10",
      border: "rgba(139,92,246,0.2)",
      text: "text-violet-400",
      hoverGlow: "shadow-violet-500/10",
      route: "/admin/video",
    },
  ];

  return (
    <div className="min-h-screen bg-[#050816] text-[#F8FAFC] py-10 px-4 md:px-8 space-y-10 relative overflow-hidden">
      {/* Decorative Gradient Background Orbs */}
      <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] rounded-full bg-violet-600/10 blur-[150px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] rounded-full bg-emerald-600/5 blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto space-y-10">
        
        {/* Modern Header */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 p-6 rounded-3xl border border-[rgba(240,244,255,0.06)] bg-gradient-to-r from-slate-900/80 to-slate-900/40 backdrop-blur-md">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_10px_#10B981]" />
              <span className="text-xs font-bold tracking-widest uppercase text-emerald-400">Security Access Level: Admin</span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-teal-400 via-cyan-400 to-indigo-400 bg-clip-text text-transparent heading-font">
              Control Panel
            </h1>
            <p className="text-xs font-semibold text-[rgba(240,244,255,0.45)] mt-1">
              Analyze metrics, update coding challenges, and monitor compiler health.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setRefreshKey(prev => prev + 1)}
              className="px-4 py-2 text-xs font-bold rounded-xl border border-[rgba(240,244,255,0.07)] bg-white/5 hover:bg-white/10 transition-all flex items-center gap-2 cursor-pointer active:scale-95"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Reload List
            </button>
            <Link 
              href="/practice"
              className="px-4 py-2 text-xs font-bold rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-black hover:shadow-[0_0_20px_rgba(16,185,129,0.3)] transition-all flex items-center gap-2"
            >
              Practice Hub <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>
        </header>

        {/* Dynamic Analytics Stats Grid */}
        <section className="grid gap-4 grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Total Problems", value: stats.total, color: "text-cyan-400", sub: "Active challenges", icon: Code2 },
            { label: "Easy Challenges", value: stats.easy, color: "text-emerald-400", sub: "Beginner level", icon: CheckCircle },
            { label: "Medium Challenges", value: stats.medium, color: "text-amber-400", sub: "Intermediate difficulty", icon: TrendingUp },
            { label: "Hard Challenges", value: stats.hard, color: "text-rose-400", sub: "Expert exercises", icon: Shield },
          ].map((item, i) => (
            <div 
              key={i} 
              className="p-5 rounded-2xl border border-[rgba(240,244,255,0.06)] bg-slate-950/60 backdrop-blur-md flex justify-between items-start hover:border-[rgba(240,244,255,0.12)] transition-all group"
            >
              <div className="space-y-1">
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-[rgba(240,244,255,0.45)]">{item.label}</span>
                <div className={`text-2xl font-bold font-mono ${item.color} group-hover:scale-105 transition-transform origin-left`}>
                  {loading ? <Loader2 className="w-6 h-6 animate-spin text-[rgba(240,244,255,0.25)]" /> : item.value}
                </div>
                <span className="text-[10px] font-semibold text-[rgba(240,244,255,0.3)] block">{item.sub}</span>
              </div>
              <div className="p-2.5 rounded-xl bg-white/5 border border-white/5 text-[rgba(240,244,255,0.4)]">
                <item.icon className="w-4 h-4" />
              </div>
            </div>
          ))}
        </section>

        {/* Admin Options Quick Actions Grid */}
        <section className="grid gap-5 grid-cols-1 md:grid-cols-2 lg:grid-cols-4">
          {adminOptions.map(({ id, title, desc, icon: Icon, gradient, border, text, hoverGlow, route }) => (
            <Link
              key={id}
              href={route}
              className={`relative group p-6 rounded-2xl border bg-slate-950/40 backdrop-blur-sm transition-all hover:bg-slate-900/60 hover:-translate-y-1 hover:shadow-2xl hover:${hoverGlow}`}
              style={{ borderColor: border }}
            >
              <div className={`absolute top-4 right-4 p-3 rounded-xl bg-gradient-to-br ${gradient} border border-[rgba(240,244,255,0.05)]`}>
                <Icon className={`w-5 h-5 ${text}`} />
              </div>
              <div className="mt-6 space-y-2">
                <h2 className="text-lg font-bold tracking-tight">{title}</h2>
                <p className="text-xs text-[rgba(240,244,255,0.4)] leading-relaxed">{desc}</p>
              </div>
              <div className="mt-6 flex items-center gap-1.5 text-xs font-bold text-slate-300 group-hover:text-white transition-colors">
                <span>Configure Settings</span>
                <span className="transition-transform group-hover:translate-x-1">→</span>
              </div>
            </Link>
          ))}
        </section>

        {/* Dynamic Activity Feed & System Metrics Grid */}
        <section className="grid gap-6 grid-cols-1 lg:grid-cols-3">
          
          {/* Recent Activity Log */}
          <div className="lg:col-span-2 p-6 rounded-3xl border border-[rgba(240,244,255,0.06)] bg-slate-950/60 backdrop-blur-md flex flex-col justify-between space-y-6">
            <div className="space-y-1">
              <h3 className="text-base font-extrabold tracking-wider uppercase text-cyan-400 flex items-center gap-2">
                <Clock className="w-4 h-4" /> Recent Compiler Runs
              </h3>
              <p className="text-xs text-[rgba(240,244,255,0.4)]">Live dashboard activity feed from active code evaluation environments.</p>
            </div>
            
            <div className="space-y-3.5 flex-1">
              {activities.map((act) => (
                <div 
                  key={act.id} 
                  className="p-3.5 rounded-xl border border-[rgba(240,244,255,0.03)] bg-white/[0.01] hover:bg-white/[0.03] transition-all flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-2 w-2 rounded-full bg-cyan-400" />
                    <div>
                      <span className="font-bold text-slate-200">{act.user}</span>
                      <span className="text-[rgba(240,244,255,0.4)]"> submitted </span>
                      <span className="font-bold text-emerald-400">{act.problem}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="font-mono text-[10px] text-slate-400 bg-white/5 px-2 py-0.5 rounded-md">{act.lang}</span>
                    <span className={`font-bold ${act.color}`}>{act.status}</span>
                    <span className="text-[10px] text-[rgba(240,244,255,0.3)] font-mono">{act.time}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* System Performance & Latency */}
          <div className="p-6 rounded-3xl border border-[rgba(240,244,255,0.06)] bg-slate-950/60 backdrop-blur-md space-y-6 flex flex-col justify-between">
            <div className="space-y-1">
              <h3 className="text-base font-extrabold tracking-wider uppercase text-violet-400 flex items-center gap-2">
                <Activity className="w-4 h-4" /> Cluster Metrics
              </h3>
              <p className="text-xs text-[rgba(240,244,255,0.4)]">Real-time compiler sandbox resources monitor.</p>
            </div>

            <div className="space-y-4">
              {/* CPU Usage */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-slate-300 flex items-center gap-1.5"><Cpu className="w-3.5 h-3.5 text-cyan-400" /> CPU Allocation</span>
                  <span className="text-cyan-400 font-mono">24%</span>
                </div>
                <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-cyan-500 to-emerald-400 rounded-full" style={{ width: "24%" }} />
                </div>
              </div>

              {/* Memory Allocation */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-slate-300 flex items-center gap-1.5"><HardDrive className="w-3.5 h-3.5 text-violet-400" /> Memory (RAM)</span>
                  <span className="text-violet-400 font-mono">58%</span>
                </div>
                <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-violet-500 to-indigo-400 rounded-full" style={{ width: "58%" }} />
                </div>
              </div>

              {/* DB Latency */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-slate-300 flex items-center gap-1.5"><Database className="w-3.5 h-3.5 text-emerald-400" /> Database Latency</span>
                  <span className="text-emerald-400 font-mono">18ms</span>
                </div>
                <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full" style={{ width: "18%" }} />
                </div>
              </div>

              {/* Server Nodes */}
              <div className="flex items-center justify-between text-xs pt-2 border-t border-[rgba(240,244,255,0.05)]">
                <span className="text-[rgba(240,244,255,0.4)] flex items-center gap-1.5"><Server className="w-3.5 h-3.5" /> Sandbox Servers</span>
                <span className="font-bold text-emerald-400">3/3 Online</span>
              </div>
            </div>
          </div>

        </section>

        {/* Database Problem Registry Table */}
        <section className="p-6 rounded-3xl border border-[rgba(240,244,255,0.06)] bg-slate-950/60 backdrop-blur-md space-y-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h2 className="text-xl font-bold tracking-tight">Challenge Registry</h2>
              <p className="text-xs text-[rgba(240,244,255,0.4)] mt-1">Manage database objects, difficulty tiers, and quick actions.</p>
            </div>
            
            {/* Live Registry Search */}
            <div className="relative w-full md:w-80">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[rgba(240,244,255,0.3)]" />
              <input 
                type="text"
                placeholder="Search challenges by title or tag..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[rgba(240,244,255,0.06)] bg-slate-900/60 text-xs font-semibold focus:outline-none focus:border-cyan-500/50 transition-colors"
              />
            </div>
          </div>

          <div className="overflow-x-auto border border-[rgba(240,244,255,0.04)] rounded-2xl">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[rgba(240,244,255,0.06)] bg-slate-900/30">
                  <th className="p-4 font-bold uppercase tracking-wider text-[rgba(240,244,255,0.4)]">#</th>
                  <th className="p-4 font-bold uppercase tracking-wider text-[rgba(240,244,255,0.4)]">Title</th>
                  <th className="p-4 font-bold uppercase tracking-wider text-[rgba(240,244,255,0.4)]">Difficulty</th>
                  <th className="p-4 font-bold uppercase tracking-wider text-[rgba(240,244,255,0.4)]">Topic Tag</th>
                  <th className="p-4 font-bold uppercase tracking-wider text-[rgba(240,244,255,0.4)] text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[rgba(240,244,255,0.04)]">
                {loading ? (
                  <tr>
                    <td colSpan="5" className="p-12 text-center">
                      <div className="flex flex-col items-center justify-center gap-3">
                        <Loader2 className="w-8 h-8 animate-spin text-cyan-400" />
                        <span className="text-xs text-[rgba(240,244,255,0.4)] font-semibold">Retrieving registry database...</span>
                      </div>
                    </td>
                  </tr>
                ) : filteredProblems.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="p-12 text-center text-[rgba(240,244,255,0.4)] font-semibold">
                      No challenges found in registry database.
                    </td>
                  </tr>
                ) : (
                  filteredProblems.map((prob, idx) => {
                    const diffLower = prob.difficulty?.toLowerCase();
                    const badgeClass = 
                      diffLower === "easy" ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" :
                      diffLower === "medium" ? "bg-amber-500/10 text-amber-400 border-amber-500/20" :
                      "bg-rose-500/10 text-rose-400 border-rose-500/20";
                    
                    return (
                      <tr key={prob._id} className="hover:bg-white/[0.02] transition-colors group">
                        <td className="p-4 font-mono text-[rgba(240,244,255,0.45)]">{idx + 1}</td>
                        <td className="p-4 font-bold text-slate-100 max-w-xs truncate group-hover:text-cyan-400 transition-colors">
                          {prob.title}
                        </td>
                        <td className="p-4">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border uppercase tracking-wider ${badgeClass}`}>
                            {prob.difficulty}
                          </span>
                        </td>
                        <td className="p-4">
                          <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-cyan-500/5 text-cyan-400 border border-cyan-500/10">
                            {prob.tags}
                          </span>
                        </td>
                        <td className="p-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Link
                              href={`/problem/${prob.id || prob._id}`}
                              target="_blank"
                              className="p-2 rounded-lg bg-white/5 border border-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition-all active:scale-95"
                              title="Preview workspace"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </Link>
                            <Link
                              href={`/admin/update`}
                              className="p-2 rounded-lg bg-cyan-500/5 border border-cyan-500/10 hover:bg-cyan-500/10 text-cyan-400 transition-all active:scale-95"
                              title="Edit problem settings"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </Link>
                            <button
                              disabled={deletingId === prob._id}
                              onClick={() => handleDelete(prob._id, prob.title)}
                              className="p-2 rounded-lg bg-rose-500/5 border border-rose-500/10 hover:bg-rose-500/15 text-rose-400 transition-all active:scale-95 disabled:opacity-50"
                              title="Delete from database"
                            >
                              {deletingId === prob._id ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Trash2 className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>

      </div>
    </div>
  );
}
