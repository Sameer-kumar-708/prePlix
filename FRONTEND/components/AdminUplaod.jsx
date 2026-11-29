"use client";

import { useParams } from "next/navigation";
import React, { useState } from "react";
import { useForm } from "react-hook-form";
import axios from "axios";
import axiosClient from "@/utils/axiosClient";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import {
  ArrowLeft,
  Upload,
  FileVideo,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  Film,
  Clock,
} from "lucide-react";

export default function AdminUpload() {
  const { problemId } = useParams();

  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadedVideo, setUploadedVideo] = useState(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
    reset,
    setError,
    clearErrors,
  } = useForm();

  const selectedFile = watch("videoFile")?.[0];

  const onSubmit = async (data) => {
    const file = data.videoFile?.[0];

    if (!file) {
      setError("videoFile", {
        type: "manual",
        message: "Please select a video file.",
      });
      return;
    }

    setUploading(true);
    setUploadProgress(0);
    clearErrors();

    try {
      const signatureResponse = await axiosClient.get(`/video/create/${problemId}`);
      const { signature, timestamp, public_id, api_key, upload_url } = signatureResponse.data;

      const formData = new FormData();
      formData.append("file", file);
      formData.append("signature", signature);
      formData.append("timestamp", timestamp);
      formData.append("public_id", public_id);
      formData.append("api_key", api_key);
      formData.append("resource_type", "video");

      const uploadResponse = await axios.post(upload_url, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
        onUploadProgress: (progressEvent) => {
          const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          setUploadProgress(progress);
        },
      });

      const cloudinaryResult = uploadResponse.data;

      const metadataResponse = await axiosClient.post("/video/save", {
        problemId: problemId,
        cloudinaryPublicId: cloudinaryResult.public_id,
        secureUrl: cloudinaryResult.secure_url,
        duration: cloudinaryResult.duration || 0,
      });

      setUploadedVideo(metadataResponse.data.videoSolution);
      reset();
    } catch (err) {
      console.warn("Upload error:", err?.message || err);
      setError("root", {
        type: "manual",
        message:
          err.response?.data?.message || "Upload failed. Check Cloudinary credentials or network.",
      });
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ backgroundColor: "var(--bg-base)", color: "var(--text-primary)" }}
    >
      <Navbar />

      <div className="flex-1 flex flex-col justify-center items-center px-4 py-10">
        <div className="w-full max-w-lg space-y-5">
          <Link
            href="/admin/video"
            className="inline-flex items-center gap-1.5 text-xs font-semibold hover:underline"
            style={{ color: "var(--accent-text)" }}
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Video Manager
          </Link>

          <div className="tuf-card p-6 sm:p-8 space-y-6">
            <div className="space-y-1">
              <h1 className="text-xl font-bold flex items-center gap-2" style={{ color: "var(--text-primary)" }}>
                <Film className="w-5 h-5" style={{ color: "var(--accent-text)" }} />
                Upload Explanation Video
              </h1>
              <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
                Select a video tutorial file for this challenge (max 100 MB).
              </p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <div>
                <label
                  className="relative border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-colors"
                  style={{
                    borderColor: errors.videoFile
                      ? "var(--danger-border)"
                      : selectedFile
                      ? "var(--accent-border)"
                      : "var(--border-hover)",
                    backgroundColor: selectedFile ? "var(--accent-soft)" : "var(--bg-inset)",
                  }}
                >
                  <input
                    type="file"
                    accept="video/*"
                    {...register("videoFile", {
                      required: "Please select a video file",
                      validate: {
                        isVideo: (files) => {
                          if (!files || !files[0]) return "Please select a video file";
                          return (
                            files[0].type.startsWith("video/") || "Please select a valid video file"
                          );
                        },
                        fileSize: (files) => {
                          if (!files || !files[0]) return true;
                          return (
                            files[0].size <= 100 * 1024 * 1024 ||
                            "File size must be less than 100MB"
                          );
                        },
                      },
                    })}
                    className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                    disabled={uploading}
                  />

                  <div className="space-y-2.5 pointer-events-none">
                    <div
                      className="w-11 h-11 rounded-full flex items-center justify-center mx-auto border"
                      style={{
                        backgroundColor: "var(--bg-card)",
                        borderColor: "var(--border)",
                        color: selectedFile ? "var(--accent-text)" : "var(--text-secondary)",
                      }}
                    >
                      <Upload className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-xs font-semibold block" style={{ color: "var(--text-primary)" }}>
                        {selectedFile ? "Video Selected" : "Choose a Video File"}
                      </span>
                      <span className="text-[11px] block mt-0.5" style={{ color: "var(--text-muted)" }}>
                        {selectedFile ? selectedFile.name : "Click or drag & drop video here"}
                      </span>
                    </div>
                  </div>
                </label>

                {errors.videoFile && (
                  <span className="text-xs font-medium mt-1.5 flex items-center gap-1" style={{ color: "var(--danger)" }}>
                    <AlertTriangle className="w-3.5 h-3.5" /> {errors.videoFile.message}
                  </span>
                )}
              </div>

              {selectedFile && !uploading && (
                <div
                  className="p-3.5 rounded-xl border flex items-center gap-3"
                  style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border)" }}
                >
                  <FileVideo className="w-5 h-5 shrink-0" style={{ color: "var(--accent-text)" }} />
                  <div className="overflow-hidden">
                    <span className="text-xs font-semibold block truncate" style={{ color: "var(--text-primary)" }}>
                      {selectedFile.name}
                    </span>
                    <span className="text-[11px] font-mono block" style={{ color: "var(--text-muted)" }}>
                      Size: {formatFileSize(selectedFile.size)}
                    </span>
                  </div>
                </div>
              )}

              {uploading && (
                <div
                  className="p-4 rounded-xl border space-y-2"
                  style={{
                    backgroundColor: "var(--accent-soft)",
                    borderColor: "var(--accent-border)",
                  }}
                >
                  <div className="flex justify-between items-center text-xs font-semibold">
                    <span className="flex items-center gap-1.5" style={{ color: "var(--accent-text)" }}>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" /> Uploading...
                    </span>
                    <span className="font-mono" style={{ color: "var(--accent-text)" }}>
                      {uploadProgress}%
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: "var(--bg-inset)" }}>
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{ width: `${uploadProgress}%`, backgroundColor: "var(--accent)" }}
                    />
                  </div>
                </div>
              )}

              {errors.root && (
                <div
                  className="p-3.5 rounded-xl border flex items-start gap-2.5 text-xs"
                  style={{
                    backgroundColor: "var(--danger-soft)",
                    borderColor: "var(--danger-border)",
                    color: "var(--danger)",
                  }}
                >
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold block">Upload Failed</span>
                    <p className="mt-0.5 opacity-90">{errors.root.message}</p>
                  </div>
                </div>
              )}

              {uploadedVideo && (
                <div
                  className="p-3.5 rounded-xl border flex items-start gap-2.5 text-xs"
                  style={{
                    backgroundColor: "var(--success-soft)",
                    borderColor: "var(--success-border)",
                    color: "var(--success)",
                  }}
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  <div className="space-y-0.5">
                    <span className="font-semibold block">Upload Completed</span>
                    <div className="text-[11px] font-mono opacity-90 flex items-center gap-1.5">
                      <Clock className="w-3 h-3" /> Duration: {formatDuration(uploadedVideo.duration)}
                    </div>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={uploading}
                className="w-full py-3 text-xs btn-primary flex justify-center items-center gap-2 cursor-pointer"
              >
                {uploading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" /> Publishing Video...
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4" /> Start Video Upload
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
