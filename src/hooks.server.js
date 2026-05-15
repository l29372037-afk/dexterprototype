import { redirect } from '@sveltejs/kit';
import { verifySessionToken } from '$lib/server/auth.js';

/** @type {import('@sveltejs/kit').Handle} */
export async function handle({ event, resolve }) {
	const token = event.cookies.get('session');

	if (token) {
		const user = await verifySessionToken(token);
		if (user) {
			event.locals.user = user;
		}
	}

	const isLoginRoute = event.url.pathname === '/login';

	if (!event.locals.user && !isLoginRoute) {
		throw redirect(303, '/login');
	}

	if (event.locals.user && isLoginRoute) {
		throw redirect(303, '/');
	}

	return resolve(event);
}
