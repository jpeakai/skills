/* The CSS-only pipeline (DT-SEED-2, scaffold): seed.css in, theme.css out.
 *
 * It runs beside the JSON pipeline and shares its curation. The seed is
 * translated to the JSON seed shape in memory, curated, and serialised by the
 * same shadcn CSS writer. No seed.json, ir.json or design-tokens.json is read
 * or written. What the author stated comes back verbatim: var() relations stay
 * relations, and layout (presentation parameters and element rules) passes
 * through to theme.css untouched.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import * as p from "./profiles.mjs";
import { build_css, normalise_chart_roles } from "./shadcn_profile.mjs";

/** @typedef {Record<string, string>} Decls */
/** @typedef {{imports: string[], root: Decls, dark: Decls, rules: string[]}} SeedCss */

/** shadcn variables a seed may state, and the curated role each pins (DT-SEED-1). */
export const SEED_ROLES = {
	background: "color.surface",
	card: "color.surface.raised",
	foreground: "color.text",
	"muted-foreground": "color.text.subtle",
	"primary-foreground": "color.text.inverse",
	link: "color.link",
	border: "color.border",
};
/** Variables that set a curation parameter rather than a role. */
export const SEED_PARAMS = {
	"default-mode": "mode.default",
	"font-heading": "font.display",
	"font-sans": "font.body",
	"font-mono": "font.mono",
	radius: "radius",
	pill: "radius.pill",
};
/** Variables curation owns: a seed must not state these, it derives them. */
const CURATED = new Set(
	[
		...Object.keys(p.SHADCN_VARIABLES),
		...p.CSS_EXTENSIONS,
		"sidebar-border",
	].filter((name) => !(name in SEED_ROLES) && name !== "primary"),
);

/** Blank comments out at equal length so offsets still index the source. @param {string} text */
const blank_comments = (text) =>
	text.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, " "));

/** Index of the next separator outside parentheses and quotes, or -1.
 * @param {string} text @param {string} sep @param {number} [from] */
function top_index(text, sep, from = 0) {
	let depth = 0,
		quote = "";
	for (let i = from; i < text.length; i++) {
		const ch = text[i];
		if (quote) quote = ch === quote ? "" : quote;
		else if (ch === '"' || ch === "'") quote = ch;
		else if (ch === "(") depth++;
		else if (ch === ")") depth--;
		else if (ch === sep && depth === 0) return i;
	}
	return -1;
}

/** Split on a separator outside parentheses and quotes. @param {string} text @param {string} sep */
function split_top(text, sep) {
	const parts = [];
	let start = 0;
	for (let i = top_index(text, sep); i >= 0; i = top_index(text, sep, start)) {
		parts.push(text.slice(start, i));
		start = i + 1;
	}
	parts.push(text.slice(start));
	return parts.map((s) => s.trim()).filter(Boolean);
}

/** @param {string} body @param {string} selector @returns {Decls} */
function declarations(body, selector) {
	/** @type {Decls} */ const out = {};
	for (const decl of split_top(body, ";")) {
		const m = /^--([\w-]+)\s*:\s*([\s\S]+)$/.exec(decl);
		if (!m)
			throw new Error(
				`error: ${selector} may only declare custom properties, found "${decl}"`,
			);
		out[m[1]] = m[2].trim();
	}
	return out;
}

/** Parse the seed.css subset: imports, :root, .dark and flat element rules.
 * @param {string} text @returns {SeedCss} */
export function parse_seed_css(text) {
	const src = blank_comments(text);
	/** @type {SeedCss} */ const seed = {
		imports: [],
		root: {},
		dark: {},
		rules: [],
	};
	let i = 0,
		chunk = 0; // start of the source text (comments included) not yet emitted
	while (i < src.length) {
		while (i < src.length && /\s/.test(src[i])) i++;
		if (i >= src.length) break;
		if (src.startsWith("@import", i)) {
			const end = top_index(src, ";", i);
			const m = /url\(\s*["']?([^"')]+)["']?\s*\)/.exec(src.slice(i, end));
			if (end < 0 || !m)
				throw new Error("error: seed.css @import needs url(...);");
			seed.imports.push(m[1]);
			i = chunk = end + 1;
			continue;
		}
		if (src[i] === "@")
			throw new Error(
				`error: seed.css supports only @import, found "${src.slice(i, src.indexOf("{", i)).trim()}"`,
			);
		const open = src.indexOf("{", i),
			close = src.indexOf("}", open);
		if (open < 0 || close < 0)
			throw new Error(
				`error: seed.css has an unclosed rule near "${src.slice(i, i + 40)}"`,
			);
		const selector = src.slice(i, open).trim(),
			body = src.slice(open + 1, close);
		if (body.includes("{"))
			throw new Error(
				`error: seed.css rule "${selector}" nests a block; keep rules flat`,
			);
		if (selector === ":root")
			Object.assign(seed.root, declarations(body, selector));
		else if (selector === ".dark")
			Object.assign(seed.dark, declarations(body, selector));
		else seed.rules.push(text.slice(chunk, close + 1).replace(/^\s*\n/, ""));
		i = chunk = close + 1;
	}
	return seed;
}

/** A mode's declarations as the browser sees them: :root, then .dark on top.
 * @param {SeedCss} seed @param {string} mode @returns {Decls} */
export const mode_decls = (seed, mode) =>
	mode === "dark" ? { ...seed.root, ...seed.dark } : { ...seed.root };

/** Follow var() references to a literal. @param {string} value @param {Decls} decls @param {string[]} [seen] @returns {string} */
export function resolve_value(value, decls, seen = []) {
	const m = /^var\(\s*--([\w-]+)\s*\)$/.exec(value);
	if (!m) return value;
	if (seen.includes(m[1]))
		throw new Error(
			`error: seed.css var() cycle: ${[...seen, m[1]].join(" -> ")}`,
		);
	if (!(m[1] in decls))
		throw new Error(
			`error: seed.css var(--${m[1]}) names a variable the seed does not state`,
		);
	return resolve_value(decls[m[1]], decls, [...seen, m[1]]);
}

/** A literal colour as OKLCH coordinates. @param {string} value @returns {number[]} */
export function colour_lch(value) {
	const ok = /^oklch\(\s*([\d.e+-]+)\s+([\d.e+-]+)\s+([\d.e+-]+)\s*\)$/i.exec(
		value,
	);
	if (ok) return [Number(ok[1]), Number(ok[2]), Number(ok[3])];
	if (/^#[\da-f]{6}$/i.test(value)) return p.exact_oklch(value.toLowerCase());
	throw new Error(
		`error: seed.css colour "${value}" must be #rrggbb or oklch(L C h)`,
	);
}

/** A literal colour as the hex the curator states. @param {string} value */
const colour_hex = (value) =>
	/^#[\da-f]{6}$/i.test(value)
		? value.toLowerCase()
		: p.hex_of(colour_lch(value));

/** Translate a parsed seed.css to the JSON seed shape curation reads.
 * @param {SeedCss} seed @returns {p.Dict} */
export function seed_of_css(seed) {
	/** @type {p.Dict} */ const out = {};
	for (const name of Object.keys({ ...seed.root, ...seed.dark }))
		if (CURATED.has(name))
			throw new Error(
				`error: seed.css states --${name}, which curation derives; state a seed role instead`,
			);
	for (const mode of p.MODES) {
		const decls = mode_decls(seed, mode),
			prefix = mode === "dark" ? "brand.dark." : "brand.";
		// The fill is the one exception to cascade semantics: stated only in :root
		// it is the light accent, and curation solves the dark one from it.
		const fill = mode === "dark" ? seed.dark.primary : seed.root.primary;
		if (!fill) {
			if (mode === "light")
				throw new Error("error: seed.css must state --primary");
		} else {
			const [L, C, h] = colour_lch(resolve_value(fill, decls));
			Object.assign(out, {
				[`${prefix}hue`]: h,
				[`${prefix}chroma`]: C,
				[`${prefix}lightness`]: L,
			});
		}
		for (const [name, role] of Object.entries(SEED_ROLES))
			if (name in decls) {
				out.roles ??= {};
				out.roles[role] = {
					...out.roles[role],
					[mode]: colour_hex(resolve_value(decls[name], decls)),
				};
			}
	}
	for (const [name, param] of Object.entries(SEED_PARAMS)) {
		if (name in seed.root) out[param] = seed.root[name].replace(/"/g, "'");
		if (name === "radius" && name in seed.dark)
			out["radius.dark"] = seed.dark[name];
	}
	if (seed.imports.length) out["font.stylesheet"] = seed.imports[0];
	return out;
}

/** Parameters a consumer also reads at runtime, so they stay variables in theme.css. */
const PASS_THROUGH = new Set(["default-mode", "pill"]);

/** Variables that are neither roles nor parameters: layout, passed through.
 * @param {Decls} decls */
const presentation = (decls) =>
	Object.entries(decls).filter(
		([name]) =>
			PASS_THROUGH.has(name) ||
			(!(name in SEED_ROLES) && !(name in SEED_PARAMS) && name !== "primary"),
	);

/** Restate authored values in one built block, then append its presentation parameters.
 * @param {string} css @param {string} selector @param {Decls} stated @param {Decls} extra @param {Decls} [canvas] */
function restate(css, selector, stated, extra, canvas = {}) {
	const start = css.indexOf(`${selector} {\n`),
		end = css.indexOf("\n}", start);
	let block = css.slice(start, end);
	for (const [name, value] of Object.entries(stated)) {
		const line = new RegExp(`^  --${name}: .*;$`, "m");
		if (line.test(block)) block = block.replace(line, `  --${name}: ${value};`);
	}
	const lines = (/** @type {Decls} */ d) =>
		Object.entries(d)
			.map(([k, v]) => `  --${k}: ${v};`)
			.join("\n");
	if (Object.keys(extra).length)
		block += `\n  /* presentation parameters */\n${lines(extra)}`;
	if (Object.keys(canvas).length)
		block += `\n  /* canvas surfaces: what charts, graphs and diagrams draw with */\n${lines(canvas)}`;
	return css.slice(0, start) + block + css.slice(end);
}

/** Curated surfaces a canvas reads, which shadcn has no variable for. */
const CANVAS_SURFACES = /^surface\.(cytoscape|plotly|deckgl|mermaid)\.(.+)$/;
const STATUS = {
	"color.text.success": "status-good",
	"color.text.warning": "status-warning",
	"color.text.danger": "status-danger",
};

/** One mode's canvas surfaces and status colours as CSS variables.
 * Canvas libraries cannot read CSS, so the viewer reads these back at render.
 * @param {p.Dict} ir @param {string} mode @returns {Decls} */
export function canvas_variables(ir, mode) {
	/** @type {Decls} */ const out = {};
	const value = (/** @type {any} */ v) =>
		Array.isArray(v)
			? `rgb(${v[0]} ${v[1]} ${v[2]} / ${p.round(v[3] / 255, 3)})`
			: String(v);
	for (const [role, node] of Object.entries(ir)) {
		const m = CANVAS_SURFACES.exec(role);
		if (m && node[mode] !== undefined)
			out[`${m[1]}-${m[2].replace(/\./g, "-")}`] = value(node[mode]);
	}
	for (const [role, name] of Object.entries(STATUS))
		if (ir[role]) out[name] = value(ir[role][mode]);
	return out;
}

/** Curate a seed.css into a shadcn-compliant theme.css, all in memory.
 * @param {string} text @returns {{css: string, contrast: p.Dict[]}} */
export function theme_css(text) {
	const seed = parse_seed_css(text),
		ir = normalise_chart_roles(new p.Curator(seed_of_css(seed)).run());
	if (seed.imports.length > 1)
		ir.$extensions[p.EXT].fontStylesheets = seed.imports;
	/** Authored colour values per mode: the roles and the fill, verbatim. */
	const authored = (/** @type {string} */ mode) =>
		Object.fromEntries(
			Object.entries(mode_decls(seed, mode)).filter(
				([name]) =>
					name in SEED_ROLES ||
					(name === "primary" && (mode === "light" || "primary" in seed.dark)),
			),
		);
	let css = build_css(ir);
	css = restate(
		css,
		":root",
		authored("light"),
		{
			pill: `${ir["dimension.radius.pill"].light.value}${ir["dimension.radius.pill"].light.unit}`,
			...Object.fromEntries(presentation(seed.root)),
		},
		canvas_variables(ir, "light"),
	);
	css = restate(
		css,
		".dark",
		authored("dark"),
		Object.fromEntries(presentation(seed.dark)),
		canvas_variables(ir, "dark"),
	);
	if (seed.rules.length)
		css = `${css.trimEnd()}\n\n/* presentation rules from seed.css */\n${seed.rules.join("\n").trim()}\n`;
	return { css, contrast: p.score_contrast(ir) };
}

/** @param {string[]} argv */
export function main(argv = process.argv.slice(2)) {
	const [cmd, ...rest] = argv;
	const { values, positionals } = parseArgs({
		args: rest,
		allowPositionals: true,
		options: { out: { type: "string" }, help: { type: "boolean" } },
	});
	if (cmd !== "build" || values.help || positionals.length !== 1) {
		console.log("seed_css.mjs build SEED.css [--out THEME.css]");
		if (cmd !== "build" && cmd !== "--help" && !values.help)
			process.exitCode = 2;
		return;
	}
	const source = resolve(positionals[0]),
		out = values.out ?? join(dirname(source), "theme.css"),
		{ css, contrast } = theme_css(readFileSync(source, "utf8"));
	writeFileSync(out, css);
	for (const s of contrast)
		if (s.verdict !== "pass")
			console.log(
				`${s.verdict.padEnd(7)} ${s.text} on ${s.on} ${s.mode} ${s.ratio}:1 (AA ${s.target}:1)`,
			);
	console.log(out);
}

if (resolve(process.argv[1] ?? "") === fileURLToPath(import.meta.url)) main();
