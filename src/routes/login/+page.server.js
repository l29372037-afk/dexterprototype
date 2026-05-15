import { fail, redirect } from '@sveltejs/kit';
import { env } from '$env/dynamic/private';
import { createSessionToken } from '$lib/server/auth.js';
import { dev } from '$app/environment';

/** @type {import('./$types').PageServerLoad} */
export function load({ locals }) {
	if (locals.user) {
		throw redirect(303, '/');
	}
}

/** @satisfies {import('./$types').Actions} */
export const actions = {
	default: async ({ request, cookies }) => {
		const data = await request.formData();
		const username = data.get('username');
		const password = data.get('password');

		if (typeof username !== 'string' || typeof password !== 'string' || !username || !password) {
			return fail(400, { error: 'Introduce usuario y contraseña.', username: username ?? '' });
		}

		const validUser = env.AUTH_USER ?? 'admin';
		const validPass = env.AUTH_PASS ?? 'admin';

		if (username !== validUser || password !== validPass) {
			return fail(401, { error: 'Credenciales incorrectas.', username });
		}

		const token = await createSessionToken(username);

		cookies.set('session', token, {
			path: '/',
			httpOnly: true,
			sameSite: 'lax',
			secure: !dev,
			maxAge: 60 * 60 * 24 * 7
		});

		throw redirect(303, '/');
	}
};
