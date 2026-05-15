import { SIP_CONFIG } from './sipConfig.js';
import { redactSensitive } from './redact.js';

/** @typedef {'idle'|'connecting'|'connected'|'registered'|'reg_failed'|'calling'|'accepted'|'confirmed'|'ended'|'failed'|'disconnected'} SipState */

/** @type {import('jssip').UA | null} */
let ua = null;

/** @type {import('jssip/lib/RTCSession').RTCSession | null} */
let currentSession = null;

/** @type {((state: SipState, detail?: string) => void) | null} */
let stateCallback = null;

/** @type {HTMLAudioElement | null} */
let remoteAudioEl = null;

let generation = 0;
let starting = false;

/**
 * @param {SipState} state
 * @param {string} [detail]
 */
function emit(state, detail) {
	if (stateCallback) {
		stateCallback(state, detail ? redactSensitive(detail) : undefined);
	}
}

function restoreRegisteredState() {
	setTimeout(() => {
		if (ua && ua.isRegistered() && !currentSession) {
			emit('registered');
		}
	}, 1500);
}

/**
 * @param {import('jssip/lib/RTCSession').RTCSession} session
 */
function bindSession(session) {
	currentSession = session;

	session.on('accepted', () => emit('accepted'));
	session.on('confirmed', () => emit('confirmed'));
	session.on('ended', () => {
		currentSession = null;
		emit('ended');
		restoreRegisteredState();
	});
	session.on('failed', (/** @type {{ cause?: string }} */ e) => {
		currentSession = null;
		emit('failed', e?.cause ?? 'unknown');
		restoreRegisteredState();
	});

	session.on('peerconnection', (/** @type {{ peerconnection: RTCPeerConnection }} */ data) => {
		data.peerconnection.addEventListener('track', (ev) => {
			const [stream] = ev.streams;
			if (remoteAudioEl && stream) {
				remoteAudioEl.srcObject = stream;
				remoteAudioEl.play().catch(() => {});
			}
		});
	});
}

/**
 * Permite reenganchar o soltar el elemento <audio> sin tocar el UA.
 * @param {HTMLAudioElement | null} el
 */
export function setAudioElement(el) {
	remoteAudioEl = el;
	if (el && currentSession) {
		try {
			const pc = /** @type {any} */ (currentSession).connection;
			if (pc) {
				const receivers = pc.getReceivers?.() ?? [];
				const tracks = receivers.map(/** @param {RTCRtpReceiver} r */ (r) => r.track).filter(Boolean);
				if (tracks.length > 0) {
					el.srcObject = new MediaStream(tracks);
					el.play().catch(() => {});
				}
			}
		} catch { /* no hay connection aún o ya terminó */ }
	}
}

/**
 * Inicia el cliente SIP. Seguro contra dobles llamadas y carreras asíncronas.
 * Si el UA ya existe y está corriendo, solo actualiza el callback.
 * @param {{ onState: (state: SipState, detail?: string) => void }} opts
 */
export async function start({ onState }) {
	if (typeof window === 'undefined') return;

	stateCallback = onState;

	if (ua) {
		if (ua.isRegistered()) emit('registered');
		else if (ua.isConnected()) emit('connected');
		return;
	}

	if (starting) return;
	starting = true;
	const myGen = ++generation;

	if (!window.RTCPeerConnection || !navigator.mediaDevices?.getUserMedia) {
		starting = false;
		onState('failed', 'WebRTC no soportado en este navegador');
		return;
	}

	const JsSIP = await import('jssip');

	if (myGen !== generation) {
		starting = false;
		return;
	}

	const socket = new JsSIP.WebSocketInterface(SIP_CONFIG.websocketUrl);

	ua = new JsSIP.UA({
		sockets: [socket],
		uri: `sip:${SIP_CONFIG.username}@${SIP_CONFIG.domain}`,
		password: SIP_CONFIG.password,
		register: true,
		session_timers: false
	});

	ua.on('connected', () => emit('connected'));
	ua.on('disconnected', () => {
		currentSession = null;
		emit('disconnected');
	});
	ua.on('registered', () => emit('registered'));
	ua.on('registrationFailed', (/** @type {{ cause?: string }} */ e) => {
		emit('reg_failed', e?.cause ?? 'unknown');
	});

	ua.on('newRTCSession', (/** @type {{ originator: string, session: import('jssip/lib/RTCSession').RTCSession }} */ data) => {
		if (data.originator === 'remote') {
			data.session.terminate();
			return;
		}
		bindSession(data.session);
	});

	emit('connecting');
	ua.start();
	starting = false;
}

/**
 * Detiene completamente el cliente SIP (logout / cierre explícito).
 */
export function stop() {
	generation++;
	starting = false;
	if (currentSession) {
		try { currentSession.terminate(); } catch { /* ya terminada */ }
		currentSession = null;
	}
	if (ua) {
		ua.stop();
		ua = null;
	}
	stateCallback = null;
	remoteAudioEl = null;
}

/**
 * Inicia una llamada saliente.
 * @param {string} destination
 */
export function call(destination) {
	if (!ua || !ua.isRegistered()) {
		emit('failed', 'No registrado');
		return;
	}
	if (currentSession) {
		emit('failed', 'Ya hay una llamada activa');
		return;
	}
	emit('calling', destination);
	ua.call(`sip:${destination}@${SIP_CONFIG.domain}`, {
		mediaConstraints: { audio: true, video: false },
		pcConfig: { iceServers: [] }
	});
}

/**
 * Cuelga la llamada activa.
 */
export function hangup() {
	if (currentSession) {
		try { currentSession.terminate(); } catch { /* ya terminada */ }
		currentSession = null;
		emit('ended');
		restoreRegisteredState();
	}
}

/** @returns {boolean} */
export function isRegistered() {
	return !!ua && ua.isRegistered();
}

/** @returns {boolean} */
export function isInCall() {
	return currentSession !== null;
}
