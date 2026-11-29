import Link from "next/link";
import BrandLogo from "@/components/BrandLogo";
import { Github, Twitter, Linkedin } from "lucide-react";

export default function Footer() {
  return (
    <footer
      className="border-t py-10 mt-auto"
      style={{
        backgroundColor: "var(--bg-surface)",
        borderColor: "var(--border)",
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <BrandLogo href="/" size="sm" />
          <span className="text-xs" style={{ color: "var(--text-muted)" }}>
            © {new Date().getFullYear()} PREPLIX. Structured Interview Preparation.
          </span>
        </div>

        <div className="flex items-center gap-6 text-xs font-medium" style={{ color: "var(--text-secondary)" }}>
          <Link href="/" className="hover:underline">Home</Link>
          <Link href="/practice" className="hover:underline">DSA Practice</Link>
          <Link href="/login" className="hover:underline">Login</Link>
          <div className="flex items-center gap-2 pl-2 border-l" style={{ borderColor: "var(--border)" }}>
            {[
              { icon: Github, href: "#", label: "GitHub" },
              { icon: Twitter, href: "#", label: "Twitter" },
              { icon: Linkedin, href: "#", label: "LinkedIn" },
            ].map(({ icon: Icon, href, label }) => (
              <a
                key={label}
                href={href}
                aria-label={label}
                className="w-8 h-8 rounded-lg border flex items-center justify-center transition-colors"
                style={{
                  borderColor: "var(--border)",
                  backgroundColor: "var(--bg-card)",
                  color: "var(--text-secondary)",
                }}
              >
                <Icon className="w-3.5 h-3.5" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}

