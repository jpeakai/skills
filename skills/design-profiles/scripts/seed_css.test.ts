import { expect, test } from "bun:test";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import * as p from "./profiles.mjs";
import * as s from "./seed_css.mjs";
import { build_css, normalise_chart_roles } from "./shadcn_profile.mjs";

const example = (name: string, file: string) =>
	readFileSync(join(p.EXAMPLES_DIR, name, file), "utf8");
const examples = Object.keys(p.examples());

/** Every variable in one block of a theme.css, var() and colours resolved to hex. */
function block_values(
	css: string,
	selector: string,
	base: Record<string, string> = {},
) {
	const start = css.indexOf(`${selector} {\n`),
		body = css.slice(start, css.indexOf("\n}", start));
	const raw: Record<string, string> = { ...base };
	for (const m of body.matchAll(/^ {2}--([\w-]+): (.*);$/gm)) raw[m[1]] = m[2];
	const out: Record<string, string> = {};
	for (const name of Object.keys(raw)) {
		const value = s.resolve_value(raw[name], raw);
		out[name] = /^(#|oklch\()/.test(value)
			? p.hex_of(
					s.colour_lch(value.replace(/^#\w{6}$/, (h) => h.toLowerCase())),
				)
			: value.replace(/"/g, "'");
	}
	return { out, raw };
}

test.each(examples)(
	"%s: seed.css builds the theme.css its seed.json does",
	(name) => {
		const json = build_css(
			normalise_chart_roles(
				new p.Curator(JSON.parse(example(name, "seed.json"))).run(),
			),
		);
		const { css } = s.theme_css(example(name, "seed.css"));
		const light = {
			json: block_values(json, ":root"),
			css: block_values(css, ":root"),
		};
		for (const [selector, a, b] of [
			[":root", light.json.out, light.css.out],
			[
				".dark",
				block_values(json, ".dark", light.json.raw).out,
				block_values(css, ".dark", light.css.raw).out,
			],
		] as const)
			for (const [variable, value] of Object.entries(a))
				expect(`${selector} --${variable}: ${b[variable]}`).toBe(
					`${selector} --${variable}: ${value}`,
				);
	},
);

test("authored relations and layout come back verbatim", () => {
	const { css } = s.theme_css(example("locomotif", "seed.css"));
	expect(css).toContain("  --primary-foreground: var(--foreground);");
	expect(css).toContain("  --link: var(--primary);");
	expect(css).toContain(
		"/* Layout, verbatim from the richdocs locomotif theme.css. */\nh1, h2, h3, h4 {",
	);
	const osaka = s.theme_css(example("osakanights", "seed.css")).css;
	expect(osaka).toContain(
		"/* presentation parameters */\n  --pill: 999px;\n  --default-mode: dark;\n",
	);
	expect(osaka).toContain(
		"main h2 {\n  font-size: 1.75rem;\n  color: var(--link);",
	);
});

test("a .dark-only role pins dark; a :root relation pins both modes", () => {
	const osaka = s.seed_of_css(
		s.parse_seed_css(example("osakanights", "seed.css")),
	);
	expect(osaka.roles["color.surface.raised"]).toEqual({ dark: "#1a1a1c" });
	expect(osaka["mode.default"]).toBe("dark");
	const fern = s.seed_of_css(s.parse_seed_css(example("fernline", "seed.css")));
	expect(fern.roles["color.text.inverse"]).toEqual({
		light: "#fefefe",
		dark: "#102c22",
	});
});

test("imports keep semicolons in their URL; several imports all export", () => {
	const seed = s.parse_seed_css(
		'@import url("a.css?w=4;7");\n@import url(b.css);\n:root { --primary: #336699; --radius: 4px; }\n.dark { --radius: 2px; }',
	);
	expect(seed.imports).toEqual(["a.css?w=4;7", "b.css"]);
	expect(s.seed_of_css(seed)["radius.dark"]).toBe("2px");
	const { css } = s.theme_css(
		'@import url("a.css");\n@import url("b.css");\n:root { --primary: #336699; }',
	);
	expect(css).toContain('@import url("b.css");');
});

test.each([
	["@media print { a { color: red } }", "supports only @import"],
	["@import foo;", "needs url"],
	[":root { --primary: #336699;", "unclosed rule"],
	["main { h1 { color: red } }", "nests a block"],
	[":root { color: red; }", "may only declare custom properties"],
	[":root { --radius: 4px; }", "must state --primary"],
	[":root { --primary: red; }", "must be #rrggbb or oklch"],
	[":root { --primary: #336699; --link: var(--nope); }", "does not state"],
	[":root { --primary: var(--link); --link: var(--primary); }", "cycle"],
	[":root { --primary: #336699; --secondary: #ffffff; }", "curation derives"],
])("%s fails loudly", (source, message) => {
	expect(() => s.theme_css(source)).toThrow(message);
});

test("the CLI writes theme.css beside a seed, or where --out says", () => {
	const out = join(mkdtempSync(join(tmpdir(), "seed-css-")), "theme.css"),
		logs: string[] = [],
		log = console.log;
	console.log = (line: string) => logs.push(line);
	try {
		s.main([
			"build",
			join(p.EXAMPLES_DIR, "freshgreens", "seed.css"),
			"--out",
			out,
		]);
		s.main(["--help"]);
		s.main(["nope"]);
	} finally {
		console.log = log;
	}
	expect(readFileSync(out, "utf8")).toContain(":root {");
	expect(logs).toContain(out);
	expect(logs.some((l) => l.startsWith("choice "))).toBe(true);
	expect(process.exitCode).toBe(2);
	process.exitCode = 0;
});

test("canvas surfaces export as variables, both modes, as the profile curates them", () => {
	const { css } = s.theme_css(example("osakanights", "seed.css"));
	const ir = normalise_chart_roles(
		new p.Curator(JSON.parse(example("osakanights", "seed.json"))).run(),
	);
	for (const [selector, mode] of [
		[":root", "light"],
		[".dark", "dark"],
	] as const) {
		const vars = s.canvas_variables(ir, mode);
		expect(Object.keys(vars).length).toBeGreaterThan(100);
		const start = css.indexOf(`${selector} {\n`),
			block = css.slice(start, css.indexOf("\n}", start));
		for (const [name, value] of Object.entries(vars))
			expect(block).toContain(`  --${name}: ${value};`);
	}
	expect(css).toContain("--mermaid-primaryColor:");
	expect(css).toMatch(/--deckgl-ink: rgb\(\d+ \d+ \d+ \/ 1\);/);
	expect(css).toContain("--status-warning:");
});
