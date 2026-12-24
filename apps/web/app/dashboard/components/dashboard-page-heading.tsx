import type { ReactNode } from "react";

export function DashboardPageHeading({
  title,
  icon,
  size = "base",
}: {
  title: string;
  icon: ReactNode;
  size?: "base" | "large";
}) {
  return (
    <h1
      className={`flex items-center gap-2 font-semibold tracking-[-0.025em] text-ink ${
        size === "large"
          ? "text-[26px] leading-8"
          : "text-base leading-[1.2]"
      }`}
    >
      {icon}
      {title}
    </h1>
  );
}
