"use client";

import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { checkAuth } from "@/authSlice";
import { useRouter, usePathname } from "next/navigation";
import { Loader2 } from "lucide-react";

function AuthLoader() {
  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center gap-3"
      style={{ backgroundColor: "var(--bg-base)", color: "var(--text-secondary)" }}
    >
      <Loader2 className="w-7 h-7 animate-spin" style={{ color: "var(--accent)" }} />
      <span className="text-xs font-medium">Loading PREPLIX...</span>
    </div>
  );
}

export default function AuthGuard({ children }) {
  const dispatch = useDispatch();
  const router = useRouter();
  const pathname = usePathname();
  const { isAuthenticated, user, loading } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(checkAuth());
  }, [dispatch]);

  useEffect(() => {
    if (loading) return;

    const isAdminPath = pathname.startsWith("/admin");
    const isAuthPath = pathname === "/login" || pathname === "/signup";
    const isLandingPage = pathname === "/";
    const isPublicProblemPath = pathname.startsWith("/problem/");

    if (!isAuthenticated) {
      if (!isAuthPath && !isPublicProblemPath && !isLandingPage) {
        router.push("/signup");
      }
    } else {
      if (isAuthPath) {
        router.push("/");
      } else if (isAdminPath && user?.role !== "admin") {
        router.push("/");
      }
    }
  }, [isAuthenticated, user, loading, pathname, router]);

  if (loading) {
    return <AuthLoader />;
  }

  const isAdminPath = pathname.startsWith("/admin");
  const isAuthPath = pathname === "/login" || pathname === "/signup";
  const isLandingPage = pathname === "/";
  const isPublicProblemPath = pathname.startsWith("/problem/");

  if (!isAuthenticated && !isAuthPath && !isPublicProblemPath && !isLandingPage) {
    return <AuthLoader />;
  }

  if (isAuthenticated && isAuthPath) {
    return <AuthLoader />;
  }

  if (isAuthenticated && isAdminPath && user?.role !== "admin") {
    return <AuthLoader />;
  }

  return <>{children}</>;
}
