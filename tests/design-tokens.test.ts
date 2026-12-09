import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const read = (relative: string) =>
	fs.readFileSync(path.join(ROOT, relative), "utf8");

/**
 * The display typeface is Space Grotesk and the paper is neutral. Both
 * decisions are invisible in a single component, so the invariants live here:
 * a warm hex that creeps back, or a weight the retired serif needed, would
 * only show up as a page that looks slightly wrong.
 */
const walk = (dir: string, extensions: string[], acc: string[] = []): string[] => {
	for (const entry of fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true })) {
		const relative = path.posix.join(dir, entry.name);
		if (entry.isDirectory()) walk(relative, extensions, acc);
		else if (extensions.some((extension) => entry.name.endsWith(extension))) acc.push(relative);
	}
	return acc;
};

const SOURCES = walk("src", [".astro", ".css", ".ts"]);

const WARM_NEUTRALS = [
	"#f5f1ea",
	"#faf8f5",
	"#141311",
	"#29251f",
	"#221f1a",
	"#e6e0d6",
	"#eeeae3",
	"#4f4b47",
	"#6f6960",
	"#f1ede6",
	"#d9d3c9",
	"#c3bdb3",
	"#968f84",
	"#4a433a",
	"#322d26",
	"#eae3d5",
	"#3b342b",
	"#fbf9f5",
	"#b8b0a3",
	"#33302c",
	"#ded8ce",
	"#8a8277",
	"#cfc7b9",
];

const ACCENT_PAIRS = [
	"--color-cobalt: light-dark(#294c60, #9fc3d9);",
	"--color-sage: light-dark(#3e5c49, #a9c9b2);",
	"--color-terracotta: light-dark(#9e4e36, #e0a08a);",
	"--color-amber: light-dark(#8f6513, #e3b567);",
];

/** Every `selector { declarations }` pair, with the selector's last line. */
const rules = (source: string) =>
	[...source.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((match) => ({
		selector: match[1].trim().split("\n").at(-1) ?? "",
		body: match[2],
	}));

describe("design tokens", () => {
	it("loads the three variable families and nothing else", () => {
		const imports = [...read("src/layouts/Layout.astro").matchAll(/^import "(@fontsource[^"]+)";$/gm)]
			.map((match) => match[1])
			.sort();

		assert.deepEqual(imports, [
			"@fontsource-variable/jetbrains-mono",
			"@fontsource-variable/plus-jakarta-sans",
			"@fontsource-variable/space-grotesk",
		]);
	});

	it("ships no retired serif, not even for the social cards", () => {
		const pkg = JSON.parse(read("package.json")) as {
			dependencies: Record<string, string>;
			devDependencies: Record<string, string>;
		};

		assert.equal(pkg.dependencies["@fontsource/newsreader"], undefined);
		assert.equal(pkg.devDependencies["@fontsource/newsreader"], undefined);
		assert.ok(pkg.dependencies["@fontsource-variable/space-grotesk"]);
		assert.match(
			read("docs/og-image/card.html"),
			/@fontsource-variable\/space-grotesk\/files\/space-grotesk-latin-wght-normal\.woff2/,
			"the exported card must render in the display family, not a fallback",
		);
	});

	it("names no retired serif in the shipped source", () => {
		for (const file of SOURCES) {
			const source = read(file);
			assert.doesNotMatch(source, /Newsreader/, `${file} still names Newsreader`);
			assert.doesNotMatch(source, /--font-serif/, `${file} still uses the retired --font-serif token`);
		}
	});

	it("defines --font-display once and the core display rules read it", () => {
		const css = read("src/styles/global.css");

		assert.equal([...css.matchAll(/^\t--font-display:/gm)].length, 1);

		for (const selector of [".display", ".section-title", ".prose > h2"]) {
			const rule = rules(css).find((candidate) => candidate.selector === selector);
			assert.ok(rule, `${selector} is gone`);
			assert.match(rule.body, /font-family: var\(--font-display\)/, `${selector} lost the display family`);
		}

		const lede = rules(css).find((candidate) => candidate.selector === ".lede");
		assert.ok(lede, ".lede is gone");
		assert.match(
			lede.body,
			/font-family: var\(--font-sans\)/,
			"the lede is running text and must stay in the neutral family",
		);
	});

	it("keeps the warm neutrals out of the shipped source", () => {
		for (const file of [...SOURCES, "docs/og-image/card.html"]) {
			const source = read(file).toLowerCase();
			for (const hex of WARM_NEUTRALS) {
				assert.ok(!source.includes(hex), `${file} brings back the warm neutral ${hex}`);
			}
		}
	});

	it("keeps the accent hues untouched", () => {
		const css = read("src/styles/global.css");

		for (const pair of ACCENT_PAIRS) {
			assert.ok(css.includes(pair), `the accent pair changed: ${pair}`);
		}
	});

	it("keeps the paper halves in step with the head", () => {
		const tokens = read("src/lib/theme-colors.ts");
		const light = tokens.match(/PAPER_LIGHT = "(#[0-9a-f]{6})"/i)?.[1];
		const dark = tokens.match(/PAPER_DARK = "(#[0-9a-f]{6})"/i)?.[1];

		assert.ok(light && dark, "theme-colors.ts must export both paper hexes");
		assert.match(light, /^#(..)\1\1$/i, "the light paper must be a neutral grey");
		assert.match(dark, /^#(..)\1\1$/i, "the dark paper must be a neutral grey");
		assert.ok(
			read("src/styles/global.css").includes(
				"--color-paper: light-dark(var(--paper-light), var(--paper-dark));",
			),
			"the stylesheet must compose --color-paper from the two halves the head writes",
		);
	});

	it("asks for no italic the display family cannot draw", () => {
		for (const file of SOURCES) {
			assert.doesNotMatch(
				read(file),
				/font-style:\s*italic/,
				`${file} would be synthesized as an oblique`,
			);
		}
	});

	it("gives every rule on the display family a weight the family reads as display", () => {
		const thin: string[] = [];

		for (const file of SOURCES) {
			for (const rule of rules(read(file))) {
				if (
					rule.body.includes("font-family: var(--font-display)") &&
					/font-weight:\s*300\b/.test(rule.body)
				) {
					thin.push(`${file} -> ${rule.selector}`);
				}
			}
		}

		assert.deepEqual(
			thin,
			[],
			`these rules keep the retired serif's light 300 on a sans display family: ${thin.join(" | ")}`,
		);
	});
});
