import "server-only";
import { cache } from "react";
import { storage } from "@/lib/reader";

export type DocAuthor = {
  name: string;
  login: string | null;
  url: string | null;
  avatar: string | null;
  firstCommittedAt: string;
};

type CommitResponse = {
  commit: { author: { name: string; date: string } | null };
  author: { login: string; html_url: string; avatar_url: string } | null;
};

type CommitPage = { commits: CommitResponse[]; lastPage: number };

const WORDS_PER_MINUTE = 200;
const REVALIDATE_SECONDS = 3600;

const commitsUrl = (slug: string, page: number) => {
  const params = new URLSearchParams({
    path: `src/content/docs/${slug}`,
    per_page: "1",
    page: String(page),
  });
  return `https://api.github.com/repos/${storage.repo}/commits?${params}`;
};

const parseLastPage = (link: string | null) => {
  const last = link?.split(",").find((part) => part.includes('rel="last"'));
  const url = last?.match(/<([^>]+)>/)?.[1];
  const page = url ? new URL(url).searchParams.get("page") : null;
  return page ? Number(page) : 1;
};

const fetchCommitPage = async (
  slug: string,
  page: number,
): Promise<CommitPage | null> => {
  const res = await fetch(commitsUrl(slug, page), {
    headers: {
      Authorization: `Bearer ${storage.token}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
    },
    next: { revalidate: REVALIDATE_SECONDS },
  });
  if (!res.ok) return null;
  return {
    commits: (await res.json()) as CommitResponse[],
    lastPage: parseLastPage(res.headers.get("link")),
  };
};

const toAuthor = ({ commit, author }: CommitResponse): DocAuthor | null =>
  commit.author
    ? {
        name: commit.author.name,
        login: author?.login ?? null,
        url: author?.html_url ?? null,
        avatar: author?.avatar_url ?? null,
        firstCommittedAt: commit.author.date,
      }
    : null;

export const getDocAuthor = cache(
  async (slug: string): Promise<DocAuthor | null> => {
    try {
      const first = await fetchCommitPage(slug, 1);
      if (!first) return null;
      const oldest =
        first.lastPage > 1
          ? await fetchCommitPage(slug, first.lastPage)
          : first;
      const commit = oldest?.commits[0];
      return commit ? toAuthor(commit) : null;
    } catch (error) {
      console.error(`Failed to load author for doc "${slug}":`, error);
      return null;
    }
  },
);

const stripMarkup = (source: string) =>
  source
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/[#>*_`~[\]()!|-]+/g, " ");

export const readingMinutes = (source: string) => {
  const words = stripMarkup(source).split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));
};

const dateFormat = new Intl.DateTimeFormat("en-US", {
  month: "long",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

export const formatPostedDate = (iso: string) =>
  dateFormat.format(new Date(iso));

export const formatReadingTime = (minutes: number) =>
  `${minutes} ${minutes === 1 ? "min" : "mins"} read`;
