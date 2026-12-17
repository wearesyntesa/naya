import { cache } from "react";
import type { Metadata } from "next";
import { auth } from "@/auth";
import { canView } from "@/lib/access";
import { reader } from "@/lib/reader";
import { renderMdx } from "@/lib/mdx";
import { Toc } from "@/components/mdx/toc";
import { BackToTop } from "@/components/mdx/back-to-top";
import { ReadingProgress } from "@/components/mdx/reading-progress";
import { notFound } from "next/navigation";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

type Params = Promise<{ slug: string }>;

const proseStyles =
  "prose min-w-0 max-w-(--measure) flex-1 [--tw-prose-body:var(--ink)] [--tw-prose-bold:var(--ink-strong)] [--tw-prose-links:var(--ink-strong)] [--tw-prose-bullets:var(--ink-faint)] [--tw-prose-counters:var(--ink-muted)] [--tw-prose-hr:var(--rule)] [--tw-prose-quotes:var(--ink-secondary)] [--tw-prose-quote-borders:var(--rule-strong)] [--tw-prose-captions:var(--ink-muted)] [--tw-prose-th-borders:var(--rule-strong)] [--tw-prose-td-borders:var(--rule)] prose-strong:font-medium prose-a:font-normal prose-blockquote:font-normal prose-blockquote:not-italic prose-th:text-(--ink-strong) prose-th:font-medium";

const Notice = ({
  title,
  body,
  action,
}: Readonly<{
  title: string;
  body: string;
  action?: Readonly<{ href: string; label: string }>;
}>) => (
  <div className="mx-auto flex max-w-md flex-col items-start gap-3 border-y border-(--rule) py-16">
    <h1 className="text-[24px] leading-[1.18] font-[550] tracking-[-0.026em] text-(--ink-strong)">
      {title}
    </h1>
    <p className="text-[16px] leading-[1.65] tracking-[-0.008em] text-(--ink-secondary)">
      {body}
    </p>
    {action && (
      <Link
        href={action.href}
        className={`mt-3 ${buttonVariants({ variant: "outline" })}`}
      >
        {action.label}
      </Link>
    )}
  </div>
);

const getDoc = cache((slug: string) => reader.collections.docs.read(slug));

export async function generateMetadata({
  params,
}: Readonly<{ params: Params }>): Promise<Metadata> {
  const { slug } = await params;
  const [session, doc] = await Promise.all([auth(), getDoc(slug)]);

  if (!doc || !canView(doc.visibility, session)) {
    return { title: "Docs" };
  }
  return { title: doc.title };
}

export default async function DocPage({
  params,
}: Readonly<{
  params: Params;
}>) {
  const session = await auth();
  const { slug } = await params;
  const doc = await getDoc(slug);

  if (!doc) {
    return notFound();
  }

  if (!canView(doc.visibility, session)) {
    return (
      <Notice
        title="This doc is for Syntesa members"
        body="Log in with your Syntesa account to read it."
        action={{ href: "/api/auth/signin", label: "Log in" }}
      />
    );
  }

  let rendered;
  try {
    rendered = await renderMdx(await doc.content(), slug);
  } catch (error) {
    console.error(`Failed to render doc "${slug}":`, error);
    return (
      <Notice
        title={doc.title}
        body="This doc couldn't be displayed. Check its MDX in the editor, then reload."
        action={{ href: "/keystatic", label: "Open editor" }}
      />
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-258 justify-center gap-12">
      <ReadingProgress />
      <BackToTop />
      <div className="min-w-0 max-w-(--measure) flex-1">
        <header className="mb-10 border-b border-(--rule) pb-8">
          <Badge variant="secondary">{doc.visibility}</Badge>
          <h1 className="mt-5 text-[36px] leading-[1.18] font-[550] tracking-[-0.032em] text-(--ink-strong)">
            {doc.title}
          </h1>
        </header>
        <article className={proseStyles}>{rendered.content}</article>
      </div>
      <Toc items={rendered.toc} />
    </div>
  );
}
