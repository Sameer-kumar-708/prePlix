import Link from "next/link";

export default function BrandLogo({ href = "/", size = "md" }) {
  const iconSize = size === "sm" ? "w-5 h-5" : "w-6 h-6";
  const textClass = size === "sm" ? "text-base" : "text-lg";

  return (
    <Link href={href} className="inline-flex items-center gap-2 group shrink-0">
      {/* Clean geometric emblem (white + accent blue, matching screenshot style) */}
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className={`${iconSize} transition-transform duration-150 group-hover:scale-105`}
        aria-hidden="true"
      >
        <path
          d="M4 5.5H14.5L12.5 9.5H7.2L6.3 11.5H11.5L9.8 15H5L3.2 19H0.5L4 5.5Z"
          fill="currentColor"
        />
        <path
          d="M15.5 7.5L21 12L15.5 16.5L13.8 14.5L17 12L13.8 9.5L15.5 7.5Z"
          style={{ fill: "var(--accent)" }}
        />
      </svg>

      <span
        className={`${textClass} font-medium tracking-tight heading-font`}
        style={{ color: "var(--text-primary)" }}
      >
        prep<span className="font-semibold" style={{ color: "var(--accent)" }}>L</span>ix
      </span>
    </Link>
  );
}
