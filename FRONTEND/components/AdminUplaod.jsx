"use client";

import { useParams, useRouter } from "next/navigation";
import React, { useState } from "react";
import { useForm } from "react-hook-form";
import axios from "axios";
import axiosClient from "@/utils/axiosClient";
import Link from "next/link";
import { 
  ArrowLeft, Upload, FileVideo, Video, CheckCircle2, 
  AlertTriangle, Loader2, Sparkles, Film, Clock, HelpCircle 
} from "lucide-react";

export default function AdminUpload() {
  const { problemId } = useParams();
  const router = useRouter();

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

  // Upload video to Cloudinary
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
      // Step 1: Get upload signature from backend
      const signatureResponse = await axiosClient.get(
        `/video/create/${problemId}`
      );
      const {
        signature,
        timestamp,
        public_id,
        api_key,
        cloud_name,
        upload_url,
      } = signatureResponse.data;

      // Debug Logs
      console.log("Cloudinary Upload URL:", upload_url);

      // Step 2: Create FormData for Cloudinary upload
      const formData = new FormData();
      formData.append("file", file);
      formData.append("signature", signature);
      formData.append("timestamp", timestamp);
      formData.append("public_id", public_id);
      formData.append("api_key", api_key);
      formData.append("resource_type", "video");

      // Step 3: Upload directly to Cloudinary
      const uploadResponse = await axios.post(upload_url, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
        onUploadProgress: (progressEvent) => {
          const progress = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );
          setUploadProgress(progress);
        },
      });

      const cloudinaryResult = uploadResponse.data;

      // Step 4: Save video metadata to backend
      const metadataResponse = await axiosClient.post("/video/save", {
        problemId: problemId,
        cloudinaryPublicId: cloudinaryResult.public_id,
        secureUrl: cloudinaryResult.secure_url,
        duration: cloudinaryResult.duration || 0,
      });

      setUploadedVideo(metadataResponse.data.videoSolution);
      reset();
    } catch (err) {
      console.error("Upload error:", err);
      setError("root", {
        type: "manual",
        message: err.response?.data?.message || "Upload failed. Cloudinary credentials or network issue.",
      });
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  // Format file size
  const formatFileSize = (bytes) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  // Format duration
  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div className="min-h-screen bg-[#050816] text-[#F8FAFC] py-12 px-4 relative overflow-hidden flex flex-col justify-center items-center">
      {/* Decorative Orbs */}
      <div className="absolute top-[-10%] right-[-10%] w-[400px] h-[400px] rounded-full bg-violet-600/5 blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[450px] h-[450px] rounded-full bg-cyan-600/5 blur-[100px] pointer-events-none" />

      <div className="w-full max-w-lg space-y-6 z-10">
        
        {/* Navigation Link */}
        <Link 
          href="/admin/video" 
          className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-400 hover:text-cyan-300 transition-colors mb-1 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Video Manager
        </Link>

        {/* Upload Container */}
        <div className="p-6 md:p-8 rounded-3xl border border-[rgba(240,244,255,0.06)] bg-slate-950/60 backdrop-blur-md space-y-6 shadow-2xl">
          
          <div className="space-y-1">
            <h2 className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent heading-font flex items-center gap-2">
              <Film className="w-5 h-5 text-violet-400" /> Upload Explanation Video
            </h2>
            <p className="text-xs text-[rgba(240,244,255,0.45)]">
              Select or drop a high-definition video tutorial file for this challenge. Max file size: 100MB.
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            
            {/* Visual File Input / Dropzone */}
            <div className="form-control w-full">
              <label 
                className={`relative border-2 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-all ${
                  errors.videoFile 
                    ? "border-rose-500/30 bg-rose-500/5" 
                    : selectedFile
                    ? "border-violet-500/40 bg-violet-500/5"
                    : "border-[rgba(240,244,255,0.1)] hover:border-violet-500/30 bg-white/[0.01] hover:bg-white/[0.02]"
                }`}
              >
                <input
                  type="file"
                  accept="video/*"
                  {...register("videoFile", {
                    required: "Please select a video file",
                    validate: {
                      isVideo: (files) => {
                        if (!files || !files[0]) return "Please select a video file";
                        const file = files[0];
                        return (
                          file.type.startsWith("video/") ||
                          "Please select a valid video file"
                        );
                      },
                      fileSize: (files) => {
                        if (!files || !files[0]) return true;
                        const file = files[0];
                        const maxSize = 100 * 1024 * 1024; // 100MB
                        return (
                          file.size <= maxSize ||
                          "File size must be less than 100MB"
                        );
                      },
                    },
                  })}
                  className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                  disabled={uploading}
                />

                <div className="space-y-3 pointer-events-none">
                  <div className={`p-4 rounded-full inline-block ${selectedFile ? "bg-violet-500/10 text-violet-400" : "bg-white/5 text-slate-400"}`}>
                    <Upload className="w-6 h-6 animate-pulse" />
                  </div>
                  <div>
                    <span className="text-xs font-bold block text-slate-200">
                      {selectedFile ? "File Selected" : "Choose a Video File"}
                    </span>
                    <span className="text-[10px] text-[rgba(240,244,255,0.35)] font-semibold mt-1 block">
                      {selectedFile ? selectedFile.name : "Drag & drop video here or click to browse"}
                    </span>
                  </div>
                </div>
              </label>

              {errors.videoFile && (
                <span className="text-[10px] text-rose-400 font-bold mt-1.5 flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5" /> {errors.videoFile.message}
                </span>
              )}
            </div>

            {/* Selected File Details Metadata Card */}
            {selectedFile && !uploading && (
              <div className="p-4 rounded-xl border border-[rgba(240,244,255,0.04)] bg-slate-900/30 flex items-start gap-3">
                <FileVideo className="w-5 h-5 text-violet-400 flex-shrink-0 mt-0.5" />
                <div className="space-y-0.5 overflow-hidden">
                  <span className="text-[11px] font-bold text-slate-200 block truncate">{selectedFile.name}</span>
                  <span className="text-[9px] font-mono text-[rgba(240,244,255,0.4)] block uppercase">
                    Size: {formatFileSize(selectedFile.size)}
                  </span>
                </div>
              </div>
            )}

            {/* Upload Progress bar */}
            {uploading && (
              <div className="p-4 rounded-xl border border-violet-500/10 bg-violet-500/5 space-y-2.5">
                <div className="flex justify-between items-center text-xs font-semibold">
                  <span className="text-violet-400 flex items-center gap-1.5">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" /> Uploading to server...
                  </span>
                  <span className="text-violet-400 font-mono">{uploadProgress}%</span>
                </div>
                <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-violet-500 to-fuchsia-400 rounded-full transition-all duration-300" 
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            )}

            {/* Error Message */}
            {errors.root && (
              <div className="p-4 rounded-xl border border-rose-500/20 bg-rose-500/5 text-rose-400 flex items-start gap-2.5 text-xs">
                <AlertTriangle className="w-4.5 h-4.5 flex-shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <span className="font-bold">Upload Failed</span>
                  <p className="text-[10px] text-[rgba(240,244,255,0.45)] leading-relaxed">{errors.root.message}</p>
                </div>
              </div>
            )}

            {/* Success Message */}
            {uploadedVideo && (
              <div className="p-4 rounded-xl border border-emerald-500/20 bg-emerald-500/5 text-emerald-400 flex items-start gap-2.5 text-xs animate-fadeIn">
                <CheckCircle2 className="w-4.5 h-4.5 flex-shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <span className="font-bold block">Upload Completed Successfully!</span>
                  <div className="space-y-0.5 text-[10px] text-[rgba(240,244,255,0.45)] font-mono">
                    <div className="flex items-center gap-1"><Clock className="w-3 h-3 text-emerald-400" /> Duration: {formatDuration(uploadedVideo.duration)}</div>
                    <div>Uploaded: {new Date(uploadedVideo.uploadedAt).toLocaleString()}</div>
                  </div>
                </div>
              </div>
            )}

            {/* Form Submit Button */}
            <button
              type="submit"
              disabled={uploading}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-violet-500 to-fuchsia-500 text-black text-xs font-extrabold flex justify-center items-center gap-1.5 cursor-pointer shadow-[0_0_20px_rgba(139,92,246,0.2)] hover:shadow-[0_0_30px_rgba(139,92,246,0.35)] transition-all active:scale-98 disabled:opacity-50 disabled:pointer-events-none"
            >
              {uploading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Publishing Video...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" /> Start Video Upload
                </>
              )}
            </button>

          </form>
        </div>
      </div>
    </div>
  );
}
