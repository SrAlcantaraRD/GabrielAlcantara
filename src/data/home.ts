/**
 * Content for the editorial blocks on the home: what he brings to a team, the
 * tools he reaches for, the numbered disciplines and the working criteria.
 *
 * Every claim comes from `cv.ts` or `site.ts`; when a line names a project,
 * that project is in `cv.ts`. The criteria reuse the same `PRINCIPLES` the
 * about page lists, so the two pages cannot disagree.
 */
import { PRINCIPLES } from "./site.ts";

export interface ColumnGroup {
	label: string;
	items: string[];
}

export const CONTRIBUTIONS: ColumnGroup[] = [
	{
		label: "Arquitectura y dominio",
		items: [
			"Sistemas distribuidos: un servicio por familia de dispositivo",
			"DDD para reglas que cambian por almacén",
			"Eventos en vez de llamadas: tareas que se reparten solas",
			"Hexagonal con dominio puro en TypeScript y Zod",
			"Límites de servicio que aguantan el siguiente almacén",
			"Migrar sin reescribir: Delphi a Velneo, AngularJS a React",
			"Viabilidad antes de prometer fechas",
			"Revisión de los componentes críticos",
		],
	},
	{
		label: "Backend, datos e integración",
		items: [
			"APIs en Node.js, TypeScript y ElysiaJS",
			"Modelo y migraciones en PostgreSQL",
			"Redis para estado y caché",
			"Kafka para eventos y WebSocket para la UI en vivo",
			"Integración con PLC, RFID y cámaras",
			"Adaptadores por modelo, versión y protocolo",
			"TDD y QA gates sobre hardware real",
			"CSV de más de 1 GB leídos por memoria",
		],
	},
	{
		label: "Equipo y entrega",
		items: [
			"Liderazgo también en la baja del TechLead",
			"PRs revisados con el porqué, no solo el cambio",
			"PRDs escritos con negocio, no para negocio",
			"Análisis funcional y cliente directo en MSyupply",
			"Documentación en inglés con fabricantes chinos",
			"Spikes cuando la decisión no está madura",
			"Equipo y planificación con Jira y Jenkins",
			"Revisión de decisiones, no solo de código",
		],
	},
];

export const TOOLKIT: ColumnGroup[] = [
	{
		label: "Lenguajes y frontend",
		items: [
			"TypeScript",
			"JavaScript",
			"React",
			"React Native",
			"Next.js",
			"Expo",
			"AngularJS",
			"Sass",
		],
	},
	{
		label: "Backend y datos",
		items: [
			"Node.js",
			"Symfony",
			"ElysiaJS",
			"PostgreSQL",
			"MySQL",
			"Oracle PL/SQL",
			"MongoDB",
			"Redis",
			"Kafka",
		],
	},
	{
		label: "Infraestructura y herramientas",
		items: [
			"AWS",
			"Docker",
			"Kubernetes",
			"Jenkins",
			"CI/CD",
			"Mulesoft",
			"Siebel CRM",
			"Velneo",
			"Delphi",
		],
	},
];

const CRITERIA_BODIES = [
	"Antes de abrir el editor pregunto cómo se hace hoy el trabajo: quien lo hace describe el requisito mejor que el ticket.",
	"Propongo más de un camino y explico qué gana y qué cuesta cada uno. Decidir es elegir un compromiso, no encontrar la opción perfecta.",
	"Cada decisión queda con su alternativa descartada, para discutir el contexto dentro de un año y no la memoria.",
	"Las pruebas corren contra la carretilla, el PLC y el lector RFID de verdad: un mock no dice si el almacén aguanta el turno.",
];

export const CRITERIA = PRINCIPLES.map((title, index) => ({
	title,
	body: CRITERIA_BODIES[index],
}));

export const DISCIPLINES_TITLE =
	"Me interesa la arquitectura cuando se hace cargo de lo que pasa después.";

export const DISCIPLINES_LEDE =
	"La arquitectura no es una etapa entre el requisito y el despliegue: decide qué ocurre cuando el sistema crece, el equipo cambia o la carretilla se queda sin batería.";

export const DISCIPLINES: { title: string; body: string }[] = [
	{
		title: "Investigación y requisitos",
		body: "Entender cómo se trabaja hoy —quién lo hace, con qué— antes de proponer una pantalla.",
	},
	{
		title: "Arquitectura y dominio",
		body: "Dónde acaba un dominio y empieza el siguiente, y qué contrato hay entre los dos.",
	},
	{
		title: "Backend y datos",
		body: "Modelo y consistencia primero; el rendimiento se mide con la carretilla en marcha.",
	},
	{
		title: "Integración y automatización",
		body: "Software, operadores y hardware en el mismo flujo, con trazabilidad de cada tarea.",
	},
	{
		title: "Liderazgo técnico",
		body: "Dejar criterio en el equipo: que decidan sin mí y lo puedan explicar.",
	},
];
