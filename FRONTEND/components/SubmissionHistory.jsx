"use client";

import { useState, useEffect } from "react";
import axiosClient from "@/utils/axiosClient";
import { Loader2, AlertCircle, Clock, X, Terminal } from "lucide-react";

const SubmissionHistory = ({ problemId }) => {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedSubmission, setSelectedSubmission] = useState(null);

  useEffect(() => {
    const fetchSubmissions = async () => {
      try {
        setLoading(true);
        const response = await axiosClient.get(`/problem/submitProblem/${problemId}`);
        setSubmissions(Array.isArray(response.data) ? response.data : []);
        setError(null);
      } catch (err) {
        setError("Failed to fetch submission history");
        console.warn("Failed to fetch submission history:", err?.message || err);
      } finally {
        setLoading(false);
      }
    };

    fetchSubmissions();
  }, [problemId]);

  const getStatusStyle = (status) => {
    switch ((status || "").toLowerCase()) {
      case "accepted":
        return {
          backgroundColor: "var(--success-soft)",
          color: "var(--success)",
          borderColor: "var(--success-border)",
        };
      case "wrong":
        return {
          backgroundColor: "var(--danger-soft)",
          color: "var(--danger)",
          borderColor: "var(--danger-border)",
        };
      case "error":
        return {
          backgroundColor: "var(--warning-soft)",
          color: "var(--warning)",
          borderColor: "var(--warning-border)",
        };
      default:
        return {
          backgroundColor: "var(--bg-inset)",
          color: "var(--text-secondary)",
          borderColor: "var(--border)",
        };
    }
  };

  const formatMemory = (memory) => {
    if (!memory) return "0 kB";
    if (memory < 1024) return `${memory} kB`;
    return `${(memory / 1024).toFixed(2)} MB`;
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-12 gap-2.5" style={{ color: "var(--text-muted)" }}>
        <Loader2 className="w-6 h-6 animate-spin" style={{ color: "var(--accent)" }} />
        <span className="text-xs font-medium">Loading submissions...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div
        className="p-4 rounded-xl border flex items-center gap-2.5 text-xs font-medium"
        style={{
          backgroundColor: "var(--danger-soft)",
          borderColor: "var(--danger-border)",
          color: "var(--danger)",
        }}
      >
        <AlertCircle className="w-4 h-4 shrink-0" />
        <span>{error}</span>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold flex items-center gap-2" style={{ color: "var(--text-primary)" }}>
          <Clock className="w-4 h-4" style={{ color: "var(--accent-text)" }} />
          Submission History
        </h3>
        <span className="text-xs" style={{ color: "var(--text-muted)" }}>
          {submissions.length} {submissions.length === 1 ? "submission" : "submissions"}
        </span>
      </div>

      {submissions.length === 0 ? (
        <div
          className="tuf-card p-8 text-center space-y-2"
          style={{ color: "var(--text-muted)" }}
        >
          <Terminal className="w-7 h-7 mx-auto opacity-60" />
          <p className="text-xs font-medium">No submissions found for this problem yet.</p>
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
                  <th className="py-3 px-3">#</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3">Language</th>
                  <th className="py-3 px-3">Runtime</th>
                  <th className="py-3 px-3">Memory</th>
                  <th className="py-3 px-3">Cases</th>
                  <th className="py-3 px-3">Submitted</th>
                  <th className="py-3 px-3 text-right">Code</th>
                </tr>
              </thead>
              <tbody>
                {submissions.map((sub, index) => (
                  <tr
                    key={sub._id}
                    className="border-b last:border-b-0 transition-colors"
                    style={{ borderColor: "var(--border)" }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = "var(--row-hover)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = "transparent";
                    }}
                  >
                    <td className="py-3 px-3 font-mono" style={{ color: "var(--text-muted)" }}>
                      {index + 1}
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className="inline-block px-2 py-0.5 rounded text-[11px] font-semibold border capitalize"
                        style={getStatusStyle(sub.status)}
                      >
                        {sub.status}
                      </span>
                    </td>
                    <td className="py-3 px-3 font-mono" style={{ color: "var(--text-primary)" }}>
                      {sub.language}
                    </td>
                    <td className="py-3 px-3 font-mono" style={{ color: "var(--text-secondary)" }}>
                      {sub.runtime}s
                    </td>
                    <td className="py-3 px-3 font-mono" style={{ color: "var(--text-secondary)" }}>
                      {formatMemory(sub.memory)}
                    </td>
                    <td className="py-3 px-3 font-mono" style={{ color: "var(--text-secondary)" }}>
                      {sub.testCasesPassed}/{sub.testCasesTotal}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap" style={{ color: "var(--text-muted)" }}>
                      {formatDate(sub.createdAt)}
                    </td>
                    <td className="py-3 px-3 text-right">
                      <button
                        className="px-2.5 py-1 rounded-md text-xs font-medium btn-ghost cursor-pointer"
                        onClick={() => setSelectedSubmission(sub)}
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Code View Modal */}
      {selectedSubmission && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs"
          onClick={() => setSelectedSubmission(null)}
        >
          <div
            className="tuf-card w-full max-w-3xl max-h-[85vh] flex flex-col overflow-hidden animate-fade-up"
            style={{ boxShadow: "var(--shadow-md)" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="px-5 py-4 border-b flex items-center justify-between"
              style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border)" }}
            >
              <div>
                <h4 className="text-sm font-bold" style={{ color: "var(--text-primary)" }}>
                  Submission Details · {selectedSubmission.language}
                </h4>
                <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
                  {formatDate(selectedSubmission.createdAt)}
                </p>
              </div>
              <button
                onClick={() => setSelectedSubmission(null)}
                className="p-1.5 rounded-lg btn-ghost cursor-pointer"
                aria-label="Close submission modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4">
              <div className="flex flex-wrap gap-2">
                <span
                  className="px-2.5 py-1 rounded-md text-xs font-semibold border capitalize"
                  style={getStatusStyle(selectedSubmission.status)}
                >
                  {selectedSubmission.status}
                </span>
                <span
                  className="px-2.5 py-1 rounded-md text-xs font-mono border"
                  style={{
                    backgroundColor: "var(--bg-inset)",
                    borderColor: "var(--border)",
                    color: "var(--text-secondary)",
                  }}
                >
                  Runtime: {selectedSubmission.runtime}s
                </span>
                <span
                  className="px-2.5 py-1 rounded-md text-xs font-mono border"
                  style={{
                    backgroundColor: "var(--bg-inset)",
                    borderColor: "var(--border)",
                    color: "var(--text-secondary)",
                  }}
                >
                  Memory: {formatMemory(selectedSubmission.memory)}
                </span>
                <span
                  className="px-2.5 py-1 rounded-md text-xs font-mono border"
                  style={{
                    backgroundColor: "var(--bg-inset)",
                    borderColor: "var(--border)",
                    color: "var(--text-secondary)",
                  }}
                >
                  Passed: {selectedSubmission.testCasesPassed}/{selectedSubmission.testCasesTotal}
                </span>
              </div>

              {selectedSubmission.errorMessage && (
                <div
                  className="p-3.5 rounded-lg border text-xs font-mono whitespace-pre-wrap"
                  style={{
                    backgroundColor: "var(--danger-soft)",
                    borderColor: "var(--danger-border)",
                    color: "var(--danger)",
                  }}
                >
                  {selectedSubmission.errorMessage}
                </div>
              )}

              <pre
                className="p-4 rounded-xl border overflow-x-auto font-mono text-xs leading-relaxed"
                style={{
                  backgroundColor: "var(--bg-inset)",
                  borderColor: "var(--border)",
                  color: "var(--text-primary)",
                }}
              >
                <code>{selectedSubmission.code}</code>
              </pre>
            </div>

            <div
              className="px-5 py-3 border-t flex justify-end"
              style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border)" }}
            >
              <button
                className="px-4 py-1.5 text-xs btn-ghost cursor-pointer"
                onClick={() => setSelectedSubmission(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SubmissionHistory;
