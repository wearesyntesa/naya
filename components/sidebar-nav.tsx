"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronRight,
  FileText,
  Folder,
  FolderOpen,
  Menu,
  X,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { buttonVariants } from "./ui/button";
import { DocsSearch } from "./docs-search";
import { UserMenu } from "./user-menu";
import { ThemeToggle } from "./theme-toggle";
import type { MenuUser } from "@/lib/session-user";

export type SidebarDoc = {
  slug: string;
  title: string;
  visibility: "internal" | "external";
};

const GROUP_LABELS = {
  internal: "Members only",
  external: "Public",
} as const;

export function SidebarNav({
  docs,
  user,
}: Readonly<{ docs: SidebarDoc[]; user: MenuUser | null }>) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [closedGroups, setClosedGroups] = useState<Record<string, boolean>>({});

  const groups = useMemo(() => {
    const kinds = new Set(docs.map((d) => d.visibility));
    const labelled = kinds.size > 1;
    return (["internal", "external"] as const)
      .map((v) => ({
        key: v,
        label: labelled ? GROUP_LABELS[v] : null,
        items: docs.filter((d) => d.visibility === v),
      }))
      .filter((g) => g.items.length > 0);
  }, [docs]);

  const isOpen = (key: string) => !closedGroups[key];
  const toggleGroup = (key: string) =>
    setClosedGroups((prev) => ({ ...prev, [key]: !prev[key] }));

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-30 flex h-12 items-center gap-2 border-b border-(--rule) bg-(--surface-header) px-3 backdrop-blur-md md:hidden">
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          aria-label="Open docs navigation"
          className="inline-flex size-9 items-center justify-center rounded-md text-(--ink-secondary) transition-colors hover:bg-(--surface-hover) hover:text-(--ink)"
        >
          <Menu className="size-4" />
        </button>
        <Link
          href="/"
          className="text-[15px] font-medium tracking-[-0.02em] text-(--ink-strong)"
        >
          naya.
        </Link>
        <ThemeToggle className="ml-auto" />
      </header>

      {drawerOpen && (
        <button
          type="button"
          aria-label="Close docs navigation"
          onClick={() => setDrawerOpen(false)}
          className="fixed inset-0 z-30 bg-(--surface-backdrop) md:hidden"
        />
      )}

      <aside
        aria-label="Documentation"
        className={cn(
          "z-40 flex shrink-0 flex-col overflow-hidden border-r border-(--rule) bg-(--surface)",
          "motion-safe:transition-[translate] motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.32,0.72,0,1)]",
          "fixed inset-y-0 left-0 w-72 pt-8",
          drawerOpen ? "translate-x-0" : "-translate-x-full",
          "md:sticky md:top-0 md:bottom-auto md:h-dvh md:translate-x-0 md:w-68 md:self-start md:pt-0",
        )}
      >
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-(--rule) px-1.5">
          <Link
            href="/"
            className={cn(
              buttonVariants({ variant: "ghost", size: "sm" }),
              "h-8 px-3 text-[15px] font-medium tracking-[-0.02em] text-(--ink-strong) hover:text-(--ink-strong)",
            )}
          >
            naya.
          </Link>
        </div>
        <div className="flex h-12 items-center gap-1 px-1.5">
          <DocsSearch docs={docs} onNavigate={() => setDrawerOpen(false)} />

          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close docs navigation"
            className="ml-auto inline-flex size-8 items-center justify-center rounded-md text-(--ink-muted) hover:bg-(--surface-hover) hover:text-(--ink) md:hidden"
          >
            <X className="size-4" />
          </button>
        </div>

        <nav className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden pb-4">
          {docs.length === 0 && (
            <p className="px-4 py-3 text-[13.44px] text-(--ink-muted)">
              No docs yet. Add one from the dashboard.
            </p>
          )}

          {groups.map((group, i) => (
            <section key={group.key} className={cn(i > 0 && "mt-1")}>
              {group.label && (
                <h2>
                  <button
                    type="button"
                    onClick={() => toggleGroup(group.key)}
                    aria-expanded={isOpen(group.key)}
                    aria-controls={`sidebar-group-${group.key}`}
                    className="mx-1.5 flex h-8 w-[calc(100%-0.75rem)] items-center gap-2 rounded-md px-1.5 text-[13.44px] font-medium tracking-[-0.008em] text-(--ink-secondary) transition-colors hover:bg-(--surface-hover) hover:text-(--ink)"
                  >
                    <ChevronRight
                      className={cn(
                        "size-3.5 shrink-0 motion-safe:transition-transform motion-safe:duration-200",
                        isOpen(group.key) && "rotate-90",
                      )}
                    />
                    {isOpen(group.key) ? (
                      <FolderOpen className="size-4 shrink-0" />
                    ) : (
                      <Folder className="size-4 shrink-0" />
                    )}
                    <span className="truncate">{group.label}</span>
                    <span className="ml-auto text-[12px] tabular-nums text-(--ink-muted)">
                      {group.items.length}
                    </span>
                  </button>
                </h2>
              )}
              <div
                id={`sidebar-group-${group.key}`}
                className={cn(
                  "grid motion-safe:transition-[grid-template-rows,visibility] motion-safe:duration-200",
                  isOpen(group.key)
                    ? "grid-rows-[1fr]"
                    : "invisible grid-rows-[0fr]",
                )}
              >
                <ul className="flex min-h-0 flex-col gap-1 overflow-hidden pt-2">
                  {group.items.map((doc) => {
                    const href = `/docs/${doc.slug}`;
                    const active = pathname === href;
                    return (
                      <li key={doc.slug} className="relative">
                        <Link
                          href={href}
                          onClick={() => setDrawerOpen(false)}
                          aria-current={active ? "page" : undefined}
                          aria-label={doc.title}
                          title={doc.title}
                          className={cn(
                            "mx-1.5 flex h-9 items-center gap-3 rounded-md px-2 text-[14.4px] tracking-[-0.009em] transition-colors",
                            active
                              ? "bg-(--surface-active) font-medium text-(--ink-strong)"
                              : "text-(--ink-muted) hover:bg-(--surface-hover) hover:text-(--ink)",
                          )}
                        >
                          <span className="truncate">{doc.title}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </section>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-1 border-t border-(--rule) p-1.5">
          <div className="min-w-0 flex-1">
            <UserMenu user={user} variant="row" />
          </div>
          <ThemeToggle className="hidden md:inline-flex" />
        </div>
      </aside>
    </>
  );
}
