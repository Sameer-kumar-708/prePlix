"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useDispatch, useSelector } from "react-redux";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { registerUser } from "@/authSlice";
import {
  UserPlus, User, Mail, Lock, Eye, EyeOff, Zap,
  CheckCircle, Code2, Trophy, TrendingUp,
} from "lucide-react";

const C = {
  bg: "#050816",
  card: "#111827",
  primary: "#10B981",
  secondary: "#06B6D4",
  accent: "#8B5CF6",
  text: "#F8FAFC",
};

const signupSchema = z.object({
  firstName: z.string().min(3, "Minimum character should be 3"),
  emailId: z.string().email("Invalid Email"),
  password: z.string().min(8, "Password is too weak"),
});

function Signup() {
  const [showPassword, setShowPassword] = useState(false);
  const dispatch = useDispatch();
  const router = useRouter();
  const { isAuthenticated, loading } = useSelector((state) => state.auth);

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
    { icon: Code2, title: "500+ Coding Problems", desc: "Hand-picked and sorted by difficulty, topic, and company." },
    { icon: Trophy, title: "Contest Mode", desc: "Compete in timed contests and climb global leaderboards." },
    { icon: TrendingUp, title: "Progress Tracking", desc: "Visual dashboards and streak counters to stay motivated." },
    { icon: CheckCircle, title: "Free to Start", desc: "No credit card required. Start coding in seconds." },
  ];

  return (
    <div className="min-h-screen flex" style={{ background: C.bg }}>
      {/* ─── Left: Signup Form ─── */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md">
          {/* Icon */}
          <div className="flex justify-center mb-8">
            <div
              className="w-14 h-14 rounded-2xl border flex items-center justify-center"
              style={{ borderColor: "rgba(248,250,252,0.1)", background: "rgba(248,250,252,0.03)" }}
            >
              <UserPlus className="w-6 h-6" style={{ color: C.text }} />
            </div>
          </div>

          {/* Heading */}
          <h1 className="text-3xl md:text-4xl font-bold text-center mb-2" style={{ color: C.text }}>
            Create Account
          </h1>
          <p className="text-center mb-10" style={{ color: "rgba(248,250,252,0.45)" }}>
            Start your coding journey today
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {/* First Name */}
            <div>
              <label className="block mb-2 text-sm font-medium" style={{ color: C.text }}>
                Full Name
              </label>
              <div className="relative">
                <User
                  className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4"
                  style={{ color: "rgba(248,250,252,0.35)" }}
                />
                <input
                  type="text"
                  placeholder="Enter your name"
                  {...register("firstName")}
                  className="w-full pl-11 pr-4 py-3 rounded-xl border text-sm focus:outline-none transition-all duration-300"
                  style={{
                    background: C.bg,
                    borderColor: errors.firstName ? "#ef4444" : "rgba(248,250,252,0.1)",
                    color: C.text,
                  }}
                  onFocus={(e) => { if (!errors.firstName) e.target.style.borderColor = C.primary; }}
                  onBlur={(e) => { if (!errors.firstName) e.target.style.borderColor = "rgba(248,250,252,0.1)"; }}
                />
              </div>
              {errors.firstName && (
                <p className="text-sm mt-1.5" style={{ color: "#f87171" }}>
                  {errors.firstName.message}
                </p>
              )}
            </div>

            {/* Email */}
            <div>
              <label className="block mb-2 text-sm font-medium" style={{ color: C.text }}>
                Email
              </label>
              <div className="relative">
                <Mail
                  className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4"
                  style={{ color: "rgba(248,250,252,0.35)" }}
                />
                <input
                  type="email"
                  placeholder="Enter your email"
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
                  placeholder="Create a strong password"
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
              {loading ? "Creating Account..." : "Sign Up"}
            </button>

            {/* Login Redirect */}
            <p className="text-center text-sm pt-2" style={{ color: "rgba(248,250,252,0.45)" }}>
              Already have an account?{" "}
              <Link href="/login" className="font-medium hover:underline" style={{ color: C.primary }}>
                Login
              </Link>
            </p>
          </form>
        </div>
      </div>

      {/* ─── Right: Why Join Panel ─── */}
      <div className="hidden lg:flex w-1/2 items-center justify-center p-12" style={{ background: C.card }}>
        <div className="max-w-lg w-full">
          <h2 className="text-3xl md:text-4xl font-bold mb-3" style={{ color: C.text }}>
            Why Join CodeX?
          </h2>
          <p className="mb-10" style={{ color: "rgba(248,250,252,0.45)" }}>
            Everything you need to ace your next coding interview
          </p>

          <div className="space-y-6">
            {perks.map((perk, i) => (
              <div key={perk.title} className="flex items-start gap-4">
                <div
                  className="w-10 h-10 rounded-xl flex-shrink-0 flex items-center justify-center"
                  style={{
                    background: `${[C.primary, C.secondary, C.accent, C.primary][i]}1A`,
                    border: `1px solid ${[C.primary, C.secondary, C.accent, C.primary][i]}33`,
                  }}
                >
                  <perk.icon
                    className="w-5 h-5"
                    style={{ color: [C.primary, C.secondary, C.accent, C.primary][i] }}
                  />
                </div>
                <div>
                  <h4 className="font-semibold mb-0.5" style={{ color: C.text }}>{perk.title}</h4>
                  <p className="text-sm" style={{ color: "rgba(248,250,252,0.4)" }}>{perk.desc}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Social proof */}
          <div
            className="mt-10 pt-8 border-t"
            style={{ borderColor: "rgba(248,250,252,0.08)" }}
          >
            <p className="text-sm mb-1" style={{ color: "rgba(248,250,252,0.45)" }}>
              Trusted by developers worldwide
            </p>
            <p className="text-2xl font-bold" style={{ color: C.text }}>
              10,000+{" "}
              <span style={{ color: "rgba(248,250,252,0.4)", fontSize: "0.875rem", fontWeight: 400 }}>
                active users and counting
              </span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Signup;
