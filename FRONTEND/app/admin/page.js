"use client";

import React, { useState, useEffect } from "react";
import {
  PlusCircle,
  Edit3,
  Trash2,
  Video,
  Search,
  Database,
  Activity,
  Server,
  ExternalLink,
  Code2,
  Loader2,
  RefreshCw,
  CheckCircle2,
  TrendingUp,
  Clock,
  Shield,
  Cpu,
  HardDrive,
  ArrowRight,
} from "lucide-react";
import Link from "next/link";
import axiosClient from "@/utils/axiosClient";
import Navbar from "@/components/Navbar";
import DifficultyBadge from "@/components/DifficultyBadge";

export default function Admin() {
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [deletingId, setDeletingId] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const [stats, setStats] = useState({
    total: 0,
    easy: 0,
    medium: 0,
    hard: 0,
  });

  const [activities] = useState([
    { id: 1, user: "AlexCoder", problem: "Two Sum", lang: "JavaScript", status: "Accepted", time: "10s ago", kind: "success" },
    { id: 2, user: "ByteQueen", problem: "Reverse Linked List", lang: "C++", status: "Runtime Error", time: "2m ago", kind: "danger" },
    { id: 3, user: "DebugMaster", problem: "Longest Substring", lang: "Java", status: "Accepted", time: "5m ago", kind: "success" },
    { id: 4, user: "SyntaxError", problem: "Merge Intervals", lang: "JavaScript", status: "Time Limit Exceeded", time: "8m ago", kind: "warning" },
    { id: 5, user: "StackOverflow", problem: "Graph DFS", lang: "C++", status: "Accepted", time: "15m ago", kind: "success" },
  ]);

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        const { data } = await axiosClient.get("/problem/getAllProblem");
        const list = Array.isArray(data) ? data : [];
        setProblems(list);

        const easy = list.filter((p) => p.difficulty?.toLowerCase() === "easy").length;
        const medium = list.filter((p) => p.difficulty?.toLowerCase() === "medium").length;
        const hard = list.filter((p) => p.difficulty?.toLowerCase() === "hard").length;

        setStats({ total: list.length, easy, medium, hard });
      } catch (err) {
        console.warn("Failed to load problems:", err?.message || err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [refreshKey]);

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Are you sure you want to permanently delete "${title}"?`)) {
      return;
    }
    try {
      setDeletingId(id);
      await axiosClient.delete(`/problem/delete/${id}`);
      setRefreshKey((prev) => prev + 1);
    } catch (err) {
      alert("Failed to delete problem: " + (err.response?.data?.error || err.message));
    } finally {
      setDeletingId(null);
    }
  };

  const filteredProblems = problems.filter((p) => {
    const matchesSearch =
      p.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.tags?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  const adminOptions = [
    {
      id: "create",
      title: "Create Problem",
      desc: "Add a new coding challenge with starter code and test cases",
      icon: PlusCircle,
      route: "/admin/create",
    },
    {
      id: "update",
      title: "Update Problem",
      desc: "Refine existing problem descriptions and templates",
      icon: Edit3,
      route: "/admin/update",
    },
    {
      id: "delete",
      title: "Delete Problem",
      desc: "Remove outdated coding challenges from the registry",
      icon: Trash2,
      route: "/admin/delete",
    },
    {
      id: "video",
      title: "Video Solutions",
      desc: "Upload and manage video explanations for problems",
      icon: Video,
      route: "/admin/video",
    },
  ];

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ backgroundColor: "var(--bg-base)", color: "var(--text-primary)" }}
    >
      <Navbar />

      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Header */}
        <header className="tuf-card p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <span
              className="text-xs font-semibold uppercase tracking-wider block mb-1"
              style={{ color: "var(--accent-text)" }}
            >
              Admin Control Panel
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold" style={{ color: "var(--text-primary)" }}>
              Platform Management
            </h1>
            <p className="text-sm mt-1" style={{ color: "var(--text-secondary)" }}>
              Manage problem registry, video explanations, and monitor sandbox execution metrics.
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setRefreshKey((prev) => prev + 1)}
              className="px-4 py-2 text-xs btn-ghost flex items-center gap-2 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Reload List
            </button>
            <Link href="/practice" className="px-4 py-2 text-xs btn-primary flex items-center gap-2">
              Practice Hub <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>
        </header>

        {/* Stats Grid */}
        <section className="grid gap-4 grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Total Problems", value: stats.total, color: "var(--accent-text)", sub: "Active challenges", icon: Code2 },
            { label: "Easy", value: stats.easy, color: "var(--success)", sub: "Beginner level", icon: CheckCircle2 },
            { label: "Medium", value: stats.medium, color: "var(--warning)", sub: "Intermediate", icon: TrendingUp },
            { label: "Hard", value: stats.hard, color: "var(--danger)", sub: "Advanced", icon: Shield },
          ].map((item) => (
            <div key={item.label} className="tuf-card p-5 flex justify-between items-start">
              <div className="space-y-1">
                <span className="text-xs font-medium" style={{ color: "var(--text-muted)" }}>
                  {item.label}
                </span>
                <div className="text-2xl font-bold font-mono" style={{ color: item.color }}>
                  {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : item.value}
                </div>
                <span className="text-[11px] block" style={{ color: "var(--text-muted)" }}>
                  {item.sub}
                </span>
              </div>
              <div
                className="p-2.5 rounded-lg border"
                style={{
                  backgroundColor: "var(--bg-inset)",
                  borderColor: "var(--border)",
                  color: "var(--text-secondary)",
                }}
              >
                <item.icon className="w-4 h-4" />
              </div>
            </div>
          ))}
        </section>

        {/* Quick Actions */}
        <section className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-4">
          {adminOptions.map(({ id, title, desc, icon: Icon, route }) => (
            <Link
              key={id}
              href={route}
              className="tuf-card tuf-card-hover p-5 flex flex-col justify-between group"
            >
              <div>
                <div
                  className="w-10 h-10 rounded-lg border flex items-center justify-center mb-4"
                  style={{
                    backgroundColor: "var(--accent-soft)",
                    borderColor: "var(--accent-border)",
                    color: "var(--accent-text)",
                  }}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <h2 className="text-base font-semibold mb-1" style={{ color: "var(--text-primary)" }}>
                  {title}
                </h2>
                <p className="text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                  {desc}
                </p>
              </div>
              <div
                className="mt-5 flex items-center gap-1.5 text-xs font-semibold"
                style={{ color: "var(--accent-text)" }}
              >
                <span>Open tool</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
              </div>
            </Link>
          ))}
        </section>

        {/* Activity & Cluster Metrics */}
        <section className="grid gap-6 grid-cols-1 lg:grid-cols-3">
          <div className="lg:col-span-2 tuf-card p-6 space-y-5">
            <div>
              <h3 className="text-sm font-semibold flex items-center gap-2" style={{ color: "var(--text-primary)" }}>
                <Clock className="w-4 h-4" style={{ color: "var(--accent-text)" }} />
                Recent Compiler Activity
              </h3>
              <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
                Sample execution log from active Judge0 evaluation environments.
              </p>
            </div>

            <div className="space-y-2.5">
              {activities.map((act) => {
                const statusColor =
                  act.kind === "success"
                    ? "var(--success)"
                    : act.kind === "warning"
                    ? "var(--warning)"
                    : "var(--danger)";
                return (
                  <div
                    key={act.id}
                    className="p-3 rounded-lg border flex flex-wrap items-center justify-between gap-2 text-xs"
                    style={{
                      backgroundColor: "var(--bg-inset)",
                      borderColor: "var(--border)",
                    }}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: statusColor }} />
                      <div>
                        <span className="font-semibold" style={{ color: "var(--text-primary)" }}>
                          {act.user}
                        </span>
                        <span style={{ color: "var(--text-muted)" }}> submitted </span>
                        <span className="font-semibold" style={{ color: "var(--accent-text)" }}>
                          {act.problem}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span
                        className="font-mono text-[11px] px-2 py-0.5 rounded border"
                        style={{
                          backgroundColor: "var(--bg-card)",
                          borderColor: "var(--border)",
                          color: "var(--text-secondary)",
                        }}
                      >
                        {act.lang}
                      </span>
                      <span className="font-semibold" style={{ color: statusColor }}>
                        {act.status}
                      </span>
                      <span className="font-mono text-[11px]" style={{ color: "var(--text-muted)" }}>
                        {act.time}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="tuf-card p-6 flex flex-col justify-between space-y-5">
            <div>
              <h3 className="text-sm font-semibold flex items-center gap-2" style={{ color: "var(--text-primary)" }}>
                <Activity className="w-4 h-4" style={{ color: "var(--accent-text)" }} />
                Sandbox Health
              </h3>
              <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
                Execution cluster resource overview.
              </p>
            </div>

            <div className="space-y-4">
              {[
                { label: "CPU Allocation", val: "24%", pct: 24, icon: Cpu, color: "var(--accent)" },
                { label: "Memory (RAM)", val: "58%", pct: 58, icon: HardDrive, color: "var(--warning)" },
                { label: "Database Latency", val: "18ms", pct: 18, icon: Database, color: "var(--success)" },
              ].map((m) => (
                <div key={m.label} className="space-y-1.5">
                  <div className="flex justify-between text-xs font-medium">
                    <span className="flex items-center gap-1.5" style={{ color: "var(--text-secondary)" }}>
                      <m.icon className="w-3.5 h-3.5" style={{ color: m.color }} />
                      {m.label}
                    </span>
                    <span className="font-mono font-semibold" style={{ color: m.color }}>
                      {m.val}
                    </span>
                  </div>
                  <div
                    className="h-1.5 rounded-full overflow-hidden"
                    style={{ backgroundColor: "var(--bg-inset)" }}
                  >
                    <div className="h-full rounded-full" style={{ width: `${m.pct}%`, backgroundColor: m.color }} />
                  </div>
                </div>
              ))}
            </div>

            <div
              className="flex items-center justify-between text-xs pt-3 border-t"
              style={{ borderColor: "var(--border)" }}
            >
              <span className="flex items-center gap-1.5" style={{ color: "var(--text-secondary)" }}>
                <Server className="w-3.5 h-3.5" /> Sandbox Workers
              </span>
              <span className="font-semibold" style={{ color: "var(--success)" }}>
                Online
              </span>
            </div>
          </div>
        </section>

        {/* Challenge Registry Table */}
        <section className="tuf-card p-6 space-y-5">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h2 className="text-lg font-bold" style={{ color: "var(--text-primary)" }}>
                Problem Registry
              </h2>
              <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
                Browse, preview, or delete problems in your database.
              </p>
            </div>

            <div className="relative w-full md:w-80">
              <Search
                className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4"
                style={{ color: "var(--text-muted)" }}
              />
              <input
                type="text"
                placeholder="Search by title or tag..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 text-xs tuf-input"
              />
            </div>
          </div>

          <div className="overflow-x-auto border rounded-xl" style={{ borderColor: "var(--border)" }}>
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr
                  className="border-b uppercase tracking-wider font-semibold"
                  style={{
                    backgroundColor: "var(--bg-surface)",
                    borderColor: "var(--border)",
                    color: "var(--text-muted)",
                  }}
                >
                  <th className="p-3.5">#</th>
                  <th className="p-3.5">Title</th>
                  <th className="p-3.5">Difficulty</th>
                  <th className="p-3.5">Topic</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={5} className="p-10 text-center" style={{ color: "var(--text-muted)" }}>
                      <div className="flex flex-col items-center gap-2">
                        <Loader2 className="w-6 h-6 animate-spin" style={{ color: "var(--accent)" }} />
                        <span>Loading problems...</span>
                      </div>
                    </td>
                  </tr>
                ) : filteredProblems.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-10 text-center" style={{ color: "var(--text-muted)" }}>
                      No problems found matching your search.
                    </td>
                  </tr>
                ) : (
                  filteredProblems.map((prob, idx) => (
                    <tr
                      key={prob._id}
                      className="border-b last:border-b-0 transition-colors"
                      style={{ borderColor: "var(--border)" }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = "var(--row-hover)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = "transparent";
                      }}
                    >
                      <td className="p-3.5 font-mono" style={{ color: "var(--text-muted)" }}>
                        {idx + 1}
                      </td>
                      <td className="p-3.5 font-semibold max-w-xs truncate" style={{ color: "var(--text-primary)" }}>
                        {prob.title}
                      </td>
                      <td className="p-3.5">
                        <DifficultyBadge difficulty={prob.difficulty} />
                      </td>
                      <td className="p-3.5">
                        <span
                          className="px-2 py-0.5 rounded text-[11px] font-mono border"
                          style={{
                            backgroundColor: "var(--bg-inset)",
                            borderColor: "var(--border)",
                            color: "var(--text-secondary)",
                          }}
                        >
                          {prob.tags}
                        </span>
                      </td>
                      <td className="p-3.5 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            href={`/problem/${prob.id || prob._id}`}
                            target="_blank"
                            className="p-1.5 rounded-md btn-ghost"
                            title="Preview workspace"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </Link>
                          <Link
                            href="/admin/update"
                            className="p-1.5 rounded-md btn-ghost"
                            title="Edit problem"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </Link>
                          <button
                            disabled={deletingId === prob._id}
                            onClick={() => handleDelete(prob._id, prob.title)}
                            className="p-1.5 rounded-md border transition-colors cursor-pointer disabled:opacity-50"
                            style={{
                              backgroundColor: "var(--danger-soft)",
                              borderColor: "var(--danger-border)",
                              color: "var(--danger)",
                            }}
                            title="Delete problem"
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
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
