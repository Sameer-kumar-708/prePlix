"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useDispatch, useSelector } from "react-redux";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { registerUser } from "@/authSlice";
import BrandLogo from "@/components/BrandLogo";
import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  CheckCircle2,
  Code2,
  Trophy,
  TrendingUp,
  AlertCircle,
} from "lucide-react";

const signupSchema = z.object({
  firstName: z.string().min(3, "Minimum character should be 3"),
  emailId: z.string().email("Invalid Email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export default function Signup() {
  const [showPassword, setShowPassword] = useState(false);
  const dispatch = useDispatch();
  const router = useRouter();
  const { isAuthenticated, loading, error } = useSelector((state) => state.auth);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(signupSchema) });

  useEffect(() => {
    if (isAuthenticated) {
      router.push("/");
    }
  }, [isAuthenticated, router]);

  const onSubmit = (data) => {
    dispatch(registerUser(data));
  };

  const perks = [
    {
      icon: Code2,
      title: "Curated DSA Problem Sheet",
      desc: "Hand-picked problems organized cleanly by topic, company, and difficulty.",
    },
    {
      icon: Trophy,
      title: "Real Judge0 Code Execution",
      desc: "Test and submit solutions in C++, Java, and JavaScript against hidden test suites.",
    },
    {
      icon: TrendingUp,
      title: "Progress & Revision Lists",
      desc: "Bookmark problems to Solve Later and monitor completion by difficulty.",
    },
    {
      icon: CheckCircle2,
      title: "Free & Distraction-Free",
      desc: "Focused educational environment built for consistent daily interview prep.",
    },
  ];

  return (
    <div
      className="min-h-screen flex"
      style={{ backgroundColor: "var(--bg-base)", color: "var(--text-primary)" }}
    >
      {/* ─── Left: Signup Form ─── */}
      <div className="w-full lg:w-1/2 flex flex-col justify-between p-6 sm:p-12">
        <div>
          <BrandLogo href="/" />
        </div>

        <div className="w-full max-w-md mx-auto my-auto py-10">
          <div className="mb-8">
            <h1 className="text-2xl sm:text-3xl font-bold mb-2" style={{ color: "var(--text-primary)" }}>
              Create your account
            </h1>
            <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
              Start practicing DSA and tracking your interview readiness.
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

            {/* Full Name */}
            <div>
              <label className="block mb-1.5 text-xs font-semibold" style={{ color: "var(--text-primary)" }}>
                Full Name
              </label>
              <div className="relative">
                <User
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4"
                  style={{ color: "var(--text-muted)" }}
                />
                <input
                  type="text"
                  placeholder="Enter your name"
                  {...register("firstName")}
                  className="w-full pl-10 pr-4 py-2.5 text-sm tuf-input"
                  style={errors.firstName ? { borderColor: "var(--danger)" } : undefined}
                />
              </div>
              {errors.firstName && (
                <p className="text-xs mt-1.5 font-medium" style={{ color: "var(--danger)" }}>
                  {errors.firstName.message}
                </p>
              )}
            </div>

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
              <label className="block mb-1.5 text-xs font-semibold" style={{ color: "var(--text-primary)" }}>
                Password
              </label>
              <div className="relative">
                <Lock
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4"
                  style={{ color: "var(--text-muted)" }}
                />
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="At least 8 characters"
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
              {loading ? "Creating Account..." : "Create Account"}
              {!loading && <ArrowRight className="w-4 h-4" />}
            </button>

            <p className="text-center text-sm pt-2" style={{ color: "var(--text-secondary)" }}>
              Already have an account?{" "}
              <Link href="/login" className="font-semibold hover:underline" style={{ color: "var(--accent-text)" }}>
                Sign in
              </Link>
            </p>
          </form>
        </div>

        <div className="text-xs" style={{ color: "var(--text-muted)" }}>
          PREPLIX Interview Preparation Platform
        </div>
      </div>

      {/* ─── Right: Why Join Panel ─── */}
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
              Why Join PREPLIX
            </span>
            <h2 className="text-2xl font-bold mb-2" style={{ color: "var(--text-primary)" }}>
              Structured preparation that works
            </h2>
            <p className="text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
              Everything you need to build problem-solving fluency and perform confidently in technical interviews.
            </p>
          </div>

          <div className="space-y-4">
            {perks.map((perk) => (
              <div key={perk.title} className="tuf-card p-4 flex items-start gap-3.5">
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 border"
                  style={{
                    backgroundColor: "var(--accent-soft)",
                    borderColor: "var(--accent-border)",
                    color: "var(--accent-text)",
                  }}
                >
                  <perk.icon className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-semibold mb-0.5" style={{ color: "var(--text-primary)" }}>
                    {perk.title}
                  </h4>
                  <p className="text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                    {perk.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t" style={{ borderColor: "var(--border)" }}>
            <p className="text-xs mb-1" style={{ color: "var(--text-muted)" }}>
              Trusted by students &amp; engineers
            </p>
            <p className="text-xl font-bold heading-font" style={{ color: "var(--text-primary)" }}>
              10,000+{" "}
              <span className="text-sm font-normal" style={{ color: "var(--text-secondary)" }}>
                learners preparing daily
              </span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
