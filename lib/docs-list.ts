import "server-only";
import { cache } from "react";
import type { Session } from "next-auth";
import { canView } from "@/lib/access";
import { reader } from "@/lib/reader";

export type DocSummary = {
  slug: string;
  title: string;
  visibility: "internal" | "external";
};

export const getAllDocs = cache(() => reader.collections.docs.all());

type AllDocs = Awaited<ReturnType<typeof getAllDocs>>;

const byTitle = (a: DocSummary, b: DocSummary) =>
  a.title.localeCompare(b.title);

export const summarizeDocs = (all: AllDocs): DocSummary[] =>
  all
    .map(({ slug, entry }) => ({
      slug,
      title: entry.title || slug,
      visibility: entry.visibility,
    }))
    .sort(byTitle);

export const visibleDocs = (
  all: AllDocs,
  session: Session | null,
): DocSummary[] =>
  summarizeDocs(all.filter(({ entry }) => canView(entry.visibility, session)));

export const firstDoc = (docs: ReadonlyArray<DocSummary>) =>
  docs.find((doc) => doc.visibility === "internal") ?? docs[0];

export type RelatedDoc = {
  tag: string;
  slug: string;
  title: string;
  datePosted?: string;
};

type DocEntry = AllDocs[number];

const normalizeTag = (tag: string) => tag.trim().toLowerCase();

const hasTag = ({ entry }: DocEntry, key: string) =>
  entry.tags.some((tag) => normalizeTag(tag) === key);

const newestFirst = (a: DocEntry, b: DocEntry) =>
  (b.entry.publishedAt ?? "").localeCompare(a.entry.publishedAt ?? "") ||
  (a.entry.title || a.slug).localeCompare(b.entry.title || b.slug);

const uniqueTags = (tags: ReadonlyArray<string>) => {
  const seen = new Set<string>();
  return tags
    .map((tag) => tag.trim())
    .filter((tag) => {
      const key = normalizeTag(tag);
      if (!key || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
};

export const relatedDocs = (
  all: AllDocs,
  current: Readonly<{ slug: string; tags: ReadonlyArray<string> }>,
  session: Session | null,
): RelatedDoc[] => {
  const candidates = all
    .filter(
      ({ slug, entry }) =>
        slug !== current.slug && canView(entry.visibility, session),
    )
    .sort(newestFirst);

  return uniqueTags(current.tags).reduce<RelatedDoc[]>((picked, tag) => {
    const key = normalizeTag(tag);
    const match = candidates.find(
      (doc) =>
        hasTag(doc, key) && !picked.some(({ slug }) => slug === doc.slug),
    );
    if (!match) return picked;
    return [
      ...picked,
      {
        tag,
        slug: match.slug,
        title: match.entry.title || match.slug,
        description: match.entry.description,
        datePosted: match.entry.publishedAt as string,
      },
    ];
  }, []);
};
