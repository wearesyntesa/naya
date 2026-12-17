"use client";

import { useEffect, useRef, useState } from "react";
import type { TocItem } from "@/lib/mdx";
import { cn } from "@/lib/utils";

const OFFSET = 96;

export function Toc({ items }: Readonly<{ items: TocItem[] }>) {
  const [activeId, setActiveId] = useState<string | null>(items[0]?.id ?? null);
  const listRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    if (items.length === 0) return;
    let frame = 0;

    const update = () => {
      frame = 0;
      const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 2;
      let current = items[0].id;
      if (atBottom) {
        current = items[items.length - 1].id;
      } else {
        for (const item of items) {
          const el = document.getElementById(item.id);
          if (el && el.getBoundingClientRect().top <= OFFSET) current = item.id;
        }
      }
      setActiveId(current);
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [items]);

  useEffect(() => {
    const list = listRef.current;
    const link = activeRef.current;
    if (!list || !link) return;
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    list.scrollTo({
      top: link.offsetTop - (list.clientHeight - link.offsetHeight) / 2,
      behavior: reduceMotion ? "auto" : "smooth",
    });
  }, [activeId]);

  if (items.length === 0) return null;
  return (
    <nav
      aria-label="On this page"
      className="sticky top-10 hidden h-fit max-h-[calc(100dvh-5rem)] w-56 shrink-0 flex-col text-sm leading-[1.4] tracking-[-0.008em] xl:flex"
    >
      <p className="mb-3 shrink-0 text-[15px] leading-[1.3] font-medium tracking-[-0.01em] text-(--ink-secondary)">
        On this page
      </p>
      <div
        ref={listRef}
        className="relative min-h-0 overflow-y-auto overscroll-contain scrollbar-none [&::-webkit-scrollbar]:hidden"
      >
        <ul className="space-y-2 border-l border-(--rule)">
          {items.map((item) => {
            const active = item.id === activeId;
            return (
              <li key={item.id}>
                <a
                  ref={active ? activeRef : null}
                  href={`#${item.id}`}
                  aria-current={active ? "location" : undefined}
                  className={cn(
                    "-ml-px block border-l transition-colors",
                    active
                      ? "border-(--ink-strong) font-medium text-(--ink-strong)"
                      : "border-transparent text-(--ink-muted) hover:text-(--ink)",
                    item.depth === 3 ? "pl-6" : "pl-3",
                  )}
                >
                  <span className="link-underline">{item.text}</span>
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}
