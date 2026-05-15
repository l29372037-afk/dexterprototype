import { env } from '$env/dynamic/private';

function baseUrl() {
	return String(env.API_BASE_URL ?? '').replace(/\/+$/, '');
}

function bearerToken() {
	return String(env.API_BEARER_TOKEN ?? '');
}

/**
 * Error devuelto cuando la API responde con status no OK.
 */
export class ApiError extends Error {
	/**
	 * @param {string} message
	 * @param {number} status
	 * @param {unknown} body
	 */
	constructor(message, status, body) {
		super(message);
		this.name = 'ApiError';
		this.status = status;
		this.body = body;
	}
}

/**
 * Resuelve la URL absoluta contra API_BASE_URL.
 * @param {string} path - Ej. "/v1/ping" o "v1/ping"
 */
function resolveUrl(path) {
	const base = baseUrl();
	if (!base) {
		throw new Error('API_BASE_URL no está definida en el entorno');
	}
	const p = String(path).replace(/^\/+/, '');
	return `${base}/${p}`;
}

/**
 * Petición HTTP a la API con cabecera Authorization: Bearer.
 * Solo importar desde código de servidor (routes +page.server.js, hooks, actions, etc.).
 *
 * @param {string} path - Ruta relativa al origen configurado en API_BASE_URL
 * @param {RequestInit & { json?: unknown }} [init] - Opciones de fetch; si pasas `json`, se serializa y se fija Content-Type
 * @returns {Promise<unknown>} Cuerpo parseado como JSON si Content-Type es JSON; si no, string o null
 */
export async function apiRequest(path, init = {}) {
	const token = bearerToken();
	if (!token) {
		throw new Error('API_BEARER_TOKEN no está definida en el entorno');
	}

	const url = resolveUrl(path);
	const headers = new Headers(init.headers);

	if (!headers.has('Authorization')) {
		headers.set('Authorization', `Bearer ${token}`);
	}

	let body = init.body;
	const { json, ...rest } = init;
	if (json !== undefined) {
		headers.set('Content-Type', 'application/json');
		body = JSON.stringify(json);
	}

	const res = await fetch(url, {
		...rest,
		headers,
		body
	});

	const contentType = res.headers.get('content-type') ?? '';
	const raw = await res.text();

	/** @type {unknown} */
	let parsed = raw;
	if (raw && contentType.includes('application/json')) {
		try {
			parsed = JSON.parse(raw);
		} catch {
			parsed = raw;
		}
	} else if (!raw) {
		parsed = null;
	}

	if (!res.ok) {
		const msg =
			typeof parsed === 'object' && parsed !== null && 'message' in parsed
				? String(/** @type {{ message: unknown }} */ (parsed).message)
				: res.statusText;
		throw new ApiError(msg || `HTTP ${res.status}`, res.status, parsed);
	}

	return parsed;
}

/**
 * GET JSON
 * @param {string} path
 * @param {RequestInit} [init]
 */
export function apiGet(path, init) {
	return apiRequest(path, { ...init, method: 'GET' });
}

/**
 * POST JSON
 * @param {string} path
 * @param {unknown} [jsonBody]
 * @param {RequestInit} [init]
 */
export function apiPost(path, jsonBody, init) {
	return apiRequest(path, { ...init, method: 'POST', json: jsonBody });
}

/**
 * PATCH JSON
 * @param {string} path
 * @param {unknown} [jsonBody]
 * @param {RequestInit} [init]
 */
export function apiPatch(path, jsonBody, init) {
	return apiRequest(path, { ...init, method: 'PATCH', json: jsonBody });
}

/**
 * DELETE (sin cuerpo por defecto)
 * @param {string} path
 * @param {RequestInit} [init]
 */
export function apiDelete(path, init) {
	return apiRequest(path, { ...init, method: 'DELETE' });
}
