"use client";

import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { checkAuth } from "@/authSlice";
import { useRouter, usePathname } from "next/navigation";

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
    return (
      <div className="min-h-screen flex items-center justify-center bg-base-200">
        <span className="loading loading-spinner loading-lg"></span>
      </div>
    );
  }

  const isAdminPath = pathname.startsWith("/admin");
  const isAuthPath = pathname === "/login" || pathname === "/signup";
  const isLandingPage = pathname === "/";
  const isPublicProblemPath = pathname.startsWith("/problem/");

  if (!isAuthenticated && !isAuthPath && !isPublicProblemPath && !isLandingPage) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-base-200">
        <span className="loading loading-spinner loading-lg"></span>
      </div>
    );
  }

  if (isAuthenticated && isAuthPath) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-base-200">
        <span className="loading loading-spinner loading-lg"></span>
      </div>
    );
  }

  if (isAuthenticated && isAdminPath && user?.role !== "admin") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-base-200">
        <span className="loading loading-spinner loading-lg"></span>
      </div>
    );
  }

  return <>{children}</>;
}
