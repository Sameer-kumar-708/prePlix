"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { logoutUser } from "@/authSlice";
import { useTheme } from "@/components/ThemeProvider";
import BrandLogo from "@/components/BrandLogo";
import {
  Sun,
  Moon,
  LogOut,
  Shield,
  ChevronDown,
  Menu,
  X,
  BookOpen,
  LayoutGrid,
  ArrowRight,
  Code2,
  LogIn,
} from "lucide-react";

export default function Navbar() {
  const pathname = usePathname();
  const dispatch = useDispatch();
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const { theme, toggleTheme } = useTheme();

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    dispatch(logoutUser());
    setDropdownOpen(false);
    setMobileMenuOpen(false);
  };

  const navItems = [
    { label: "Dashboard", href: "/", icon: LayoutGrid, active: pathname === "/" },
    {
      label: "Sheets / Practice",
      href: "/practice",
      icon: BookOpen,
      active: pathname.startsWith("/practice"),
    },
    ...(isAuthenticated && user?.role === "admin"
      ? [
          {
            label: "Admin",
            href: "/admin",
            icon: Shield,
            active: pathname.startsWith("/admin"),
          },
        ]
      : []),
  ];

  return (
    <header className="sticky top-0 z-50 pt-4 pb-2 px-4 sm:px-6 pointer-events-none">
      <div className="max-w-6xl mx-auto pointer-events-auto relative">
        {/* ─── Floating Rounded Navbar matching TakeUForward Screenshot ─── */}
        <div
          className="h-[58px] px-5 sm:px-7 rounded-2xl border backdrop-blur-md flex items-center justify-between gap-4 transition-colors duration-200"
          style={{
            backgroundColor: "var(--nav-bg)",
            borderColor: "var(--border)",
            boxShadow: "0 0 0 1px rgba(255,255,255,0.03), 0 10px 30px rgba(0,0,0,0.45)",
          }}
        >
          {/* Left: Brand Logo */}
          <BrandLogo href="/" size="md" />

          {/* Center: Clean Spaced Nav Links (no pill background boxes) */}
          <nav className="hidden md:flex items-center gap-7 lg:gap-10">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="inline-flex items-center gap-2 text-sm font-medium transition-colors duration-150 hover:opacity-100"
                  style={{
                    color: item.active ? "var(--text-primary)" : "var(--text-secondary)",
                  }}
                >
                  <Icon
                    className="w-4 h-4"
                    style={{ color: item.active ? "var(--text-primary)" : "var(--text-muted)" }}
                  />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right: Login / Profile + Theme Toggle + Get Started Button */}
          <div className="flex items-center gap-3 sm:gap-4">
            <button
              onClick={toggleTheme}
              type="button"
              aria-label="Toggle color theme"
              title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
              className="p-2 rounded-lg transition-colors duration-150 cursor-pointer hover:bg-white/5"
              style={{ color: "var(--text-secondary)" }}
            >
              {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {isAuthenticated && user ? (
              <div className="relative hidden sm:block" ref={dropdownRef}>
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center gap-2.5 px-3.5 py-1.5 rounded-lg border text-sm font-medium transition-colors duration-150 cursor-pointer"
                  style={{
                    backgroundColor: "var(--bg-elevated)",
                    borderColor: "var(--border-hover)",
                    color: "var(--text-primary)",
                  }}
                >
                  <div
                    className="w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-bold uppercase text-white"
                    style={{ backgroundColor: "var(--accent)" }}
                  >
                    {user.firstName ? user.firstName[0] : "U"}
                  </div>
                  <span className="max-w-[90px] truncate">{user.firstName}</span>
                  <ChevronDown
                    className="w-3.5 h-3.5 transition-transform duration-150"
                    style={{
                      color: "var(--text-muted)",
                      transform: dropdownOpen ? "rotate(180deg)" : "rotate(0deg)",
                    }}
                  />
                </button>

                {dropdownOpen && (
                  <div
                    className="absolute right-0 mt-2.5 w-56 rounded-xl border p-1.5 z-50 animate-fade-up"
                    style={{
                      backgroundColor: "var(--bg-card)",
                      borderColor: "var(--border)",
                      boxShadow: "var(--shadow-md)",
                    }}
                  >
                    <div
                      className="px-3 py-2.5 border-b mb-1"
                      style={{ borderColor: "var(--border)" }}
                    >
                      <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                        Signed in as
                      </p>
                      <p
                        className="text-xs font-semibold truncate mt-0.5"
                        style={{ color: "var(--text-primary)" }}
                      >
                        {user.emailId}
                      </p>
                    </div>

                    <Link
                      href="/practice"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors"
                      style={{ color: "var(--text-primary)" }}
                    >
                      <Code2 className="w-4 h-4" style={{ color: "var(--accent-text)" }} />
                      DSA Practice
                    </Link>

                    {user.role === "admin" && (
                      <Link
                        href="/admin"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors"
                        style={{ color: "var(--text-primary)" }}
                      >
                        <Shield className="w-4 h-4" style={{ color: "var(--accent-text)" }} />
                        Admin Panel
                      </Link>
                    )}

                    <div className="my-1 border-t" style={{ borderColor: "var(--border)" }} />

                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-3 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors flex items-center gap-2 cursor-pointer"
                      style={{ color: "var(--danger)" }}
                    >
                      <LogOut className="w-4 h-4" />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-4">
                <Link
                  href="/login"
                  className="inline-flex items-center gap-1.5 text-sm font-medium transition-colors"
                  style={{ color: "var(--text-secondary)" }}
                >
                  <LogIn className="w-3.5 h-3.5" style={{ color: "var(--text-muted)" }} />
                  Login
                </Link>
                <Link
                  href="/signup"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border text-sm font-medium transition-colors"
                  style={{
                    backgroundColor: "var(--bg-elevated)",
                    borderColor: "var(--border-hover)",
                    color: "var(--text-primary)",
                  }}
                >
                  Get Started <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            )}

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden w-8 h-8 rounded-lg border flex items-center justify-center cursor-pointer"
              style={{
                backgroundColor: "var(--bg-card)",
                borderColor: "var(--border)",
                color: "var(--text-primary)",
              }}
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div
            className="md:hidden mt-2 rounded-2xl border p-4 space-y-2 animate-fade-up"
            style={{
              backgroundColor: "var(--bg-card)",
              borderColor: "var(--border)",
              boxShadow: "var(--shadow-md)",
            }}
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-sm font-medium"
                  style={{
                    backgroundColor: item.active ? "var(--accent-soft)" : "transparent",
                    color: item.active ? "var(--accent-text)" : "var(--text-secondary)",
                  }}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </Link>
              );
            })}

            <div className="pt-2 border-t space-y-2" style={{ borderColor: "var(--border)" }}>
              {isAuthenticated && user ? (
                <>
                  <div className="px-3.5 py-1.5">
                    <p className="text-xs font-semibold" style={{ color: "var(--text-primary)" }}>
                      {user.firstName}
                    </p>
                    <p className="text-xs truncate" style={{ color: "var(--text-muted)" }}>
                      {user.emailId}
                    </p>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-3.5 py-2 rounded-lg text-sm font-medium flex items-center gap-2"
                    style={{ color: "var(--danger)" }}
                  >
                    <LogOut className="w-4 h-4" /> Sign Out
                  </button>
                </>
              ) : (
                <div className="flex gap-2 pt-1">
                  <Link
                    href="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex-1 text-center py-2 text-sm btn-ghost"
                  >
                    Login
                  </Link>
                  <Link
                    href="/signup"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex-1 text-center py-2 text-sm btn-primary"
                  >
                    Get Started
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
