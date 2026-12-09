import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { describe, it } from "node:test";

import { CRITERIA } from "../src/data/home.ts";

const SKILL = readFileSync(".agents/skills/sketch-figures/SKILL.md", "utf8");
const SLUGS = readdirSync("docs/figures")
	.filter((file) => file.endsWith(".html"))
	.map((file) => file.replace(/\.html$/, ""))
	.sort();

const artboard = (slug: string) => readFileSync(`docs/figures/${slug}.html`, "utf8");

const SECOND_PERSON = /\b(tú|tu|tus|usted|ustedes)\b/i;
const IMPERSONAL = /hay que|se delega|nadie ha explorado/i;

function drawnCopy(html: string): string[] {
	const copy = [...html.matchAll(/text\(\s*[^,]+,\s*[^,]+,\s*"([^"]+)"/g)].map((match) => match[1]);
	for (const block of html.matchAll(/caption\(\s*[\d.]+,\s*\[([\s\S]*?)\]/g)) {
		for (const line of block[1].matchAll(/"([^"]+)"/g)) copy.push(line[1]);
	}
	for (const row of html.matchAll(/label:\s*"([^"]+)"/g)) copy.push(row[1]);
	return copy;
}

function captions(html: string): string[] {
	return [...html.matchAll(/caption\(\s*[\d.]+,\s*\[([\s\S]*?)\]/g)]
		.flatMap((block) => [...block[1].matchAll(/"([^"]+)"/g)].map((line) => line[1]));
}

describe("sketch figure copy", () => {
	it("speaks in the first person on every label and caption", () => {
		for (const slug of SLUGS) {
			for (const line of drawnCopy(artboard(slug))) {
				assert.doesNotMatch(line, SECOND_PERSON, `${slug} addresses the reader: "${line}"`);
				assert.doesNotMatch(line, IMPERSONAL, `${slug} states an impersonal rule: "${line}"`);
			}
		}
	});

	it("describes each figure in the accessible name without second person", () => {
		for (const slug of SLUGS) {
			const label = artboard(slug).match(/aria-label="([^"]*)"/)?.[1] ?? "";
			assert.ok(label.length > 0, `${slug} has no aria-label`);
			assert.doesNotMatch(label, SECOND_PERSON, `${slug} addresses the reader: "${label}"`);
		}
	});

	it("quotes in the skill the caption each artboard draws", () => {
		for (const slug of SLUGS) {
			const drawn = captions(artboard(slug));
			assert.ok(drawn.length > 0, `${slug} draws no caption`);
			assert.ok(SKILL.includes(`\`${slug}\``), `${slug} is missing from the skill`);
			for (const line of drawn) {
				assert.ok(SKILL.includes(line), `${slug} draws a caption the skill never quotes: "${line}"`);
			}
		}
	});

	it("quotes no caption that no artboard draws", () => {
		const drawn = new Set(SLUGS.flatMap((slug) => captions(artboard(slug))));
		for (const [, quoted] of SKILL.matchAll(/«([^»]+)»/g)) {
			assert.ok(drawn.has(quoted), `the skill quotes a caption no artboard draws: «${quoted}»`);
		}
	});

	it("keeps the funnel alt on every label its artboard draws", () => {
		const labels = [...artboard("embudo-experimentos").matchAll(/label:\s*"([^"]+)"/g)].map(
			(match) => match[1],
		);
		const alt = CRITERIA.find((stage) => stage.figure?.src.includes("embudo"))?.figure?.alt ?? "";
		assert.ok(labels.length > 0, "the funnel artboard draws no rows");
		for (const label of labels) {
			assert.ok(alt.includes(label), `the alt never names the drawn label "${label}"`);
		}
	});
});
