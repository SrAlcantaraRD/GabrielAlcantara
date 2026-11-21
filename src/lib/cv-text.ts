/**
 * Both CVs as plain text, for their "Copiar CV" buttons.
 *
 * Every document is built from the same data that renders its page — positions,
 * stack, education and links for `/cv/`, the curated stages of `cv-rrhh.ts` for
 * `/cv-rrhh/` — so the clipboard cannot drift from the page. The two text
 * versions share this module because they share the same shape.
 */
import {
	COMPANIES,
	CV_LEDE,
	CV_SPECIALTIES,
	EDUCATION,
	POSITION_VIEWS,
	STACK_GROUPS,
	YEAR_LABEL,
} from "../data/cv.ts";
import {
	HR_EDUCATION,
	HR_LANGUAGES,
	HR_PROFILE,
	HR_PROJECTS,
	HR_SKILLS,
	HR_STAGES,
} from "../data/cv-rrhh.ts";
import { PROJECT_CASES } from "../data/projects.ts";
import { SITE } from "../data/site.ts";
import { durationLabel, spanLabel } from "./period.ts";

const contactLine = `${SITE.email} · ${SITE.location}`;
const socialLine = SITE.socials
	.map((social) => social.href.replace("https://", ""))
	.join(" · ");
const links = (extraPaths: string[] = []) => [
	`- ${SITE.url}`,
	`- ${SITE.url}/cv/ (versión técnica)`,
	`- ${SITE.url}/cv-rrhh/ (versión para selección)`,
	...extraPaths.map((path) => `- ${SITE.url}${path}`),
	...SITE.socials.map((social) => `- ${social.href}`),
	`- ${SITE.email}`,
];

export function technicalCvText(): string {
	const positions = [...POSITION_VIEWS].sort(
		(a, b) => b.startMonth - a.startMonth,
	);

	const lines: string[] = [
		SITE.name,
		"Arquitecto de software · Software Engineer",
		contactLine,
		socialLine,
		`Trayectoria: ${YEAR_LABEL} · ${positions.length} puestos en ${COMPANIES.length} empresas`,
		"",
		"PERFIL",
		CV_LEDE,
		"",
		"ESPECIALIDADES",
		CV_SPECIALTIES.join(", "),
		"",
		"EXPERIENCIA PROFESIONAL",
	];

	for (const position of positions) {
		const place = [position.place, position.mode].filter(Boolean).join(" · ");
		lines.push(
			`${position.title} · ${position.company}`,
			`${spanLabel(position.startMonth, position.endMonth)} · ${durationLabel(position.months)}${place ? ` · ${place}` : ""}`,
			position.summary,
			...position.achievements.map((achievement) => `- ${achievement}`),
		);
		if (position.stack.length > 0) {
			lines.push(`Tecnologías: ${position.stack.join(", ")}`);
		}
		lines.push("");
	}

	lines.push("PROYECTOS DESTACADOS");
	for (const project of PROJECT_CASES.slice(0, 4)) {
		lines.push(
			`${project.name} · ${project.company}`,
			project.problem,
			`Decisión técnica: ${project.decision}`,
			"",
		);
	}

	lines.push("COMPETENCIAS TÉCNICAS");
	for (const group of STACK_GROUPS) {
		lines.push(`${group.label}: ${group.items.join(", ")}`);
	}

	lines.push("", "FORMACIÓN Y CERTIFICACIONES");
	for (const item of EDUCATION) {
		lines.push(`${item.year} · ${item.title} — ${item.org}`);
	}

	lines.push(
		"",
		"IDIOMAS",
		"Español: nativo",
		"Inglés: profesional · documentación y comunicación técnica con fabricantes",
		"",
		"ENLACES",
		...links(["/experience/", "/projects/"]),
		"",
	);

	return lines.join("\n");
}

export function hrCvText(): string {
	const lines: string[] = [
		SITE.name,
		"Ingeniero de software · Arquitecto de soluciones",
		contactLine,
		socialLine,
		`Trayectoria: ${YEAR_LABEL}`,
		"",
		"PERFIL",
		HR_PROFILE,
		"",
		"EXPERIENCIA PROFESIONAL",
	];

	for (const stage of HR_STAGES) {
		lines.push(
			`${stage.company} · ${stage.period}`,
			stage.role,
			stage.place,
			stage.summary,
			...stage.bullets.map((bullet) => `- ${bullet}`),
			`Tecnologías: ${stage.stack}`,
			"",
		);
	}

	lines.push("PROYECTOS SELECCIONADOS");
	for (const project of HR_PROJECTS) {
		lines.push(`${project.name} · ${project.company}`, project.summary, "");
	}

	lines.push("COMPETENCIAS TÉCNICAS");
	for (const group of HR_SKILLS) {
		lines.push(`${group.label}: ${group.items}`);
	}

	lines.push("", "FORMACIÓN Y CERTIFICACIONES");
	for (const item of HR_EDUCATION) {
		lines.push(`${item.year} · ${item.title} — ${item.org}`);
	}

	lines.push(
		"",
		"IDIOMAS",
		...HR_LANGUAGES.map((language) => `${language.label}: ${language.level}`),
		"",
		`Disponibilidad: ${SITE.availability} · ${SITE.location}`,
		"",
		"ENLACES",
		...links(),
		"",
	);

	return lines.join("\n");
}
