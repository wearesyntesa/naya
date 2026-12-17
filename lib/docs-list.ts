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
