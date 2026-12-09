#!/usr/bin/env node
/**
 * Exports the sketch figures in `docs/figures/` to `public/figures/*.webp`.
 *
 * The artboards draw themselves; this script only proves the drawing and moves
 * it out. For every artboard it checks the canvas size, that the mono face is
 * really applied, that no colour escapes the declared palette, that the accent
 * appears and that the figure has a caption. Then it captures the canvas at 2x
 * and re-encodes it to webp inside the page, because Playwright writes PNG only.
 *
 * Usage: pnpm figures
 *        node scripts/sketch-figures.mjs --only embudo-experimentos
 *        PW_CHROME=/path/to/chrome node scripts/sketch-figures.mjs
 */

import { createServer } from "node:http";
import { existsSync } from "node:fs";
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { extname, dirname, join, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { chromium } from "playwright-core";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "..");
const SOURCE = join(ROOT, "docs/figures");
const OUT = join(ROOT, "public/figures");

const SCALE = 2;
const QUALITY = 0.92;

const CHROME_CANDIDATES = [
	process.env.PW_CHROME,
	process.env.CHROME_PATH,
	"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
	"/Applications/Chromium.app/Contents/MacOS/Chromium",
	"/usr/bin/google-chrome",
	"/usr/bin/chromium",
	"/usr/bin/chromium-browser",
].filter(Boolean);

const MIME = {
	".html": "text/html; charset=utf-8",
	".css": "text/css; charset=utf-8",
	".js": "text/javascript; charset=utf-8",
	".svg": "image/svg+xml",
	".woff2": "font/woff2",
	".woff": "font/woff",
};

const args = process.argv.slice(2);
const onlyIndex = args.indexOf("--only");
const only = onlyIndex === -1 ? null : args[onlyIndex + 1];

const chrome = CHROME_CANDIDATES.find((candidate) => existsSync(candidate));
if (!chrome) {
	console.error("No Chrome/Chromium found. Install one or set PW_CHROME.");
	process.exit(1);
}

/* The page loads its woff2 from node_modules by relative path, so the export is
   served from the repo root instead of opened over file://. */
function serve() {
	const server = createServer(async (request, response) => {
		const url = new URL(request.url ?? "/", "http://localhost");
		const relative = normalize(decodeURIComponent(url.pathname)).replace(
			/^(\.\.[/\\])+/,
			"",
		);
		const file = join(ROOT, relative);
		try {
			const body = await readFile(file);
			response.writeHead(200, {
				"content-type": MIME[extname(file)] ?? "application/octet-stream",
			});
			response.end(body);
		} catch {
			response.writeHead(404).end("not found");
		}
	});
	return new Promise((done) => {
		server.listen(0, "127.0.0.1", () =>
			done({ server, port: server.address().port }),
		);
	});
}

function pngSize(buffer) {
	if (buffer.toString("ascii", 1, 4) !== "PNG") throw new Error("expected a PNG");
	return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
}

function webpSize(buffer) {
	if (buffer.toString("ascii", 0, 4) !== "RIFF" || buffer.toString("ascii", 8, 12) !== "WEBP") {
		throw new Error(
			`the bytes are not webp: ${buffer.toString("ascii", 0, 4)}/${buffer.toString("ascii", 8, 12)}`,
		);
	}
	const declared = buffer.readUInt32LE(4) + 8;
	if (declared !== buffer.length) {
		throw new Error(`the RIFF size says ${declared} bytes for ${buffer.length}`);
	}
	const chunk = buffer.toString("ascii", 12, 16);
	if (chunk === "VP8 ") {
		return {
			chunk,
			width: buffer.readUInt16LE(26) & 0x3fff,
			height: buffer.readUInt16LE(28) & 0x3fff,
		};
	}
	if (chunk === "VP8L") {
		const bits = buffer.readUInt32LE(21);
		return {
			chunk,
			width: (bits & 0x3fff) + 1,
			height: ((bits >> 14) & 0x3fff) + 1,
		};
	}
	if (chunk === "VP8X") {
		return {
			chunk,
			width: buffer.readUIntLE(24, 3) + 1,
			height: buffer.readUIntLE(27, 3) + 1,
		};
	}
	throw new Error(`unknown webp chunk "${chunk}"`);
}

/**
 * Runs in the artboard. Everything here is a refusal, not a measurement: the
 * export must not publish a figure whose canvas drifted, whose text fell back to
 * a system face, or whose colour escaped the palette the file declares.
 */
async function audit() {
	await document.fonts.ready;
	await new Promise((done) =>
		requestAnimationFrame(() => requestAnimationFrame(done)),
	);

	const problems = [];
	const figure = window.__figure;
	if (!figure) problems.push("window.__figure is missing");
	if (!window.__figureReady) problems.push("window.__figureReady is missing");

	const canvas = document.getElementById("canvas");
	if (!canvas) return { problems: [...problems, "#canvas is missing"] };

	const svg = canvas.querySelector("svg");
	if (!svg) problems.push("#canvas has no svg");

	const pathCount = svg ? svg.querySelectorAll("path").length : 0;
	if (pathCount < 8) problems.push(`only ${pathCount} strokes were drawn`);

	const texts = [...svg.querySelectorAll("text")];
	const captions = texts.filter((node) => node.dataset.role === "caption");
	if (!captions.length) problems.push("the figure has no caption");
	if (texts.length < 3) problems.push(`only ${texts.length} labels were drawn`);

	const declared = Object.values(figure?.palette ?? {}).map((value) =>
		value.toLowerCase(),
	);
	const used = new Set();
	for (const element of svg.querySelectorAll("*")) {
		for (const name of ["fill", "stroke"]) {
			const value = element.getAttribute(name);
			if (value && value !== "none") used.add(value.toLowerCase());
		}
	}
	for (const value of used) {
		if (!declared.includes(value)) {
			problems.push(`colour ${value} is not in the declared palette`);
		}
	}
	const accent = figure?.palette?.ACCENT ?? "";
	const strokes = [...svg.querySelectorAll("path, text")].filter((element) =>
		["fill", "stroke"].some(
			(name) =>
				(element.getAttribute(name) ?? "").toLowerCase() === accent.toLowerCase(),
		),
	);
	if (!strokes.length) problems.push("the terracotta accent is missing");

	// The face is the witness: document.fonts.check is false when the woff2 never
	// arrived, and equal advances prove the fallback did not silently take over.
	const face = document.fonts.check('13px "SketchMono"');
	const probe = document.createElement("span");
	probe.style.cssText =
		'position:absolute;visibility:hidden;white-space:pre;letter-spacing:0;font:13px/1 "SketchMono", monospace';
	document.body.append(probe);
	probe.textContent = "mmmmm";
	const wide = probe.getBoundingClientRect().width;
	probe.textContent = "iiiii";
	const narrow = probe.getBoundingClientRect().width;
	probe.remove();
	if (!face) problems.push('the "SketchMono" face did not load');
	if (Math.abs(wide - narrow) > 0.5) {
		problems.push(`the labels are not monospaced: m=${wide} i=${narrow}`);
	}

	const box = canvas.getBoundingClientRect();
	if (box.width !== figure?.width || box.height !== figure?.height) {
		problems.push(
			`the canvas is ${box.width}x${box.height}, expected ${figure?.width}x${figure?.height}`,
		);
	}
	if (svg && (svg.getAttribute("width") !== "640" || svg.getAttribute("height") !== "430")) {
		problems.push(
			`the svg is ${svg.getAttribute("width")}x${svg.getAttribute("height")}`,
		);
	}

	return {
		problems,
		paths: pathCount,
		labels: texts.length,
		accents: strokes.length,
		caption: captions.map((node) => node.textContent).join(" "),
		seed: figure?.seed,
		drawing: svg?.innerHTML ?? "",
		palette: figure?.palette,
		size: { width: box.width, height: box.height },
	};
}

/** Re-encodes the captured PNG as webp on a canvas: Playwright writes PNG only. */
async function encodeWebp(page, png) {
	return page.evaluate(
		async ([data, quality]) => {
			const image = new Image();
			image.src = `data:image/png;base64,${data}`;
			await image.decode();
			const canvas = document.createElement("canvas");
			canvas.width = image.naturalWidth;
			canvas.height = image.naturalHeight;
			canvas.getContext("2d").drawImage(image, 0, 0);
			const url = canvas.toDataURL("image/webp", quality);
			if (!url.startsWith("data:image/webp")) {
				throw new Error(`the encoder returned ${url.slice(0, 24)}`);
			}
			return url.slice(url.indexOf(",") + 1);
		},
		[png.toString("base64"), QUALITY],
	);
}

const artboards = (await readdir(SOURCE))
	.filter((file) => file.endsWith(".html"))
	.map((file) => file.replace(/\.html$/, ""))
	.sort();
const selected = artboards.filter((slug) => !only || slug.includes(only));

if (!artboards.length) {
	console.error(`no artboards in ${SOURCE}`);
	process.exit(1);
}
if (!selected.length) {
	console.error(`--only ${only} matched no artboard`);
	process.exit(1);
}

const { server, port } = await serve();
const base = `http://127.0.0.1:${port}/`;
await mkdir(OUT, { recursive: true });

const browser = await chromium.launch({
	executablePath: chrome,
	args: ["--disable-lcd-text", "--run-all-compositor-stages-before-draw"],
});

let exported = 0;

// The artboards ask for no icon; a missing favicon is the browser talking.
const isNoise = (message) => message.location().url.endsWith("/favicon.ico");

try {
	for (const slug of selected) {
		const context = await browser.newContext({
			viewport: { width: 640, height: 430 },
			deviceScaleFactor: SCALE,
			colorScheme: "light",
			reducedMotion: "reduce",
		});
		const page = await context.newPage();
		const errors = [];
		page.on("pageerror", (error) => errors.push(error.message));
		page.on("console", (message) => {
			if (message.type() === "error" && !isNoise(message)) {
				errors.push(message.text());
			}
		});

		const load = async () => {
			await page.goto(`${base}docs/figures/${slug}.html`, { waitUntil: "load" });
			await page.waitForFunction(() => window.__figureReady === true);
			const report = await page.evaluate(audit);
			if (errors.length) report.problems.push(`console: ${errors.join(" | ")}`);
			if (report.problems.length) {
				throw new Error(`${slug}:\n  - ${report.problems.join("\n  - ")}`);
			}
			const png = await page
				.locator("#canvas")
				.screenshot({ type: "png" });
			return { report, png };
		};

		try {
			const first = await load();
			// Same seed, second render: a re-export has to repaint the same wobble,
			// not a fresh one. Comparing the pixels is the proof, the drawing
			// string says where to look when it breaks.
			const again = await load();
			if (!first.png.equals(again.png)) {
				throw new Error(
					`${slug}: a second render drew different pixels (${first.png.length} vs ${again.png.length} bytes)`,
				);
			}
			if (first.report.drawing !== again.report.drawing) {
				throw new Error(`${slug}: a second render drew different geometry`);
			}

			const size = pngSize(first.png);
			if (
				size.width !== first.report.size.width * SCALE ||
				size.height !== first.report.size.height * SCALE
			) {
				throw new Error(
					`${slug}: the capture is ${size.width}x${size.height}, expected ${first.report.size.width * SCALE}x${first.report.size.height * SCALE}`,
				);
			}

			const base64 = await encodeWebp(page, first.png);
			const webp = Buffer.from(base64, "base64");
			const encoded = webpSize(webp);
			if (encoded.width !== size.width || encoded.height !== size.height) {
				throw new Error(
					`${slug}: the webp is ${encoded.width}x${encoded.height}, the capture ${size.width}x${size.height}`,
				);
			}
			const file = join(OUT, `${slug}.webp`);
			await writeFile(file, webp);
			exported += 1;

			console.log(
				`${slug}.webp ${encoded.width}x${encoded.height} (${encoded.chunk}) ` +
					`${(webp.length / 1024).toFixed(0)} KB · seed 0x${first.report.seed.toString(16)} · ` +
					`${first.report.paths} trazos, ${first.report.labels} etiquetas, ${first.report.accents} marcas en terracota · ` +
					`RIFF/WEBP ok`,
			);
			console.log(`  pie: ${first.report.caption}`);
			console.log(`  → public/figures/${slug}.webp`);
		} catch (error) {
			console.error(`FAIL ${error.message}`);
		} finally {
			await context.close();
		}
	}
} finally {
	await browser.close();
	server.close();
}

console.log(`\n${exported}/${selected.length} figuras exportadas`);
process.exit(exported === selected.length ? 0 : 1);
