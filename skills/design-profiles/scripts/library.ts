/* Design Profile Libraries: GitHub repositories laid out like a profile store (DT-028).
 *
 * `add` copies one seed.css out of a library at one commit. Everything after the
 * copy is offline. git does the transport, so a private library needs no more
 * than the user's existing git access. Node's standard library only (DT-020).
 */
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { join } from "node:path";

/** `{owner}/{repo}/{path...}/{name}[#{ref}]`, the shape of a shadcn GitHub item address. */
export interface LibraryAddress {
  owner: string;
  repo: string;
  /** The profile's folder inside the repository. */
  path: string;
  name: string;
  ref: string;
}
export interface LibrarySeed {
  css: string;
  commit: string;
}

// No segment may start with a dot or a dash: that rules out `..` and git options.
const SEGMENT = /^[A-Za-z0-9_][A-Za-z0-9._-]*$/;
const REF = /^[A-Za-z0-9_][A-Za-z0-9._/-]*$/;

export const github_url = (address: LibraryAddress) => `https://github.com/${address.owner}/${address.repo}.git`;

export function parse_address(text: string): LibraryAddress {
  const [item = "", ref, ...extra] = text.split("#");
  const [owner, repo, ...path] = item.split("/");
  const name = path.at(-1);
  const valid = [owner, repo, ...path].every((s) => s !== undefined && SEGMENT.test(s));
  if (!owner || !repo || !name || !valid || extra.length || (ref !== undefined && !REF.test(ref)))
    throw new Error(`error: '${text}' is not a library address; use owner/repo/path/name or owner/repo/path/name#ref`);
  return { owner, repo, path: path.join("/"), name, ref: ref ?? "HEAD" };
}

/** Read one seed.css at one commit, through a bare scratch repository inside the store. */
export function fetch_seed(address: LibraryAddress, store: string, url = github_url(address)): LibrarySeed {
  mkdirSync(store, { recursive: true });
  const scratch = mkdtempSync(join(store, ".library-"));
  const git = (...args: string[]) => {
    const run = spawnSync("git", args, {
      encoding: "utf8",
      // GIT_DIR keeps an inherited one, such as a git hook's, from being written to.
      env: { ...process.env, GIT_DIR: scratch, GIT_TERMINAL_PROMPT: "0" },
    });
    if (run.error) throw new Error(`error: cannot run git: ${run.error.message}`);
    return run;
  };
  const label = `${address.owner}/${address.repo}`;
  try {
    git("init", "--quiet", "--bare");
    const fetched = git("fetch", "--quiet", "--depth", "1", url, address.ref);
    if (fetched.status !== 0)
      throw new Error(
        `error: cannot fetch ${label} at ${address.ref}. Check the address and that git can read the repository; a commit needs its full SHA.\n${fetched.stderr.trim()}`,
      );
    const commit = git("rev-parse", "FETCH_HEAD").stdout.trim();
    const seed = git("show", `${commit}:${address.path}/seed.css`);
    if (seed.status === 0) return { css: seed.stdout, commit };
    const known = git("ls-tree", "-r", "--name-only", commit)
      .stdout.split("\n")
      .filter((p) => p.endsWith("/seed.css"))
      .map((p) => p.slice(0, -"/seed.css".length));
    throw new Error(
      `error: ${label} has no profile '${address.path}' at ${commit}. Available: ${known.join(", ") || "none"}`,
    );
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
}
