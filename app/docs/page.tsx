import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import {
  firstDoc,
  getAllDocs,
  summarizeDocs,
  visibleDocs,
} from "@/lib/docs-list";
import { buttonVariants } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

export const metadata: Metadata = { title: "Docs" };

const Heading = ({ children }: { children: string }) => (
  <h1 className="text-[36px] leading-[1.18] font-[550] tracking-[-0.032em] text-(--ink-strong)">
    {children}
  </h1>
);

const Support = ({ children }: { children: string }) => (
  <p className="mt-4 max-w-xl text-[16px] leading-[1.65] tracking-[-0.008em] text-(--ink-secondary)">
    {children}
  </p>
);

const NoDocs = () => (
  <div className="flex flex-col items-start max-w-fit">
    <Heading>No docs yet</Heading>
    <Support>
      Publish one doc and readers land on it instead of this page.
    </Support>
    <Link
      href="/keystatic"
      target="_blank"
      rel="noopener noreferrer"
      className={`mt-8 self-end ${buttonVariants({ size: "sm" })}`}
    >
      Create a doc
      <ArrowRight className="ml-1 h-4 w-4" />
    </Link>
  </div>
);

export default async function DocsPage() {
  const [session, all] = await Promise.all([auth(), getAllDocs()]);
  const target =
    firstDoc(visibleDocs(all, session)) ?? firstDoc(summarizeDocs(all));

  if (target) redirect(`/docs/${target.slug}`);

  return (
    <div className="mx-auto w-full max-w-(--measure)">
      <NoDocs />
    </div>
  );
}
