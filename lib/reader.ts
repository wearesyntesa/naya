import "server-only";
import { createGitHubReader } from "@keystatic/core/reader/github";
import keystaticConfig from "@/keystatic.config";

type RepoSlug = `${string}/${string}`;

const isRepoSlug = (value: string): value is RepoSlug =>
  /^[^/]+\/[^/]+$/.test(value);

const storageToken = process.env.NAYA_STORAGE_READ_TOKEN;
const repo = process.env.STORAGE_REPO;

if (!storageToken) {
  throw new Error(
    "NAYA_STORAGE_READ_TOKEN is not set. Create a fine-grained token with Contents: read on wearesyntesa/naya-storage.",
  );
}
if (!repo) {
  throw new Error("STORAGE_REPO is not set.");
}
if (!isRepoSlug(repo)) {
  throw new Error(`STORAGE_REPO must be "owner/name", got "${repo}".`);
}

export const storage = { repo, token: storageToken } as const;

export const reader = createGitHubReader(keystaticConfig, storage);
