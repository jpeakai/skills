import { describe, expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { github_url, parse_address } from "./library.ts";
import { main, SCRIPTS_DIR } from "./profiles.ts";

const SCRATCH = resolve(SCRIPTS_DIR, "../../../tmp/design-profiles-tests");
const scratch = () => {
  mkdirSync(SCRATCH, { recursive: true });
  return mkdtempSync(join(SCRATCH, "library-"));
};

/** A real local git repository laid out as a library, with one commit per colour. */
function library(...colours: string[]) {
  const dir = scratch();
  const git = (...args: string[]) => {
    const run = spawnSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.test", ...args], {
      cwd: dir,
      encoding: "utf8",
      env: { ...process.env, GIT_DIR: join(dir, ".git") },
    });
    if (run.status !== 0) throw new Error(run.stderr);
    return run.stdout.trim();
  };
  git("init", "--quiet", "--initial-branch=main");
  mkdirSync(join(dir, "group/acme"), { recursive: true });
  const commits = colours.map((colour) => {
    writeFileSync(join(dir, "group/acme/seed.css"), `:root { --primary: ${colour}; }\n`);
    git("add", ".");
    git("commit", "--quiet", "-m", colour);
    return git("rev-parse", "HEAD");
  });
  git("tag", "v1", commits[0] ?? "");
  return { url: dir, commits };
}

describe("library address (DT-028)", () => {
  test("reads owner, repo, path, name and an optional ref", () => {
    expect(parse_address("acme/profiles/group/brand")).toEqual({
      owner: "acme",
      repo: "profiles",
      path: "group/brand",
      name: "brand",
      ref: "HEAD",
    });
    expect(parse_address("acme/profiles/brand#feat/x")).toMatchObject({ path: "brand", ref: "feat/x" });
    expect(github_url(parse_address("acme/profiles/brand"))).toBe("https://github.com/acme/profiles.git");
  });
  test("rejects anything that is not an address, including git options and parent paths", () => {
    for (const bad of [
      "",
      "brand",
      "acme/profiles",
      "acme/profiles/",
      "acme/profiles/../x",
      "acme/-profiles/x",
      "acme/profiles#group/brand",
      "acme/profiles/x#",
      "acme/profiles/x#--upload-pack=y",
      "acme/profiles/x#a#b",
      "https://github.com/acme/profiles/x",
    ])
      expect(() => parse_address(bad), bad).toThrow("is not a library address");
  });
});

describe("add (DT-028)", () => {
  test("copies the seed, records its commit, builds it and leaves no scratch", async () => {
    const { url, commits } = library("#3366cc", "#cc3366");
    const store = scratch();
    const lines: string[] = [];
    const options = { libraryUrl: () => url, log: (line: string) => void lines.push(line) };
    expect(await main(["add", "acme/profiles/group/acme", "--store", store], options)).toBe(0);
    const seed = readFileSync(join(store, "acme/seed.css"), "utf8");
    expect(seed).toBe(`/* Added from acme/profiles/group/acme#${commits[1]} */\n:root { --primary: #cc3366; }\n`);
    expect(readFileSync(join(store, "acme/theme.css"), "utf8")).toContain("--primary: #cc3366;");
    expect(readdirSync(store)).toEqual(["acme"]);
    expect(lines[0]).toContain(`#${commits[1]}`);

    await expect(main(["add", "acme/profiles/group/acme", "--store", store], options)).rejects.toThrow("--force");
    for (const ref of ["v1", commits[0]])
      expect(await main(["add", `acme/profiles/group/acme#${ref}`, "--force", "--store", store], options)).toBe(0);
    expect(readFileSync(join(store, "acme/seed.css"), "utf8")).toContain("#3366cc");
    expect(await main(["add", "acme/profiles/group/acme", "--as", "other", "--store", store], options)).toBe(0);
    expect(existsSync(join(store, "other/theme.css"))).toBe(true);
  });
  test("fails loudly, writing nothing", async () => {
    const { url } = library("#3366cc");
    const broken = library("not-a-colour");
    const store = scratch();
    const add = (address: string, from: string, ...rest: string[]) =>
      main(["add", address, "--store", store, ...rest], { libraryUrl: () => from, log: () => {} });
    await expect(add("acme/profiles/group/nope", url)).rejects.toThrow("Available: group/acme");
    await expect(add("acme/profiles/group/acme#nope", url)).rejects.toThrow("cannot fetch acme/profiles at nope");
    await expect(add("acme/profiles/group/acme", join(url, "absent"))).rejects.toThrow("git can read the repository");
    await expect(add("acme/profiles/group/acme", broken.url)).rejects.toThrow();
    await expect(add("acme/profiles/group/acme", url, "--as", "../up")).rejects.toThrow("invalid profile name");
    await expect(main(["add", "--store", store])).rejects.toThrow("requires one library address");
    expect(readdirSync(store)).toEqual([]);
  });
  test("reports a missing git", () => {
    const store = scratch();
    const cli = join(SCRIPTS_DIR, "profiles.ts");
    const run = spawnSync(process.execPath, [cli, "add", "acme/profiles/x", "--store", store], {
      encoding: "utf8",
      env: { PATH: store },
    });
    expect(run.status).not.toBe(0);
    expect(run.stderr).toContain("cannot run git");
    expect(readdirSync(store)).toEqual([]);
  });
});
