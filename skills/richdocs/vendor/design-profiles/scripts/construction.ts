/* Theme construction: how one seed.css becomes its theme.css.
 *
 * For each mode it records the built colour of every theme.css variable and the
 * Sankey of which stated values and default constants feed which variables
 * (each Value's `inputs`, the producer's lineage). Library surfaces and the
 * numbered colour families are grouped so the flow stays readable; a grouped
 * node counts its members and lists them in `memberValues`.
 *
 * The richdocs showcase vendors this module and runs `profiles.ts construction`
 * on each brand's seed.css. Its JSON shape is that consumer's contract.
 */
import {
	type Curator,
	DEFAULTS,
	MODES,
	type Mode,
	SURFACES,
} from "./profiles.ts";

export type ConstructionKind = "stated" | "derived" | "default" | "surface";

export interface SankeyNode {
	/** A theme.css role, a grouped family, `surface:<library>`, or `param:<default>`. */
	id: string;
	kind: ConstructionKind;
	/** The built colour, for a role or the first member of a family. */
	hex?: string;
	/** How many roles a grouped node stands for. */
	members: number;
	/** A grouped node's roles and built colours. */
	memberValues?: { role: string; hex?: string }[];
}

export interface SankeyLink {
	source: string;
	target: string;
	/** How many member reads the band stands for. */
	reads: number;
}

export interface ConstructionMode {
	nodes: SankeyNode[];
	links: SankeyLink[];
	/** A default's value and the record that sets it, by node id. */
	params: Record<string, string>;
	/** Every built theme.css colour by role, surfaces aside. */
	values: Record<string, string>;
}

/** One seed's construction, per mode. */
export type Construction = Record<Mode, ConstructionMode>;

/** The library surface a role belongs to, if any (DT-017). */
export const surface_of = (role: string) =>
	SURFACES.find((s) => role.startsWith(`${s}-`));

/** Collapse numbered families and library surfaces into one node each. */
export function family_of(role: string, surface?: string): string {
	if (surface) return `surface:${surface}`;
	if (/^categorical-\d+$/.test(role)) return "categorical-NN";
	if (/^palette-\d+-\d+$/.test(role)) return "palette-NN-J";
	if (/^chart-\d+$/.test(role)) return "chart-N";
	return role;
}

function construct_mode(curator: Curator, mode: Mode): ConstructionMode {
	const built = curator.values[mode];
	const hex7 = (role: string) => built.get(role)?.hex?.slice(0, 7);
	const nodes = new Map<string, SankeyNode>();
	const members = new Map<string, Set<string>>();
	const links = new Map<string, SankeyLink>();
	const node = (raw: string): string => {
		const isParam = raw.startsWith("param:");
		const id = isParam ? raw : family_of(raw, surface_of(raw));
		const value = isParam ? undefined : built.get(raw);
		const kind: ConstructionKind = isParam
			? "default"
			: id.startsWith("surface:")
				? "surface"
				: value?.stated
					? "stated"
					: "derived";
		const seen = nodes.get(id);
		if (!seen) nodes.set(id, { id, kind, hex: hex7(raw), members: 1 });
		else if (kind === "stated") seen.kind = "stated";
		return id;
	};
	for (const role of curator.roles()) {
		const value = built.get(role);
		if (!value) continue;
		const target = node(role);
		const set = (members.get(target) ?? new Set<string>()).add(role);
		members.set(target, set);
		(nodes.get(target) as SankeyNode).members = set.size;
		for (const input of value.inputs) {
			const source = node(input);
			if (source === target) continue;
			const key = `${source}>${target}`;
			const link = links.get(key) ?? { source, target, reads: 0 };
			link.reads += 1;
			links.set(key, link);
		}
	}
	for (const [id, set] of members) {
		if (set.size < 2) continue;
		(nodes.get(id) as SankeyNode).memberValues = [...set].map((role) => {
			const hex = hex7(role);
			return hex ? { role, hex } : { role };
		});
	}
	const params: Record<string, string> = {};
	for (const id of nodes.keys()) {
		if (!id.startsWith("param:")) continue;
		const key = id.slice(6);
		const known = DEFAULTS[key as keyof typeof DEFAULTS];
		params[id] = known
			? `${known[0]} (${known[1]})`
			: `${String(curator.params.get(key)?.value ?? "")} (seed)`;
	}
	// Every built colour theme.css writes, surfaces aside.
	const values: Record<string, string> = {};
	for (const role of curator.roles()) {
		const hex = built.get(role)?.hex;
		if (hex && !surface_of(role)) values[role] = hex;
	}
	return {
		nodes: [...nodes.values()],
		links: [...links.values()],
		params,
		values,
	};
}

/** A curated build's construction in both modes. */
export function build_construction(curator: Curator): Construction {
	return Object.fromEntries(
		MODES.map((m) => [m, construct_mode(curator, m)]),
	) as Construction;
}
