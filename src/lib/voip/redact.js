const REDACTIONS = [
	['connect.skytelecom.io', '[sip-domain]'],
	['skytelecom', '[provider]'],
	['webrtc-62924', '[sip-user]']
];

/**
 * Redacta dominios, proveedor y usuario SIP de cualquier cadena
 * para que no se muestren en la UI ni en logs visibles.
 * @param {string} value
 * @returns {string}
 */
export function redactSensitive(value) {
	let s = String(value);
	for (const [raw, replacement] of REDACTIONS) {
		s = s.replaceAll(raw, replacement);
	}
	return s;
}
