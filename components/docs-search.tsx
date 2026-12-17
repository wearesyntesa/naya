"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { FileText, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  Command,
} from "@/components/ui/command";
import { visibilityLabel } from "@/lib/access";

export type SearchableDoc = {
  slug: string;
  title: string;
  visibility: keyof typeof visibilityLabel;
};

const isShortcut = (event: KeyboardEvent) =>
  (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k";

export function DocsSearch({
  docs,
  onNavigate,
}: Readonly<{ docs: ReadonlyArray<SearchableDoc>; onNavigate: () => void }>) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const modKey = useSyncExternalStore(
    () => () => {},
    () => (/Mac|iPhone|iPad/.test(navigator.platform) ? "⌘" : "Ctrl"),
    () => "Ctrl",
  );

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (!isShortcut(event)) return;
      event.preventDefault();
      setOpen((current) => !current);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const openDoc = (slug: string) => {
    setOpen(false);
    onNavigate();
    router.push(`/docs/${slug}`);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Search docs"
        aria-keyshortcuts="Control+K Meta+K"
        className="relative flex h-8 min-w-0 flex-1 items-center rounded-md border border-(--rule) bg-(--surface-well) pr-12 pl-8 text-left text-[13.44px] font-[480] tracking-[-0.008em] text-(--ink-muted) outline-none transition-colors hover:bg-(--surface-hover) hover:text-(--ink-secondary) focus-visible:outline-2 focus-visible:outline-(--focus-ring)"
      >
        <Search
          aria-hidden
          className="pointer-events-none absolute left-2.5 size-3.5"
        />
        Find a doc
        <kbd
          aria-hidden
          className="pointer-events-none absolute right-1.5 hidden h-5 items-center rounded-xs border border-(--rule) px-1.5 font-sans text-[10.88px] leading-none font-medium tracking-[0.01em] text-(--ink-muted) md:inline-flex"
        >
          {modKey} K
        </kbd>
      </button>

      <CommandDialog
        open={open}
        onOpenChange={setOpen}
        title="Search docs"
        description="Find a doc by title and open it."
        className="sm:max-w-lg"
      >
        <Command loop>
          <CommandInput placeholder="Search docs by title" />
          <CommandList>
            <CommandEmpty>No docs match your search.</CommandEmpty>
            <CommandGroup>
              {docs.map(({ slug, title, visibility }) => (
                <CommandItem
                  key={slug}
                  value={slug}
                  keywords={[title]}
                  onSelect={() => openDoc(slug)}
                  className="h-10"
                >
                  <span className="min-w-0 flex-1 truncate">{title}</span>
                  <Badge variant="outline">{visibilityLabel[visibility]}</Badge>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </CommandDialog>
    </>
  );
}
