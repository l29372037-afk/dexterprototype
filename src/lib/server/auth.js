import { env } from '$env/dynamic/private';

const encoder = new TextEncoder();

/** @returns {Promise<CryptoKey>} */
async function getKey() {
	const secret = env.AUTH_SECRET ?? 'fallback-insecure';
	return crypto.subtle.importKey(
		'raw',
		encoder.encode(secret),
		{ name: 'HMAC', hash: 'SHA-256' },
		false,
		['sign', 'verify']
	);
}

/** @param {Uint8Array} buf */
function toHex(buf) {
	return Array.from(buf)
		.map((b) => b.toString(16).padStart(2, '0'))
		.join('');
}

/** @param {string} hex */
function fromHex(hex) {
	const bytes = /** @type {number[]} */ ([]);
	for (let i = 0; i < hex.length; i += 2) {
		bytes.push(parseInt(hex.substring(i, i + 2), 16));
	}
	return new Uint8Array(bytes);
}

/**
 * @param {string} username
 * @returns {Promise<string>} token con formato username.timestamp.hmac
 */
export async function createSessionToken(username) {
	const key = await getKey();
	const ts = Date.now().toString(36);
	const payload = `${username}.${ts}`;
	const sig = await crypto.subtle.sign('HMAC', key, encoder.encode(payload));
	return `${payload}.${toHex(new Uint8Array(sig))}`;
}

/**
 * @param {string} token
 * @returns {Promise<string | null>} username si el token es valido, null si no
 */
export async function verifySessionToken(token) {
	try {
		const parts = token.split('.');
		if (parts.length !== 3) return null;
		const [username, ts, sigHex] = parts;
		const key = await getKey();
		const payload = `${username}.${ts}`;
		const valid = await crypto.subtle.verify(
			'HMAC',
			key,
			fromHex(sigHex),
			encoder.encode(payload)
		);
		return valid ? username : null;
	} catch {
		return null;
	}
}
