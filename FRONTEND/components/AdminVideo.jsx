"use client";

import { useEffect, useState } from "react";
import axiosClient from "@/utils/axiosClient";
import Link from "next/link";
import { 
  Trash2, Search, Upload, ArrowLeft, Video, 
  HelpCircle, RefreshCw, Loader2, Sparkles, CheckCircle 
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
      setVideos(data);
      setFiltered(data);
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
    <div className="min-h-screen bg-[#050816] text-[#F8FAFC] py-10 px-4 md:px-8 space-y-10 relative overflow-hidden">
      {/* Decorative Orbs */}
      <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] rounded-full bg-violet-600/5 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[-15%] w-[600px] h-[600px] rounded-full bg-cyan-600/5 blur-[150px] pointer-events-none" />

      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Navigation & Header */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 p-6 rounded-3xl border border-[rgba(240,244,255,0.06)] bg-slate-900/60 backdrop-blur-md">
          <div className="space-y-1">
            <Link 
              href="/admin" 
              className="inline-flex items-center gap-1 text-xs font-bold text-cyan-400 hover:text-cyan-300 transition-colors mb-1 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Control Panel
            </Link>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight bg-gradient-to-r from-violet-400 via-fuchsia-400 to-pink-400 bg-clip-text text-transparent heading-font flex items-center gap-2">
              <Video className="w-6 h-6 text-violet-400" /> Video Tutorials Manager
            </h1>
            <p className="text-xs text-[rgba(240,244,255,0.45)]">
              Link video explanations, delete recordings, or upload explanations for coding questions.
            </p>
          </div>

          <button 
            onClick={fetchVideos}
            className="px-4 py-2 text-xs font-bold rounded-xl border border-[rgba(240,244,255,0.07)] bg-white/5 hover:bg-white/10 transition-all flex items-center gap-2 cursor-pointer active:scale-95 self-stretch md:self-auto justify-center"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Refresh List
          </button>
        </header>

        {/* Search Bar & Stats */}
        <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
          {/* Live Search */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[rgba(240,244,255,0.3)]" />
            <input 
              type="text"
              placeholder="Search challenges by title or tag..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[rgba(240,244,255,0.06)] bg-slate-900/60 text-xs font-semibold focus:outline-none focus:border-violet-500/50 transition-colors placeholder:text-slate-500"
            />
          </div>
          
          <div className="text-xs text-[rgba(240,244,255,0.4)] font-semibold font-mono flex items-center gap-2">
            <span>Found: <strong className="text-violet-400">{filtered.length}</strong> problems</span>
          </div>
        </div>

        {/* Main Content Area */}
        {loading ? (
          <div className="p-20 rounded-3xl border border-[rgba(240,244,255,0.06)] bg-slate-950/60 backdrop-blur-md flex flex-col items-center justify-center gap-3">
            <Loader2 className="w-8 h-8 animate-spin text-violet-400" />
            <span className="text-xs text-[rgba(240,244,255,0.4)] font-semibold">Retrieving video index...</span>
          </div>
        ) : error ? (
          <div className="p-6 rounded-2xl border border-rose-500/20 bg-rose-500/5 text-rose-400 flex items-center gap-3 text-xs">
            <HelpCircle className="w-5 h-5 flex-shrink-0" />
            <span className="font-semibold">{error}</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-16 rounded-3xl border border-[rgba(240,244,255,0.06)] bg-slate-950/60 backdrop-blur-md text-center text-xs text-[rgba(240,244,255,0.4)] font-semibold">
            No coding challenges found matching that query.
          </div>
        ) : (
          <div className="overflow-x-auto border border-[rgba(240,244,255,0.04)] rounded-2xl bg-slate-950/40 backdrop-blur-sm">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[rgba(240,244,255,0.06)] bg-slate-900/30">
                  <th className="p-4 font-bold uppercase tracking-wider text-[rgba(240,244,255,0.4)]">#</th>
                  <th className="p-4 font-bold uppercase tracking-wider text-[rgba(240,244,255,0.4)]">Title</th>
                  <th className="p-4 font-bold uppercase tracking-wider text-[rgba(240,244,255,0.4)]">Difficulty</th>
                  <th className="p-4 font-bold uppercase tracking-wider text-[rgba(240,244,255,0.4)]">Topic Tag</th>
                  <th className="p-4 font-bold uppercase tracking-wider text-[rgba(240,244,255,0.4)] text-center">Video File</th>
                  <th className="p-4 font-bold uppercase tracking-wider text-[rgba(240,244,255,0.4)] text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[rgba(240,244,255,0.04)]">
                {filtered.map((video, index) => {
                  const tagsList = Array.isArray(video.tags)
                    ? video.tags
                    : video.tags
                    ? String(video.tags).split(/,|\s+/).filter(Boolean)
                    : [];

                  const diffLower = video.difficulty?.toLowerCase();
                  const badgeClass = 
                    diffLower === "easy" ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" :
                    diffLower === "medium" ? "bg-amber-500/10 text-amber-400 border-amber-500/20" :
                    "bg-rose-500/10 text-rose-400 border-rose-500/20";

                  return (
                    <tr key={video._id} className="hover:bg-white/[0.02] transition-colors group">
                      <td className="p-4 font-mono text-[rgba(240,244,255,0.45)]">{index + 1}</td>
                      <td className="p-4 font-bold text-slate-100 max-w-xs truncate group-hover:text-violet-400 transition-colors">
                        {video.title}
                      </td>
                      <td className="p-4">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border uppercase tracking-wider ${badgeClass}`}>
                          {video.difficulty}
                        </span>
                      </td>
                      <td className="p-4">
                        {tagsList.map((tag) => (
                          <span key={tag} className="px-2 py-0.5 rounded text-[10px] font-mono bg-cyan-500/5 text-cyan-400 border border-cyan-500/10 mr-1.5 last:mr-0 inline-block">
                            {tag}
                          </span>
                        ))}
                      </td>
                      <td className="p-4 text-center">
                        {video.videoUrl || video.videoSolution ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 uppercase tracking-wider">
                            <CheckCircle className="w-3 h-3" /> Attached
                          </span>
                        ) : (
                          <span className="text-[10px] text-[rgba(240,244,255,0.3)] font-semibold uppercase tracking-wider">
                            Empty
                          </span>
                        )}
                      </td>
                      <td className="p-4">
                        <div className="flex items-center justify-center gap-2">
                          <Link
                            href={`/admin/upload/${video._id}`}
                            className="p-2 rounded-lg bg-violet-500/5 border border-violet-500/10 hover:bg-violet-500/15 text-violet-400 transition-all active:scale-95 flex items-center gap-1 font-bold text-[10px]"
                            title="Upload explanation"
                          >
                            <Upload className="w-3.5 h-3.5" /> Upload
                          </Link>
                          {(video.videoUrl || video.videoSolution) && (
                            <button
                              disabled={deletingId === video._id}
                              onClick={() => handleDelete(video._id)}
                              className="p-2 rounded-lg bg-rose-500/5 border border-rose-500/10 hover:bg-rose-500/15 text-rose-400 transition-all active:scale-95 disabled:opacity-50"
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
        )}
      </div>
    </div>
  );
}
