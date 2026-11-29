"use client";

import { useEffect, useState } from "react";
import axiosClient from "@/utils/axiosClient";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import DifficultyBadge from "@/components/DifficultyBadge";
import {
  Trash2,
  Search,
  Upload,
  ArrowLeft,
  Video,
  HelpCircle,
  RefreshCw,
  Loader2,
  CheckCircle2,
} from "lucide-react";

export default function AdminVideo() {
  const [videos, setVideos] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    fetchVideos();
  }, []);

  useEffect(() => {
    if (query.trim()) {
      setFiltered(
        videos.filter(
          (v) =>
            v.title.toLowerCase().includes(query.toLowerCase()) ||
            (Array.isArray(v.tags)
              ? v.tags.join(" ").toLowerCase().includes(query.toLowerCase())
              : String(v.tags).toLowerCase().includes(query.toLowerCase()))
        )
      );
    } else {
      setFiltered(videos);
    }
  }, [query, videos]);

  const fetchVideos = async () => {
    try {
      setLoading(true);
      setError(null);
      const { data } = await axiosClient.get("/problem/getAllProblem");
      const list = Array.isArray(data) ? data : [];
      setVideos(list);
      setFiltered(list);
    } catch (err) {
      setError("Failed to fetch coding challenges database.");
      console.warn("Failed to fetch videos:", err?.message || err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this video solution?")) return;
    try {
      setDeletingId(id);
      await axiosClient.delete(`/video/delete/${id}`);
      const updated = videos.filter((v) => v._id !== id);
      setVideos(updated);
      setFiltered(updated);
    } catch (err) {
      setError("Failed to delete video solution.");
      console.warn("Failed to delete video:", err?.message || err);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ backgroundColor: "var(--bg-base)", color: "var(--text-primary)" }}
    >
      <Navbar />

      <div className="max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 space-y-6">
        <header className="tuf-card p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="space-y-1">
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 text-xs font-semibold hover:underline"
              style={{ color: "var(--accent-text)" }}
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Control Panel
            </Link>
            <h1 className="text-2xl font-bold flex items-center gap-2" style={{ color: "var(--text-primary)" }}>
              <Video className="w-5 h-5" style={{ color: "var(--accent-text)" }} />
              Video Tutorials Manager
            </h1>
            <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
              Upload or remove video explanations linked to coding problems.
            </p>
          </div>

          <button
            onClick={fetchVideos}
            className="px-4 py-2 text-xs btn-ghost flex items-center gap-2 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Refresh List
          </button>
        </header>

        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search
              className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4"
              style={{ color: "var(--text-muted)" }}
            />
            <input
              type="text"
              placeholder="Search challenges by title or tag..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 text-xs tuf-input"
            />
          </div>
          <div className="text-xs font-mono" style={{ color: "var(--text-secondary)" }}>
            Found: <strong style={{ color: "var(--text-primary)" }}>{filtered.length}</strong> problems
          </div>
        </div>

        {loading ? (
          <div className="tuf-card p-16 flex flex-col items-center justify-center gap-2.5">
            <Loader2 className="w-7 h-7 animate-spin" style={{ color: "var(--accent)" }} />
            <span className="text-xs" style={{ color: "var(--text-muted)" }}>
              Loading video index...
            </span>
          </div>
        ) : error ? (
          <div
            className="p-4 rounded-xl border flex items-center gap-2.5 text-xs font-medium"
            style={{
              backgroundColor: "var(--danger-soft)",
              borderColor: "var(--danger-border)",
              color: "var(--danger)",
            }}
          >
            <HelpCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="tuf-card p-12 text-center text-xs" style={{ color: "var(--text-muted)" }}>
            No coding challenges found matching that query.
          </div>
        ) : (
          <div className="tuf-card overflow-hidden">
            <div className="overflow-x-auto">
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
                    <th className="p-3.5 text-center">Video</th>
                    <th className="p-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((video, index) => {
                    const tagsList = Array.isArray(video.tags)
                      ? video.tags
                      : video.tags
                      ? String(video.tags).split(/,|\s+/).filter(Boolean)
                      : [];

                    const hasVideo = Boolean(video.videoUrl || video.videoSolution);

                    return (
                      <tr
                        key={video._id}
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
                          {index + 1}
                        </td>
                        <td className="p-3.5 font-semibold max-w-xs truncate" style={{ color: "var(--text-primary)" }}>
                          {video.title}
                        </td>
                        <td className="p-3.5">
                          <DifficultyBadge difficulty={video.difficulty} />
                        </td>
                        <td className="p-3.5">
                          {tagsList.map((tag) => (
                            <span
                              key={tag}
                              className="px-2 py-0.5 rounded text-[11px] font-mono border mr-1.5 inline-block"
                              style={{
                                backgroundColor: "var(--bg-inset)",
                                borderColor: "var(--border)",
                                color: "var(--text-secondary)",
                              }}
                            >
                              {tag}
                            </span>
                          ))}
                        </td>
                        <td className="p-3.5 text-center">
                          {hasVideo ? (
                            <span
                              className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-[11px] font-medium border"
                              style={{
                                backgroundColor: "var(--success-soft)",
                                borderColor: "var(--success-border)",
                                color: "var(--success)",
                              }}
                            >
                              <CheckCircle2 className="w-3 h-3" /> Attached
                            </span>
                          ) : (
                            <span className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                              None
                            </span>
                          )}
                        </td>
                        <td className="p-3.5 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Link
                              href={`/admin/upload/${video._id}`}
                              className="px-3 py-1.5 rounded-lg text-xs btn-ghost inline-flex items-center gap-1.5"
                            >
                              <Upload className="w-3.5 h-3.5" style={{ color: "var(--accent-text)" }} /> Upload
                            </Link>
                            {hasVideo && (
                              <button
                                disabled={deletingId === video._id}
                                onClick={() => handleDelete(video._id)}
                                className="p-1.5 rounded-lg border cursor-pointer disabled:opacity-50"
                                style={{
                                  backgroundColor: "var(--danger-soft)",
                                  borderColor: "var(--danger-border)",
                                  color: "var(--danger)",
                                }}
                                title="Delete Video Solution"
                              >
                                {deletingId === video._id ? (
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                ) : (
                                  <Trash2 className="w-3.5 h-3.5" />
                                )}
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
