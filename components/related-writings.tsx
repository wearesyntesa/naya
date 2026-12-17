import Link from "next/link";
import type { RelatedDoc } from "@/lib/docs-list";
import { formatPostedDate } from "@/lib/doc-meta";

export const RelatedWritings = ({
  items,
}: Readonly<{ items: ReadonlyArray<RelatedDoc> }>) => {
  if (items.length === 0) return null;

  return (
    <section
      aria-labelledby="related-writings"
      className="mt-16 max-w-(--measure) border-t border-(--rule) pt-8"
    >
      <h2
        id="related-writings"
        className="text-[15px] leading-[1.3] font-medium tracking-[-0.01em] text-(--ink-secondary)"
      >
        Related writings
      </h2>
      <ul className="mt-4 divide-y divide-(--rule)">
        {items.map(({ slug, title, datePosted }) => (
          <li key={slug}>
            <Link
              href={`/docs/${slug}`}
              className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-6 gap-y-1 py-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--focus-ring)"
            >
              <span className="link-underline justify-self-start text-[16px] leading-[1.4] font-medium tracking-[-0.011em] text-(--ink-strong)">
                {title}
              </span>
              <span className="col-start-2 row-start-1">
                <time
                  dateTime={datePosted}
                  className="text-sm leading-[1.4] tracking-[-0.008em] text-(--ink-muted)"
                >
                  {formatPostedDate(datePosted as string)}
                </time>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
};
