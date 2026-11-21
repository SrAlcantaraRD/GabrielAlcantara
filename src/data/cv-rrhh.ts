/**
 * The recruiter-facing CV ("versión para selección").
 *
 * Same facts as `cv.ts`, written for a first filter instead of for an engineer:
 * fewer architecture terms, one dense block per company and the outcome of each
 * role. Company names and dates are read from `cv.ts`, so the two CVs cannot
 * disagree about when someone worked where; only the prose is curated here.
 */
import { COMPANIES, EDUCATION, POSITION_VIEWS } from "./cv.ts";
import { spanLabel } from "../lib/period.ts";

export interface HrStage {
	company: string;
	period: string;
	role: string;
	place: string;
	summary: string;
	bullets: string[];
	stack: string;
}

export interface HrProject {
	name: string;
	company: string;
	summary: string;
}

export interface HrSkillGroup {
	label: string;
	items: string;
}

type HrStageSeed = Omit<HrStage, "company" | "period"> & { companyId: string };

const STAGE_SEEDS: HrStageSeed[] = [
	{
		companyId: "pachanga",
		role: "Arquitecto y desarrollador · producto propio",
		place: "Barcelona · remoto",
		summary:
			"Producto propio para organizar partidos de fútbol amateur, de principio a fin.",
		bullets: [
			"App móvil en React Native y Expo con arquitectura hexagonal sobre DDD.",
			"Web en Ghost con tres idiomas y enlaces universales, con vuelta a la tienda para quien no tiene la app.",
			"Despliegue propio con Docker, Traefik y Dokploy; publicada en App Store y Play Store.",
		],
		stack: "React Native, Expo, TypeScript, Supabase, Drizzle, Ghost, Docker",
	},
	{
		companyId: "quabu",
		role: "Arquitecto de soluciones de software",
		place: "Vilanova i la Geltrú · híbrido",
		summary:
			"Arquitectura de varios productos en paralelo: inventario de vino con RFID, addons de Atlassian y automatización de almacenes con robótica.",
		bullets: [
			"Diseñé el sistema distribuido que coordina robots, PLC, LEDs, picking y cámaras en almacenes automatizados.",
			"Separé el sistema en microservicios por familia de dispositivo, con adaptadores según modelo, versión y protocolo.",
			"Definí el modelo de dominio con DDD y TDD para absorber las reglas y los mapas distintos de cada almacén.",
			"Interfaz en tiempo real por WebSocket con permisos por rol, sobre Docker en cloud y CI/CD.",
			"Documentación y comunicación técnica en inglés con fabricantes chinos.",
		],
		stack: "TypeScript, Node.js, WebSocket, DDD, TDD, RBAC, Docker, CI/CD",
	},
	{
		companyId: "basetis",
		role: "De desarrollador web a Senior Technical Team Lead",
		place: "Barcelona",
		summary:
			"Consultoría, sector público y producto; liderazgo técnico del equipo de LoveISDIN.",
		bullets: [
			"Lideré técnicamente LoveISDIN: PRDs y análisis de viabilidad con negocio, revisión de PRs y mentoría del equipo.",
			"Asumí los componentes más críticos sobre AWS, Node.js, Next.js y React, con seguridad, rendimiento y escalabilidad como requisito.",
			"Desarrollé MSyupply con AngularJS, Redux y Mulesoft, además de gestión de equipo y trato directo con cliente.",
			"Mantenimiento y evolución de aplicaciones sobre Amazon EC2 (EMA) y desarrollo Siebel con Oracle PL/SQL para ACA CSV.",
			"Web y app para la Generalitat (ShelterGencat) con React, React Native y Jenkins.",
		],
		stack:
			"AWS, Node.js, Next.js, React, React Native, MySQL, Redis, AngularJS, Mulesoft, Oracle PL/SQL, Siebel, Jenkins",
	},
	{
		companyId: "acd",
		role: "De desarrollador júnior a Product Owner y desarrollador",
		place: "Igualada · Barcelona",
		summary:
			"Producto de auditoría contable: importador de datos, auditor, gráficas y soluciones web.",
		bullets: [
			"Mantuve y evolucioné el importador de ACDAuditor: ficheros de más de 1 GB tratados por memoria y punteros en C++.",
			"Desarrollé ACDConcursalWeb, ACDCircularizacionWeb y la web comercial del producto.",
			"Asumí el rol de product owner en la entrega para el Instituto de Gestão de Fundos de Angola.",
			"Consultas SQL de la implantación de Fazenda do São Paulo y migración del auditor de Delphi a Velneo.",
		],
		stack: "C++, SQL, Delphi, Velneo, AngularJS, jQuery",
	},
];

function stageMeta(companyId: string) {
	const company = COMPANIES.find((item) => item.id === companyId);
	const positions = POSITION_VIEWS.filter(
		(position) => position.companyId === companyId,
	);
	if (!company || positions.length === 0) {
		throw new Error(`cv-rrhh: no positions for company "${companyId}"`);
	}
	return {
		company: company.name,
		period: spanLabel(
			Math.min(...positions.map((position) => position.startMonth)),
			Math.max(...positions.map((position) => position.endMonth)),
		),
	};
}

export const HR_STAGES: HrStage[] = STAGE_SEEDS.map(
	({ companyId, ...stage }) => ({ ...stage, ...stageMeta(companyId) }),
);

export const HR_PROFILE =
	"Ingeniero de software y arquitecto de soluciones con quince años de experiencia en producto propio, consultoría y sector público. En los últimos años he diseñado sistemas que conectan el software con la operación de un almacén: robots, PLC, LEDs, picking y cámaras. Combino la decisión técnica con el desarrollo, la revisión de código y la mentoría del equipo.";

export const HR_PROJECTS: HrProject[] = [
	{
		name: "Nakire TPS",
		company: "Quabu Solutions",
		summary:
			"Coordinación de personas, software y dispositivos industriales en almacenes automatizados. Core de agentes que ordena, prioriza y reparte tareas, con un servicio por familia de dispositivo.",
	},
	{
		name: "Bodega Digital",
		company: "Quabu Solutions",
		summary:
			"Inventario de vino con RFID y visión por computadora para bodegas con miles de referencias parecidas y crianzas de hasta quince años.",
	},
	{
		name: "Pachanga Community",
		company: "Producto propio",
		summary:
			"App móvil y web para organizar partidos de fútbol amateur, publicada en App Store y Play Store.",
	},
];

export const HR_SKILLS: HrSkillGroup[] = [
	{
		label: "Lenguajes y frameworks",
		items:
			"TypeScript, JavaScript, Node.js, React, React Native, Next.js, AngularJS",
	},
	{
		label: "Datos",
		items: "PostgreSQL, MySQL, Oracle PL/SQL, MongoDB, Redis, Kafka",
	},
	{
		label: "Infraestructura y entrega",
		items: "AWS, Docker, Kubernetes, CI/CD, Jenkins, VPN",
	},
	{
		label: "Prácticas",
		items:
			"DDD, TDD, BDD, arquitectura hexagonal, revisión de código, mentoría",
	},
	{
		label: "Integraciones",
		items: "WebSocket, Mulesoft, Siebel CRM, RFID, visión por computadora",
	},
];

const HR_EDUCATION_TITLES = new Set([
	"Grado en Ing. Informática",
	"Desarrollo Agéntico",
	"Desarrollo Seguro",
	"ISTQB® Certified Tester, Foundation Level",
	"ITIL Foundation certificate in IT Service Management",
]);

export const HR_EDUCATION = EDUCATION.filter((item) =>
	HR_EDUCATION_TITLES.has(item.title),
);

export const HR_LANGUAGES = [
	{ label: "Español", level: "Nativo" },
	{
		label: "Inglés",
		level: "Profesional · documentación y comunicación técnica",
	},
];
