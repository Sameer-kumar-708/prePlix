"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useDispatch, useSelector } from "react-redux";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { loginUser } from "@/authSlice";
import { useEffect, useState } from "react";
import BrandLogo from "@/components/BrandLogo";
import {
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowRight,
  Key,
  BookOpen,
  Code2,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

const loginSchema = z.object({
  emailId: z.string().email("Invalid Email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export default function Login() {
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
    <div
      className="min-h-screen flex"
      style={{ backgroundColor: "var(--bg-base)", color: "var(--text-primary)" }}
    >
      {/* ─── Left: Login Form ─── */}
      <div className="w-full lg:w-1/2 flex flex-col justify-between p-6 sm:p-12">
        <div>
          <BrandLogo href="/" />
        </div>

        <div className="w-full max-w-md mx-auto my-auto py-10">
          <div className="mb-8">
            <h1 className="text-2xl sm:text-3xl font-bold mb-2" style={{ color: "var(--text-primary)" }}>
              Welcome back
            </h1>
            <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
              Sign in to continue your DSA &amp; interview preparation.
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {error && (
              <div
                className="rounded-lg border px-4 py-3 text-sm flex items-center gap-2.5"
                style={{
                  borderColor: "var(--danger-border)",
                  backgroundColor: "var(--danger-soft)",
                  color: "var(--danger)",
                }}
              >
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Email */}
            <div>
              <label className="block mb-1.5 text-xs font-semibold" style={{ color: "var(--text-primary)" }}>
                Email Address
              </label>
              <div className="relative">
                <Mail
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4"
                  style={{ color: "var(--text-muted)" }}
                />
                <input
                  type="email"
                  placeholder="you@example.com"
                  {...register("emailId")}
                  className="w-full pl-10 pr-4 py-2.5 text-sm tuf-input"
                  style={errors.emailId ? { borderColor: "var(--danger)" } : undefined}
                />
              </div>
              {errors.emailId && (
                <p className="text-xs mt-1.5 font-medium" style={{ color: "var(--danger)" }}>
                  {errors.emailId.message}
                </p>
              )}
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold" style={{ color: "var(--text-primary)" }}>
                  Password
                </label>
                <Link
                  href="#"
                  className="text-xs font-medium hover:underline"
                  style={{ color: "var(--text-secondary)" }}
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4"
                  style={{ color: "var(--text-muted)" }}
                />
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  {...register("password")}
                  className="w-full pl-10 pr-11 py-2.5 text-sm tuf-input"
                  style={errors.password ? { borderColor: "var(--danger)" } : undefined}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 cursor-pointer"
                  style={{ color: "var(--text-muted)" }}
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="text-xs mt-1.5 font-medium" style={{ color: "var(--danger)" }}>
                  {errors.password.message}
                </p>
              )}
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 text-sm flex items-center justify-center gap-2 btn-primary cursor-pointer"
            >
              {loading ? "Signing In..." : "Sign In"}
              {!loading && <ArrowRight className="w-4 h-4" />}
            </button>

            <p className="text-center text-sm pt-2" style={{ color: "var(--text-secondary)" }}>
              Don&apos;t have an account?{" "}
              <Link href="/signup" className="font-semibold hover:underline" style={{ color: "var(--accent-text)" }}>
                Create an account
              </Link>
            </p>
          </form>
        </div>

        <div className="text-xs" style={{ color: "var(--text-muted)" }}>
          PREPLIX Interview Preparation Platform
        </div>
      </div>

      {/* ─── Right: Platform Guide ─── */}
      <div
        className="hidden lg:flex w-1/2 items-center justify-center p-12 border-l"
        style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border)" }}
      >
        <div className="max-w-md w-full space-y-8">
          <div>
            <span
              className="text-xs font-semibold uppercase tracking-wider block mb-2"
              style={{ color: "var(--accent-text)" }}
            >
              Structured Workflow
            </span>
            <h2 className="text-2xl font-bold mb-2" style={{ color: "var(--text-primary)" }}>
              Continue where you left off
            </h2>
            <p className="text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
              Access curated DSA sheets, track solved problems, and test solutions in our real-time coding workspace.
            </p>
          </div>

          <div className="space-y-4">
            {[
              {
                icon: CheckCircle2,
                title: "1. Track Your Progress",
                desc: "Every solved challenge updates your topic and difficulty mastery automatically.",
              },
              {
                icon: Key,
                title: "2. Review Past Submissions",
                desc: "Inspect accepted runs, runtime metrics, and previous code attempts anytime.",
              },
              {
                icon: BookOpen,
                title: "3. Read Editorial Solutions",
                desc: "Verify optimal time & space complexity across C++, Java, and JavaScript.",
              },
              {
                icon: Code2,
                title: "4. Code Without Distractions",
                desc: "Developer-first Monaco workspace with instant test-case execution.",
              },
            ].map((step) => (
              <div key={step.title} className="tuf-card p-4 flex items-start gap-3.5">
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 border"
                  style={{
                    backgroundColor: "var(--accent-soft)",
                    borderColor: "var(--accent-border)",
                    color: "var(--accent-text)",
                  }}
                >
                  <step.icon className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-semibold mb-0.5" style={{ color: "var(--text-primary)" }}>
                    {step.title}
                  </h4>
                  <p className="text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                    {step.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
