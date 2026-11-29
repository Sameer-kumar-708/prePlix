export default function DifficultyBadge({ difficulty, variant = "pill" }) {
  const diff = (difficulty || "").toLowerCase();
  const label = diff ? diff.charAt(0).toUpperCase() + diff.slice(1) : "Unknown";

  const badgeClass =
    diff === "easy"
      ? "badge-easy"
      : diff === "medium"
      ? "badge-medium"
      : diff === "hard"
      ? "badge-hard"
      : "border";

  if (variant === "text") {
    const color =
      diff === "easy"
        ? "var(--success)"
        : diff === "medium"
        ? "var(--warning)"
        : diff === "hard"
        ? "var(--danger)"
        : "var(--text-secondary)";
    return (
      <span className="text-xs font-semibold" style={{ color }}>
        {label}
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium ${badgeClass}`}
    >
      {label}
    </span>
  );
}

