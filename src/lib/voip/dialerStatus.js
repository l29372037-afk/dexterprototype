/**
 * Estado de la línea SIP / conexión (solo UI del dialer, no el log técnico).
 * @typedef {'offline'|'connecting'|'ready'|'error'|'disconnected'} DialerLineStatus
 */

/**
 * Estado de la sesión de llamada en el dialer (solo UI).
 * @typedef {'idle'|'outgoing'|'active'} DialerSessionStatus
 */

/**
 * @param {import('./sipClient.browser.js').SipState} sipState
 * @param {string | undefined} [sipDetail]
 * @returns {DialerLineStatus}
 */
export function sipStateToDialerLine(sipState, sipDetail) {
	if (sipState === 'reg_failed') return 'error';
	if (sipState === 'failed' && sipDetail && /WebRTC|no soportado/i.test(sipDetail)) return 'error';
	if (
		sipState === 'registered' ||
		sipState === 'calling' ||
		sipState === 'accepted' ||
		sipState === 'confirmed'
	) {
		return 'ready';
	}
	if (sipState === 'ended' || sipState === 'failed') return 'ready';
	if (sipState === 'connecting' || sipState === 'connected') return 'connecting';
	if (sipState === 'disconnected') return 'disconnected';
	return 'offline';
}

/**
 * @param {import('./sipClient.browser.js').SipState} sipState
 * @returns {DialerSessionStatus}
 */
export function sipStateToDialerSession(sipState) {
	if (sipState === 'calling') return 'outgoing';
	if (sipState === 'accepted' || sipState === 'confirmed') return 'active';
	return 'idle';
}
