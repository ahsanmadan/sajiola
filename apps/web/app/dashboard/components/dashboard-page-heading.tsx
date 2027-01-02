import type { ReactNode } from "react";

export function DashboardPageHeading({
  title,
  icon,
}: {
  title: ReactNode;
  icon: ReactNode;
}) {
  return (
    <h1 className="flex items-center gap-2 text-base leading-[1.2] font-semibold tracking-[-0.025em] text-ink">
      {icon}
      {title}
    </h1>
  );
}
