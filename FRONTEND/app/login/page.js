"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useDispatch, useSelector } from "react-redux";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { loginUser } from "@/authSlice";
import { useEffect, useState } from "react";
import {
  Lock, Mail, Eye, EyeOff, Zap,
  ShoppingCart, Key, BookOpen, Code2,
} from "lucide-react";

const C = {
  bg: "#050816",
  card: "#111827",
  primary: "#10B981",
  secondary: "#06B6D4",
  accent: "#8B5CF6",
  text: "#F8FAFC",
};

const loginSchema = z.object({
  emailId: z.string().email("Invalid Email"),
  password: z.string().min(8, "Password is too weak"),
});

function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const dispatch = useDispatch();
  const router = useRouter();
  const { isAuthenticated, loading, error } = useSelector((state) => state.auth);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(loginSchema) });

  useEffect(() => {
    if (isAuthenticated) {
      router.push("/");
    }
  }, [isAuthenticated, router]);

  const onSubmit = (data) => {
    dispatch(loginUser(data));
  };

  return (
    <div className="min-h-screen flex" style={{ background: C.bg }}>
      {/* ─── Left: Login Form ─── */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md">
          {/* Lock Icon */}
          <div className="flex justify-center mb-8">
            <div
              className="w-14 h-14 rounded-2xl border flex items-center justify-center"
              style={{ borderColor: "rgba(248,250,252,0.1)", background: "rgba(248,250,252,0.03)" }}
            >
              <Lock className="w-6 h-6" style={{ color: C.text }} />
            </div>
          </div>

          {/* Heading */}
          <h1 className="text-3xl md:text-4xl font-bold text-center mb-2" style={{ color: C.text }}>
            Welcome Back
          </h1>
          <p className="text-center mb-10" style={{ color: "rgba(248,250,252,0.45)" }}>
            Sign in to continue your journey
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {error && (
              <div
                className="rounded-xl border px-4 py-3 text-sm"
                style={{ borderColor: "rgba(239,68,68,0.3)", background: "rgba(239,68,68,0.1)", color: "#f87171" }}
              >
                {error}
              </div>
            )}

            {/* Email or Phone */}
            <div>
              <label className="block mb-2 text-sm font-medium" style={{ color: C.text }}>
                Email or Phone
              </label>
              <div className="relative">
                <Mail
                  className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4"
                  style={{ color: "rgba(248,250,252,0.35)" }}
                />
                <input
                  type="email"
                  placeholder="Enter your email or phone"
                  {...register("emailId")}
                  className="w-full pl-11 pr-4 py-3 rounded-xl border text-sm focus:outline-none transition-all duration-300"
                  style={{
                    background: C.bg,
                    borderColor: errors.emailId ? "#ef4444" : "rgba(248,250,252,0.1)",
                    color: C.text,
                  }}
                  onFocus={(e) => { if (!errors.emailId) e.target.style.borderColor = C.primary; }}
                  onBlur={(e) => { if (!errors.emailId) e.target.style.borderColor = "rgba(248,250,252,0.1)"; }}
                />
              </div>
              {errors.emailId && (
                <p className="text-sm mt-1.5" style={{ color: "#f87171" }}>
                  {errors.emailId.message}
                </p>
              )}
            </div>

            {/* Password */}
            <div>
              <label className="block mb-2 text-sm font-medium" style={{ color: C.text }}>
                Password
              </label>
              <div className="relative">
                <Lock
                  className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4"
                  style={{ color: "rgba(248,250,252,0.35)" }}
                />
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  {...register("password")}
                  className="w-full pl-11 pr-12 py-3 rounded-xl border text-sm focus:outline-none transition-all duration-300"
                  style={{
                    background: C.bg,
                    borderColor: errors.password ? "#ef4444" : "rgba(248,250,252,0.1)",
                    color: C.text,
                  }}
                  onFocus={(e) => { if (!errors.password) e.target.style.borderColor = C.primary; }}
                  onBlur={(e) => { if (!errors.password) e.target.style.borderColor = "rgba(248,250,252,0.1)"; }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 transition-colors"
                  style={{ color: "rgba(248,250,252,0.35)" }}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="text-sm mt-1.5" style={{ color: "#f87171" }}>
                  {errors.password.message}
                </p>
              )}
            </div>

            {/* Forgot Password */}
            <div className="text-right">
              <Link
                href="#"
                className="text-sm font-medium transition-colors hover:underline"
                style={{ color: "rgba(248,250,252,0.5)" }}
              >
                Forgot Password?
              </Link>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-full border text-sm font-semibold flex items-center justify-center gap-2 transition-all duration-300 hover:scale-[1.02]"
              style={{
                borderColor: "rgba(248,250,252,0.15)",
                background: loading ? "rgba(248,250,252,0.05)" : "transparent",
                color: C.text,
                cursor: loading ? "not-allowed" : "pointer",
              }}
            >
              <Zap className="w-4 h-4" />
              {loading ? "Signing In..." : "Sign In"}
            </button>

            {/* Signup Redirect */}
            <p className="text-center text-sm pt-2" style={{ color: "rgba(248,250,252,0.45)" }}>
              Don&apos;t have an account?{" "}
              <Link href="/signup" className="font-medium hover:underline" style={{ color: C.primary }}>
                Sign Up
              </Link>
            </p>
          </form>
        </div>
      </div>

      {/* ─── Right: Learning Journey ─── */}
      <div className="hidden lg:flex w-1/2 items-center justify-center p-12" style={{ background: C.card }}>
        <div className="max-w-lg w-full">
          <h2 className="text-3xl md:text-4xl font-bold mb-3" style={{ color: C.text }}>
            Your Learning Journey
          </h2>
          <p className="mb-10" style={{ color: "rgba(248,250,252,0.45)" }}>
            Follow these steps to login and start coding
          </p>

          {/* Steps */}
          <div className="space-y-6">
            {/* Step 1 */}
            <div className="flex items-start gap-4">
              <div
                className="w-10 h-10 rounded-xl flex-shrink-0 flex items-center justify-center"
                style={{ background: `${C.primary}1A`, border: `1px solid ${C.primary}33` }}
              >
                <ShoppingCart className="w-5 h-5" style={{ color: C.primary }} />
              </div>
              <div>
                <h4 className="font-semibold mb-0.5" style={{ color: C.text }}>1. Purchase Your Course</h4>
                <p className="text-sm" style={{ color: "rgba(248,250,252,0.4)" }}>
                  Choose from DSA, GenAI, or Combo courses
                </p>
              </div>
            </div>

            {/* Step 2 — Credentials Guide Card */}
            <div
              className="rounded-2xl border p-6"
              style={{ borderColor: "rgba(248,250,252,0.08)", background: "rgba(5,8,22,0.6)" }}
            >
              <div className="flex items-center gap-3 mb-5">
                <div
                  className="w-10 h-10 rounded-xl flex-shrink-0 flex items-center justify-center"
                  style={{ background: `${C.accent}1A`, border: `1px solid ${C.accent}33` }}
                >
                  <Key className="w-5 h-5" style={{ color: C.accent }} />
                </div>
                <h4 className="font-semibold" style={{ color: C.text }}>2. Login Credentials Guide</h4>
              </div>

              <div className="grid grid-cols-2 gap-6">
                {/* Via Email */}
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <Mail className="w-4 h-4" style={{ color: C.text }} />
                    <span className="text-xs font-bold tracking-wider uppercase" style={{ color: C.text }}>Via Email</span>
                  </div>
                  <div className="space-y-2.5">
                    <div>
                      <span className="text-[10px] font-bold tracking-wider uppercase" style={{ color: "rgba(248,250,252,0.3)" }}>Email Field</span>
                      <p className="text-sm font-medium" style={{ color: C.text }}>Your registered Email</p>
                      <p className="text-xs" style={{ color: "rgba(248,250,252,0.35)" }}>Ex: xyz@gmail.com</p>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold tracking-wider uppercase" style={{ color: "rgba(248,250,252,0.3)" }}>Password Field</span>
                      <p className="text-sm font-medium" style={{ color: C.text }}>Your Phone Number</p>
                      <p className="text-xs" style={{ color: "rgba(248,250,252,0.35)" }}>Ex: 9999999999</p>
                    </div>
                  </div>
                </div>

                {/* Via Phone */}
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-sm" style={{ color: C.text }}>📱</span>
                    <span className="text-xs font-bold tracking-wider uppercase" style={{ color: C.text }}>Via Phone</span>
                  </div>
                  <div className="space-y-2.5">
                    <div>
                      <span className="text-[10px] font-bold tracking-wider uppercase" style={{ color: "rgba(248,250,252,0.3)" }}>Email Field</span>
                      <p className="text-sm font-medium" style={{ color: C.text }}>Your registered Phone Number</p>
                      <p className="text-xs" style={{ color: "rgba(248,250,252,0.35)" }}>Ex: 9999999999</p>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold tracking-wider uppercase" style={{ color: "rgba(248,250,252,0.3)" }}>Password Field</span>
                      <p className="text-sm font-medium" style={{ color: C.text }}>Your Phone Number</p>
                      <p className="text-xs" style={{ color: "rgba(248,250,252,0.35)" }}>Ex: 9999999999</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Step 3 */}
            <div className="flex items-start gap-4">
              <div
                className="w-10 h-10 rounded-xl flex-shrink-0 flex items-center justify-center"
                style={{ background: `${C.secondary}1A`, border: `1px solid ${C.secondary}33` }}
              >
                <BookOpen className="w-5 h-5" style={{ color: C.secondary }} />
              </div>
              <div>
                <h4 className="font-semibold mb-0.5" style={{ color: C.text }}>3. Access Course Content</h4>
                <p className="text-sm" style={{ color: "rgba(248,250,252,0.4)" }}>
                  Browse videos, problems, and curriculum
                </p>
              </div>
            </div>

            {/* Step 4 */}
            <div className="flex items-start gap-4">
              <div
                className="w-10 h-10 rounded-xl flex-shrink-0 flex items-center justify-center"
                style={{ background: `${C.primary}1A`, border: `1px solid ${C.primary}33` }}
              >
                <Code2 className="w-5 h-5" style={{ color: C.primary }} />
              </div>
              <div>
                <h4 className="font-semibold mb-0.5" style={{ color: C.text }}>4. Practice & Code</h4>
                <p className="text-sm" style={{ color: "rgba(248,250,252,0.4)" }}>
                  Solve problems and track your progress
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
