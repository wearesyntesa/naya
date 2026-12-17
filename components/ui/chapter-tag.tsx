import type { ReactNode } from "react";

export const ChapterTag = ({ children }: { children: ReactNode }) => (
  <span className="inline-flex h-6 items-center rounded-sm bg-(--surface-well) px-1.5 text-[13.44px] leading-5 font-medium tracking-[-0.009em] text-(--ink-secondary)">
    {children}
  </span>
);
