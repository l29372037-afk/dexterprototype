export const PREFIX = '34';

/**
 * Limpia un sufijo telefónico: solo dígitos, *, # y +.
 * @param {string} value
 */
export function sanitizeSuffix(value) {
	return String(value ?? '').replace(/[^0-9*#+]/g, '');
}
