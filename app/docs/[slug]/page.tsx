import { cache, Fragment } from "react";
import type { Metadata } from "next";
import { auth } from "@/auth";
import { canView } from "@/lib/access";
import {
  formatPostedDate,
  formatReadingTime,
  getDocAuthor,
  readingMinutes,
  type DocAuthor,
} from "@/lib/doc-meta";
import { getAllDocs, relatedDocs } from "@/lib/docs-list";
import { reader } from "@/lib/reader";
import { renderMdx } from "@/lib/mdx";
import { Toc } from "@/components/mdx/toc";
import { BackToTop } from "@/components/mdx/back-to-top";
import { ReadingProgress } from "@/components/mdx/reading-progress";
import { notFound } from "next/navigation";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ChapterTag } from "@/components/ui/chapter-tag";
import { RelatedWritings } from "@/components/related-writings";

type Params = Promise<{ slug: string }>;

const proseStyles =
  "prose text-justify min-w-0 max-w-(--measure) flex-1 [--tw-prose-body:var(--ink)] [--tw-prose-bold:var(--ink-strong)] [--tw-prose-links:var(--ink-strong)] [--tw-prose-bullets:var(--ink-faint)] [--tw-prose-counters:var(--ink-muted)] [--tw-prose-hr:var(--rule)] [--tw-prose-quotes:var(--ink-secondary)] [--tw-prose-quote-borders:var(--rule-strong)] [--tw-prose-captions:var(--ink-muted)] [--tw-prose-th-borders:var(--rule-strong)] [--tw-prose-td-borders:var(--rule)] prose-strong:font-medium prose-a:font-normal prose-blockquote:font-normal prose-blockquote:not-italic prose-th:text-(--ink-strong) prose-th:font-medium";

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

const AuthorName = ({ author }: Readonly<{ author: DocAuthor }>) =>
  author.url ? (
    <a
      href={author.url}
      target="_blank"
      rel="noopener noreferrer"
      className="text-(--ink-secondary) underline decoration-(--rule-strong) underline-offset-4 transition-colors hover:text-(--ink-strong) hover:decoration-(--ink-muted) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--focus-ring)"
    >
      {author.name}
    </a>
  ) : (
    <span className="text-(--ink-secondary)">{author.name}</span>
  );

const DocMeta = ({
  author,
  postedAt,
  minutes,
}: Readonly<{
  author: DocAuthor | null;
  postedAt: string | null;
  minutes: number;
}>) => {
  const items = [
    author && { key: "author", node: <AuthorName author={author} /> },
    postedAt && {
      key: "posted",
      node: <time dateTime={postedAt}>{formatPostedDate(postedAt)}</time>,
    },
    { key: "reading", node: <span>{formatReadingTime(minutes)}</span> },
  ].filter((item) => !!item);

  return (
    <p className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm leading-[1.4] tracking-[-0.008em] text-(--ink-muted)">
      {items.map(({ key, node }) => (
        <Fragment key={key}>{node}</Fragment>
      ))}
    </p>
  );
};

const DocTags = ({ tags }: Readonly<{ tags: ReadonlyArray<string> }>) =>
  tags.length > 0 && (
    <ul aria-label="Tags" className="mt-5 flex flex-wrap gap-1.5">
      {tags.map((tag) => (
        <li key={tag}>
          <ChapterTag>{tag}</ChapterTag>
        </li>
      ))}
    </ul>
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
  return { title: doc.title, description: doc.description || undefined };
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

  const authorLookup = getDocAuthor(slug);

  let rendered;
  let minutes;
  try {
    const source = await doc.content();
    rendered = await renderMdx(source, slug);
    minutes = readingMinutes(source);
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

  const [author, all] = await Promise.all([authorLookup, getAllDocs()]);
  const related = relatedDocs(all, { slug, tags: doc.tags }, session);
  const postedAt = doc.publishedAt ?? author?.firstCommittedAt ?? null;

  const frameWidth =
    rendered.toc.length > 0
      ? "max-w-(--measure) xl:max-w-[calc(var(--measure)+17rem)]"
      : "max-w-(--measure)";

  return (
    <div className={`mx-auto w-full ${frameWidth}`}>
      <ReadingProgress />
      <BackToTop />
      <header className="mb-10 max-w-(--measure) border-b border-(--rule) pb-8">
        <Badge variant="secondary">{doc.visibility}</Badge>
        <h1 className="mt-5 text-[36px] leading-[1.18] font-[550] tracking-[-0.032em] text-(--ink-strong)">
          {doc.title}
        </h1>
        {doc.description && (
          <p className="mt-4 max-w-xl text-base leading-[1.55] text-justify tracking-[-0.012em] text-(--ink-secondary)">
            {doc.description}
          </p>
        )}
        <DocMeta author={author} postedAt={postedAt} minutes={minutes} />
        <DocTags tags={doc.tags} />
      </header>
      <div className="flex gap-12">
        <article className={proseStyles}>{rendered.content}</article>
        <Toc items={rendered.toc} />
      </div>
      <RelatedWritings items={related} />
    </div>
  );
}
