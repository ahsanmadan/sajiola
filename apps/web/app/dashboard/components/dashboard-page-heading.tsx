import type { ReactNode } from "react";
import { PageTransitionShared } from "@/components/animate-ui/components/page-transition";

export function DashboardPageHeading({
  title,
  icon,
  sharedName,
  size = "base",
}: {
  title: string;
  icon: ReactNode;
  sharedName?: string;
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
      {sharedName ? (
        <PageTransitionShared
          className="relative grid size-5 shrink-0 place-items-center"
          name={sharedName}
        >
          {icon}
        </PageTransitionShared>
      ) : (
        icon
      )}
      {title}
    </h1>
  );
}
