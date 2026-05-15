import { writable, derived, get } from 'svelte/store';
import { sipStateToDialerLine, sipStateToDialerSession } from './dialerStatus.js';

/**
 * @typedef {import('./sipClient.browser.js').SipState} SipState
 * @typedef {{ id: string, time: string, state: string, detail?: string }} LogEntry
 */

const MAX_LOG = 200;

/** @type {import('svelte/store').Writable<SipState>} */
export const sipState = writable('idle');

/** @type {import('svelte/store').Writable<string | undefined>} */
export const sipDetail = writable(undefined);

/** @type {import('svelte/store').Writable<LogEntry[]>} */
export const callLogEntries = writable([]);

export const dialerLineStatus = derived(
	[sipState, sipDetail],
	([$s, $d]) => sipStateToDialerLine($s, $d)
);

export const dialerSessionStatus = derived(
	sipState,
	($s) => sipStateToDialerSession($s)
);

/** @type {typeof import('./sipClient.browser.js') | null} */
let sipClient = null;

let started = false;

/**
 * @param {SipState} state
 * @param {string | undefined} detail
 */
function onState(state, detail) {
	sipState.set(state);
	sipDetail.set(detail);

	const time = new Date().toLocaleTimeString(undefined, {
		hour12: false,
		hour: '2-digit',
		minute: '2-digit',
		second: '2-digit'
	});
	const id =
		typeof crypto !== 'undefined' && 'randomUUID' in crypto
			? crypto.randomUUID()
			: `${Date.now()}-${Math.random().toString(36).slice(2)}`;

	/** @type {LogEntry} */
	const entry = { id, time, state, ...(detail ? { detail } : {}) };

	callLogEntries.update((prev) => [entry, ...prev].slice(0, MAX_LOG));

	if (import.meta.env.DEV) {
		console.log('[SIP]', state, detail ?? '');
	}
}

/**
 * Arranca el cliente SIP si no está ya arrancado.
 * Seguro para llamar varias veces; solo la primera tiene efecto.
 */
export async function ensureStarted() {
	if (typeof window === 'undefined') return;
	if (started) return;
	started = true;

	const mod = await import('./sipClient.browser.js');
	sipClient = mod;
	mod.start({ onState });
}

/**
 * Adjunta un <audio> para recibir audio remoto.
 * La página VOIP lo llama al montarse.
 * @param {HTMLAudioElement} el
 */
export function attachAudioElement(el) {
	sipClient?.setAudioElement(el);
}

/**
 * Desadjunta el <audio> sin cerrar el UA.
 * La página VOIP lo llama al desmontarse.
 */
export function detachAudioElement() {
	sipClient?.setAudioElement(null);
}

/**
 * Inicia una llamada saliente.
 * @param {string} destination
 */
export function call(destination) {
	sipClient?.call(destination);
}

/** Cuelga la llamada activa. */
export function hangup() {
	sipClient?.hangup();
}

/** Limpia el log de eventos en vivo. */
export function clearLog() {
	callLogEntries.set([]);
}

/**
 * Apaga completamente el cliente SIP (logout / cierre explícito).
 */
export function shutdown() {
	sipClient?.stop();
	sipClient = null;
	started = false;
	sipState.set('idle');
	sipDetail.set(undefined);
}
